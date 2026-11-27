-- Allocate permanent, sequential student-payment receipt numbers per school.
-- The random school code prevents collisions between institutions with the same name.

create table if not exists public.school_student_receipt_sequences (
  school_id text primary key references public.schools(id) on delete cascade,
  school_code text not null unique,
  last_number bigint not null default 0 check (last_number >= 0)
);

alter table public.school_student_offline_access_codes
  add column if not exists receipt_number text;

alter table public.school_student_receipt_sequences enable row level security;
revoke all on public.school_student_receipt_sequences from public, anon, authenticated;
grant select, insert, update, delete on public.school_student_receipt_sequences to service_role;

do $$
declare
  v_school record;
  v_prefix text;
  v_code text;
begin
  for v_school in select id, name from public.schools loop
    v_prefix := upper(left(regexp_replace(coalesce(v_school.name, ''), '[^A-Za-z0-9]', '', 'g'), 5));
    if v_prefix = '' then v_prefix := 'SCHOOL'; end if;
    loop
      v_code := v_prefix || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
      insert into public.school_student_receipt_sequences(school_id, school_code)
      values(v_school.id, v_code)
      on conflict do nothing;
      exit when found;
      exit when exists(select 1 from public.school_student_receipt_sequences where school_id = v_school.id);
    end loop;
  end loop;
end $$;

with ranked as (
  select c.id, c.school_id, s.school_code,
         row_number() over (partition by c.school_id order by c.created_at, c.id) as seq
  from public.school_student_offline_access_codes c
  join public.school_student_receipt_sequences s on s.school_id = c.school_id
)
update public.school_student_offline_access_codes c
set receipt_number = ranked.school_code || '-TRAN-' || lpad(ranked.seq::text, 6, '0')
from ranked
where c.id = ranked.id and c.receipt_number is null;

update public.school_student_receipt_sequences s
set last_number = greatest(s.last_number, coalesce(c.max_seq, 0))
from (
  select school_id, count(*) as max_seq
  from public.school_student_offline_access_codes
  group by school_id
) c
where c.school_id = s.school_id;

create unique index if not exists school_offline_receipt_number_unique
  on public.school_student_offline_access_codes(receipt_number)
  where receipt_number is not null;

create or replace function public.issue_school_student_offline_access_code(
  p_school_id text,
  p_student_user_id text,
  p_code_hash text,
  p_amount_paise integer,
  p_payment_method text,
  p_payment_reference text,
  p_created_by text,
  p_code_expires_at timestamptz
) returns table(receipt_id uuid, receipt_number text)
language plpgsql security definer set search_path=public,pg_temp as $$
declare
  v_school public.schools%rowtype;
  v_school_code text;
  v_prefix text;
  v_candidate_code text;
  v_next_number bigint;
  v_id uuid;
  v_receipt text;
begin
  if p_amount_paise <= 0 or p_payment_method not in ('cash','bank_transfer','upi','cheque','other')
     or length(coalesce(p_payment_reference,'')) < 3 or length(coalesce(p_code_hash,'')) <> 64 then
    raise exception using errcode='P0001', message='OFFLINE_PAYMENT_DATA_INVALID';
  end if;

  select * into v_school from public.schools where id=p_school_id for update;
  if not found or v_school.status <> 'active' or v_school.demo_only
     or v_school.payment_status not in ('paid','complimentary')
     or (v_school.subscription_ends_at is not null and v_school.subscription_ends_at + interval '7 days' <= now()) then
    raise exception using errcode='P0001', message='SCHOOL_PLAN_INACTIVE';
  end if;
  if not exists(select 1 from public.users where id=p_student_user_id and school_id=p_school_id and role='student') then
    raise exception using errcode='P0001', message='STUDENT_MISMATCH';
  end if;
  if exists(select 1 from public.school_student_access_payments where school_id=p_school_id and student_user_id=p_student_user_id and status='paid' and (expires_at is null or expires_at>now())) then
    raise exception using errcode='P0001', message='STUDENT_ACCESS_ALREADY_ACTIVE';
  end if;
  if exists(select 1 from public.school_student_offline_access_codes where school_id=p_school_id and student_user_id=p_student_user_id and payment_reference=p_payment_reference) then
    raise exception using errcode='P0001', message='PAYMENT_REFERENCE_ALREADY_USED';
  end if;

  select school_code, last_number into v_school_code, v_next_number
    from public.school_student_receipt_sequences where school_id=p_school_id for update;
  if not found then
    v_prefix := upper(left(regexp_replace(coalesce(v_school.name, ''), '[^A-Za-z0-9]', '', 'g'), 5));
    if v_prefix = '' then v_prefix := 'SCHOOL'; end if;
    loop
      v_candidate_code := v_prefix || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
      insert into public.school_student_receipt_sequences(school_id, school_code, last_number)
      values(p_school_id, v_candidate_code, 0)
      on conflict do nothing;
      if found then exit; end if;
      select school_code, last_number into v_school_code, v_next_number
        from public.school_student_receipt_sequences where school_id=p_school_id for update;
      if found then exit; end if;
    end loop;
    if v_school_code is null then
      select school_code, last_number into v_school_code, v_next_number
        from public.school_student_receipt_sequences where school_id=p_school_id for update;
    end if;
  end if;
  v_next_number := v_next_number + 1;
  update public.school_student_receipt_sequences set last_number=v_next_number where school_id=p_school_id;
  v_receipt := v_school_code || '-TRAN-' || lpad(v_next_number::text, 6, '0');

  insert into public.school_student_offline_access_codes(
    school_id, student_user_id, code_hash, amount_paise, payment_method,
    payment_reference, created_by, code_expires_at, receipt_number
  ) values (
    p_school_id, p_student_user_id, p_code_hash, p_amount_paise, p_payment_method,
    p_payment_reference, p_created_by, p_code_expires_at, v_receipt
  ) returning id into v_id;

  return query select v_id, v_receipt;
end $$;

revoke all on function public.issue_school_student_offline_access_code(text,text,text,integer,text,text,text,timestamptz) from public, anon, authenticated;
grant execute on function public.issue_school_student_offline_access_code(text,text,text,integer,text,text,text,timestamptz) to service_role;

notify pgrst, 'reload schema';
