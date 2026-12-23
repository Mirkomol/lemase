export async function studio({
  db,
  path,
  method,
  actor,
  admin,
  editor,
  check,
  input,
  json,
  catalog,
}) {
  const rows = async (q, ...args) =>
    (
      await db
        .prepare(q)
        .bind(...args)
        .all()
    ).results;
  const run = (q, ...args) =>
    db
      .prepare(q)
      .bind(...args)
      .run();
  if (path === "/api/order" && method === "PUT") {
    check(editor, "Ruxsat yo‘q", 403);
    const { kind, ids } = input;
    const current = (await catalog(db))
      .filter((p) => p.kind === kind)
      .map((p) => p.id);
    check(
      ["intro", "project"].includes(kind) &&
        Array.isArray(ids) &&
        ids.length === current.length &&
        new Set(ids).size === current.length &&
        current.every((id) => ids.includes(id)),
      "Ro‘yxat yangilangan",
      409,
    );
    await run(
      "INSERT INTO ordering VALUES(?,?) ON CONFLICT(kind) DO UPDATE SET ids=excluded.ids",
      kind,
      JSON.stringify(ids),
    );
    return json({ ok: true });
  }
  const match = path.match(/^\/api\/history\/([\w-]+)$/);
  if (match && method === "GET") {
    check(editor, "Ruxsat yo‘q", 403);
    return json(
      (
        await rows(
          "SELECT version,saved,body FROM revisions WHERE item=? ORDER BY version DESC LIMIT 30",
          match[1],
        )
      ).map((r) => ({ ...r, body: JSON.parse(r.body) })),
    );
  }
  check(admin, "Faqat administrator uchun.", 403);
  if (path === "/api/roles" && method === "PUT") {
    const { id, role } = input;
    check(
      typeof id === "string" &&
        actor.id !== id &&
        !id.startsWith("pending:") &&
        ["admin", "seller", "teacher", "editor", "student"].includes(role),
    );
    check(
      (await run("UPDATE members SET role=? WHERE id=?", role, id)).meta
        .changes,
    );
    return json({ ok: true });
  }
  if (path === "/api/insights" && method === "GET") {
    const since = Date.now() - 30 * 86400000;
    const people = await db
      .prepare(
        "SELECT count(*) users,coalesce(sum(joined>=?),0) recent,coalesce(sum(json_array_length(json_extract(state,'$.saved'))>0 OR EXISTS(SELECT 1 FROM json_each(members.state,'$.progress'))),0) engaged FROM members WHERE id NOT LIKE 'pending:%'",
      )
      .bind(since)
      .first();
    const sales = await rows(
      "SELECT status,count(*) orders,sum(total) total FROM purchases GROUP BY status",
    );
    const timeline = await rows(
      "SELECT date(created/1000,'unixepoch') day,count(*) orders,sum(CASE WHEN status='done' THEN total ELSE 0 END) total FROM purchases WHERE created>=? GROUP BY day ORDER BY day DESC",
      since,
    );
    return json({
      people,
      sales,
      timeline,
      activity: await rows(
        "SELECT * FROM activity ORDER BY seq DESC LIMIT 150",
      ),
    });
  }
  return json({ error: "Topilmadi" }, 404);
}
export function geometry(bytes) {
  const view = new DataView(bytes),
    u = (i) => view.getUint32(i, true);
  if (u(16) !== 0x4e4f534a || u(12) % 4 || u(12) > 4e6) throw Error();
  const end = 20 + u(12);
  const doc = JSON.parse(
    new TextDecoder().decode(new Uint8Array(bytes, 20, u(12))),
  );
  if (
    u(end + 4) !== 0x004e4942 ||
    end + 8 + u(end) !== bytes.byteLength ||
    !doc.asset?.version?.startsWith("2.") ||
    !doc.meshes.length
  )
    throw Error();
  let triangles = 0,
    vertices = 0;
  for (const mesh of doc.meshes) {
    if (!mesh.primitives.length) throw Error();
    for (const p of mesh.primitives) {
      const pos = doc.accessors[p.attributes.POSITION],
        idx = p.indices === undefined ? pos : doc.accessors[p.indices];
      if (
        pos.type !== "VEC3" ||
        !Number.isSafeInteger(pos.count) ||
        pos.count < 3 ||
        !Number.isSafeInteger(idx.count) ||
        idx.count < 3 ||
        (p.indices !== undefined && idx.type !== "SCALAR") ||
        (p.mode ?? 4) !== 4 ||
        idx.count % 3
      )
        throw Error();
      vertices += pos.count;
      triangles += idx.count / 3;
    }
  }
  if (
    triangles > 500000 ||
    vertices > 1500000 ||
    doc.buffers.reduce((n, b) => n + b.byteLength, 0) > 128 * 1024 * 1024
  )
    throw Error();
  return { vertices, triangles };
}
