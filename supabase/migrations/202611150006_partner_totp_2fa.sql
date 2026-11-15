-- 2FA (TOTP) support for partner accounts
ALTER TABLE partners
  ADD COLUMN IF NOT EXISTS totp_secret       TEXT,
  ADD COLUMN IF NOT EXISTS totp_enabled      BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS totp_enabled_at   TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS totp_backup_codes JSONB;

COMMENT ON COLUMN partners.totp_secret       IS 'Base32 TOTP secret — never expose in API';
COMMENT ON COLUMN partners.totp_enabled      IS 'True after partner confirms first TOTP code';
COMMENT ON COLUMN partners.totp_backup_codes IS 'Array of hashed 8-char backup codes';
