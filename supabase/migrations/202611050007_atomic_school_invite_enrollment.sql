-- Create the Brainorax user, school roster row and consume one invite slot
-- atomically so a failed/parallel join cannot strand a seat or orphan a user.
-- Apply after 202611040003_school_invite_recovery_and_seat_limits.sql.

create or replace function public.register_school_invite_member(
  p_token_hash text,
  p_requested_slug text,
  p_user jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_invite public.school_invites%rowtype;
  v_school public.schools%rowtype;
  v_user public.users%rowtype;
  v_members integer;
  v_reserved integer;
  v_now timestamptz := now();
begin
  if coalesce(length(p_token_hash), 0) <> 64 then
    raise exception using errcode = 'P0001', message = 'INVITE_INVALID';
  end if;

  select school_id into v_user.school_id
  from public.school_invites
  where token_hash = p_token_hash;
  if not found then
    raise exception using errcode = 'P0001', message = 'INVITE_INVALID';
  end if;

  -- Every enrollment and invite reservation locks the institution row first,
  -- keeping seat accounting consistent across different invite links.
  select * into v_school
  from public.schools
  where id = v_user.school_id
  for update;
  select * into v_invite
  from public.school_invites
  where token_hash = p_token_hash
  for update;

  if not found or v_school.status <> 'active'
     or (v_school.demo_only and (v_school.demo_expires_at is null or v_school.demo_expires_at <= v_now))
     or (not v_school.demo_only and v_school.payment_status in ('paid', 'pending')
         and v_school.subscription_ends_at is not null and v_school.subscription_ends_at <= v_now) then
    raise exception using errcode = 'P0001', message = 'SCHOOL_INACTIVE';
  end if;
  if v_invite.revoked_at is not null or v_invite.expires_at <= v_now
     or v_invite.used_count >= v_invite.max_uses then
    raise exception using errcode = 'P0001', message = 'INVITE_EXPIRED_OR_FULL';
  end if;
  if coalesce(p_requested_slug, '') <> '' and lower(p_requested_slug) <> lower(coalesce(v_school.tenant_slug, '')) then
    raise exception using errcode = 'P0001', message = 'INVITE_SCHOOL_MISMATCH';
  end if;
  if v_invite.role not in ('teacher', 'student')
     or v_invite.default_category not in ('Class 9–10', 'Class 11–12', 'After Graduate')
     or not (v_invite.default_category = any(coalesce(v_school.enabled_categories, array[]::text[]))) then
    raise exception using errcode = 'P0001', message = 'INVITE_CATEGORY_DISABLED';
  end if;

  v_user := jsonb_populate_record(null::public.users, p_user);
  if v_user.id is null or coalesce(trim(v_user.name), '') = ''
     or coalesce(v_user.phone, '') !~ '^[0-9]{10}$'
     or v_user.role is distinct from v_invite.role
     or v_user.school_id is distinct from v_school.id
     or v_user.class_grade is distinct from v_invite.default_category
     or coalesce(v_user.login_password_hash, '') = ''
     or coalesce(v_user.login_password_salt, '') = ''
     or (v_invite.role = 'student' and coalesce(v_user.data_use_consent, false) is not true) then
    raise exception using errcode = 'P0001', message = 'INVITE_ACCOUNT_DATA_INVALID';
  end if;

  if exists (select 1 from public.users where phone = v_user.phone) then
    raise exception using errcode = 'P0001', message = 'PHONE_ALREADY_REGISTERED';
  end if;

  if v_school.demo_only then
    select count(*) into v_members from public.users
    where school_id = v_school.id and role in ('teacher', 'student');
    select coalesce(sum(greatest(0, max_uses - used_count)), 0) into v_reserved
    from public.school_invites
    where school_id = v_school.id and revoked_at is null and expires_at > v_now;
    if v_members + v_reserved > 5 then
      raise exception using errcode = 'P0001', message = 'DEMO_SEATS_FULL';
    end if;
  elsif v_invite.role = 'student' then
    select count(*) into v_members from public.users
    where school_id = v_school.id and role = 'student';
    select coalesce(sum(greatest(0, max_uses - used_count)), 0) into v_reserved
    from public.school_invites
    where school_id = v_school.id and role = 'student' and revoked_at is null and expires_at > v_now;
    if v_school.seat_limit is null or v_school.seat_limit < 1 or v_members + v_reserved > v_school.seat_limit then
      raise exception using errcode = 'P0001', message = 'SCHOOL_SEATS_FULL';
    end if;
  end if;

  insert into public.users (
    id, name, phone, whatsapp, class_grade, email, marketing_consent,
    partner_sharing_consent, data_use_consent, data_use_consent_at,
    data_use_consent_version, school_name, role, referral_code,
    referred_by_code, wallet_balance, referral_count, pending_referrals,
    pin, pin_hash, pin_salt, login_password_hash, login_password_salt,
    school_id, created_at
  ) values (
    v_user.id, v_user.name, v_user.phone, v_user.whatsapp, v_user.class_grade,
    v_user.email, coalesce(v_user.marketing_consent, false),
    coalesce(v_user.partner_sharing_consent, false), coalesce(v_user.data_use_consent, false),
    v_user.data_use_consent_at, v_user.data_use_consent_version, v_school.name,
    v_invite.role, null, null, coalesce(v_user.wallet_balance, 0),
    coalesce(v_user.referral_count, 0), coalesce(v_user.pending_referrals, 0),
    null, null, null, v_user.login_password_hash, v_user.login_password_salt,
    v_school.id, v_now
  );

  if v_invite.role = 'student' then
    insert into public.school_students (id, school_id, name, class_grade, phone, user_id)
    values (gen_random_uuid(), v_school.id, v_user.name, v_invite.default_category, v_user.phone, v_user.id);
  end if;

  update public.school_invites
  set used_count = used_count + 1
  where id = v_invite.id;

  return jsonb_build_object('user_id', v_user.id, 'role', v_invite.role, 'school_id', v_school.id);
end;
$$;

revoke all on function public.register_school_invite_member(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.register_school_invite_member(text, text, jsonb) to service_role;

notify pgrst, 'reload schema';
