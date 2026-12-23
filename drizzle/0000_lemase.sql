CREATE TABLE members (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT '{}',
  joined INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE materials (
  id TEXT PRIMARY KEY,
  version INTEGER NOT NULL,
  updated INTEGER NOT NULL,
  body TEXT
);
--> statement-breakpoint
CREATE TABLE media (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  created INTEGER NOT NULL
);
