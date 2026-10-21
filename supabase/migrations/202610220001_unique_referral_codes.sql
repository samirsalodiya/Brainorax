-- Referral codes are random and case-insensitively unique across all users.
-- Resolve any legacy duplicate codes before applying this migration.
do $$
begin
  if exists (
    select 1
    from public.users
    where referral_code is not null and btrim(referral_code) <> ''
    group by upper(btrim(referral_code))
    having count(*) > 1
  ) then
    raise exception 'Cannot enforce unique referral codes: duplicate codes already exist. Review and resolve them before rerunning this migration.';
  end if;
end $$;

create unique index if not exists users_referral_code_unique_idx
  on public.users (upper(btrim(referral_code)))
  where referral_code is not null and btrim(referral_code) <> '';
