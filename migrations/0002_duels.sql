CREATE TABLE IF NOT EXISTS duels (
  id TEXT PRIMARY KEY,
  challenger_id TEXT NOT NULL,
  opponent_id TEXT NOT NULL,
  group_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  pair_key TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  data TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS duels_challenger ON duels(challenger_id, created_at);
CREATE INDEX IF NOT EXISTS duels_opponent ON duels(opponent_id, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS duels_open_pair ON duels(pair_key, topic_id)
  WHERE status IN ('pending', 'countdown', 'playing', 'feedback');
