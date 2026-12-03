BEGIN;
-- Independent analytics ledger. No trigger or update on the commerce tables.
CREATE TABLE IF NOT EXISTS dyane_analytics_purchase_claims (
  order_id uuid NOT NULL,
  purpose text NOT NULL CHECK (purpose IN ('analytics','marketing')),
  claimed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (order_id,purpose)
);
COMMIT;
