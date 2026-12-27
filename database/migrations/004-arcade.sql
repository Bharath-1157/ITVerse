CREATE TABLE arcade_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_id TEXT NOT NULL,
  state TEXT NOT NULL CHECK (json_valid(state)),
  PRIMARY KEY (user_id, game_id)
) STRICT;

CREATE TABLE arcade_activity (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_id TEXT NOT NULL,
  day TEXT NOT NULL,
  PRIMARY KEY (user_id, game_id, day)
) STRICT;

CREATE TABLE arcade_preferences (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('traditional', 'arcade', 'combined')),
  public INTEGER NOT NULL CHECK (public IN (0, 1)),
  alias TEXT NOT NULL UNIQUE
) STRICT;
