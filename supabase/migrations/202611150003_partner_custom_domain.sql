-- Partner custom domain white-label support
-- Partners (paid only) can connect their own domain via Cloudflare Worker proxy.

ALTER TABLE partners
  ADD COLUMN IF NOT EXISTS custom_domain       TEXT    UNIQUE,
  ADD COLUMN IF NOT EXISTS domain_verified     BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS domain_verified_at  TIMESTAMPTZ;

-- Index for fast lookup by custom domain (middleware uses this per-request)
CREATE INDEX IF NOT EXISTS idx_partners_custom_domain
  ON partners (custom_domain)
  WHERE custom_domain IS NOT NULL;

COMMENT ON COLUMN partners.custom_domain      IS 'e.g. app.partnerdomain.com — requires CNAME → Brainorax Cloudflare Worker';
COMMENT ON COLUMN partners.domain_verified    IS 'True once DNS CNAME check passes';
COMMENT ON COLUMN partners.domain_verified_at IS 'Timestamp of last successful DNS verification';
