-- School-level custom domain support
ALTER TABLE schools
  ADD COLUMN IF NOT EXISTS custom_domain      TEXT    UNIQUE,
  ADD COLUMN IF NOT EXISTS domain_verified    BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS domain_verified_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_schools_custom_domain
ON schools (custom_domain)
WHERE custom_domain IS NOT NULL;

COMMENT ON COLUMN schools.custom_domain      IS 'e.g. students.dpsnoida.com - CNAME → Cloudflare Worker';
COMMENT ON COLUMN schools.domain_verified    IS 'True once CNAME DNS record verified';
COMMENT ON COLUMN schools.domain_verified_at IS 'Timestamp of last successful DNS verification';
