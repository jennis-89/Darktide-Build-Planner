-- Public build list. Run once against the D1 database bound as BUILDS
-- (paste into the database's Console in the Cloudflare dashboard, or:
--   npx wrangler d1 execute darktide-builds --remote --file=schema.sql)
CREATE TABLE IF NOT EXISTS builds (
  id       TEXT PRIMARY KEY,           -- 8-character public code, used in ?l= links
  cls      TEXT NOT NULL,              -- class id: arbites, skitarii, veteran, zealot, ogryn, psyker, hivescum
  b        TEXT NOT NULL,              -- packed build, same format as ?b= links
  t        TEXT NOT NULL,              -- title (required to list)
  d        TEXT NOT NULL DEFAULT '',   -- one-line description
  g        TEXT NOT NULL DEFAULT '',   -- tags, comma separated, up to 3
  w        TEXT NOT NULL DEFAULT '',   -- melee weapon family, read from the build, shown in the list
  key_hash TEXT NOT NULL,              -- SHA-256 of the edit key; the key itself is only ever on the author's device
  ip_hash  TEXT NOT NULL DEFAULT '',   -- salted hash of the network, only used to slow down spam
  created  INTEGER NOT NULL,           -- unix seconds
  updated  INTEGER NOT NULL,
  opens    INTEGER NOT NULL DEFAULT 0, -- views: one per network per day
  up       INTEGER NOT NULL DEFAULT 0, -- always recounted from the votes table
  down     INTEGER NOT NULL DEFAULT 0,
  hidden   INTEGER NOT NULL DEFAULT 0  -- 1 = taken down by the site owner
);
CREATE INDEX IF NOT EXISTS builds_new ON builds (cls, hidden, created DESC);
CREATE INDEX IF NOT EXISTS builds_top ON builds (cls, hidden, up, down);

-- One vote per browser per build (Phase A). Phase B swaps voter for a Discord account id.
CREATE TABLE IF NOT EXISTS votes (
  build   TEXT NOT NULL,
  voter   TEXT NOT NULL,                -- random id the browser keeps
  ip_hash TEXT NOT NULL DEFAULT '',
  v       INTEGER NOT NULL,             -- 1 or -1
  at      INTEGER NOT NULL,
  PRIMARY KEY (build, voter)
);
CREATE INDEX IF NOT EXISTS votes_ip ON votes (build, ip_hash);

-- Every listing ever made, kept after unlisting, so the daily limit can't be dodged by deleting.
CREATE TABLE IF NOT EXISTS listings (ip_hash TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS listings_ip ON listings (ip_hash, at);

-- One view per build per network per day.
CREATE TABLE IF NOT EXISTS views (build TEXT NOT NULL, ip_hash TEXT NOT NULL, day INTEGER NOT NULL, PRIMARY KEY (build, ip_hash, day));
