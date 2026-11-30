-- Immutable create receipts: retries must never overwrite or recreate a record.
CREATE TABLE alex_purchase_receipts (
  request_id TEXT PRIMARY KEY,
  request_hash TEXT NOT NULL,
  purchase_id TEXT NOT NULL UNIQUE,
  response_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
