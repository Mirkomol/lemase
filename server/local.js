// Standalone development backend. Never trust identity headers outside Sites.
import { DatabaseSync } from "node:sqlite";
import {
  createHash,
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { readFileSync, mkdirSync } from "node:fs";
import { readFile, writeFile, unlink } from "node:fs/promises";
import { resolve } from "node:path";
import { handle, body, requireOk } from "./api.js";
const digest = (v) => createHash("sha256").update(v).digest("hex");
const hash = (pw, salt) =>
  promisify(scrypt)(pw, salt, 64, {
    N: 32768,
    r: 8,
    p: 3,
    maxmem: 64 * 1024 * 1024,
  });
export function localBackend(
  folder = process.env.LEMASE_DATA || resolve("../.lemase-data"),
) {
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const sql = new DatabaseSync(resolve(folder, "data.sqlite"));
  sql.exec(
    "PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS migrations(name TEXT PRIMARY KEY);",
  );
  if (!sql.prepare("SELECT 1 FROM migrations WHERE name=?").get("0000")) {
    sql.exec(
      "BEGIN;" +
        readFileSync(resolve("drizzle/0000_lemase.sql"), "utf8") +
        "INSERT INTO migrations VALUES('0000'); COMMIT;",
    );
  }
  if (!sql.prepare("SELECT 1 FROM migrations WHERE name=?").get("0001")) {
    sql.exec(
      "BEGIN;" +
        readFileSync(resolve("drizzle/0001_shop.sql"), "utf8") +
        "INSERT INTO migrations VALUES('0001'); COMMIT;",
    );
  }
  if (!sql.prepare("SELECT 1 FROM migrations WHERE name='0002'").get())
    sql.exec(
      "BEGIN;" +
        readFileSync(resolve("drizzle/0002_studio.sql"), "utf8") +
        "INSERT INTO migrations VALUES('0002'); COMMIT;",
    );
  if (!sql.prepare("SELECT 1 FROM migrations WHERE name='0003'").get())
    sql.exec(
      "BEGIN;" +
        readFileSync(resolve("drizzle/0003_learning.sql"), "utf8") +
        "INSERT INTO migrations VALUES('0003'); COMMIT;",
    );
  sql.exec(`CREATE TABLE IF NOT EXISTS accounts(id TEXT PRIMARY KEY,email TEXT UNIQUE, salt TEXT, password BLOB, admin INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, account TEXT, expires INTEGER);`);
  const env = {
    LOCAL: true,
    DB: {
      prepare(query) {
        const statement = sql.prepare(query);
        function bind(...values) {
          return {
            first: () => statement.get(...values),
            all: () => ({ results: statement.all(...values) }),
            run: () => ({ meta: statement.run(...values) }),
          };
        }
        return { ...bind(), bind };
      },
    },
    BUCKET: {
      get: async (key) => ({ body: await readFile(resolve(folder, key)) }),
      put: (k, v) => writeFile(resolve(folder, k), new Uint8Array(v)),
      delete: (k) => unlink(resolve(folder, k)),
    },
  };
  const limits = new Map();
  let nextSweep = 0;
  let activeHashes = 0;
  async function authenticate(req, ip) {
    const token = digest(
      req.headers
        .get("Cookie")
        ?.match(/(?:^|;\s*)lemase=([a-f0-9]{64})(?:;|$)/)?.[1] || "",
    );
    const path = new URL(req.url).pathname;
    if (path === "/api/auth" && req.method === "POST") {
      const { action, email: address, password, name } = await body(req);
      function result(cookie) {
        throw Response.json(
          { ok: true },
          {
            headers: {
              "Cache-Control": "no-store",
              "Set-Cookie":
                "lemase=" +
                cookie +
                "; Path=/; HttpOnly; SameSite=Lax" +
                (req.url.startsWith("https:") ? "; Secure" : ""),
            },
          },
        );
      }
      if (action === "logout") {
        sql.prepare("DELETE FROM sessions WHERE token=?").run(token);
        result("; Max-Age=0");
      }
      const now = Date.now(),
        until = now + 7 * 86400000;
      if (now >= nextSweep) {
        nextSweep = now + 60000;
        for (const [key, times] of limits)
          if (times.at(-1) <= now - 60000) limits.delete(key);
      }
      requireOk(limits.has(ip) || limits.size < 10000, "Server band.", 429);
      const attempts = (limits.get(ip) || []).filter((t) => now - t < 60000);
      requireOk(
        attempts.length < 12,
        "Bir daqiqadan so‘ng qayta urinib ko‘ring.",
        429,
      );
      limits.set(ip, [...attempts, now]);
      const email =
        typeof address === "string" ? address.trim().toLowerCase() : "";
      requireOk(
        /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) &&
          email.length <= 200 &&
          typeof password === "string" &&
          password.length >= 10 &&
          password.length <= 128,
        "Email va parolni tekshiring. Parol kamida 10 belgidan iborat bo‘lsin.",
      );
      const account = sql
        .prepare("SELECT * FROM accounts WHERE email=?")
        .get(email);
      const salt = account?.salt ?? randomBytes(16).toString("hex");
      requireOk(activeHashes < 4, "Server band.", 429);
      activeHashes++;
      let pass;
      try {
        pass = await hash(password, salt);
      } finally {
        activeHashes--;
      }
      let id = account?.id;
      if (action === "register") {
        requireOk(
          typeof name === "string" && name.trim() && name.length <= 80,
          "Ismni kiriting.",
        );
        id = randomUUID();
        requireOk(
          sql
            .prepare(
              "INSERT OR IGNORE INTO accounts(id,email,salt,password) VALUES(?,?,?,?)",
            )
            .run(id, email, salt, pass).changes,
          "Bu email band. Hisobga kiring.",
          409,
        );
        sql
          .prepare("INSERT INTO members(id,email,name,joined) VALUES(?,?,?,?)")
          .run(id, email, name.trim(), now);
        sql
          .prepare("DELETE FROM members WHERE id LIKE 'pending:%' AND email=?")
          .run(email);
      } else
        requireOk(
          action === "login" &&
            account &&
            timingSafeEqual(pass, account.password),
          "Email yoki parol noto‘g‘ri.",
          401,
        );
      const cookie = randomBytes(32).toString("hex");
      sql
        .prepare("DELETE FROM sessions WHERE token=? OR expires<=?")
        .run(token, now);
      sql
        .prepare("INSERT INTO sessions VALUES(?,?,?)")
        .run(digest(cookie), id, until);
      result(cookie + "; Max-Age=604800");
    }
    const user = sql
      .prepare(
        "SELECT a.id,a.email,a.admin FROM sessions s JOIN accounts a ON a.id=s.account WHERE token=? AND expires>?",
      )
      .get(token, Date.now());
    return user ? { ...user, local: true } : null;
  }
  return {
    fetch: (req, ip = "local") => handle(req, env, (r) => authenticate(r, ip)),
    close: () => sql.close(),
    promote: (email) =>
      sql
        .prepare("UPDATE accounts SET admin=1 WHERE email=?")
        .run(email.toLowerCase()).changes,
  };
}
export function middleware(server) {
  const local = localBackend();
  server.httpServer?.on("close", local.close);
  server.middlewares.use(async (req, res, next) => {
    if (!req.url.startsWith("/api/")) return next();
    try {
      const url =
        (process.env.LEMASE_ORIGIN ||
          (req.socket.encrypted ? "https" : "http") +
            "://" +
            req.headers.host) + req.url;
      const request = new Request(url, {
        headers: req.headers,
        method: req.method,
        ...(req.method === "GET" || req.method === "HEAD"
          ? {}
          : { body: req, duplex: "half" }),
      });
      const response = await local.fetch(request, req.socket.remoteAddress);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch {
      res.writeHead(400);
      res.end();
    }
  });
}
