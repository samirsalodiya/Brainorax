-- Keep issued institution passes recoverable for administrators after refresh.
-- The pass itself remains hashed for redemption; this encrypted copy is only
-- returned by the admin-only API and uses SCHOOL_GATEWAY_ENCRYPTION_KEY.
alter table public.school_plan_comp_passes
  add column if not exists code_encrypted text;
