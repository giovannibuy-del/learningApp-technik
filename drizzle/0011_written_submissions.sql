CREATE TABLE IF NOT EXISTS submissions (
 id TEXT PRIMARY KEY, task TEXT NOT NULL, student TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
 group_id TEXT REFERENCES learning_groups(id) ON DELETE SET NULL, title TEXT NOT NULL,
 prompt TEXT NOT NULL, answer TEXT NOT NULL, maximum INTEGER NOT NULL,
 points INTEGER, graded_by TEXT, admin_locked INTEGER NOT NULL DEFAULT 0,
 created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(student,task),
 CHECK(points BETWEEN 0 AND maximum)
);
CREATE INDEX IF NOT EXISTS group_submissions ON submissions(group_id,created);
