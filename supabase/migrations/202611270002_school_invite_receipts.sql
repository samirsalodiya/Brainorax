-- Keep activation codes secret until the principal prepares the offline receipt.
alter table public.school_invite_activation_codes
  add column if not exists code_encrypted text,
  add column if not exists receipt_issued_at timestamptz,
  add column if not exists receipt_student_name text,
  add column if not exists receipt_payment_method text check (receipt_payment_method in ('cash','bank_transfer','upi','cheque','other')),
  add column if not exists receipt_payment_reference text;

notify pgrst,'reload schema';
