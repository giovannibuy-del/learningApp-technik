CREATE TABLE feedback_messages (
  id TEXT PRIMARY KEY,
  sender_id TEXT REFERENCES members(id) ON DELETE SET NULL,
  group_id TEXT REFERENCES learning_groups(id) ON DELETE SET NULL,
  category TEXT NOT NULL CHECK (category IN ('content','milo','layout','general')),
  topic_title TEXT,
  chapter_title TEXT,
  comment TEXT NOT NULL,
  sent_at INTEGER NOT NULL
);
CREATE INDEX feedback_inbox ON feedback_messages(category,group_id,sent_at,id);
