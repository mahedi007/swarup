-- Optional: the API creates these tables automatically on first request.
CREATE TABLE IF NOT EXISTS results (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  identity TEXT NOT NULL,
  code TEXT NOT NULL,
  traits TEXT NOT NULL,
  answers TEXT NOT NULL,
  name TEXT, email TEXT, gender TEXT, age TEXT,
  premium INTEGER NOT NULL DEFAULT 0,
  unlocked_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_results_created ON results(created_at);
CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  result_id TEXT NOT NULL,
  method TEXT NOT NULL,
  gateway TEXT NOT NULL DEFAULT 'manual',
  amount INTEGER NOT NULL,
  sender TEXT,
  trx_id TEXT UNIQUE,
  gateway_payment_id TEXT,
  status TEXT NOT NULL,
  note TEXT,
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_payments_result ON payments(result_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status, created_at);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS content (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL);
