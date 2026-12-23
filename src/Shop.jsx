/** @jsxImportSource ./i18n */
import { optimize } from "./studio";
import React, { useState, useEffect, useRef } from "react";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Pencil,
  Package,
  Store,
  Search,
  Check,
  Upload,
  Box,
  ShoppingCart,
} from "lucide-react";
import { api } from "./Account";
import "./shop.css";
const categories = { print: "3D bosma", sensor: "Sensorlar" };
import { lang, t } from "./i18n/translate";
const rate = 12058.04;
function Money({ amount, currency }) {
  const uzs = new Intl.NumberFormat("uz-UZ").format(amount) + " UZS";
  const usd = "$" + (amount / rate).toFixed(2);
  return (
    <span className="money">
      {currency === "USD" ? usd : uzs}
      <small>{currency === "USD" ? uzs : usd}</small>
    </span>
  );
}
const status = {
  new: "Yangi",
  confirmed: "Tasdiqlandi",
  sent: "Jo‘natildi",
  done: "Yetkazildi",
  cancelled: "Bekor qilindi",
};
const endpoint = "shop/products";
function ProductForm({ item, save, back, busy }) {
  const [usd, setUsd] = useState("");
  const [p, set] = useState({ ...item, previous: item.available }),
    [file, pick] = useState(null);
  const [preview, show] = useState("");
  useEffect(() => {
    if (file) {
      const link = URL.createObjectURL(file);
      show(link);
      return () => URL.revokeObjectURL(link);
    }
  }, [file]);
  const field = (key, label, type = "text") => (
    <label>
      {label}
      <input
        required
        type={type}
        value={p[key]}
        maxLength="100"
        min={key === "price" ? 1 : 0}
        max={key === "price" ? 1e9 : 100000}
        onChange={(e) =>
          set({
            ...p,
            [key]:
              type === "number" && e.target.value !== ""
                ? +e.target.value
                : e.target.value,
          })
        }
      />
    </label>
  );
  return (
    <form
      className="shop-form"
      onSubmit={(e) => {
        e.preventDefault();
        save(p, file);
      }}
    >
      <div className="shop-img">
        {preview || p.image ? (
          <img src={preview || p.image} alt="Mahsulot" />
        ) : (
          <Box />
        )}
      </div>
      <div>
        <h2>{item.id ? "Mahsulotni tahrirlash" : "Yangi mahsulot"}</h2>
        <label>
          <span>
            <Upload /> Rasm · JPG, PNG, WebP
          </span>
          <input
            type="file"
            required={!item.image}
            accept=".jpg,.jpeg,.png,.webp"
            onChange={(e) => {
              pick(e.target.files[0]);
              show("");
            }}
          />
        </label>
        {field("title", "Mahsulot nomi")}
        <label>
          Toifa
          <select
            value={p.category}
            onChange={(e) => set({ ...p, category: e.target.value })}
          >
            {Object.entries(categories).map(([key, name]) => (
              <option value={key} key={key}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tavsif, o‘lcham va komplekt
          <textarea
            required
            maxLength={2000}
            value={p.description}
            onChange={(e) => set({ ...p, description: e.target.value })}
          />
        </label>
        <div className="shop-pair">
          <div onChange={() => setUsd("")}>
            {field("price", "Narxi (so‘m)", "number")}
          </div>
          <label>
            USD
            <input
              type="number"
              min="0"
              step="0.01"
              value={usd || (p.price ? (p.price / rate).toFixed(2) : "")}
              onChange={(e) => {
                setUsd(e.target.value);
                set({ ...p, price: Math.round(+e.target.value * rate) });
              }}
            />
          </label>
          {field("available", "Qoldiq (dona)", "number")}
        </div>
        <label className="shop-tick">
          <input
            type="checkbox"
            checked={!!p.published}
            onChange={(e) => set({ ...p, published: e.target.checked })}
          />
          Sotuvga chiqarish
        </label>
        <div className="row">
          <button type="button" className="plain" onClick={back}>
            Bekor qilish
          </button>
          <button className="primary" disabled={busy}>
            Saqlash
          </button>
        </div>
      </div>
    </form>
  );
}
export default function Shop({ data, manage = false, q = "" }) {
  const user = data.user;
  const [products, setProducts] = useState(null),
    [orders, setOrders] = useState([]),
    [screen, open] = useState("list"),
    [category, choose] = useState(""),
    [sort, orderBy] = useState(""),
    [draft, edit] = useState(null),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [message, notify] = useState(""),
    [filter, query] = useState("");
  const key = "lemase:cart:" + (user?.email || "guest");
  const [cart, setCart] = useState(() => {
    try {
      return (
        JSON.parse(
          localStorage.getItem(key) ??
            localStorage.getItem("lemase:cart:guest"),
        ) || {}
      );
    } catch {
      return {};
    }
  });
  const token = useRef(null);
  function update(obj) {
    token.current = null;
    setCart(obj);
    try {
      if (user) localStorage.removeItem("lemase:cart:guest");
      localStorage.setItem(key, JSON.stringify(obj));
    } catch {}
  }
  async function reload() {
    setProducts(await api(endpoint));
    if (user) setOrders(await api("shop/orders"));
  }
  useEffect(() => {
    reload().catch((e) => fail(e.message));
  }, []);
  async function run(fn) {
    if (busy) return;
    wait(true);
    fail("");
    notify("");
    try {
      await fn();
      await reload();
    } catch (e) {
      fail(e.message);
      window.scrollTo(0, 0);
    } finally {
      wait(false);
    }
  }
  function nav(s) {
    open(s);
    edit(null);
    fail("");
    notify("");
    window.scrollTo(0, 0);
  }
  function editor(p) {
    nav("edit");
    edit(p);
  }
  const visible = (products || []).filter((p) => manage || p.published);
  const [currency, setCurrency] = useState(() => {
    try {
      return localStorage.getItem("lemase:currency") || "UZS";
    } catch {
      return "UZS";
    }
  });
  const money = (amount) => <Money amount={amount} currency={currency} />;
  const items = visible
    .filter(
      (p) =>
        (!category || category === p.category) &&
        [
          p.title,
          p.description,
          categories[p.category],
          t(p.title),
          t(p.description),
        ]
          .join(" ")
          .toLowerCase()
          .includes((filter || q).toLowerCase()),
    )
    .sort((a, b) => (sort ? Number(sort) * (a.price - b.price) : 0));
  const lines = (products || [])
    .filter((p) => p.published && cart[p.id])
    .map((p) => ({ ...p, qty: cart[p.id] }));
  const count = lines.reduce((n, p) => n + p.qty, 0);
  const total = lines.reduce((n, p) => n + p.price * p.qty, 0);
  function change(p, qty) {
    const next = { ...cart };
    if (qty > 0) next[p.id] = qty;
    else delete next[p.id];
    update(next);
  }
  function quantity(p) {
    const n = cart[p.id] || 0;
    return n ? (
      <div className="quantity">
        <button aria-label="Kamaytirish" onClick={() => change(p, n - 1)}>
          <Minus />
        </button>
        {n}
        <button
          aria-label="Ko‘paytirish"
          disabled={n >= Math.min(99, p.available)}
          onClick={() => change(p, n + 1)}
        >
          <Plus />
        </button>
      </div>
    ) : (
      <button
        className="primary"
        disabled={!p.available}
        onClick={() => change(p, 1)}
      >
        <ShoppingCart />
        {p.available ? "Savatga" : "Tugagan"}
      </button>
    );
  }
  function save(p, file) {
    run(async () => {
      if (file) {
        if (file.size > 25 * 1024 * 1024)
          throw Error("Rasm 25 MB dan oshmasin.");
        file = await optimize(file);
        const f = await api(
          "files?name=" + encodeURIComponent(file.name),
          "POST",
          file,
        );
        p = { ...p, image: "/api/files/" + f.id };
      }
      await api(endpoint, p.id ? "PUT" : "POST", p);
      nav("list");
      query("");
      choose("");
      notify("Mahsulot saqlandi");
    });
  }
  function checkout(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.target));
    run(async () => {
      token.current ??= crypto.randomUUID();
      const receipt = await api("shop/orders", "POST", {
        ...fields,
        phone: fields.phone.replace(/[ ()-]/g, ""),
        id: token.current,
        lines: lines.map(({ id, qty, version }) => ({ id, qty, version })),
      });
      update({});
      nav("orders");
      notify(
        t("Buyurtma qabul qilindi ·") +
          " " +
          receipt.id.slice(0, 8).toUpperCase() +
          ". " +
          t("Siz bilan telefon orqali bog‘lanamiz."),
      );
    });
  }
  return (
    <div className="shop">
      {manage ? (
        <div className="row shop-title">
          <h1>Do‘kon boshqaruvi</h1>
          <a href={user?.admin ? "#admin" : "#shop"} className="plain">
            {user?.admin ? "Admin paneli" : "Do‘kon"}
          </a>
        </div>
      ) : (
        screen === "list" && (
          <div className="shop-hero">
            <div>
              <span>
                <Store />
                Lemase Marketplace
              </span>
              <h1>
                Loyihangiz uchun
                <br />
                kerakli detallar
              </h1>
              <p>3D printerda chiqarilgan qismlar va elektron sensorlar</p>
            </div>
            <img src="./models/arm.webp" alt="Robot qo‘l" />
            <img src="./shop/sonar.svg" alt="Masofa sensori" />
          </div>
        )
      )}
      <div className="shop-tools">
        <button
          className={screen === "list" ? "selected" : ""}
          onClick={() => nav("list")}
        >
          <Store />
          Mahsulotlar
        </button>
        {user && (
          <button
            className={screen === "orders" ? "selected" : ""}
            onClick={() => {
              nav("orders");
              run(async () => {});
            }}
          >
            <Package />
            {manage ? "Buyurtmalar" : "Buyurtmalarim"}
          </button>
        )}
        {manage ? (
          <button
            className="primary"
            onClick={() =>
              editor({
                category: "print",
                title: "",
                description: "",
                price: "",
                available: 0,
                image: "",
              })
            }
          >
            <Plus />
            Yangi mahsulot
          </button>
        ) : (
          <button className="primary" onClick={() => nav("cart")}>
            <ShoppingBag />
            Savat · {count}
          </button>
        )}
      </div>
      <div className="fx">
        <div>
          {["UZS", "USD"].map((c) => (
            <button
              key={c}
              aria-pressed={currency === c}
              onClick={() => {
                setCurrency(c);
                try {
                  localStorage.setItem("lemase:currency", c);
                } catch {}
              }}
            >
              {c}
            </button>
          ))}
        </div>
        <a
          href="https://cbu.uz/uz/arkhiv-kursov-valyut/"
          target="_blank"
          rel="noreferrer"
        >
          1 USD ≈ 12 058,04 UZS · 23.12.2026
        </a>
        <span>Hisob-kitob so‘mda</span>
      </div>
      {error && (
        <div role="alert">
          {error} <button onClick={() => run(async () => {})}>Yangilash</button>
        </div>
      )}
      {message && (
        <p className="shop-success">
          <Check />
          {message}
        </p>
      )}
      {!products && !error && <p>Yuklanmoqda…</p>}
      {screen === "list" && products && (
        <>
          <div className="shop-filter">
            {Object.entries({ "": "Barchasi", ...categories }).map(([k, l]) => (
              <button
                key={k}
                aria-pressed={category === k}
                onClick={() => choose(k)}
              >
                {l}
              </button>
            ))}
            <label>
              <Search />
              <input
                placeholder="Mahsulot qidirish"
                type="search"
                value={filter}
                onChange={(e) => query(e.target.value)}
              />
            </label>
            <select
              aria-label="Saralash"
              value={sort}
              onChange={(e) => orderBy(e.target.value)}
            >
              <option value="">Saralash</option>
              <option value="1">Avval arzon</option>
              <option value="-1">Avval qimmat</option>
            </select>
          </div>
          <div className="shop-grid">
            {items.map((p) => (
              <article key={p.id || p.title}>
                <div className="shop-img">
                  <img src={p.image} alt={p.title} />
                  <span>
                    {manage && !p.published
                      ? "Qoralama"
                      : categories[p.category]}
                  </span>
                </div>
                <div className="shop-body">
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  {
                    <small>
                      {p.available
                        ? p.available + " " + t("dona mavjud")
                        : "Zaxirada yo‘q"}
                    </small>
                  }
                  <div className="row">
                    {<strong>{money(p.price)}</strong>}
                    {manage ? (
                      <div className="row">
                        <button
                          className="icon"
                          title="Tahrirlash"
                          onClick={() => editor(p)}
                        >
                          <Pencil />
                        </button>
                        {p.id ? (
                          <button
                            className="icon"
                            title="O‘chirish"
                            disabled={busy}
                            onClick={() => {
                              if (
                                confirm(t(p.title) + " " + t("o‘chirilsinmi?"))
                              )
                                run(() =>
                                  api(endpoint, "DELETE", {
                                    id: p.id,
                                    version: p.version,
                                  }),
                                );
                            }}
                          >
                            <Trash2 />
                          </button>
                        ) : (
                          <button className="plain" onClick={() => editor(p)}>
                            Moslash
                          </button>
                        )}
                      </div>
                    ) : (
                      quantity(p)
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
          {!items.length && <div className="blank">Mos mahsulot topilmadi</div>}
        </>
      )}
      {draft && (
        <ProductForm
          key={draft.id || draft.title}
          {...{ item: draft, busy, save, back: () => nav("list") }}
        />
      )}
      {screen === "cart" &&
        (lines.length ? (
          <div className="basket">
            <div>
              <h2>Savat</h2>
              {lines.map((p) => (
                <div className="basket-row" key={p.id}>
                  <img src={p.image} alt="" />
                  <div>
                    <strong>{p.title}</strong>
                    <p>{money(p.price * p.qty)}</p>
                    {p.qty > p.available && (
                      <small role="alert">
                        Faqat {p.available} dona mavjud
                      </small>
                    )}
                  </div>
                  {quantity(p)}
                  <button title="Olib tashlash" onClick={() => change(p, 0)}>
                    <Trash2 />
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={checkout}>
              <h2>Buyurtma berish</h2>
              <label>
                Ismingiz
                <input
                  name="name"
                  required
                  maxLength={80}
                  defaultValue={user?.name}
                />
              </label>
              <label>
                Telefon
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder="+998 90 123 45 67"
                />
              </label>
              <label>
                Shahar va tuman
                <input name="city" required maxLength={200} />
              </label>
              <p>
                To‘lov va yetkazib berish sotuvchi bilan telefon orqali
                kelishiladi. Yetkazib berish narxi jami summaga kirmaydi.
              </p>
              <div className="row">
                <b>Jami</b>
                <strong>{money(total)}</strong>
              </div>
              {user ? (
                <button
                  className="primary"
                  disabled={busy || lines.some((p) => p.qty > p.available)}
                >
                  Buyurtmani tasdiqlash
                </button>
              ) : (
                <p>Buyurtma berish uchun yuqoridagi Kirish tugmasini bosing.</p>
              )}
            </form>
          </div>
        ) : (
          <div className="blank">
            <ShoppingBag />
            Savatingiz bo‘sh
            <button className="primary" onClick={() => nav("list")}>
              Do‘konga qaytish
            </button>
          </div>
        ))}
      {screen === "orders" && (
        <>
          {!orders.length && (
            <div className="blank">
              <Package />
              Hozircha buyurtma yo‘q
            </div>
          )}
          {orders.map((o) => (
            <article key={o.id} className="purchase">
              <div className="row">
                <h3>#{o.id.slice(0, 8).toUpperCase()}</h3>
                <strong>{status[o.status]}</strong>
              </div>
              <small>{new Date(o.created).toLocaleString(lang)}</small>
              <p>
                {o.name} · <a href={"tel:" + o.phone}>{o.phone}</a> · {o.city}
              </p>
              {o.lines.map((l) => (
                <div className="row" key={l.id}>
                  <span>
                    {l.title} × {l.qty}
                  </span>
                  <span>{money(l.price * l.qty)}</span>
                </div>
              ))}
              <div className="row">
                <strong>{money(o.total)}</strong>
                {manage && !["done", "cancelled"].includes(o.status) && (
                  <select
                    aria-label="Buyurtma holati"
                    disabled={busy}
                    value={o.status}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (
                        confirm(
                          t("Buyurtma holati") + " · " + t(status[val]) + "?",
                        )
                      )
                        run(() =>
                          api("shop/orders", "PUT", { id: o.id, status: val }),
                        );
                    }}
                  >
                    {Object.entries(status).map(([v, n]) => (
                      <option key={v} value={v} disabled={v === "new"}>
                        {n}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </article>
          ))}
        </>
      )}
    </div>
  );
}
