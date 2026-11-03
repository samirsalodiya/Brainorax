-- Keep the school invitation enrollment fields available to the server API.
-- Safe to run on installations where some or all columns already exist.

alter table public.users
  add column if not exists school_id text,
  add column if not exists school_name text,
  add column if not exists whatsapp text,
  add column if not exists class_grade text,
  add column if not exists email text,
  add column if not exists marketing_consent boolean not null default false,
  add column if not exists partner_sharing_consent boolean not null default false,
  add column if not exists data_use_consent boolean not null default false,
  add column if not exists data_use_consent_at timestamptz,
  add column if not exists data_use_consent_version text,
  add column if not exists referral_code text not null default '',
  add column if not exists referred_by_code text,
  add column if not exists wallet_balance numeric not null default 0,
  add column if not exists referral_count integer not null default 0,
  add column if not exists pending_referrals integer not null default 0,
  add column if not exists pin text,
  add column if not exists pin_hash text,
  add column if not exists pin_salt text,
  add column if not exists login_password_hash text,
  add column if not exists login_password_salt text,
  add column if not exists created_at timestamptz not null default now();

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.users'::regclass
      and conname = 'users_school_id_fkey'
  ) then
    alter table public.users
      add constraint users_school_id_fkey
      foreign key (school_id) references public.schools(id) on delete set null;
  end if;
end $$;

create index if not exists users_school_role_idx on public.users (school_id, role);
notify pgrst, 'reload schema';
