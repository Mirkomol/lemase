CREATE TABLE products (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL,
 description TEXT NOT NULL, image TEXT NOT NULL, price INTEGER NOT NULL,
 stock INTEGER NOT NULL, published INTEGER NOT NULL, version INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE purchases (
 id TEXT PRIMARY KEY, buyer TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL,
 city TEXT NOT NULL, lines TEXT NOT NULL, total INTEGER NOT NULL,
 status TEXT NOT NULL, created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX purchases_buyer ON purchases(buyer,created);
