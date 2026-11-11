-- Institution principals do not use individual referral codes. Legacy UNIQUE
-- constraints on users.referral_code allow multiple NULLs but reject repeated
-- empty strings, which caused later school registrations to fail with 23505.
create or replace function public.normalize_school_member_referral_code()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.school_id is not null
     and new.role in ('school', 'teacher', 'student')
     and btrim(coalesce(new.referral_code, '')) = '' then
    new.referral_code := null;
  end if;
  return new;
end;
$$;

drop trigger if exists normalize_school_member_referral_code on public.users;
create trigger normalize_school_member_referral_code
before insert or update on public.users
for each row execute function public.normalize_school_member_referral_code();

notify pgrst, 'reload schema';
