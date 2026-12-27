import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { mkdirSync, openSync, closeSync, readFileSync, readdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { promisify } from 'node:util';

export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

const AUTH_WINDOW_MS = 15 * 60 * 1000;
const PASSWORD_SCHEME = 'scrypt-v1';
const SCRYPT = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 ** 2 };
const DUMMY_SALT = randomBytes(16);
const DUMMY_DIGEST = randomBytes(64);
const migrationsDirectory = new URL('../database/migrations/', import.meta.url);
const deriveKey = promisify(scrypt);

function digest(value) {
  return createHash('sha256').update(value).digest();
}

function transaction(database, mode, work) {
  database.exec(mode);
  try {
    const result = work();
    database.exec('COMMIT');
    return result;
  } catch (error) {
    database.exec('ROLLBACK');
    throw error;
  }
}

function migrate(database) {
  const migrations = readdirSync(migrationsDirectory)
    .filter((name) => /^\d{3}-[\w-]+\.sql$/.test(name))
    .sort();
  for (const [index, name] of migrations.entries()) {
    if (Number(name.slice(0, 3)) !== index + 1) {
      throw new Error(`Expected migration ${index + 1} before ${name}`);
    }
  }

  transaction(database, 'BEGIN IMMEDIATE', () => {
    const { user_version: version } = database.prepare('PRAGMA user_version').get();
    if (version > migrations.length) {
      throw new Error('This database was created by a newer version of ITVerse');
    }
    for (const [index, name] of migrations.entries()) {
      if (index < version) continue;
      database.exec(readFileSync(new URL(name, migrationsDirectory), 'utf8'));
      database.exec(`PRAGMA user_version = ${index + 1}`);
    }
  });
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function isSessionToken(token) {
  return typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token);
}

function validPasswordInput(password) {
  return typeof password === 'string' && password.length > 0 && Buffer.byteLength(password) <= 1024;
}

