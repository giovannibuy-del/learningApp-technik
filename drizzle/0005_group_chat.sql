CREATE TABLE IF NOT EXISTS group_chat_messages (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL REFERENCES learning_groups(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  recipient_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  sent_at INTEGER NOT NULL,
  read_at INTEGER
);
CREATE INDEX IF NOT EXISTS group_chat_recipient ON group_chat_messages(group_id,recipient_id,sender_id,sent_at);
CREATE INDEX IF NOT EXISTS group_chat_sender ON group_chat_messages(sender_id);
