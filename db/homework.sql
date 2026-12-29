CREATE TABLE IF NOT EXISTS homework (id TEXT PRIMARY KEY, class TEXT NOT NULL, subject TEXT NOT NULL, title TEXT NOT NULL, details TEXT NOT NULL DEFAULT '', due_at TEXT NOT NULL, file_key TEXT, file_name TEXT, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
CREATE INDEX IF NOT EXISTS idx_homework_class ON homework(class, due_at);
