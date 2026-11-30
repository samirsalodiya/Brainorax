-- 2FA (TOTP) support for all user types: students, school, teachers, admin, partner
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS totp_secret      TEXT,
  ADD COLUMN IF NOT EXISTS totp_enabled     BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS totp_enabled_at  TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS totp_backup_codes JSONB;   -- hashed one-time codes

COMMENT ON COLUMN users.totp_secret       IS 'Base32 TOTP secret — stored encrypted; never expose in API';
COMMENT ON COLUMN users.totp_enabled      IS 'True after user completes TOTP setup and confirms first code';
COMMENT ON COLUMN users.totp_backup_codes IS 'Array of hashed 8-char backup codes for emergency access';
