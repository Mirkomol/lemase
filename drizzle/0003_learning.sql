CREATE TABLE quiz_scores (
 member TEXT NOT NULL,
 lesson TEXT NOT NULL,
 best INTEGER NOT NULL CHECK(best BETWEEN 0 AND 3),
 earned INTEGER,
 serial TEXT UNIQUE,
 PRIMARY KEY(member,lesson)
);
