/** @jsxImportSource ./i18n */
import { lang, t } from "./i18n/translate";
import React, { useState, useEffect, lazy, Suspense } from "react";
import {
  LayoutDashboard,
  Package,
  Box,
  BookOpen,
  FolderOpen,
  Users,
  Plus,
  Pencil,
  Trash2,
  Search,
  Eye,
  EyeOff,
  Upload,
  Download,
  File,
  ChevronUp,
  ChevronDown,
  Check,
  X,
  Save,
  Image,
  FileCode2,
  Layers,
  MousePointerClick,
  Paperclip,
} from "lucide-react";
import { api } from "./Account";
import { boards, levels } from "./projects";
import "./admin.css";
const Viewer = lazy(() => import("./Viewer"));
const tabs = [
  ["project", "Loyihalar", Box],
  ["intro", "Kirish darslari", BookOpen],
  ["files", "Fayllar", FolderOpen],
  ["members", "Foydalanuvchilar", Users],
];
const url = (file) => "/api/files/" + file.id;
const mediaSize = (f) =>
  f.bytes > 1048576
    ? (f.bytes / 1048576).toFixed(1) + " MB"
    : Math.ceil(f.bytes / 1024) + " KB";
const pic = (p) =>
  p.cover ||
  (p.file
    ? "./boards/" + p.file
    : p.id && !p.id.startsWith("p-")
      ? "./models/" + p.id + ".webp"
      : null);
