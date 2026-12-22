CREATE TABLE IF NOT EXISTS cloze_results (
 member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
 task TEXT NOT NULL,
 placement TEXT NOT NULL,
 points INTEGER NOT NULL,
 PRIMARY KEY(member_id,task)
);
