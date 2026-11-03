-- School staff and learners join through institution-issued links and do not
-- need an individual referral code. NULL is compatible with both a partial
-- referral-code index and legacy full-column UNIQUE constraints.
alter table public.users
  alter column referral_code drop not null;

update public.users
set referral_code = null
where role in ('school', 'teacher', 'student')
  and school_id is not null
  and btrim(coalesce(referral_code, '')) = '';

notify pgrst, 'reload schema';
