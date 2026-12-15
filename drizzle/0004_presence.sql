CREATE TABLE IF NOT EXISTS member_presence (
  member_id TEXT PRIMARY KEY REFERENCES members(id) ON DELETE CASCADE,
  group_id TEXT NOT NULL REFERENCES learning_groups(id) ON DELETE CASCADE,
  seen_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS member_presence_group_seen ON member_presence(group_id, seen_at);
