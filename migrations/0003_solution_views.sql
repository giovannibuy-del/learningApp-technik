CREATE TABLE IF NOT EXISTS solution_views (
  member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL,
  chapter INTEGER NOT NULL,
  revision TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 1,
  last_viewed_at INTEGER NOT NULL,
  PRIMARY KEY(member_id, topic_id, chapter, revision)
);
CREATE INDEX IF NOT EXISTS solution_views_topic ON solution_views(topic_id);