const empty = (kind) => ({
  kind,
  title: "",
  board: "Arduino Uno",
  published: false,
  time: 30,
  filename: "loyiha.ino",
  code: "",
  ...(kind === "project"
    ? {
        color: "#eeeaff",
        level: 0,
        desc: "",
        steps: [["", "", "", ""]],
        wires: [],
        parts: [],
        setup: "",
        safety: "",
      }
    : {
        tint: "#dcf7f6",
        ink: "#006e72",
        parts: [[50, 50, "", ""]],
        setup: [""],
        summary: "",
        project: "",
      }),
});
const choices = { cover: "jpg,jpeg,png,webp", glb: "glb", print: "stl,zip" };
function UploadButton({
  upload,
  types = "jpg,jpeg,png,webp,glb,stl,zip",
  busy,
}) {
  return (
    <label className="upload">
      <Upload /> {busy ? "Kuting…" : "Fayl yuklash"}
      <input
        type="file"
        disabled={busy}
        accept={types
          .split(",")
          .map((t) => "." + t)
          .join(",")}
        onChange={(event) => {
          const f = event.target.files[0];
          event.target.value = "";
          if (f) upload(f);
        }}
      />
    </label>
  );
}
function Asset({ p, field, label, set, files, upload, busy }) {
  const types = choices[field];
  const list = files.filter((f) =>
    types.split(",").includes(f.id.split(".").pop()),
  );
  return (
    <div className="asset">
      <strong>{label}</strong>
      <div className="asset-fields">
        <select
          aria-label={label}
          value={p[field] || ""}
          onChange={(e) => set(field, e.target.value)}
        >
          <option value="">
            {p.id && !p.id.startsWith("p-") ? "Asl fayl" : "Fayl tanlang"}
          </option>
          {list.map((f) => (
            <option key={f.id} value={url(f)}>
              {f.name} · {mediaSize(f)}
            </option>
          ))}
        </select>
        <UploadButton
          {...{ types, busy }}
          upload={(f) => upload(f, (path) => set(field, path))}
        />
      </div>
      {p[field] && (
        <button type="button" className="plain" onClick={() => set(field, "")}>
          <X />
          Biriktirmani olib tashlash
        </button>
      )}
    </div>
  );
}
function Rows({ rows, change, labels, blank, title, minimum = 0, active }) {
  const [selected, select] = active || [null, () => {}];
  function swap(i, k) {
    const copy = rows.slice();
    [copy[i], copy[k]] = [copy[k], copy[i]];
    change(copy);
    select(k);
  }
  return (
    <div className="edit-rows">
      {rows.map((r, i) => (
        <div
          key={i}
          className={"edit-row " + (selected === i ? "mark" : "")}
          onFocus={() => select(i)}
        >
          <div className="row">
            <strong>
              {title} {i + 1}
            </strong>
            <div className="admin-actions">
              <button
                type="button"
                className="icon"
                title="Yuqoriga"
                disabled={!i}
                onClick={() => swap(i, i - 1)}
              >
                <ChevronUp />
              </button>
              <button
                type="button"
                className="icon"
                title="Pastga"
                disabled={i === rows.length - 1}
                onClick={() => swap(i, i + 1)}
              >
                <ChevronDown />
              </button>
              <button
                type="button"
                className="icon danger"
                title="Qatorni o‘chirish"
                disabled={rows.length <= minimum}
                onClick={() => {
                  change(rows.filter((_, j) => i !== j));
                  select(0);
                }}
              >
                <Trash2 />
              </button>
            </div>
          </div>
          <div className="fields">
            {labels.map(([name, type], j) => {
              const Input = type === "long" ? "textarea" : "input";
              return (
                <label
                  className={
                    type === "long" || labels.length === 1 ? "wide" : ""
                  }
                  key={name}
                >
                  {name}
                  <Input
                    value={r[j]}
                    {...(typeof r[j] === "number"
                      ? {
                          type: "number",
                          min: type === "pct" ? 0 : 1,
                          max: type === "pct" ? 100 : 10000,
                        }
                      : {})}
                    required={type !== "optional"}
                    onChange={(e) =>
                      change(
                        rows.map((row, k) =>
                          k !== i
                            ? row
                            : r.map((v, m) =>
                                m !== j
                                  ? v
                                  : typeof v === "number"
                                    ? Number(e.target.value)
                                    : e.target.value,
                              ),
                        ),
                      )
                    }
                  />
                </label>
              );
            })}
          </div>
        </div>
      ))}
      <button
        type="button"
        className="add-row"
        onClick={() => {
          change([...rows, [...blank]]);
          select(rows.length);
        }}
      >
        <Plus />
        {title} qo‘shish
      </button>
    </div>
  );
}
function Editor({ initial, files, upload, busy, save, cancel, error }) {
  const [p, update] = useState(initial),
    active = useState(0);
  const intro = p.kind === "intro";
  const set = (k, v) => update((old) => ({ ...old, [k]: v }));
  const field = (k, name, type = "text", required = false) => {
    const Input = type === "textarea" ? "textarea" : "input";
    return (
      <label className={type === "textarea" ? "wide" : ""}>
        {name}
        <Input
          name={k}
          type={type}
          required={required}
          value={p[k] ?? ""}
          list={k === "board" ? "controllers" : undefined}
          {...(type === "number" ? { min: 1, max: 10000 } : {})}
          onChange={(e) =>
            set(k, type === "number" ? Number(e.target.value) : e.target.value)
          }
        />
      </label>
    );
  };
  const toggle = (k, title) => (
    <label className="tick">
      <input
        type="checkbox"
        checked={!!p[k]}
        onChange={(e) => set(k, e.target.checked)}
      />
      {title}
    </label>
  );
  const asset = (field, label) => (
    <Asset key={field} {...{ p, field, label, set, files, upload, busy }} />
  );
  const rows = (key, title, labels, blank, minimum = 0) => (
    <Rows
      {...{ title, labels, blank, minimum }}
      rows={p[key]}
      change={(v) => set(key, v)}
    />
  );
  const source = pic(p);
  const [current, select] = active;
  function place(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    set(
      "parts",
      p.parts.map((v, i) =>
        i === current
          ? [
              Math.round((100 * (e.clientX - rect.x)) / rect.width),
              Math.round((100 * (e.clientY - rect.y)) / rect.height),
              ...v.slice(2),
            ]
          : v,
      ),
    );
  }
  const heading = p.id
    ? "Tahrirlash"
    : intro
      ? "Yangi kirish darsi"
      : "Yangi loyiha";
  const stop = () => {
    if (
      JSON.stringify(p) === JSON.stringify(initial) ||
      confirm(t("Saqlanmagan o‘zgarishlar bekor qilinsinmi?"))
    )
      cancel();
  };
  useEffect(() => {
    const warn = (e) => {
      if (JSON.stringify(p) !== JSON.stringify(initial)) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [p, initial]);
  return (
    <form
      className="editor"
      onSubmit={(e) => {
        e.preventDefault();
        save(p);
      }}
    >
      <div className="admin-bar">
        <h1>{heading}</h1>
        <div className="admin-actions">
          <button
            type="button"
            disabled={busy}
            onClick={stop}
            className="plain"
          >
            Bekor qilish
          </button>
          {toggle("published", "Nashr qilish")}
          <button className="primary" disabled={busy}>
            <Save />
            {busy ? "Kuting…" : "Saqlash"}
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
      </div>
      <div className="edit-grid">
        <div>
          <section>
            <h2>
              <Pencil />
              Asosiy ma’lumotlar
            </h2>
            <div className="fields">
              {field("title", "Nomi", "text", true)}
              {field("board", "Plata", "text", true)}
              <datalist id="controllers">
                {boards.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </datalist>
              {field("time", "Davomiyligi (daqiqa)", "number", true)}
              {intro ? (
                field("project", "Mini-loyiha", "text", true)
              ) : (
                <label>
                  Daraja
                  <select
                    value={p.level}
                    onChange={(e) => set("level", Number(e.target.value))}
                  >
                    {levels.map((v, i) => (
                      <option key={v} value={i}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {field(
                intro ? "summary" : "desc",
                "Qisqa tavsif",
                "textarea",
                true,
              )}
              {intro ? (
                <>
                  {field("about", "Plata haqida", "textarea")}
                  {field("goal", "Maqsad", "textarea")}
                  {field("needs", "Kerakli jihozlar", "textarea")}
                </>
              ) : (
                toggle("featured", "Hafta loyihasi")
              )}
            </div>
          </section>
          {intro ? (
            <>
              <section>
                <h2>
                  <MousePointerClick />
                  Rasmdagi qismlar
                </h2>
                <p>
                  Qatorni tanlang va belgi joyini rasm ustiga bosib
                  o‘zgartiring.
                </p>
                {source && (
                  <div className="pin-map" onClick={place}>
                    <img src={source} alt="Plata" />
                    {p.parts.map(([x, y], i) => (
                      <button
                        type="button"
                        key={i}
                        className="marker"
                        aria-pressed={i === current}
                        style={{ left: x + "%", top: y + "%" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          select(i);
                        }}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                )}
                <Rows
                  title="Belgi"
                  active={active}
                  rows={p.parts}
                  change={(v) => set("parts", v)}
                  labels={[
                    ["X (%)", "pct"],
                    ["Y (%)", "pct"],
                    ["Nomi"],
                    ["Izoh", "long"],
                  ]}
                  blank={[50, 50, "", ""]}
                  minimum={1}
                />
              </section>
              <section>
                <h2>
                  <Layers />
                  Tayyorlash
                </h2>
                <div className="fields">
                  {field("tool", "Dastur")}
                  {field("url", "Rasmiy havola", "url")}
                  {field("packageUrl", "Paket manzili")}
                </div>
                <Rows
                  rows={p.setup.map((v) => [v])}
                  change={(v) => set("setup", v.flat())}
                  title="Qadam"
                  labels={[["Ko‘rsatma", "long"]]}
                  blank={[""]}
                  minimum={1}
                />
              </section>
            </>
          ) : (
            <>
              <section>
                <h2>
                  <Layers />
                  Yig‘ish bosqichlari
                </h2>
                {rows(
                  "steps",
                  "Qadam",
                  [
                    ["GLB guruh nomi (ixtiyoriy)", "optional"],
                    ["Sarlavha"],
                    ["Bajarish tartibi", "long"],
                    ["Tekshiruv (ixtiyoriy)", "optional"],
                  ],
                  ["", "", "", ""],
                  1,
                )}
              </section>
              <section>
                <h2>
                  <Box />
                  Detallar
                </h2>
                {rows(
                  "parts",
                  "Detal",
                  [
                    ["GLB guruh nomi (ixtiyoriy)", "optional"],
                    ["Nomi"],
                    ["Soni"],
                  ],
                  ["", "", 1],
                )}
              </section>
              <section>
                <h2>
                  <Paperclip />
                  Elektr sxemasi
                </h2>
                {rows(
                  "wires",
                  "Sim",
                  [["Qayerdan"], ["Qayerga"], ["Vazifasi", "long"]],
                  ["", "", ""],
                )}
                {field("safety", "Xavfsizlik", "textarea")}
              </section>
            </>
          )}
          <section>
            <h2>
              <FileCode2 />
              Dasturlash
            </h2>
            {field(intro ? "run" : "setup", "Ishga tushirish", "textarea")}
            {field("filename", "Fayl nomi", "text", true)}
            {field("code", "Dastur kodi", "textarea")}
            {intro && (
              <>
                {field("logic", "Kod izohi", "textarea")}
                {field("test", "Natijani tekshirish", "textarea")}
                {field("fix", "Xatolarni tuzatish", "textarea")}
                <label>
                  Virtual mashq
                  <select
                    value={p.experiment || ""}
                    onChange={(e) => set("experiment", e.target.value)}
                  >
                    <option value="">Mashqsiz</option>
                    <option value="arduino">LED</option>
                    <option value="esp32">Hisoblagich</option>
                    <option value="raspberry">Termometr</option>
                  </select>
                </label>
              </>
            )}
          </section>
        </div>
        <aside>
          <section>
            <h2>
              <Image />
              Rasm va fayllar
            </h2>
            <div
              className="cover-preview"
              style={{ background: p.color || p.tint }}
            >
              {source ? <img src={source} alt="Muqova" /> : <Image />}
            </div>
            <p>Har bir fayl 25 MB gacha</p>
            {asset("cover", "Muqova · JPG, PNG, WebP")}
            {intro ? (
              <>
                {field("credit", "Foto muallifi va litsenziya")}
                {field("tint", "Fon", "color")}
                {field("ink", "Matn rangi", "color")}
              </>
            ) : (
              <>
                {field("color", "Fon", "color")}
                {asset("glb", "3D model · GLB")}
                {p.glb && (
                  <div className="model-check">
                    <Suspense fallback="3D…">
                      <Viewer
                        p={{ ...p, view: p.view || [0.7, 0.55] }}
                        focus=""
                        pick={() => {}}
                        full
                      />
                    </Suspense>
                  </div>
                )}
                {asset("print", "Chop etish · STL yoki ZIP")}
                {p.id &&
                  !p.id.startsWith("p-") &&
                  !p.print &&
                  toggle("hideKit", "Asl STL to‘plamini yashirish")}
              </>
            )}
          </section>
        </aside>
      </div>
    </form>
  );
}
export default function Admin({ data, reload, go }) {
  const [member, editMember] = useState(null);
  const [tab, select] = useState("project"),
    [draft, edit] = useState(null),
    [files, setFiles] = useState([]),
    [members, setMembers] = useState([]),
    [search, query] = useState(""),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [notice, notify] = useState("");
  useEffect(() => {
    Promise.all([api("files"), api("members")])
      .then(([f, m]) => {
        setFiles(f);
        setMembers(m);
      })
      .catch((e) => fail(e.message));
  }, []);
  const lists = {
    files,
    members,
    project: data.items.filter((p) => p.kind === "project"),
    intro: data.items.filter((p) => p.kind === "intro"),
  };
  const list = lists[tab].filter((item) =>
    [item.title, item.name, item.board, item.email]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const content = tab === "intro" || tab === "project";
  const change = (p) => {
    edit(p);
    fail("");
    notify("");
    window.scrollTo(0, 0);
  };
  async function run(fn) {
    if (busy) return;
    wait(true);
    fail("");
    notify("");
    try {
      await fn();
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  const save = (p, remove = false) =>
    run(async () => {
      if (remove && !confirm(t("O‘chirish") + " · " + t(p.title) + "?")) return;
      await api("items", remove ? "DELETE" : p.id ? "PUT" : "POST", p);
      await reload();
      change(null);
      query("");
      notify(
        remove
          ? "O‘chirildi"
          : p.published
            ? "Nashr qilindi"
            : "Qoralama saqlandi",
      );
    });
  const upload = (file, attach) =>
    run(async () => {
      if (file.size > 25 * 1024 * 1024)
        throw Error("Fayl 25 MB dan oshmasligi kerak.");
      const f = await api(
        "files?name=" + encodeURIComponent(file.name),
        "POST",
        file,
      );
      setFiles((prev) => [f, ...prev]);
      if (attach) attach(url(f));
      else notify("Fayl yuklandi");
    });
  return (
    <div className="admin">
      {member && (
        <ProfileForm
          member={member}
          close={() => editMember(null)}
          submit={async (values) => {
            await api("members", member.id ? "PUT" : "POST", {
              ...values,
              id: member.id,
            });
            setMembers(await api("members"));
            editMember(null);
            notify("Profil saqlandi");
          }}
        />
      )}
      {draft ? (
        <Editor
          {...{
            initial: draft,
            files,
            upload,
            busy,
            save,
            cancel: () => change(null),
            error,
          }}
        />
      ) : (
        <>
          <div className="admin-heading">
            <div>
              <LayoutDashboard />
              Admin paneli
            </div>
            <div className="row" style={{ flexWrap: "wrap" }}>
              <h1 style={{ color: "#181b30" }}>Boshqaruv paneli</h1>
              <a className="primary" href="#admin/shop">
                <Package />
                Do‘kon va buyurtmalar
              </a>
            </div>
          </div>
          <div className="admin-tabs">
            {tabs.map(([key, label, Icon]) => (
              <button
                key={key}
                aria-pressed={key === tab}
                onClick={() => {
                  select(key);
                  query("");
                  fail("");
                  notify("");
                }}
              >
                <span>
                  <Icon />
                </span>
                <div>
                  {label}
                  <strong>{lists[key].length}</strong>
                </div>
              </button>
            ))}
          </div>
          <section className="inventory">
            <div className="inventory-bar">
              <h2>{tabs.find((t) => t[0] === tab)[1]}</h2>
              <label>
                <Search />
                <input
                  type="search"
                  placeholder="Qidirish…"
                  value={search}
                  onChange={(e) => query(e.target.value)}
                />
              </label>
              {content ? (
                <button className="primary" onClick={() => change(empty(tab))}>
                  <Plus />
                  {tab === "project" ? "Yangi loyiha" : "Yangi dars"}
                </button>
              ) : tab === "files" ? (
                <UploadButton {...{ busy, upload }} />
              ) : (
                <button className="primary" onClick={() => editMember({})}>
                  <Plus />
                  Profil qo‘shish
                </button>
              )}
            </div>
            {error && <p role="alert">{error}</p>}
            {notice && (
              <p className="success" role="status">
                <Check />
                {notice}
              </p>
            )}
            {!list.length && (
              <div className="blank">
                <FolderOpen />
                {search ? "Hech narsa topilmadi" : "Hozircha bo‘sh"}
              </div>
            )}
            {list.map((p) =>
              content ? (
                <div className="inventory-item" key={p.id}>
                  <div
                    className="preview-tile"
                    style={{ background: p.color || p.tint }}
                  >
                    {pic(p) ? <img src={pic(p)} alt="" /> : <Image />}
                  </div>
                  <div className="item-name">
                    <button onClick={() => change(p)}>{p.title}</button>
                    <small>
                      {p.board} · {p.time} daqiqa{" "}
                      {p.steps && " · " + p.steps.length + " qadam"}
                    </small>
                  </div>
                  <button
                    className={"publish-state " + (p.published ? "live" : "")}
                    disabled={busy}
                    title={
                      p.published ? "Qoralamaga o‘tkazish" : "Nashr qilish"
                    }
                    onClick={() => save({ ...p, published: !p.published })}
                  >
                    {p.published ? (
                      <>
                        <Eye />
                        Nashrda
                      </>
                    ) : (
                      <>
                        <EyeOff />
                        Qoralama
                      </>
                    )}
                  </button>
                  <div className="admin-actions">
                    {p.published && (
                      <button
                        className="icon"
                        title="Darsni ochish"
                        onClick={() =>
                          go((p.kind === "intro" ? "intro/" : "home/") + p.id)
                        }
                      >
                        <Eye />
                      </button>
                    )}
                    <button
                      className="icon"
                      title="Tahrirlash"
                      onClick={() => change(p)}
                    >
                      <Pencil />
                    </button>
                    <button
                      className="icon danger"
                      disabled={busy}
                      title="O‘chirish"
                      onClick={() => save(p, true)}
                    >
                      <Trash2 />
                    </button>
                  </div>
                </div>
              ) : tab === "files" ? (
                <div className="inventory-item" key={p.id}>
                  <div className="preview-tile">
                    {/\.(jpg|png|webp)$/.test(p.id) ? (
                      <img src={url(p)} alt="" />
                    ) : (
                      <File />
                    )}
                  </div>
                  <div className="item-name">
                    <strong translate="no">{p.name}</strong>
                    <small>
                      {mediaSize(p)} ·{" "}
                      {
                        data.items.filter((record) =>
                          [record.cover, record.glb, record.print].includes(
                            url(p),
                          ),
                        ).length
                      }{" "}
                      ta darsda
                    </small>
                  </div>
                  <div className="admin-actions">
                    <a
                      className="icon"
                      title="Yuklab olish"
                      href={url(p)}
                      download={p.name}
                    >
                      <Download />
                    </a>
                    <button
                      className="icon"
                      title="Nomini o‘zgartirish"
                      onClick={() =>
                        run(async () => {
                          const name = prompt(
                            t("Yangi nom (kengaytmasiz)"),
                            p.name.replace(/\.[^.]+$/, ""),
                          );
                          if (!name) return;
                          await api("files/" + p.id, "PUT", { name });
                          setFiles(await api("files"));
                          notify("Nomi o‘zgartirildi");
                        })
                      }
                    >
                      <Pencil />
                    </button>
                    <button
                      className="icon danger"
                      disabled={busy}
                      title="O‘chirish"
                      onClick={() =>
                        run(async () => {
                          if (!confirm(t("O‘chirish") + " · " + p.name + "?"))
                            return;
                          await api("files/" + p.id, "DELETE");
                          setFiles(files.filter((f) => f !== p));
                          notify("Fayl o‘chirildi");
                        })
                      }
                    >
                      <Trash2 />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="inventory-item" key={p.id}>
                  <div className="preview-tile">
                    <Users />
                  </div>
                  <div className="item-name">
                    <strong translate="no">{p.name}</strong>
                    <small>{p.email}</small>
                  </div>
                  <small>
                    {p.id.startsWith("pending:")
                      ? "Kutilmoqda"
                      : new Date(p.joined).toLocaleDateString(lang)}
                  </small>
                  {p.email !== data.user.email && (
                    <div className="admin-actions">
                      <button
                        className="icon"
                        title="Ismni o‘zgartirish"
                        onClick={() => editMember(p)}
                      >
                        <Pencil />
                      </button>
                      <button
                        className="icon danger"
                        title="Profilni o‘chirish"
                        onClick={() =>
                          run(async () => {
                            if (
                              !confirm(
                                p.name +
                                  " " +
                                  t(
                                    "profili va dars natijalari o‘chirilsinmi? Kirish hisobi saqlanadi.",
                                  ),
                              )
                            )
                              return;
                            await api("members", "DELETE", { id: p.id });
                            setMembers(await api("members"));
                            notify("Profil o‘chirildi");
                          })
                        }
                      >
                        <Trash2 />
                      </button>
                    </div>
                  )}
                </div>
              ),
            )}
          </section>
        </>
      )}
    </div>
  );
}

function ProfileForm({ member, close, submit }) {
  const ref = React.useRef();
  const [error, report] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog className="auth-dialog" ref={ref} onCancel={close}>
      <div className="row">
        <h2>{member.id ? "Ismni tahrirlash" : "O‘quvchi profili"}</h2>
        <button className="icon" onClick={close}>
          <X />
        </button>
      </div>
      <p>
        {member.id
          ? member.email
          : "Bu yerda o‘quvchi uchun joy ajratasiz. Taklif yuborilmaydi va saytga kirish huquqi o‘zgarmaydi. Profil ro‘yxatdan o‘tgach faollashadi."}
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            await submit(Object.fromEntries(new FormData(e.target)));
          } catch (e) {
            report(e.message);
            setBusy(false);
          }
        }}
      >
        <label>
          Ism
          <input
            name="name"
            maxLength="80"
            defaultValue={member.name}
            required
          />
        </label>
        {!member.id && (
          <label>
            Email
            <input type="email" name="email" required />
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          Saqlash
        </button>
      </form>
    </dialog>
  );
}
