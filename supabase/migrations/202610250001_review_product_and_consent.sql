-- Record what Brainorax experience a review covers and explicit permission to publish it.
-- Existing rows retain NULL product and are not automatically treated as consented.
ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS product text,
  ADD COLUMN IF NOT EXISTS consent_to_publish boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS consent_at timestamptz;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'reviews_product_allowed_values'
      AND conrelid = 'public.reviews'::regclass
  ) THEN
    ALTER TABLE public.reviews
      ADD CONSTRAINT reviews_product_allowed_values
      CHECK (product IS NULL OR product IN ('assessment', 'pdf_guide'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS reviews_status_product_created_at_idx
  ON public.reviews (status, product, created_at DESC);
