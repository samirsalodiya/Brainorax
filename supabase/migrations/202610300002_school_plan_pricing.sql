-- Adds institution pricing and verified-payment activation fields.
-- Safe to run whether the original onboarding migration has already run or not.

alter table public.school_partner_requests
  add column if not exists plan_code text not null default 'students_100',
  add column if not exists plan_amount integer;

alter table public.schools
  add column if not exists plan_code text not null default 'legacy',
  add column if not exists plan_amount integer,
  add column if not exists payment_status text not null default 'legacy',
  add column if not exists payment_reference text,
  add column if not exists subscription_started_at timestamptz,
  add column if not exists subscription_ends_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.school_partner_requests'::regclass
      and conname = 'school_partner_requests_plan_code_check'
  ) then
    alter table public.school_partner_requests
      add constraint school_partner_requests_plan_code_check
      check (plan_code in ('students_100', 'students_300', 'students_500', 'custom'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.schools'::regclass
      and conname = 'schools_payment_status_check'
  ) then
    alter table public.schools
      add constraint schools_payment_status_check
      check (payment_status in ('pending', 'paid', 'legacy'));
  end if;
end $$;
