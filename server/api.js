import { shop } from "./shop.js";
import { projects } from "../src/projects.js";
import { lessons } from "../src/lessons.js";
import { introductions } from "../src/introductions.js";

const originals = [
  ...projects.map((p) => ({
    ...p,
    ...lessons[p.id],
    kind: "project",
    published: true,
    featured: ["drone", "arm", "car"].includes(p.id),
    filename: p.id + (p.id === "tank" ? ".py" : ".ino"),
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
  const bytes = await req.arrayBuffer();
  requireOk(bytes.byteLength <= max, "Hajm cheklovdan oshdi.", 413);
  return bytes;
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
    if (row.body)
      items.set(row.id, {
        ...JSON.parse(row.body),
        version: row.version,
        updated: row.updated,
      });
    else items.delete(row.id);
  }
  return [...items.values()];
}
function clean(record) {
  const { kind, id } = record;
  const intro = kind === "intro";
  requireOk(intro || kind === "project");
  const seed = originals.find((p) => p.id === id);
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
    file("glb", ["glb"]);
    file("print", ["stl", "zip"]);
    if (p.published && !seed) requireOk(p.cover, "Loyiha muqovasini yuklang.");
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
async function api(req, env, authenticate) {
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
  const admin = role(actor, env);
  if (path.startsWith("/api/shop/"))
    return shop({
      db,
      actor,
      admin,
      method,
      path,
      input: method === "GET" ? {} : await body(req),
      check: requireOk,
      json,
    });
  const profile =
    actor &&
    (await db
      .prepare("SELECT * FROM members WHERE id=?")
      .bind(actor.id)
      .first());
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
          }
        : null,
      state: profile ? JSON.parse(profile.state) : null,
      items: items.filter((p) => admin || p.published),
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
    if (!admin) {
      const used = await db
        .prepare(
          "SELECT 1 FROM products WHERE published=1 AND image=? UNION ALL SELECT 1 FROM materials WHERE body IS NOT NULL AND json_extract(body,'$.published')=1 AND ? IN (json_extract(body,'$.glb'),json_extract(body,'$.cover'),json_extract(body,'$.print')) LIMIT 1",
        )
        .bind(path, path)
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
  requireOk(admin, "Faqat administrator uchun.", 403);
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
    const id = crypto.randomUUID() + "." + ext,
      created = Date.now();
    await env.BUCKET.put(id, data);
    await db
      .prepare("INSERT INTO media VALUES(?,?,?,?)")
      .bind(id, name, data.byteLength, created)
      .run();
    return json({ id, name, bytes: data.byteLength, created }, 201);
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
        "DELETE FROM media WHERE id=? AND NOT EXISTS (SELECT 1 FROM materials WHERE instr(body,?)>0) AND NOT EXISTS (SELECT 1 FROM products WHERE image=?)",
      )
      .bind(file[1], path, path)
      .run();
    requireOk(
      out.meta.changes,
      "Fayl darsga biriktirilgan yoki allaqachon o‘chirilgan.",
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
            "SELECT id,name,email,joined FROM members ORDER BY joined DESC",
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
    const item =
      method === "DELETE"
        ? null
        : clean({ ...input, id, kind: create ? input.kind : existing.kind });
    const refs = ["cover", "glb", "print"]
      .map((k) => item?.[k]?.slice(assetPath.length))
      .filter(Boolean);
    const version = create ? 0 : existing.version;
    const data = item ? JSON.stringify(item) : null;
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
export async function handle(req, env, authenticate) {
  try {
    return await api(req, env, authenticate);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("Lemase API", error.message);
    return json(
      { error: "Serverda xatolik yuz berdi. Qayta urinib ko‘ring." },
      500,
    );
  }
}
