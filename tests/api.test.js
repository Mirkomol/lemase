import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { localBackend } from "../server/local.js";
import worker from "../server/worker.js";

function setup(t) {
  const folder = mkdtempSync(join(tmpdir(), "lemase-"));
  const db = localBackend(folder);
  t.after(() => {
    db.close();
    rmSync(folder, { recursive: true, force: true });
  });
  function client() {
    let cookie = "";
    const request = async (
      path,
      method = "GET",
      input,
      status = 200,
      headers = {},
    ) => {
      const res = await db.fetch(
        new Request("https://lemase.test/api/" + path, {
          method,
          headers: { Cookie: cookie, "X-Lemase": "1", ...headers },
          body: Buffer.isBuffer(input) ? input : JSON.stringify(input),
        }),
      );
      if (res.headers.has("set-cookie"))
        cookie = res.headers.get("set-cookie").split(";")[0];
      const data = res.headers.get("Content-Type")?.includes("json")
        ? await res.json()
        : Buffer.from(await res.arrayBuffer());
      assert.equal(
        res.status,
        status,
        path + " " + method + " " + (data?.error || ""),
      );
      return data;
    };
    return request;
  }
  return { db, client };
}
const person = {
  action: "register",
  email: "user@example.test",
  password: "testing-only-123",
  name: "Test",
};
test("Sessions, owner access, learning state and logout", async (t) => {
  const { db, client } = setup(t),
    ask = client(),
    other = client();
  await ask("auth", "POST", person, 403, { Origin: "https://different.test" });
  await ask("auth", "POST", person);
  assert.equal((await ask("bootstrap")).user.admin, false);
  await ask("items", "POST", {}, 403, {
    "oai-authenticated-user-email": "user@example.test",
  });
  await ask("files", "GET", undefined, 403);
  await ask("members", "GET", undefined, 403);
  const state = {
    progress: { car: { index: 1, done: false } },
    saved: ["car"],
  };
  await ask("study", "PUT", state);
  assert.deepEqual((await ask("bootstrap")).state, state);
  assert.equal((await other("bootstrap")).state, null);
  await ask("auth", "POST", { action: "logout" });
  assert.equal((await ask("bootstrap")).user, null);
  await ask("study", "PUT", state, 401);
  await ask(
    "auth",
    "POST",
    { ...person, action: "login", password: "incorrect123" },
    401,
  );
  await ask("auth", "POST", { ...person, action: "login" });
  assert.deepEqual((await ask("bootstrap")).state, state);
  db.promote(person.email);
  assert.equal((await ask("bootstrap")).user.admin, true);
  await ask(
    "members",
    "POST",
    { email: "other@example.test", name: "Other" },
    201,
  );
  const extra = (await ask("members")).find((p) => p.email !== person.email);
  await ask("members", "PUT", { id: extra.id, name: "New" });
  assert.equal(
    (await ask("members")).find((m) => m.id === extra.id).name,
    "New",
  );
  await ask("members", "DELETE", { id: extra.id });
  assert.equal((await ask("members")).length, 1);
});
test("Content lifecycle, version conflicts, publishing, file integrity and cleanup", async (t) => {
  const { db, client } = setup(t),
    admin = client(),
    guest = client();
  await admin("auth", "POST", person);
  db.promote(person.email);
  const { items } = await admin("bootstrap");
  assert.equal(items.length, 11);
  for (const p of items) await admin("items", "PUT", p);
  await admin("items", "PUT", items[0], 409);
  const files = {};
  for (const path of ["models/bot.glb", "boards/uno.jpg", "prints/car.zip"]) {
    const bytes = readFileSync("public/" + path);
    const f = await admin(
      "files?name=" + path.split("/")[1],
      "POST",
      bytes,
      201,
    );
    files[path.split(".")[1]] = "/api/files/" + f.id;
    assert.deepEqual(await admin("files/" + f.id), bytes);
    await guest("files/" + f.id, "GET", undefined, 404);
  }
  await admin("files?name=test.glb", "POST", Buffer.from("fake"), 400);
  await admin("items", "POST", { kind: "test" }, 400);
  for (const base of [items[0], items.at(-1)]) {
    const input = {
      ...base,
      title: "New",
      cover: files.jpg,
      glb: files.glb,
      print: files.zip,
      published: false,
    };
    const created = await admin("items", "POST", input, 201);
    assert.equal((await guest("bootstrap")).items.length, 11);
    await admin(
      "files/" + files.jpg.split("/").pop(),
      "DELETE",
      undefined,
      409,
    );
    const published = await admin("items", "PUT", {
      ...input,
      ...created,
      published: true,
      title: "Edited",
    });
    assert.equal((await guest("bootstrap")).items.at(-1).title, "Edited");
    await guest(files.jpg.slice(5));
    await admin("items", "DELETE", published);
    assert.equal((await guest("bootstrap")).items.length, 11);
  }
  for (const asset of await admin("files")) {
    await admin("files/" + asset.id, "PUT", { name: "test" });
    await admin("files/" + asset.id, "DELETE");
  }
  assert.equal((await admin("files")).length, 0);
  await admin("items", "DELETE", { ...items[0], version: 1 });
  assert.equal((await guest("bootstrap")).items.length, 10);
});
test("Hosted identity requires dispatch ID and configured owner email", async () => {
  const stmt = {
    bind() {
      return this;
    },
    first() {
      return null;
    },
    all() {
      return { results: [] };
    },
  };
  const env = {
    DB: { prepare: () => stmt },
    OWNER_EMAIL: "owner@example.test",
  };
  for (const [email, id, admin] of [
    ["owner@example.test", "id1", true],
    ["other@example.test", "id2", false],
    ["owner@example.test", "", undefined],
  ]) {
    const req = new Request("https://lemase.test/api/bootstrap", {
      headers: {
        "oai-authenticated-user-id": id,
        "oai-authenticated-user-email": email,
      },
    });
    const data = await (await worker.fetch(req, env)).json();
    assert.equal(data.user?.admin, admin);
  }
});
test("Store inventory, orders, cancellation and access", async (t) => {
  const { db, client } = setup(t),
    owner = client(),
    buyer = client(),
    anonymous = client();
  await owner("auth", "POST", person);
  db.promote(person.email);
  await buyer("auth", "POST", { ...person, email: "buyer@example.test" });
  const products = "shop/products",
    orders = "shop/orders";
  const p = {
    title: "Sensor",
    category: "sensor",
    image: "./shop/temp.svg",
    description: "Temperature",
    price: 24000,
    available: 2,
    published: true,
  };
  await buyer(products, "POST", p, 403);
  await owner(products, "POST", p);
  const list = await anonymous(products);
  assert.equal(list.length, 5);
  const item = list.find((p) => p.title === "Sensor");
  await owner(products, "PUT", { ...item, previous: 2 });
  const current = (await buyer(products)).find((p) => p.id === item.id);
  const request = {
    id: crypto.randomUUID(),
    phone: "+998901234567",
    name: "Test",
    city: "Test",
    lines: [{ ...current, price: 1, qty: 2 }],
  };
  await anonymous(orders, "POST", request, 401);
  assert.equal((await buyer(orders, "POST", request)).total, 48000);
  await buyer(orders, "POST", request);
  await buyer(orders, "POST", { ...request, id: crypto.randomUUID() }, 409);
  assert.equal(
    (await buyer(products)).find((p) => p.id === item.id).available,
    0,
  );
  assert.equal((await owner(orders)).length, 1);
  await owner(products, "PUT", { ...current, previous: 2 }, 409);
  await owner(orders, "PUT", { id: request.id, status: "cancelled" });
  assert.equal(
    (await buyer(products)).find((p) => p.id === item.id).available,
    2,
  );
  await owner(products, "DELETE", current);
  assert.equal((await buyer(products)).length, 4);
  const sample = list.find((p) => p.id === "starter-arm");
  await owner(products, "DELETE", sample);
  assert.equal((await buyer(products)).length, 3);
});
