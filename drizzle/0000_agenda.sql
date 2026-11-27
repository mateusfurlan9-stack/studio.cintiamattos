CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE schedule_entries (
  id TEXT PRIMARY KEY NOT NULL, date TEXT NOT NULL, start INTEGER NOT NULL, end INTEGER NOT NULL,
  kind TEXT NOT NULL DEFAULT 'block' CHECK (kind IN ('block','appointment')),
  note TEXT NOT NULL DEFAULT '', client TEXT NOT NULL DEFAULT '', active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'confirmed', services TEXT NOT NULL DEFAULT '[]',
  total INTEGER NOT NULL DEFAULT 0, client_phone TEXT NOT NULL DEFAULT '',
  CHECK (start >= 0 AND end <= 1440 AND start < end)
);
--> statement-breakpoint
CREATE INDEX schedule_date_active ON schedule_entries(date, active);
--> statement-breakpoint
CREATE INDEX schedule_client_phone ON schedule_entries(client_phone);
--> statement-breakpoint
CREATE TABLE customer_blocks (phone TEXT PRIMARY KEY NOT NULL, blocked INTEGER NOT NULL, updated_at TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE opening_overrides (date TEXT PRIMARY KEY NOT NULL, start INTEGER NOT NULL, end INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE payments (id TEXT PRIMARY KEY NOT NULL, entry_id TEXT NOT NULL, amount INTEGER NOT NULL CHECK (amount != 0 AND amount BETWEEN -100000000 AND 100000000), kind TEXT NOT NULL CHECK (kind IN ('deposit','balance','refund')), paid_on TEXT NOT NULL, created_at TEXT NOT NULL, CHECK ((kind='refund' AND amount<0) OR (kind!='refund' AND amount>0)));
--> statement-breakpoint
CREATE INDEX payments_entry ON payments(entry_id);
--> statement-breakpoint
CREATE INDEX payments_date ON payments(paid_on);
