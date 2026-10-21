-- Enforce one Brainorax account per normalized mobile number and email.
-- Stop safely if legacy duplicates need review; do not delete or merge user data automatically.
alter table public.users
  add column if not exists email text;

do $$
begin
  if exists (
    select 1
    from public.users
    group by phone
    having count(*) > 1
  ) then
    raise exception 'Cannot enforce unique signup phone numbers: duplicate phone records already exist. Review and resolve them before rerunning this migration.';
  end if;

  if exists (
    select 1
    from public.users
    where email is not null and btrim(email) <> ''
    group by lower(btrim(email))
    having count(*) > 1
  ) then
    raise exception 'Cannot enforce unique signup emails: duplicate email records already exist. Review and resolve them before rerunning this migration.';
  end if;
end $$;

create unique index if not exists users_phone_unique_idx
  on public.users (phone);

create unique index if not exists users_email_lower_unique_idx
  on public.users (lower(btrim(email)))
  where email is not null and btrim(email) <> '';
