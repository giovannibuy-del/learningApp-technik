CREATE TABLE feedback_reads (
  member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  feedback_id TEXT NOT NULL REFERENCES feedback_messages(id) ON DELETE CASCADE,
  PRIMARY KEY(member_id,feedback_id)
);
