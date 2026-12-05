-- Community builds, accounts and moderation. Run once against the D1 database bound as BUILDS
-- (paste into the database's Console in the Cloudflare dashboard, or:
--   npx wrangler d1 execute darktide-builds --remote --file=schema.sql)

-- Accounts. Made the first time someone logs in with Discord.
CREATE TABLE IF NOT EXISTS users (
  uid          TEXT PRIMARY KEY,            -- public 8-character id, used in profile links
  discord_id   TEXT NOT NULL UNIQUE,        -- private: never sent to other players
  name         TEXT NOT NULL,               -- chosen site name, unique
  name_key     TEXT NOT NULL UNIQUE,        -- name lower-cased without spaces/dots/dashes, for uniqueness
  name_mode    TEXT NOT NULL DEFAULT 'custom', -- custom | discord | anon : what other players see
  discord_name TEXT NOT NULL DEFAULT '',    -- Discord display name, refreshed at each login
  avatar       TEXT NOT NULL DEFAULT '',    -- Discord avatar hash; served through /api/avatar/<uid>
  show_avatar  INTEGER NOT NULL DEFAULT 0,  -- off by default
  role         TEXT NOT NULL DEFAULT 'user',-- user | mod | owner (owner comes from OWNER_DISCORD_ID)
  banned       INTEGER NOT NULL DEFAULT 0,  -- 1 = can't save builds; can still browse and use the planner
  ban_reason   TEXT NOT NULL DEFAULT '',
  name_locked  INTEGER NOT NULL DEFAULT 0,  -- 1 = name, name mode and avatar can't be changed (set by a ban or a name reset)
  dname_key    TEXT NOT NULL DEFAULT '',    -- Discord name lower-cased without separators, so it can't copy another player's name
  dname_ok     INTEGER NOT NULL DEFAULT 0,  -- 1 = the Discord name may be shown (not reserved, nobody else's name)
  sess         INTEGER NOT NULL DEFAULT 1,  -- bumped to log out every device
  created      INTEGER NOT NULL,
  seen         INTEGER NOT NULL
);

-- Bans are also kept against the Discord account, so deleting the account and logging in again doesn't lift them.
CREATE TABLE IF NOT EXISTS bans (discord_id TEXT PRIMARY KEY, reason TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL);

-- Builds saved to an account. Public ones are listed on the class pages; private ones only their owner sees.
CREATE TABLE IF NOT EXISTS builds (
  id        TEXT PRIMARY KEY,              -- 8-character code, used in ?l= links
  owner     TEXT NOT NULL,                 -- users.uid
  cls       TEXT NOT NULL,                 -- arbites, skitarii, veteran, zealot, ogryn, psyker, hivescum, novitiate
  b         TEXT NOT NULL,                 -- packed build, same format as ?b= links
  t         TEXT NOT NULL,                 -- title
  d         TEXT NOT NULL DEFAULT '',      -- one-line description
  g         TEXT NOT NULL DEFAULT '',      -- tags, comma separated, up to 3
  w         TEXT NOT NULL DEFAULT '',      -- melee weapon family, read from the build
  vis       TEXT NOT NULL DEFAULT 'public',-- public | private
  created   INTEGER NOT NULL,
  updated   INTEGER NOT NULL,
  opens     INTEGER NOT NULL DEFAULT 0,    -- views: one per network per day
  up        INTEGER NOT NULL DEFAULT 0,    -- always recounted from votes
  down      INTEGER NOT NULL DEFAULT 0,
  hidden    INTEGER NOT NULL DEFAULT 0,    -- 1 = hidden by a moderator or the owner of the site
  delete_at INTEGER,                       -- set when a moderator deletes: gone for good after this time unless cancelled
  checked   INTEGER,                       -- when the author last marked the build as re-checked for a newer patch (the build and "updated" unchanged)
  verdict   TEXT,                          -- the planner's one-line result when the build was saved, as JSON {p: data patch, t: sentence, c: conditions}; kept, no longer shown in link previews
  pic       TEXT                           -- the build's own picture: key <id>-<16 hex>, files <key>-1280.jpg and <key>-320.jpg in the R2 bucket bound as PICS
);
-- A database made before 3 Dec 2026 has neither "checked" nor "verdict". Add both once (the site runs without them until then):
--   ALTER TABLE builds ADD COLUMN checked INTEGER;
--   ALTER TABLE builds ADD COLUMN verdict TEXT;
-- A database made before Dec 2026 has no "pic" column or picture tables. Add them once (the site runs without pictures until
-- then, and also until the R2 bucket is bound as PICS):
--   ALTER TABLE builds ADD COLUMN pic TEXT;
--   then run the two CREATE TABLE / CREATE INDEX statements for pic_uploads and pic_blocks below.
CREATE INDEX IF NOT EXISTS builds_list  ON builds (cls, vis, hidden, created DESC);
CREATE INDEX IF NOT EXISTS builds_owner ON builds (owner, updated DESC);
CREATE INDEX IF NOT EXISTS builds_purge ON builds (delete_at);

-- One vote per browser per build; no login needed. A few voters per network are allowed.
CREATE TABLE IF NOT EXISTS votes (
  build   TEXT NOT NULL,
  voter   TEXT NOT NULL,
  ip_hash TEXT NOT NULL DEFAULT '',
  v       INTEGER NOT NULL,
  at      INTEGER NOT NULL,
  PRIMARY KEY (build, voter)
);
CREATE INDEX IF NOT EXISTS votes_ip ON votes (build, ip_hash);

-- One view per build per network per day.
CREATE TABLE IF NOT EXISTS views (build TEXT NOT NULL, ip_hash TEXT NOT NULL, day INTEGER NOT NULL, PRIMARY KEY (build, ip_hash, day));

-- Every save, kept after deleting, so daily limits can't be dodged.
CREATE TABLE IF NOT EXISTS saves (who TEXT NOT NULL, at INTEGER NOT NULL); -- who = 'd:' + Discord id, so deleting an account doesn't reset it
CREATE INDEX IF NOT EXISTS saves_who ON saves (who, at);

-- Reports from players (no login needed).
CREATE TABLE IF NOT EXISTS reports (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  kind       TEXT NOT NULL,               -- build | user
  target     TEXT NOT NULL,               -- build id or user uid
  reason     TEXT NOT NULL,               -- offensive | spam | impersonation | broken | other
  note       TEXT NOT NULL DEFAULT '',
  ip_hash    TEXT NOT NULL DEFAULT '',
  at         INTEGER NOT NULL,
  status     TEXT NOT NULL DEFAULT 'open',-- open | done
  handled_by TEXT NOT NULL DEFAULT '',
  handled_at INTEGER
);
CREATE INDEX IF NOT EXISTS reports_open ON reports (status, at DESC);
CREATE INDEX IF NOT EXISTS reports_ip ON reports (ip_hash, at);

-- Every moderation action: who did what, when and why. Nobody can edit or delete entries through the site.
CREATE TABLE IF NOT EXISTS mod_log (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  at     INTEGER NOT NULL,
  actor  TEXT NOT NULL,                   -- users.uid
  actor_name TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  label  TEXT NOT NULL DEFAULT '',        -- build title or user name at the time
  reason TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS mod_log_at ON mod_log (at DESC);

-- Custom build pictures (Dec 2026). Every picture put up, kept after deleting, so the daily limit (20) can't be dodged.
CREATE TABLE IF NOT EXISTS pic_uploads (who TEXT NOT NULL, at INTEGER NOT NULL); -- who = 'd:' + Discord id
CREATE INDEX IF NOT EXISTS pic_uploads_who ON pic_uploads (who, at);
-- Players a moderator has stopped from adding pictures. Kept against the Discord account, like bans.
CREATE TABLE IF NOT EXISTS pic_blocks (discord_id TEXT PRIMARY KEY, reason TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL, by TEXT NOT NULL DEFAULT '');
