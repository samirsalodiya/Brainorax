-- Preserve invitation URLs safely for school admins and enforce plan seats atomically.
-- Apply after 202610300003_school_self_service.sql and 202610310001_school_demo_sandbox.sql.

alter table public.school_invites
  add column if not exists token_encrypted text;

drop function if exists public.create_school_demo_invite(text,text,text,text,text,integer,timestamptz);

create or replace function public.create_school_demo_invite(
  p_school_id text,
  p_created_by text,
  p_role text,
  p_category text,
  p_token_hash text,
  p_token_encrypted text,
  p_max_uses integer,
  p_expires_at timestamptz
) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_members integer; v_reserved integer; v_id uuid;
begin
  perform 1 from public.schools where id = p_school_id for update;
  if not found then raise exception using errcode='P0001', message='DEMO_SCHOOL_MISSING'; end if;
  if not exists (select 1 from public.schools where id=p_school_id and status='active' and demo_only=true and demo_expires_at>now()) then
    raise exception using errcode='P0001', message='DEMO_SCHOOL_EXPIRED';
  end if;
  if p_role not in ('teacher','student') or p_category not in ('Class 9–10','Class 11–12','After Graduate') or p_max_uses<1 or p_max_uses>5 then
    raise exception using errcode='P0001', message='DEMO_INVITE_INVALID';
  end if;
  if not exists (select 1 from public.schools where id=p_school_id and p_category=any(enabled_categories)) then
    raise exception using errcode='P0001', message='DEMO_CATEGORY_DISABLED';
  end if;
  select count(*) into v_members from public.users where school_id=p_school_id and role in ('teacher','student');
  select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved from public.school_invites
    where school_id=p_school_id and revoked_at is null and expires_at>now();
  if v_members + v_reserved + p_max_uses > 5 then raise exception using errcode='P0001', message='DEMO_SEATS_FULL'; end if;
  insert into public.school_invites(school_id,created_by,role,default_category,token_hash,token_encrypted,max_uses,expires_at)
  values (p_school_id,p_created_by,p_role,p_category,p_token_hash,p_token_encrypted,p_max_uses,p_expires_at) returning id into v_id;
  return v_id;
end $$;
revoke all on function public.create_school_demo_invite(text,text,text,text,text,text,integer,timestamptz) from public, anon, authenticated;
grant execute on function public.create_school_demo_invite(text,text,text,text,text,text,integer,timestamptz) to service_role;

create or replace function public.create_school_paid_invite(
  p_school_id text,
  p_created_by text,
  p_role text,
  p_category text,
  p_token_hash text,
  p_token_encrypted text,
  p_max_uses integer,
  p_expires_at timestamptz
) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_seat_limit integer; v_members integer; v_reserved integer; v_id uuid;
begin
  perform 1 from public.schools where id=p_school_id for update;
  if not found or not exists (select 1 from public.schools where id=p_school_id and status='active' and demo_only=false) then
    raise exception using errcode='P0001', message='SCHOOL_NOT_ACTIVE';
  end if;
  select seat_limit into v_seat_limit from public.schools where id=p_school_id;
  if p_role not in ('teacher','student') or p_category not in ('Class 9–10','Class 11–12','After Graduate') or p_max_uses<1 or p_max_uses>10000 then
    raise exception using errcode='P0001', message='SCHOOL_INVITE_INVALID';
  end if;
  if not exists (select 1 from public.schools where id=p_school_id and p_category=any(enabled_categories)) then
    raise exception using errcode='P0001', message='SCHOOL_CATEGORY_DISABLED';
  end if;
  if p_role='student' then
    select count(*) into v_members from public.users where school_id=p_school_id and role='student';
    select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved from public.school_invites
      where school_id=p_school_id and role='student' and revoked_at is null and expires_at>now();
    if v_seat_limit is null or v_seat_limit < 1 or v_members + v_reserved + p_max_uses > v_seat_limit then
      raise exception using errcode='P0001', message='SCHOOL_SEATS_FULL';
    end if;
  end if;
  insert into public.school_invites(school_id,created_by,role,default_category,token_hash,token_encrypted,max_uses,expires_at)
  values (p_school_id,p_created_by,p_role,p_category,p_token_hash,p_token_encrypted,p_max_uses,p_expires_at) returning id into v_id;
  return v_id;
end $$;
revoke all on function public.create_school_paid_invite(text,text,text,text,text,text,integer,timestamptz) from public, anon, authenticated;
grant execute on function public.create_school_paid_invite(text,text,text,text,text,text,integer,timestamptz) to service_role;

create or replace function public.reserve_school_invite(p_invite_id uuid, p_expected_used integer)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare v_school_id text; v_role text; v_demo boolean; v_expires timestamptz; v_limit integer; v_members integer; v_reserved integer; v_invite public.school_invites%rowtype;
begin
  select school_id into v_school_id from public.school_invites where id=p_invite_id;
  if not found then return false; end if;
  perform 1 from public.schools where id=v_school_id for update;
  select * into v_invite from public.school_invites where id=p_invite_id for update;
  if not found then return false; end if;
  select demo_only,demo_expires_at,seat_limit into v_demo,v_expires,v_limit from public.schools where id=v_school_id and status='active';
  if not found or (v_demo and (v_expires is null or v_expires<=now())) then return false; end if;
  if v_invite.used_count<>p_expected_used or v_invite.revoked_at is not null or v_invite.expires_at<=now() or v_invite.used_count>=v_invite.max_uses then return false; end if;
  v_role := v_invite.role;
  if v_demo then
    select count(*) into v_members from public.users where school_id=v_school_id and role in ('teacher','student');
    select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved from public.school_invites
      where school_id=v_school_id and revoked_at is null and expires_at>now();
    if v_members+v_reserved>5 then return false; end if;
  elsif v_role='student' then
    select count(*) into v_members from public.users where school_id=v_school_id and role='student';
    select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved from public.school_invites
      where school_id=v_school_id and role='student' and revoked_at is null and expires_at>now();
    if v_limit is null or v_members+v_reserved>v_limit then return false; end if;
  end if;
  update public.school_invites set used_count=used_count+1 where id=p_invite_id and used_count=p_expected_used;
  return found;
end $$;
revoke all on function public.reserve_school_invite(uuid,integer) from public, anon, authenticated;
grant execute on function public.reserve_school_invite(uuid,integer) to service_role;

notify pgrst, 'reload schema';
