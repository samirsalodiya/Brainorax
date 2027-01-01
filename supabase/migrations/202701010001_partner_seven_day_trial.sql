-- Give new partner demo accounts a seven-day setup trial and align existing
-- demo accounts to the same duration from their original signup date.
alter table public.partners
  alter column demo_expires_at set default (now() + interval '7 days');

update public.partners
set demo_expires_at = greatest(demo_expires_at, created_at + interval '7 days')
where plan_code = 'demo';
