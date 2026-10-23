alter table public.users
  add column if not exists data_use_consent boolean not null default false,
  add column if not exists data_use_consent_at timestamptz,
  add column if not exists data_use_consent_version text;