export function openStore(filename) {
  if (filename !== ':memory:') {
    mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
    closeSync(openSync(filename, 'a', 0o600));
  }
  const database = new DatabaseSync(filename);
  try {
    database.exec('PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
    migrate(database);
    return prepareStore(database);
  } catch (error) {
    database.close();
    throw error;
  }
}

function prepareStore(database) {
  const createAppSecret = database.prepare(`
    INSERT INTO app_secrets VALUES (?, ?) ON CONFLICT (name) DO NOTHING
  `);
  const readAppSecret = database.prepare('SELECT secret FROM app_secrets WHERE name = ?');
  const insertUser = database.prepare(`
    INSERT INTO users (id, email, name, password_scheme, password_salt, password_digest)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT (email) DO NOTHING
  `);
  const findCredentials = database.prepare(`
    SELECT id, email, name, password_scheme, password_salt, password_digest
    FROM users WHERE email = ?
  `);
  const insertSession = database.prepare('INSERT INTO sessions VALUES (?, ?, ?)');
  const purgeSessions = database.prepare('DELETE FROM sessions WHERE expires_at <= ?');
  const findSession = database.prepare(`
    SELECT users.id, users.email, users.name FROM sessions
    JOIN users ON sessions.user_id = users.id
    WHERE sessions.token_digest = ? AND sessions.expires_at > ?
  `);
  const deleteSession = database.prepare('DELETE FROM sessions WHERE token_digest = ?');
  const purgeAuthAttempts = database.prepare('DELETE FROM auth_attempts WHERE expires_at <= ?');
  const incrementAuthAttempts = database.prepare(`
    INSERT INTO auth_attempts VALUES (?, 1, ?)
    ON CONFLICT (key_digest) DO UPDATE SET
      attempts = CASE WHEN expires_at <= ? THEN 1 ELSE min(attempts + 1, 1000) END,
      expires_at = CASE WHEN expires_at <= ? THEN excluded.expires_at ELSE expires_at END
    RETURNING attempts
  `);
  const readGoal = database.prepare('SELECT goal FROM users WHERE id = ?');
  const readResume = database.prepare('SELECT lesson_id, opened_at FROM lesson_resume WHERE user_id = ?');
  const recordResume = database.prepare(`
    INSERT INTO lesson_resume (user_id, lesson_id, opened_at) VALUES (?, ?, ?)
    ON CONFLICT (user_id) DO UPDATE SET lesson_id = excluded.lesson_id, opened_at = excluded.opened_at
    WHERE lesson_resume.lesson_id <> excluded.lesson_id
  `);
  const countAttempts = database.prepare('SELECT COUNT(*) AS total FROM attempts WHERE user_id = ?');
  const readCompletions = database.prepare(`
    SELECT lesson_id, completed_at FROM lesson_completions WHERE user_id = ? ORDER BY completed_at DESC
  `);
  const readBookmarks = database.prepare('SELECT lesson_id FROM bookmarks WHERE user_id = ? ORDER BY lesson_id');
  const readNotes = database.prepare('SELECT lesson_id, body FROM notes WHERE user_id = ?');
  const readAttempts = database.prepare(`
    SELECT lesson_id AS lessonId, score, max_score AS maxScore, difficulty, skill, revision, created_at AS createdAt
    FROM attempts WHERE user_id = ? ORDER BY id DESC LIMIT 100
  `);
  const updateGoal = database.prepare('UPDATE users SET goal = ? WHERE id = ?');
  const insertCompletion = database.prepare(`
    INSERT INTO lesson_completions VALUES (?, ?, ?) ON CONFLICT (user_id, lesson_id) DO NOTHING
  `);
  const deleteBookmark = database.prepare('DELETE FROM bookmarks WHERE user_id = ? AND lesson_id = ?');
  const insertBookmark = database.prepare('INSERT INTO bookmarks VALUES (?, ?)');
  const deleteNote = database.prepare('DELETE FROM notes WHERE user_id = ? AND lesson_id = ?');
  const upsertNote = database.prepare(`
    INSERT INTO notes VALUES (?, ?, ?, ?) ON CONFLICT (user_id, lesson_id) DO UPDATE SET
      body = excluded.body, updated_at = excluded.updated_at
  `);
  const insertAttempt = database.prepare(`
    INSERT INTO attempts (user_id, lesson_id, score, max_score, difficulty, skill, revision, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const readArcadeProgress = database.prepare('SELECT game_id AS gameId, state FROM arcade_progress WHERE user_id = ?');
  const readArcadeState = database.prepare('SELECT state FROM arcade_progress WHERE user_id = ? AND game_id = ?');
  const upsertArcadeState = database.prepare(`
    INSERT INTO arcade_progress VALUES (?, ?, ?)
    ON CONFLICT (user_id, game_id) DO UPDATE SET state = excluded.state
  `);
  const readArcadeActivity = database.prepare('SELECT game_id AS gameId, day FROM arcade_activity WHERE user_id = ?');
  const insertArcadeActivity = database.prepare('INSERT INTO arcade_activity VALUES (?, ?, ?) ON CONFLICT DO NOTHING');
  const readArcadePreferences = database.prepare('SELECT mode, public, alias FROM arcade_preferences WHERE user_id = ?');
  const upsertArcadePreferences = database.prepare(`
    INSERT INTO arcade_preferences VALUES (?, coalesce(?, 'combined'), coalesce(?, 0), ?)
    ON CONFLICT (user_id) DO UPDATE SET mode = coalesce(?, arcade_preferences.mode),
      public = coalesce(?, arcade_preferences.public)
  `);
  const readArcadeRankings = database.prepare(`
    WITH active_missions AS (SELECT key AS game_id, value AS revision FROM json_each(?))
    SELECT alias, SUM(json_extract(state, '$.xp')) AS xp
    FROM arcade_preferences JOIN arcade_progress USING (user_id) JOIN active_missions USING (game_id)
    WHERE public = 1 AND json_extract(state, '$.revision') = revision
    GROUP BY user_id HAVING xp > 0 ORDER BY xp DESC, alias LIMIT 20
  `);
  const deleteUser = database.prepare('DELETE FROM users WHERE id = ?');
  let lastAuthPurge = 0;

  return {
    getCsrfKey() {
      const existing = readAppSecret.get('csrf-v1');
      if (existing) return Buffer.from(existing.secret);
      createAppSecret.run('csrf-v1', randomBytes(32));
      return Buffer.from(readAppSecret.get('csrf-v1').secret);
    },

    async register(email, password, name) {
      if (!validPasswordInput(password)) throw new TypeError('Invalid password length');
      const salt = randomBytes(16);
      const passwordDigest = await deriveKey(password, salt, 64, SCRYPT);
      const user = { id: randomUUID(), email: normalizeEmail(email), name: name.trim() };
      const result = insertUser.run(user.id, user.email, user.name, PASSWORD_SCHEME, salt, passwordDigest);
      return result.changes ? user : null;
    },

    async authenticate(email, password) {
      if (!validPasswordInput(password)) return null;
      const user = findCredentials.get(normalizeEmail(email));
      const recognizedScheme = user?.password_scheme === PASSWORD_SCHEME;
      const salt = recognizedScheme ? user.password_salt : DUMMY_SALT;
      const expected = recognizedScheme ? user.password_digest : DUMMY_DIGEST;
      const candidate = await deriveKey(password, salt, 64, SCRYPT);
      if (!timingSafeEqual(candidate, expected) || !recognizedScheme) return null;
      return { id: user.id, email: user.email, name: user.name };
    },

    createSession(userId) {
      const now = Date.now();
      const token = randomBytes(32).toString('base64url');
      purgeSessions.run(now);
      insertSession.run(digest(token), userId, now + SESSION_MAX_AGE_SECONDS * 1000);
      return token;
    },

    getSession(token) {
      if (!isSessionToken(token)) return null;
      const user = findSession.get(digest(token), Date.now());
      return user ? { ...user } : null;
    },

    endSession(token) {
      if (isSessionToken(token)) deleteSession.run(digest(token));
    },

    allowAuthAttempt(key, limit = 10) {
      const now = Date.now();
      if (now - lastAuthPurge >= 60 * 1000) {
        purgeAuthAttempts.run(now);
        lastAuthPurge = now;
      }
      const { attempts } = incrementAuthAttempts.get(digest(key), now + AUTH_WINDOW_MS, now, now);
      return attempts <= limit;
    },

    getLearning(userId) {
      return transaction(database, 'BEGIN', () => {
        const completions = readCompletions.all(userId);
        return {
          goal: readGoal.get(userId)?.goal ?? null,
          resumeLessonId: readResume.get(userId)?.lesson_id ?? null,
          attemptCount: countAttempts.get(userId).total,
          completed: completions.map(({ lesson_id }) => lesson_id),
          completedAt: Object.fromEntries(completions.map(({ lesson_id, completed_at }) => [lesson_id, completed_at])),
          bookmarks: readBookmarks.all(userId).map(({ lesson_id }) => lesson_id),
          notes: Object.fromEntries(readNotes.all(userId).map(({ lesson_id, body }) => [lesson_id, body])),
          attempts: readAttempts.all(userId).map((attempt) => ({ ...attempt })),
        };
      });
    },

    setGoal(userId, goal) {
      updateGoal.run(goal, userId);
    },

    recordLessonOpen(userId, lessonId) {
      recordResume.run(userId, lessonId, new Date().toISOString());
    },

    completeLesson(userId, lessonId) {
      insertCompletion.run(userId, lessonId, new Date().toISOString());
    },

    toggleBookmark(userId, lessonId) {
      return transaction(database, 'BEGIN IMMEDIATE', () => {
        if (deleteBookmark.run(userId, lessonId).changes) return false;
        insertBookmark.run(userId, lessonId);
        return true;
      });
    },

    saveNote(userId, lessonId, body) {
      const text = body.trim();
      if (text) upsertNote.run(userId, lessonId, text, new Date().toISOString());
      else deleteNote.run(userId, lessonId);
    },

    saveAttempt(userId, { lessonId, score, maxScore, difficulty, skill, revision = '1' }) {
      insertAttempt.run(userId, lessonId, score, maxScore, difficulty, skill, String(revision), new Date().toISOString());
    },

    getArcade(userId) {
      return transaction(database, 'BEGIN', () => ({
        progress: readArcadeProgress.all(userId).map(({ gameId, state }) => ({ gameId, state: JSON.parse(state) })),
        activity: readArcadeActivity.all(userId),
        preferences: readArcadePreferences.get(userId),
      }));
    },

    updateArcade(userId, gameId, day, update) {
      return transaction(database, 'BEGIN IMMEDIATE', () => {
        const prior = readArcadeState.get(userId, gameId)?.state;
        const result = update(prior ? JSON.parse(prior) : null);
        if (!result) return null;
        upsertArcadeState.run(userId, gameId, JSON.stringify(result.state));
        if (result.activity) insertArcadeActivity.run(userId, gameId, day);
        return result;
      });
    },

    setArcadePreferences(userId, { mode = null, publicRank = null }) {
      const alias = 'Player ' + randomBytes(7).toString('hex').toUpperCase();
      const visible = publicRank === null ? null : Number(publicRank);
      upsertArcadePreferences.run(userId, mode, visible, alias, mode, visible);
    },

    getArcadeRankings(revisions) {
      return readArcadeRankings.all(JSON.stringify(revisions));
    },

    deleteAccount(userId) {
      deleteUser.run(userId);
    },

    close() {
      database.close();
    },
  };
}
