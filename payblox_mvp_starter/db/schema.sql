-- DB Schema for Payblox MVP

-- ENUM
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'money_kind') THEN
    CREATE TYPE money_kind AS ENUM ('SALE','FEE','ADVANCE','REPAY','PAYOUT');
  END IF;
END $$;

-- money_ledger (append-only)
CREATE TABLE IF NOT EXISTS money_ledger(
  id BIGSERIAL PRIMARY KEY,
  merchant_id TEXT NOT NULL,
  kind money_kind NOT NULL,
  amount BIGINT NOT NULL,
  currency TEXT DEFAULT 'KRW',
  ref JSONB,
  created_at TIMESTAMP DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ml_merchant_time ON money_ledger(merchant_id, created_at DESC);

-- credit wallet/ledger
CREATE TABLE IF NOT EXISTS credit_wallet(
  merchant_id TEXT PRIMARY KEY,
  balance BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT now()
);
CREATE TABLE IF NOT EXISTS credit_ledger(
  id BIGSERIAL PRIMARY KEY,
  merchant_id TEXT NOT NULL,
  delta BIGINT NOT NULL,
  reason TEXT,
  ref JSONB,
  created_at TIMESTAMP DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_cl_merchant_time ON credit_ledger(merchant_id, created_at DESC);

-- webhook idempotency
CREATE TABLE IF NOT EXISTS webhook_events(
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  received_at TIMESTAMP NOT NULL DEFAULT now()
);

-- reconciliation
CREATE TABLE IF NOT EXISTS recon_runs(
  id BIGSERIAL PRIMARY KEY,
  started_at TIMESTAMP DEFAULT now(),
  finished_at TIMESTAMP
);
CREATE TABLE IF NOT EXISTS recon_issues(
  id BIGSERIAL PRIMARY KEY,
  pg_id TEXT,
  reason TEXT,
  payload JSONB,
  created_at TIMESTAMP DEFAULT now(),
  resolved_at TIMESTAMP
);
