ALTER TABLE members ADD COLUMN role TEXT NOT NULL DEFAULT 'student';
--> statement-breakpoint
CREATE TABLE revisions(item TEXT, version INTEGER, saved INTEGER NOT NULL, body TEXT NOT NULL, PRIMARY KEY(item,version));
--> statement-breakpoint
CREATE TABLE activity(seq INTEGER PRIMARY KEY, stamp INTEGER NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL, target TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE ordering(kind TEXT PRIMARY KEY, ids TEXT NOT NULL);
