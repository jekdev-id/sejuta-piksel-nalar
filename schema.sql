-- Sejuta Piksel Nalar — skema D1 (SQLite). Jalankan:
--   npx wrangler d1 execute <nama-db-kamu> --remote --file=schema.sql
-- Aman dijalankan ulang (IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS blocks (
  id         TEXT PRIMARY KEY,           -- "o" + acak
  code       TEXT NOT NULL UNIQUE,       -- SPN-XXXXXX (kode pesanan pembeli)
  x INTEGER NOT NULL, y INTEGER NOT NULL, w INTEGER NOT NULL, h INTEGER NOT NULL,
  paket      TEXT NOT NULL DEFAULT 'lengkap',
  name       TEXT NOT NULL,
  descr      TEXT NOT NULL DEFAULT '',
  logo       TEXT,                        -- kunci KV gambar (img/<id>/logo)
  gallery    TEXT NOT NULL DEFAULT '[]',  -- JSON array kunci KV
  links      TEXT NOT NULL DEFAULT '{}',  -- JSON {web,wa,ig,tt,shop,yt}
  video      TEXT NOT NULL DEFAULT '',
  voucher    TEXT NOT NULL DEFAULT '',
  lokasi     TEXT NOT NULL DEFAULT '',
  kontak     TEXT NOT NULL DEFAULT '',    -- PRIVAT: hanya admin
  color      TEXT NOT NULL DEFAULT '#4dabf7',
  status     TEXT NOT NULL DEFAULT 'wait' CHECK (status IN ('wait','ok','no')),
  pay        TEXT NOT NULL DEFAULT 'unpaid' CHECK (pay IN ('unpaid','paid')),
  hidden     INTEGER NOT NULL DEFAULT 0,
  price      INTEGER NOT NULL,            -- harga/piksel saat pesan
  total      INTEGER NOT NULL,
  reason     TEXT NOT NULL DEFAULT '',
  t          INTEGER NOT NULL,            -- waktu pesan (ms)
  paid_at    INTEGER,
  acc_at     INTEGER,
  updated_at INTEGER NOT NULL,
  ip_hash    TEXT NOT NULL DEFAULT ''     -- PRIVAT: hash IP (anti-spam), bukan IP asli
);
CREATE INDEX IF NOT EXISTS idx_blocks_status ON blocks(status, hidden);
CREATE INDEX IF NOT EXISTS idx_blocks_xy ON blocks(x, y);

CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  t INTEGER NOT NULL, type TEXT NOT NULL, text TEXT NOT NULL, actor TEXT NOT NULL DEFAULT 'system'
);
CREATE INDEX IF NOT EXISTS idx_audit_t ON audit(t DESC);

CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, reset INTEGER NOT NULL);
