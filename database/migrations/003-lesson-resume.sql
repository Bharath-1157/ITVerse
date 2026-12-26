CREATE TABLE lesson_resume (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  opened_at TEXT NOT NULL
) STRICT;
