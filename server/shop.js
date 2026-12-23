// Stable IDs and version-zero tombstones keep deleted samples deleted.
const seed = `INSERT OR IGNORE INTO products
(id,title,category,description,image,price,stock,published,version) VALUES
('starter-arm','Robot qo‘l qismlari','print','Robot qo‘li uchun 3D printerda chiqarilgan mexanik qismlar.','./prints/arm.webp',125000,5,1,1),
('starter-car','Robot mashina shassisi','print','G‘ildirakli robot uchun 3D bosma asos.','./prints/car.webp',75000,8,1,1),
('starter-sonar','HC-SR04','sensor','Ultratovush yordamida masofani o‘lchaydigan modul.','./shop/sonar.svg',25000,15,1,1),
('starter-temp','DHT11','sensor','Harorat va havo namligini o‘lchaydigan sensor.','./shop/temp.svg',20000,15,1,1)`;
// Stock is the remaining quantity. Concurrent purchases reserve units by
// including active order lines in the same SQL statement as the insert.
const inventory = `WITH reserved AS (
 SELECT json_extract(l.value,'$.id') AS product, sum(json_extract(l.value,'$.qty')) AS qty
 FROM purchases o,json_each(o.lines) l WHERE o.status!='cancelled' GROUP BY product
), catalog AS (
 SELECT p.*, p.stock-coalesce(r.qty,0) AS available FROM products p LEFT JOIN reserved r ON r.product=p.id
)`;
export async function shop({
  db,
  actor,
  admin,
  method,
  path,
  input: v,
  check,
  json,
}) {
  const products = path === "/api/shop/products";
  const orders = path === "/api/shop/orders";
  const text = (s, max) => typeof s === "string" && s.trim() && s.length <= max;
  const integer = (n, max) => Number.isSafeInteger(n) && n > 0 && n <= max;
  const changed = (res) =>
    check(
      res.meta.changes,
      "Ma’lumot yangilangan. Sahifani yangilab qayta urinib ko‘ring.",
      409,
    );
  if (products && method === "GET") {
    if (
      !(await db
        .prepare("SELECT 1 FROM products WHERE id='starter-arm'")
        .first())
    )
      await db.prepare(seed).run();
    const { results } = await db
      .prepare(
        inventory +
          "SELECT id,title,category,description,image,price,available,published,version FROM catalog WHERE version>0 AND (published=1 OR ?=1) ORDER BY title",
      )
      .bind(+admin)
      .all();
    return json(results);
  }
  if (products) {
    check(admin, "Faqat admin uchun.", 403);
    const create = method === "POST",
      id = create ? crypto.randomUUID() : v.id;
    check(text(id, 50) && (create || integer(v.version, 1e9)));
    if (method === "DELETE") {
      changed(
        await db
          .prepare(
            id.startsWith("starter-")
              ? "UPDATE products SET published=0,version=0,image='' WHERE id=? AND version=?"
              : "DELETE FROM products WHERE id=? AND version=?",
          )
          .bind(id, v.version)
          .run(),
      );
      return json({ ok: true });
    }
    check(
      text(v.title, 100) &&
        text(v.description, 2000) &&
        ["sensor", "print"].includes(v.category) &&
        integer(v.price, 1e9) &&
        (v.available === 0 || integer(v.available, 100000)),
      "Mahsulot ma’lumotlarini tekshiring.",
    );
    const builtin =
      /^\.\/(prints\/(bot|car|arm|drone|radar|weather|tank|light)\.webp|shop\/(sonar|temp)\.svg)$/.test(
        v.image,
      );
    check(
      builtin || /^\/api\/files\/[a-f0-9-]{36}\.(jpg|png|webp)$/.test(v.image),
      "Mahsulot rasmini yuklang.",
    );
    const fields = [
      v.title.trim(),
      v.category,
      v.description.trim(),
      v.image,
      v.price,
      +!!v.published,
      v.available,
    ];
    const imageCheck = "(?=1 OR EXISTS(SELECT 1 FROM media WHERE id=?))";
    const photo = [+builtin, v.image.slice(11)];
    if (create) {
      changed(
        await db
          .prepare(
            "INSERT INTO products(title,category,description,image,price,published,stock,id,version) SELECT ?,?,?,?,?,?,?,?,1 WHERE " +
              imageCheck,
          )
          .bind(...fields, id, ...photo)
          .run(),
      );
    } else {
      // Reject stale inventory edits after a customer placed/cancelled an order.
      check(Number.isInteger(v.previous));
      changed(
        await db
          .prepare(
            inventory +
              "UPDATE products SET title=?,category=?,description=?,image=?,price=?,published=?,stock=stock+?-?,version=version+1 WHERE id=? AND version=? AND (SELECT available FROM catalog WHERE id=?)=? AND " +
              imageCheck,
          )
          .bind(...fields, v.previous, id, v.version, id, v.previous, ...photo)
          .run(),
      );
    }
    return json({ id });
  }
  check(orders && actor, "Buyurtma uchun hisobga kiring.", 401);
  if (method === "GET") {
    const { results } = await db
      .prepare(
        "SELECT id,name,phone,city,lines,total,status,created FROM purchases WHERE buyer=? OR ?=1 ORDER BY created DESC",
      )
      .bind(actor.id, +admin)
      .all();
    return json(results.map((o) => ({ ...o, lines: JSON.parse(o.lines) })));
  }
  if (method === "POST") {
    check(
      text(v.name, 80) &&
        text(v.city, 200) &&
        typeof v.phone === "string" &&
        /^\+?\d{9,15}$/.test(v.phone) &&
        /^[a-f0-9-]{36}$/.test(v.id),
      "Ism, telefon va manzilni tekshiring.",
    );
    check(
      Array.isArray(v.lines) &&
        v.lines.length > 0 &&
        v.lines.length <= 40 &&
        v.lines.every((l) => text(l?.id, 50) && integer(l.qty, 99)) &&
        new Set(v.lines.map((l) => l.id)).size === v.lines.length,
    );
    const { results } = await db
      .prepare("SELECT id,title,price,version FROM products WHERE published=1")
      .all();
    const lines = v.lines.map((l) => {
      const p = results.find((p) => p.id === l.id);
      check(
        p && p.version === l.version,
        "Mahsulot o‘zgargan. Savatni yangilang.",
        409,
      );
      return { ...p, qty: l.qty };
    });
    const total = lines.reduce((s, l) => s + l.qty * l.price, 0),
      data = JSON.stringify(lines);
    const result = await db
      .prepare(
        inventory +
          `INSERT OR IGNORE INTO purchases SELECT ?,?,?,?,?,?,?,'new',? WHERE
 (SELECT COUNT(*) FROM json_each(?) l JOIN catalog c ON c.id=json_extract(l.value,'$.id')
 AND c.version=json_extract(l.value,'$.version') AND c.published=1 AND c.available>=json_extract(l.value,'$.qty'))=?`,
      )
      .bind(
        v.id,
        actor.id,
        v.name.trim(),
        v.phone,
        v.city.trim(),
        data,
        total,
        Date.now(),
        data,
        lines.length,
      )
      .run();
    if (!result.meta.changes)
      check(
        await db
          .prepare("SELECT 1 FROM purchases WHERE id=? AND buyer=? AND lines=?")
          .bind(v.id, actor.id, data)
          .first(),
        "Zaxira yetarli emas. Savatni yangilang.",
        409,
      );
    return json({ id: v.id, total });
  }
  check(admin && method === "PUT", "Faqat admin uchun.", 403);
  check(
    ["confirmed", "sent", "done", "cancelled"].includes(v.status) &&
      text(v.id, 50),
  );
  changed(
    await db
      .prepare(
        "UPDATE purchases SET status=? WHERE id=? AND status NOT IN ('done','cancelled')",
      )
      .bind(v.status, v.id)
      .run(),
  );
  return json({ ok: true });
}
