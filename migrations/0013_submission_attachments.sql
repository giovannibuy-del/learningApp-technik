CREATE TABLE IF NOT EXISTS submission_files (
 submission_id TEXT PRIMARY KEY REFERENCES submissions(id) ON DELETE CASCADE,
 filename TEXT NOT NULL,
 preview TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS submission_parts (
 submission_id TEXT NOT NULL REFERENCES submission_files(submission_id) ON DELETE CASCADE,
 part INTEGER NOT NULL,
 data TEXT NOT NULL,
 PRIMARY KEY(submission_id,part)
);
