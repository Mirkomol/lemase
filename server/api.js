import { workshops } from "../src/workshops.js";
import { assessmentsEnabled } from "../src/features.js";
import { learning } from "./learning.js";
import { assets } from "../src/partPhotos.js";
import { studio, geometry } from "./studio.js";
import { shop } from "./shop.js";
import { projects } from "../src/projects.js";
import { lessons } from "../src/lessons.js";
import { introductions } from "../src/introductions.js";

const originals = [
  ...projects.map((p) => ({
    ...p,
    ...lessons[p.id],
    photos: assets[p.id],
    kind: "project",
    published: true,
    featured: ["drone", "arm", "car"].includes(p.id),
    filename: p.id + (p.id === "tank" ? ".py" : ".ino"),
    version: 0,
  })),
  ...workshops.map((p) => ({
    ...p,
    kind: "project",
    published: true,
    filename: p.id + (p.id === "booth" ? ".py" : ".ino"),
    version: 0,
  })),
  ...introductions.map((p) => ({
    ...p,
    kind: "intro",
    published: true,
    experiment: p.id,
    version: 0,
  })),
];
const types = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  glb: "model/gltf-binary",
  stl: "model/stl",
  zip: "application/zip",
};
const assetPath = "/api/files/";
const json = (value, status = 200) =>
  Response.json(value, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
export function requireOk(
  ok,
  message = "Ma’lumotlarni tekshiring.",
  status = 400,
) {
  if (!ok) throw json({ error: message }, status);
}
export async function payload(req, max = 200000) {
  const size = req.headers.get("Content-Length");
  requireOk(!size || Number(size) <= max, "Fayl juda katta.", 413);
  if (!req.body) return new ArrayBuffer(0);
  const reader = req.body.getReader(),
    chunks = [];
  let total = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > max) {
        reader.cancel().catch(() => {});
        throw json({ error: "Hajm cheklovdan oshdi." }, 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  if (chunks.length === 1 && chunks[0].buffer.byteLength === total)
    return chunks[0].buffer;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out.buffer;
}
export async function body(req) {
  const text = new TextDecoder().decode(await payload(req));
  try {
    const v = JSON.parse(text);
    if (v && typeof v === "object" && !Array.isArray(v)) return v;
  } catch {}
  throw json({ error: "So‘rov noto‘g‘ri." }, 400);
}
const validName = (v) => typeof v === "string" && v.trim() && v.length <= 80;
const role = (actor, env) =>
  Boolean(
    actor &&
    (actor.local
      ? actor.admin
      : env.OWNER_EMAIL &&
        actor.email.toLowerCase() === env.OWNER_EMAIL.trim().toLowerCase()),
  );
async function catalog(db) {
  const items = new Map(originals.map((p) => [p.id, p]));
  const { results } = await db
    .prepare("SELECT * FROM materials ORDER BY updated")
    .all();
  for (const row of results) {
    if (row.body) {
      const saved = JSON.parse(row.body);
      const original = originals.find(
        (x) => x.id === (saved.template || row.id),
      );
      if (original?.photos && !saved.photosVersion)
        saved.photos = saved.parts.map(
          (part, i) =>
            saved.photos?.[i] ??
            original.photos[
              original.parts.findIndex((r) => r[1] === part[1])
            ] ??
            null,
        );
      items.set(row.id, {
        ...saved,
        version: row.version,
        updated: row.updated,
      });
    } else items.delete(row.id);
  }
  const ranks = new Map();
  for (const row of (await db.prepare("SELECT * FROM ordering").all()).results)
    JSON.parse(row.ids).forEach((id, i) => ranks.set(id, i));
  return [...items.values()].sort(
    (a, b) => (ranks.get(a.id) ?? 1e8) - (ranks.get(b.id) ?? 1e8),
  );
}
function clean(record) {
  const { kind, id } = record;
  const intro = kind === "intro";
  requireOk(intro || kind === "project");
  const seed = originals.find(
    (p) => p.id === id || (p.id === record.template && p.kind === kind),
  );
  const p = { id, kind, published: record.published === true };
  const str = (v, required = false, n = 6000) => {
    requireOk(
      typeof v === "string" && v.length <= n && (!required || v.trim().length),
      "Majburiy maydonlarni to‘ldiring va matn uzunligini tekshiring.",
    );
    return v;
  };
  const num = (n, min, max) => {
    requireOk(
      Number.isInteger(n) && n >= min && n <= max,
      "Son belgilangan oraliqda bo‘lishi kerak.",
    );
    return n;
  };
  const tuples = (key, schema, min = 0) => {
    const list = record[key];
    requireOk(
      Array.isArray(list) && list.length >= min && list.length <= 100,
      "Qatorlar sonini tekshiring.",
    );
    return list.map((row) => {
      requireOk(Array.isArray(row) && row.length === schema.length);
      return schema.map((parse, i) => parse(row[i]));
    });
  };
  const text = (v) => str(v, true, 4000);
  const opt = (v) => str(v, false, 4000);
  const color = (v) => {
    requireOk(/^#[a-f0-9]{6}$/i.test(v));
    return v;
  };
  const file = (key, ext) => {
    if (record[key]) {
      const v = str(record[key], true, 100);
      requireOk(
        /^\/api\/files\/[0-9a-f-]{36}\.[a-z]+$/.test(v) &&
          ext.includes(v.split(".").pop()),
        "Fayl turi mos emas.",
      );
      p[key] = v;
    }
  };
  if (seed && seed.id !== id) p.template = seed.id;
  p.title = str(record.title, true, 120);
  p.board = str(record.board, true, 64);
  p.time = num(record.time, 1, 10000);
  p.code = str(record.code ?? "", false, 80000);
  p.filename = str(record.filename, true, 90);
  requireOk(
    /^[\w-]+\.(ino|py|txt|cpp|js)$/.test(p.filename),
    "Kod fayliga to‘g‘ri nom bering, masalan loyiha.ino",
  );
  file("cover", ["jpg", "png", "webp"]);
  if (intro) {
    for (const key of [
      "project",
      "summary",
      "about",
      "goal",
      "needs",
      "tool",
      "url",
      "run",
      "logic",
      "test",
      "fix",
      "packageUrl",
      "credit",
    ])
      p[key] = str(record[key] ?? "", ["project", "summary"].includes(key));
    if (p.url)
      requireOk(
        /^https:\/\/[^\s]+$/i.test(p.url),
        "Dastur havolasi https:// bilan boshlanishi kerak.",
      );
    p.ink = color(record.ink);
    p.tint = color(record.tint);
    if (seed)
      for (const k of ["file", "artist", "shareAlike", "source"])
        p[k] = seed[k];
    if (p.published) requireOk(p.file || p.cover, "Plata rasmini yuklang.");
    p.experiment = ["arduino", "raspberry", "esp32"].includes(record.experiment)
      ? record.experiment
      : "";
    const percent = (v) => num(v, 0, 100);
    p.parts = tuples("parts", [percent, percent, text, text], 1);
    requireOk(
      Array.isArray(record.setup) &&
        record.setup.length > 0 &&
        record.setup.length <= 50,
    );
    p.setup = record.setup.map(text);
  } else {
    p.level = num(record.level, 0, 2);
    p.view = seed?.view ?? [0.7, 0.55];
    p.color = color(record.color);
    p.featured = record.featured === true;
    p.hideKit = record.hideKit === true;
    p.desc = text(record.desc);
    p.safety = opt(record.safety);
    p.setup = opt(record.setup);
    p.steps = tuples("steps", [opt, text, text, opt], 1);
    p.wires = tuples("wires", [text, text, text]);
    p.parts = tuples("parts", [opt, text, (v) => num(v, 1, 10000)]);
    p.photosVersion = 1;
    p.photos = p.parts.map((_, i) => {
      const key = record.photos?.[i];
      if (!key) return null;
      requireOk(
        typeof key === "string" &&
          (Object.values(assets).flat().includes(key) ||
            /^\/api\/files\/[0-9a-f-]{36}\.(jpg|webp|png)$/.test(key)),
        "Rasmni tekshiring.",
      );
      return key;
    });
    file("glb", ["glb"]);
    file("print", ["stl", "zip"]);
    if (p.published && !seed) requireOk(p.cover, "Loyiha muqovasini yuklang.");
  }
  p.translations = {};
  for (const lang of ["ru", "en"]) {
    const fields = record.translations?.[lang] || {};
    p.translations[lang] = {};
    for (const [key, value] of Object.entries(fields)) {
      requireOk(
        /^(title|board|desc|safety|setup|project|summary|about|goal|needs|tool|run|logic|test|fix|steps|wires|parts)(\.\d+){0,2}$/.test(
          key,
        ),
      );
      if (value) p.translations[lang][key] = str(value, true, 6000);
    }
  }
  return p;
}
function checkFile(bytes, ext) {
  const a = new Uint8Array(bytes);
  const prefix = (...values) => values.every((n, i) => n === a[i]);
  const decoder = new TextDecoder();
  const word = (offset) => new DataView(bytes).getUint32(offset, true);
  let ok = false;
  if (ext === "png") ok = prefix(137, 80, 78, 71, 13, 10, 26, 10);
  if (ext === "jpg") ok = prefix(255, 216, 255);
  if (ext === "webp")
    ok = prefix(82, 73, 70, 70) && decoder.decode(a.slice(8, 12)) === "WEBP";
  if (ext === "zip") ok = prefix(80, 75, 3, 4);
  if (ext === "stl")
    ok =
      (a.length >= 84 && word(80) * 50 + 84 === a.length) ||
      /^solid\s/i.test(decoder.decode(a.slice(0, 128)));
  if (
    ext === "glb" &&
    a.length > 20 &&
    prefix(103, 108, 84, 70) &&
    word(4) === 2 &&
    word(8) === a.length &&
    word(12) <= 4e6
  ) {
    try {
      const data = JSON.parse(decoder.decode(a.subarray(20, 20 + word(12))));
      ok =
        data.meshes?.length > 0 &&
        [...(data.buffers || []), ...(data.images || [])].every((x) => !x.uri);
    } catch {}
  }
  requireOk(
    ok,
    "Fayl formati noto‘g‘ri. GLB rasmlari va resurslari ichiga joylangan bo‘lishi kerak.",
  );
}
async function api(req, env, authenticate, trace) {
  const db = env.DB,
    url = new URL(req.url),
    path = url.pathname,
    method = req.method;
  if (method !== "GET") {
    requireOk(
      ["POST", "PUT", "DELETE"].includes(method) &&
        req.headers.get("X-Lemase") === "1" &&
        (!req.headers.get("Origin") ||
          req.headers.get("Origin") === url.origin),
      "Ruxsat berilmadi.",
      403,
    );
  }
  const actor = await authenticate(req);
  const profile =
    actor &&
    (await db
      .prepare("SELECT * FROM members WHERE id=?")
      .bind(actor.id)
      .first());
  if (path === "/api/quiz" && !assessmentsEnabled)
    return json({ error: "Topilmadi." }, 404);
  if (path === "/api/quiz")
    return learning({
      db,
      profile,
      items: await catalog(db),
      method,
      input: method === "POST" ? await body(req) : {},
      json,
      check: requireOk,
    });
  const owner = role(actor, env),
    access = owner ? "admin" : profile?.role || "student",
    admin = access === "admin",
    editor = admin || access === "editor",
    author = editor || access === "teacher",
    seller = admin || access === "seller";
  const target = async () => {
    if (!req.body || method === "GET" || path === "/api/files") return {};
    return body(req.clone());
  };
  if (
    actor &&
    access !== "student" &&
    method !== "GET" &&
    !["/api/study", "/api/profile", "/api/auth"].includes(path)
  ) {
    const obj = await target();
    trace.actor = actor.email;
    trace.target =
      String(
        obj.id || obj.kind || obj.name || url.searchParams.get("name") || "",
      ).slice(0, 150) +
      " " +
      String(obj.title || obj.role || obj.status || "").slice(0, 130);
  }
  if (/^\/api\/(order|roles|history|insights)(\/|$)/.test(path))
    return studio({
      db,
      path,
      method,
      actor,
      admin,
      editor,
      check: requireOk,
      input: method === "GET" ? {} : await body(req),
      json,
      catalog,
    });

  if (path.startsWith("/api/shop/"))
    return shop({
      db,
      actor,
      admin: seller,
      method,
      path,
      input: method === "GET" ? {} : await body(req),
      check: requireOk,
      json,
    });
  if (path === "/api/bootstrap" && method === "GET") {
    const pending =
      actor && !profile && !actor.local
        ? await db
            .prepare(
              "SELECT name FROM members WHERE id LIKE 'pending:%' AND lower(email)=lower(?)",
            )
            .bind(actor.email)
            .first()
        : null;
    const items = await catalog(db);
    return json({
      local: !!env.LOCAL,
      user: actor
        ? {
            name:
              profile?.name ||
              pending?.name ||
              actor.name ||
              actor.email.split("@")[0],
            email: actor.email,
            registered: !!profile,
            admin,
            role: access,
            owner,
          }
        : null,
      state: profile ? JSON.parse(profile.state) : null,
      items: items.filter((p) => author || p.published),
    });
  }
  if (path === "/api/profile" && method === "POST") {
    requireOk(actor, "Avval hisobga kiring.", 401);
    const { name } = await body(req);
    requireOk(validName(name), "Ismni kiriting.");
    await db
      .prepare(
        "INSERT INTO members(id,email,name,joined) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,email=excluded.email",
      )
      .bind(actor.id, actor.email, name.trim(), Date.now())
      .run();
    await db
      .prepare(
        "DELETE FROM members WHERE id LIKE 'pending:%' AND lower(email)=lower(?)",
      )
      .bind(actor.email)
      .run();
    return json({ ok: true });
  }
  if (path === "/api/study" && method === "PUT") {
    requireOk(profile, "Avval ro‘yxatdan o‘ting.", 401);
    const { progress, saved } = await body(req);
    const valid = (v) =>
      typeof v === "string" && /^[a-z][a-z0-9-]{0,60}$/.test(v);
    requireOk(
      Array.isArray(saved) &&
        saved.every(valid) &&
        progress &&
        typeof progress === "object" &&
        !Array.isArray(progress) &&
        Object.entries(progress).every(
          ([key, v]) =>
            valid(key) &&
            Number.isInteger(v?.index) &&
            v.index >= 0 &&
            v.index < 100 &&
            typeof v.done === "boolean",
        ),
    );
    await db
      .prepare("UPDATE members SET state=? WHERE id=?")
      .bind(JSON.stringify({ saved, progress }), actor.id)
      .run();
    return json({ ok: true });
  }
  const file = path.match(/^\/api\/files\/([0-9a-f-]{36}\.([a-z]+))$/);
  if (file && method === "GET") {
    const entry = await db
      .prepare("SELECT name FROM media WHERE id=?")
      .bind(file[1])
      .first();
    requireOk(entry, "Fayl topilmadi.", 404);
    if (!author && !seller) {
      const used = await db
        .prepare(
          "SELECT 1 FROM products WHERE published=1 AND image=? UNION ALL SELECT 1 FROM materials WHERE body IS NOT NULL AND json_extract(body,'$.published')=1 AND ? IN (json_extract(body,'$.glb'),json_extract(body,'$.cover'),json_extract(body,'$.print')) UNION ALL SELECT 1 FROM materials m,json_each(m.body,'$.photos') x WHERE json_extract(m.body,'$.published')=1 AND x.value=? LIMIT 1",
        )
        .bind(path, path, path)
        .first();
      requireOk(used, "Fayl topilmadi.", 404);
    }
    const object = await env.BUCKET.get(file[1]);
    requireOk(object, "Fayl topilmadi.", 404);
    return new Response(object.body, {
      headers: {
        "Content-Type": types[file[2]],
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Cache-Control": "private, max-age=300",
      },
    });
  }
  const media = path === "/api/files" || file;
  requireOk(
    admin ||
      (author && path === "/api/items") ||
      (media &&
        (editor ||
          (author && path === "/api/files") ||
          (seller && path === "/api/files" && method === "POST"))),
    "Faqat administrator uchun.",
    403,
  );
  if (path === "/api/monitor" && method === "GET") {
    const start = Date.now();
    await db.prepare("SELECT 1 AS ok").first();
    return json({
      ...monitor,
      dbMs: Date.now() - start,
      uptime: Math.floor((Date.now() - monitor.since) / 1000),
      memory: env.LOCAL
        ? Math.round(process.memoryUsage().rss / 1048576)
        : null,
    });
  }
  if (path === "/api/files" && method === "GET") {
    return json(
      (await db.prepare("SELECT * FROM media ORDER BY created DESC").all())
        .results,
    );
  }
  if (path === "/api/files" && method === "POST") {
    const name = url.searchParams.get("name") || "";
    const ext = name
      .toLowerCase()
      .split(".")
      .pop()
      .replace(/^jpeg$/, "jpg");
    requireOk(
      name.length <= 180 && Object.hasOwn(types, ext),
      "JPG, PNG, WebP, GLB, STL yoki ZIP faylini tanlang.",
    );
    const data = await payload(req, 25 * 1024 * 1024);
    checkFile(data, ext);
    let stats;
    if (ext === "glb") {
      try {
        stats = geometry(data);
      } catch {
        requireOk(
          false,
          "GLB geometriyasi yaroqsiz yoki 500 000 uchburchakdan ko‘p.",
        );
      }
    }

    const id = crypto.randomUUID() + "." + ext,
      created = Date.now();
    await env.BUCKET.put(id, data);
    await db
      .prepare("INSERT INTO media VALUES(?,?,?,?)")
      .bind(id, name, data.byteLength, created)
      .run();
    return json({ id, name, bytes: data.byteLength, created, stats }, 201);
  }
  if (file && method === "PUT") {
    const { name } = await body(req);
    requireOk(
      validName(name) && !/[\\/]/.test(name),
      "Fayl nomini tekshiring.",
    );
    const out = await db
      .prepare("UPDATE media SET name=? WHERE id=?")
      .bind(name.trim() + "." + file[2], file[1])
      .run();
    requireOk(out.meta.changes, "Topilmadi.", 404);
    return json({ ok: true });
  }
  if (file && method === "DELETE") {
    const out = await db
      .prepare(
        "DELETE FROM media WHERE id=? AND NOT EXISTS (SELECT 1 FROM materials WHERE instr(body,?)>0) AND NOT EXISTS (SELECT 1 FROM products WHERE image=?) AND NOT EXISTS (SELECT 1 FROM revisions r JOIN materials m ON r.item=m.id WHERE m.body IS NOT NULL AND instr(r.body,?)>0)",
      )
      .bind(file[1], path, path, path)
      .run();
    requireOk(
      out.meta.changes,
      "Fayl darsga yoki uning versiyasiga biriktirilgan yoki allaqachon o‘chirilgan.",
      409,
    );
    await env.BUCKET.delete(file[1]);
    return json({ ok: true });
  }
  if (path === "/api/members" && method === "GET") {
    return json(
      (
        await db
          .prepare(
            "SELECT id,name,email,joined,role FROM members ORDER BY joined DESC",
          )
          .all()
      ).results,
    );
  }
  if (path === "/api/members" && method !== "GET") {
    const { id, name, email } = await body(req);
    if (method !== "DELETE") requireOk(validName(name), "Ismni kiriting.");
    if (method === "POST") {
      requireOk(
        typeof email === "string" &&
          email.length <= 200 &&
          /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email),
        "Emailni tekshiring.",
      );
      const out = await db
        .prepare(
          "INSERT INTO members(id,email,name,joined) SELECT ?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM members WHERE lower(email)=lower(?))",
        )
        .bind(
          "pending:" + crypto.randomUUID(),
          email.toLowerCase(),
          name.trim(),
          Date.now(),
          email,
        )
        .run();
      requireOk(out.meta.changes, "Bu email ro‘yxatda bor.", 409);
      return json({ ok: true }, 201);
    }
    requireOk(
      typeof id === "string" && id !== actor.id,
      "O‘z hisobingizni profil menyusidan boshqaring.",
    );
    const stmt =
      method === "DELETE"
        ? db.prepare("DELETE FROM members WHERE id=?").bind(id)
        : db
            .prepare("UPDATE members SET name=? WHERE id=?")
            .bind(name.trim(), id);
    requireOk((await stmt.run()).meta.changes, "Profil topilmadi.", 404);
    return json({ ok: true });
  }
  if (path === "/api/items" && ["POST", "PUT", "DELETE"].includes(method)) {
    const input = await body(req),
      create = method === "POST";
    const id = create ? "p-" + crypto.randomUUID() : input.id;
    const existing = !create && (await catalog(db)).find((p) => p.id === id);
    const conflict = "Bu dars o‘zgargan. Sahifani yangilang.";
    requireOk(
      create || (existing && existing.version === input.version),
      conflict,
      409,
    );
    requireOk(
      editor ||
        (!input.published && !existing?.published && method !== "DELETE"),
      "O‘qituvchi faqat qoralama saqlaydi.",
      403,
    );
    const item =
      method === "DELETE"
        ? null
        : clean({ ...input, id, kind: create ? input.kind : existing.kind });
    const refs = ["cover", "glb", "print"]
      .map((k) => item?.[k]?.slice(assetPath.length))
      .filter(Boolean);
    for (const image of item?.photos || [])
      if (image?.startsWith(assetPath))
        refs.push(image.slice(assetPath.length));
    const version = create ? 0 : existing.version;
    const data = item ? JSON.stringify(item) : null;
    if (existing)
      await db
        .prepare("INSERT OR IGNORE INTO revisions VALUES(?,?,?,?)")
        .bind(id, version, Date.now(), JSON.stringify(existing))
        .run();
    const out = await db
      .prepare(
        `INSERT INTO materials(id,version,updated,body)
 SELECT ?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM json_each(?) AS ref WHERE NOT EXISTS(SELECT 1 FROM media WHERE id=ref.value))
 ON CONFLICT(id) DO UPDATE SET version=excluded.version,updated=excluded.updated,body=excluded.body WHERE materials.version=?`,
      )
      .bind(id, version + 1, Date.now(), data, JSON.stringify(refs), version)
      .run();
    requireOk(out.meta.changes, conflict, 409);
    return json({ id, version: version + 1 }, create ? 201 : 200);
  }
  return json({ error: "Topilmadi." }, 404);
}
const monitor = {
  since: Date.now(),
  requests: 0,
  errors: 0,
  clientErrors: 0,
  totalMs: 0,
};
export async function handle(req, env, authenticate) {
  const start = Date.now();
  const response = await respond(req, env, authenticate);
  if (new URL(req.url).pathname !== "/api/monitor") {
    monitor.requests++;
    monitor.totalMs += Date.now() - start;
    if (response.status >= 500) monitor.errors++;
    else if (response.status >= 400) monitor.clientErrors++;
  }
  return response;
}
async function respond(req, env, authenticate) {
  try {
    const trace = {};
    const res = await api(req, env, authenticate, trace);
    if (res.ok && trace.actor)
      await env.DB.prepare(
        "INSERT INTO activity(stamp,actor,action,target) VALUES(?,?,?,?)",
      )
        .bind(
          Date.now(),
          trace.actor,
          req.method + " " + new URL(req.url).pathname,
          trace.target,
        )
        .run();
    return res;
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("Lemase API", error.message);
    return json(
      { error: "Serverda xatolik yuz berdi. Qayta urinib ko‘ring." },
      500,
    );
  }
}
