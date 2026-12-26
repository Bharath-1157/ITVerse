CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE CHECK (length(email) BETWEEN 3 AND 254),
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
  password_scheme TEXT NOT NULL,
  password_salt BLOB NOT NULL,
  password_digest BLOB NOT NULL,
  goal TEXT
) STRICT;

CREATE TABLE sessions (
  token_digest BLOB PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
) STRICT;

CREATE INDEX sessions_user_index ON sessions(user_id);
CREATE INDEX sessions_expiration_index ON sessions(expires_at);

CREATE TABLE lesson_completions (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  completed_at TEXT NOT NULL,
  PRIMARY KEY (user_id, lesson_id)
) STRICT;

CREATE TABLE bookmarks (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  PRIMARY KEY (user_id, lesson_id)
) STRICT;

CREATE TABLE notes (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 4000),
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, lesson_id)
) STRICT;

CREATE TABLE attempts (
  id INTEGER PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  max_score INTEGER NOT NULL CHECK (max_score > 0 AND score BETWEEN 0 AND max_score),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'advanced', 'interview')),
  skill TEXT NOT NULL,
  revision TEXT NOT NULL,
  created_at TEXT NOT NULL
) STRICT;

CREATE INDEX attempts_user_index ON attempts(user_id, id DESC);

CREATE TABLE auth_attempts (
  key_digest BLOB PRIMARY KEY,
  attempts INTEGER NOT NULL CHECK (attempts > 0),
  expires_at INTEGER NOT NULL
) STRICT;

CREATE INDEX auth_attempts_expiration_index ON auth_attempts(expires_at);
