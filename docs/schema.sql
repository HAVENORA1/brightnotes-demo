-- BrightNotes — Reference Cloudflare D1 (SQLite) Schema
-- NOTE: The current demo persists locally in browser localStorage + IndexedDB.
-- Run this schema against Cloudflare D1 when migrating to production.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  exam_target TEXT DEFAULT '',
  role TEXT NOT NULL CHECK (role IN ('student', 'admin')) DEFAULT 'student',
  password_hash TEXT NOT NULL, -- Store Argon2id/scrypt/PBKDF2 hashes ONLY on server
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  subject TEXT NOT NULL,
  exam_level TEXT NOT NULL,
  short_description TEXT NOT NULL,
  description TEXT NOT NULL,
  price_inr INTEGER NOT NULL CHECK (price_inr >= 0),
  mrp_inr INTEGER NOT NULL CHECK (mrp_inr >= 0),
  pages INTEGER NOT NULL DEFAULT 1,
  file_size_bytes INTEGER NOT NULL DEFAULT 0,
  language TEXT NOT NULL DEFAULT 'English',
  edition TEXT NOT NULL DEFAULT '2026-27',
  author TEXT NOT NULL,
  r2_private_key TEXT NOT NULL,      -- Private R2 bucket key (NEVER exposed directly)
  r2_sample_key TEXT,                -- Optional watermarked preview PDF in R2
  is_featured INTEGER NOT NULL DEFAULT 0,
  is_popular INTEGER NOT NULL DEFAULT 0,
  is_enabled INTEGER NOT NULL DEFAULT 1,
  sales_count INTEGER NOT NULL DEFAULT 0,
  rating REAL NOT NULL DEFAULT 4.8,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id),
  note_id TEXT NOT NULL REFERENCES notes(id),
  amount_inr INTEGER NOT NULL,
  payment_provider TEXT NOT NULL CHECK (payment_provider IN ('demo_upi_manual', 'upi_manual', 'razorpay')),
  razorpay_order_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  student_id TEXT NOT NULL REFERENCES users(id),
  note_id TEXT NOT NULL REFERENCES notes(id),
  amount_inr INTEGER NOT NULL,
  transaction_id TEXT NOT NULL,
  razorpay_payment_id TEXT,
  screenshot_r2_key TEXT,            -- Private R2 object key for payment proof
  contact_phone TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  student_note TEXT DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  rejection_reason TEXT,
  submitted_at TEXT NOT NULL,
  verified_at TEXT,
  verified_by TEXT REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS entitlements (
  student_id TEXT NOT NULL REFERENCES users(id),
  note_id TEXT NOT NULL REFERENCES notes(id),
  order_id TEXT NOT NULL REFERENCES orders(id),
  unlocked_at TEXT NOT NULL,
  PRIMARY KEY (student_id, note_id)
);

CREATE TABLE IF NOT EXISTS download_logs (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id),
  note_id TEXT NOT NULL REFERENCES notes(id),
  file_version TEXT NOT NULL DEFAULT '1.0',
  file_size_bytes INTEGER NOT NULL DEFAULT 0,
  downloaded_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_student ON orders(student_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_downloads_student ON download_logs(student_id);
