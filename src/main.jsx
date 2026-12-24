/** @jsxImportSource ./i18n */
import { assessmentsEnabled } from "./features.js";
import { localizedLesson } from "./studio";
import { lang, t } from "./i18n/translate";
document.documentElement.lang = lang;
import React, { useEffect, useState, useRef, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  Bookmark,
  LayoutGrid,
  Store,
  GraduationCap,
  Search,
  SlidersHorizontal,
  X,
  Clock3,
  Layers,
  ArrowRight,
  Box,
  ChevronDown,
  Check,
  ChevronLeft,
  Printer,
  Flame,
  ArrowLeft,
  ListChecks,
  TriangleAlert,
  BookOpen,
  CodeXml,
  CircuitBoard,
  Package,
  CheckCircle2,
  RotateCcw,
  Cpu,
  Compass,
} from "lucide-react";
import { duration, levels, boards as baseBoards, partNames } from "./projects";

import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import { Wiring, color as wireColor } from "./Wiring";
import "./style.css";
import { Save, CodeBlock } from "./LessonControls";
import { Account, api, useStudy } from "./Account";
const Admin = lazy(() => import("./Admin"));
import { IntroList, IntroLesson } from "./Intro";
import { Practice, Reference, photo } from "./Practice";
import { PrintLink, PrintDialog } from "./Printing";
const Viewer = lazy(() => import("./Viewer"));
import {
  FlaskConical,
  BrainCircuit,
  MessagesSquare,
  Trophy,
} from "lucide-react";
const Academy = lazy(() => import("./Academy"));
import { Theme, Library, Assembly, Guide } from "./Workshop";
import { labs } from "./workshops";
import "./workshop.css";
try {
  document.documentElement.dataset.mode =
    localStorage.getItem("lemase:mode") || "light";
} catch {}
function Shortcuts({ projects }) {
  return (
    <div className="academy-access">
      <Library projects={projects} />
      <Theme />
      {[
        ["lab", "Laboratoriya", FlaskConical],
        ...(assessmentsEnabled
          ? [
              ["lab/quiz", "Testlar", BrainCircuit],
              ["lab/awards", "Sertifikatlar", Trophy],
            ]
          : []),
        ["lab/mentor", "AI ustoz", MessagesSquare],
      ].map(([route, label, Icon]) => (
        <a key={route} href={"#" + route}>
          <Icon />
          {t(label)}
        </a>
      ))}
    </div>
  );
}
const Shop = lazy(() => import("./Shop"));
const pages = [
  ["home", "Loyihalar", LayoutGrid],
  ["intro", "Kirish darslari", BookOpen],
  ["shop", "Do‘kon", Store],
  ["learn", "Darslarim", GraduationCap],
  ["saved", "Saqlanganlar", Bookmark],
];
const tabs = [
  ["Qadamlar", ListChecks],
  ["Detallar", Package],
  ["Sxema", CircuitBoard],
  ["Kod", CodeXml],
];
const model = (p) => p.cover || "./models/" + (p.template || p.id) + ".webp";
const count = (p) => p.steps.length;
const hasModel = (p) => p.glb || p.template || !p.id.startsWith("p-");
function Meta({ p }) {
  return (
    <div className="meta">
      <span>
        <Clock3 />
        {duration(p.time)}
      </span>
      <b />
      <span>
        <Layers />
        {count(p)} qadam
      </span>
    </div>
  );
}
function Level({ p }) {
  return (
    <span className={"level l" + p.level}>
      <i>
        <em />
        <em />
        <em />
      </i>
      {levels[p.level]}
    </span>
  );
}
function ChipIcon({ board }) {
  if (board.startsWith("Arduino"))
    return (
      <svg viewBox="0 0 32 22" className="arduino" fill="none" stroke="#009ba4">
        <path
          d="M16 11C12-1 1 2 1.5 11S13 22 16 11C21-1 31 2 30.5 11S20 22 16 11Z"
          strokeWidth="3.2"
        />
        <path d="M6 11h5m10 0h5m-2.5-2.5v5" strokeWidth="2" />
      </svg>
    );
  if (!board.startsWith("Raspberry")) return <Cpu size={17} />;
  return (
    <svg viewBox="0 0 22 25" fill="#db1555" stroke="#222136" strokeWidth="1.3">
      <path fill="#65c947" d="M11 7Q3 9 2 1Q10 0 11 7Q13 0 20 1Q19 9 11 7Z" />
      {[
        [8, 10],
        [14, 10],
        [5.5, 14],
        [16.5, 14],
        [8, 18],
        [14, 18],
        [11, 21],
        [11, 14],
      ].map(([x, y]) => (
        <circle key={x + ":" + y} cx={x} cy={y} r="3.4" />
      ))}
    </svg>
  );
}
function Header({ page, q, search, go, progress, data }) {
  const input = useRef();
  useEffect(() => {
    function on(e) {
      if (e.key === "Escape") {
        input.current?.blur();
      }
      if (
        !document.querySelector("dialog[open]") &&
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  return (
    <header>
      <div className="wrap top">
        <a href="#home" onClick={() => go("home")} className="brand">
          <span className="brand-symbol" aria-hidden="true" />
          <span className="brand-word" role="img" aria-label="Lemase" />
        </a>
        <nav>
          {pages.map(([key, label, I]) => (
            <a
              key={key}
              href={"#" + key}
              className={page === key ? "active" : ""}
              onClick={() => go(key)}
            >
              <I />
              {label}
            </a>
          ))}
        </nav>
        <label className="search">
          <Search />
          <input
            ref={input}
            type="search"
            placeholder={
              page === "shop" ? "Mahsulot qidirish" : "Dars yoki loyiha..."
            }
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          {!q && <kbd>/</kbd>}
        </label>
        <select
          className="language"
          aria-label="Til / Language / Язык"
          value={lang}
          onChange={(e) => {
            localStorage.setItem("lemase:lang", e.target.value);
            location.reload();
          }}
        >
          <option value="uz">UZ</option>
          <option value="ru">RU</option>
          <option value="en">EN</option>
        </select>
        <Account {...{ data, go, progress }} />
      </div>
    </header>
  );
}
function Hero({ store, index, setIndex }) {
  const featured = store.projects
    .filter((p) => p.featured)
    .sort(
      (a, b) =>
        ["drone", "arm", "car"].indexOf(a.id) -
        ["drone", "arm", "car"].indexOf(b.id),
    );
  const p = featured[index] || featured[0] || store.projects[0];
  if (!p) return null;
  return (
    <section className={"hero hero-" + index}>
      <div className="art">
        <div className="rings">
          <div />
          <div />
          <div />
        </div>
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="hero-info" key={p.id}>
        <span className="feature">
          <Flame size={15} fill="currentColor" />
          Lemase · 3D ustaxona
        </span>
        <h1>O‘z qo‘lingiz bilan yarating</h1>
        <p>
          Arduino, ESP32 va Raspberry Pi loyihalarini 3D da yig‘ing. Simlarni
          ulang, kodni sinang va STL detallarni chop eting.
        </p>
        <div className="actions">
          <button className="primary" onClick={() => store.go("intro")}>
            Kirish darslari
            <ArrowRight />
          </button>
          <button className="hero-try" onClick={() => store.open(p)}>
            {p.title} ↗
          </button>
        </div>
      </div>
      <button
        className="showcase"
        title="3D modelni ochish"
        onClick={() => (hasModel(p) ? store.view(p) : store.open(p))}
      >
        <img key={p.id} src={model(p)} alt={p.title} />
      </button>
      <button
        className="see3d"
        onClick={() => (hasModel(p) ? store.view(p) : store.open(p))}
      >
        <Box />
        {hasModel(p) ? "3D ko‘rish" : "Darsni ochish"}
      </button>
      <div className="dots">
        {featured.map((item, i) => (
          <button
            key={i}
            title={item.title}
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  );
}
function Filters({ filter, update, close }) {
  const [draft, set] = useState(filter);
  return (
    <>
      <div className="catch" onClick={close} />
      <div className="popup filter">
        <div className="row">
          <strong>Filtrlar</strong>
          <button className="plain" onClick={close} aria-label="Yopish">
            <X />
          </button>
        </div>
        {[
          [levels, "level", "Murakkablik"],
          [
            ["1 soatgacha", "1–2 soat", "2 soatdan ortiq"],
            "time",
            "Davomiyligi",
          ],
        ].map(([options, key, label]) => (
          <fieldset key={key}>
            <legend>{label}</legend>
            {options.map((v, i) => (
              <label key={v}>
                <input
                  type="checkbox"
                  checked={draft[key].includes(i)}
                  onChange={() =>
                    set({ ...draft, [key]: toggled(draft[key], i) })
                  }
                />
                {v}
              </label>
            ))}
          </fieldset>
        ))}
        <div className="row">
          <button className="plain" onClick={() => set(empty)}>
            Tozalash
          </button>
          <button className="primary" onClick={() => update(draft)}>
            Qo‘llash
          </button>
        </div>
      </div>
    </>
  );
}
const toggled = (list, i) =>
  list.includes(i) ? list.filter((x) => x !== i) : [...list, i];
const empty = { level: [], time: [] };
function Catalog({
  store,
  page,
  board,
  setBoard,
  q,
  filter,
  setFilter,
  reset,
  index,
  setIndex,
}) {
  const [order, sort] = useState(() => {
    try {
      return sessionStorage.getItem("lemase:order") || "path";
    } catch {
      return "path";
    }
  });
  const pagingKey = JSON.stringify([page, q, board, filter, order]);
  const [paging, setPaging] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("lemase:page")) || {};
    } catch {
      return {};
    }
  });
  const catalogRef = useRef(null);
  useEffect(() => {
    try {
      sessionStorage.setItem("lemase:order", order);
    } catch {}
  }, [order]);
  const [filters, show] = useState(false);
  useEffect(() => {
    const f = (e) => {
      if (e.key === "Escape") show(false);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  const { projects, introductions } = store;
  const boards = [
    ...new Set([
      ...baseBoards,
      ...projects.map((p) => p.board),
      ...introductions.map((p) => p.board),
    ]),
  ];
  const home = page === "home";
  const normalize = (s) => s.toLowerCase().replace(/[^a-zа-яё0-9]/g, "");
  const listed = (p) =>
    home ||
    page === "intro" ||
    (page === "learn" ? store.progress[p.id] : store.saved.includes(p.id));
  const courses = introductions.filter(
    (p) =>
      listed(p) &&
      (page === "intro" ||
        ((!board || p.board === board) &&
          (!filter.level.length || filter.level.includes(0)) &&
          (!filter.time.length ||
            filter.time.includes(p.time <= 60 ? 0 : p.time <= 120 ? 1 : 2)))) &&
      normalize(
        [
          p.title,
          p.project,
          p.summary,
          p.about,
          p.needs,
          t(p.title),
          t(p.project),
          t(p.summary),
        ].join(" "),
      ).includes(normalize(q)),
  );
  if (page === "intro") return <IntroList {...{ courses, store }} expanded />;
  const data = projects.filter(
    (p) =>
      listed(p) &&
      (!board || p.board === board) &&
      (!filter.level.length || filter.level.includes(p.level)) &&
      (!filter.time.length ||
        filter.time.includes(p.time <= 60 ? 0 : p.time <= 120 ? 1 : 2)) &&
      normalize(
        p.title +
          t(p.title) +
          t(p.desc) +
          p.board +
          p.desc +
          p.parts.map((d) => d[1]).join(" "),
      ).includes(normalize(q)),
  );
  if (order === "path")
    data.sort((a, b) => a.level - b.level || a.time - b.time);
  if (order === "time") data.sort((a, b) => a.time - b.time);
  if (order === "name")
    data.sort((a, b) => t(a.title).localeCompare(t(b.title), lang));
  const perPage = 8,
    pages = Math.ceil(data.length / perPage);
  const current =
    paging.key === pagingKey
      ? Math.min(pages || 1, Math.max(1, Number(paging.number) || 1))
      : 1;
  const offset = (current - 1) * perPage;
  function turn(number) {
    const next = { key: pagingKey, number };
    setPaging(next);
    try {
      sessionStorage.setItem("lemase:page", JSON.stringify(next));
    } catch {}
    catalogRef.current?.scrollIntoView({ block: "start" });
  }
  const n = filter.level.length + filter.time.length;
  return (
    <>
      {(home || page === "learn") && !q && <Shortcuts projects={projects} />}
      {home && !q && <Hero {...{ store, index, setIndex }} />}
      {home && !q && !!introductions.length && (
        <IntroList courses={introductions} store={store} />
      )}
      <section className="catalog" ref={catalogRef}>
        <div className="row titlebar">
          <h2>
            {q
              ? "Qidiruv natijalari"
              : home
                ? "Barcha loyihalar"
                : page === "learn"
                  ? "Darslarim"
                  : "Saqlanganlar"}
          </h2>
          <select
            className="ordering"
            aria-label="Saralash"
            value={order}
            onChange={(e) => sort(e.target.value)}
          >
            <option value="path">Osonidan boshlab</option>
            <option value="time">Qisqa darslar</option>
            <option value="name">A → Z</option>
            <option value="admin">Muallif tartibi</option>
          </select>
          <div className="filter-wrap">
            <button
              className={"filter-btn " + (n ? "selected" : "")}
              onClick={() => show(true)}
            >
              <SlidersHorizontal />
              Filtrlar{n ? " · " + n : ""}
            </button>
            {filters && (
              <Filters
                filter={filter}
                update={(v) => {
                  setFilter(v);
                  show(false);
                }}
                close={() => show(false)}
              />
            )}
          </div>
          <div className="chips">
            {["", ...boards].map((b) => (
              <button
                key={b}
                className={board === b ? "selected" : ""}
                onClick={() => setBoard(b)}
              >
                {b ? <ChipIcon board={b} /> : null}
                {b || "Barchasi"}
              </button>
            ))}
          </div>
        </div>
        {(!home || q) && courses.length > 0 && (
          <IntroList {...{ courses, store }} />
        )}
        <div className="grid">
          {data.slice(offset, offset + perPage).map((p) => {
            const pr = store.progress[p.id];
            return (
              <article className="card" key={p.id}>
                <div className="thumb" style={{ background: p.color }}>
                  <Level p={p} />
                  <Save p={p} store={store} />
                  <img loading="lazy" src={model(p)} alt="" className={p.id} />
                  <PrintLink p={p} open={store.print} compact />
                </div>
                <div className="card-info">
                  <div className="chipline">
                    <ChipIcon board={p.board} />
                    {p.board}
                  </div>
                  <h3>
                    <button onClick={() => store.open(p)}>{p.title}</button>
                  </h3>
                  {pr ? (
                    <div className="pr">
                      <div className="row">
                        {pr.done ? "Tugallandi" : "Davom ettirish"}
                        <span>
                          {pr.done ? count(p) : pr.index} / {count(p)}
                        </span>
                      </div>
                      <progress
                        value={pr.done ? count(p) : pr.index}
                        max={count(p)}
                      />
                    </div>
                  ) : (
                    <Meta p={p} />
                  )}
                </div>
              </article>
            );
          })}
        </div>
        {pages > 1 && (
          <div className="pager" role="navigation" aria-label="Sahifalar">
            <span aria-live="polite">
              {offset + 1}–{Math.min(data.length, offset + perPage)} /{" "}
              {data.length}
            </span>
            <button
              disabled={current === 1}
              onClick={() => turn(current - 1)}
              aria-label="Oldingi sahifa"
            >
              <ChevronLeft />
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1)
              .filter(
                (i) => i === 1 || i === pages || Math.abs(current - i) <= 1,
              )
              .map((i) => (
                <button
                  key={i}
                  aria-current={i === current ? "page" : undefined}
                  onClick={() => turn(i)}
                >
                  {i}
                </button>
              ))}
            <button
              disabled={current === pages}
              onClick={() => turn(current + 1)}
              aria-label="Keyingi sahifa"
            >
              <ChevronLeft style={{ transform: "rotate(180deg)" }} />
            </button>
          </div>
        )}
        {!data.length && !(courses.length && (!home || q)) && (
          <div className="blank">
            <Compass />
            <h3>
              {board || q || n
                ? "Mos loyiha topilmadi"
                : page === "saved"
                  ? "Hali loyiha saqlanmadi"
                  : "Hali dars boshlanmadi"}
            </h3>
            <button className="primary" onClick={reset}>
              Barcha loyihalar
              <ArrowRight />
            </button>
          </div>
        )}
      </section>
    </>
  );
}
function Scene({ p, focus, pick, full }) {
  if (!hasModel(p))
    return <img className="poster" src={model(p)} alt={p.title} />;
  return (
    <Suspense
      fallback={<img className="poster" src={model(p)} alt={p.title} />}
    >
      <Viewer {...{ p, focus, pick, full }} />
    </Suspense>
  );
}
function Modal({ p, close, start, focus, pick, print }) {
  const d = useRef();
  useEffect(() => {
    const dialog = d.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={d}
      onCancel={close}
      onClick={(e) => {
        if (e.target === d.current) close();
      }}
    >
      <div className="row">
        <h2>{p.title}</h2>
        <button className="icon" onClick={close} aria-label="Yopish">
          <X />
        </button>
      </div>
      <div className="bigview">
        <Scene {...{ p, focus, pick }} full />
      </div>
      <div className="row">
        {p.print ? (
          <a href={p.print} download>
            <Printer /> Yuklash
          </a>
        ) : (
          !p.hideKit &&
          !p.id.startsWith("p-") && (
            <button className="open-print" onClick={() => print(p)}>
              <Printer />
              3D chop etish
            </button>
          )
        )}
        <button className="primary" onClick={start}>
          {location.hash.includes("/") ? "Darsga qaytish" : "Loyihani boshlash"}{" "}
          <ArrowRight />
        </button>
      </div>
    </dialog>
  );
}
function Circuit({ lesson, sel, choose }) {
  return (
    <>
      <h3>Elektr ulanishlari</h3>
      <p>
        Sim vazifasini ko‘rish uchun qatorni tanlang. Juft pinlar yozilgan
        tartibda ulanadi.
      </p>
      <div className="wires">
        {lesson.wires.map(([a, b], i) => {
          const color = wireColor(a, i);
          return (
            <button
              className={sel === i ? "wire active" : "wire"}
              key={i}
              onClick={() => {
                choose(i);
                document
                  .querySelector(".notice")
                  .scrollIntoView({ block: "nearest" });
              }}
            >
              <span>{a}</span>
              <svg
                viewBox="0 0 80 24"
                preserveAspectRatio="none"
                style={{ color }}
              >
                <path d="M4 12H76" stroke="currentColor" strokeWidth="3" />
                <circle cx="5" cy="12" r="5" />
                <circle cx="75" cy="12" r="5" />
              </svg>
              <span>{b}</span>
            </button>
          );
        })}
      </div>
      <p className="tip">{lesson.wires[sel][2]}</p>
    </>
  );
}
function Lesson({ store, p, back, saveProgress }) {
  const [sel, choose] = useState(0);
  const [tab, setTab] = useState(0),
    [focus, pick] = useState(""),
    [list, toggle] = useState(false);
  const lesson = p,
    { steps, parts } = lesson;
  const { index: raw, done } = store.progress[p.id] || {
    index: 0,
    done: false,
  };
  const i = Math.min(raw, steps.length - 1);
  const [key, title, body, check] = steps[i],
    last = i === steps.length - 1;
  const next = (index, done = false) => {
    saveProgress(p.id, { index, done });
    pick(done ? "" : steps[index][0]);
    toggle(false);
    setTab(0);
    if (matchMedia("(max-width:890px)").matches)
      document
        .querySelector(".lesson .panel")
        ?.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
  };
  return (
    <section className="lesson">
      <button onClick={back} className="plain">
        <ArrowLeft />
        Orqaga
      </button>
      <div className="row">
        <h1>{p.title}</h1>
        <button
          className="jump-step"
          onClick={(e) =>
            e.currentTarget
              .closest(".lesson")
              .querySelector(".panel")
              .scrollIntoView({ block: "start" })
          }
        >
          ↓ {i + 1}/{steps.length}
        </button>
        <Save store={store} p={p} />
      </div>
      <div className="studio">
        <div className="visual">
          {tab === 2 ? (
            <Wiring {...{ p, sel, choose, lesson }} />
          ) : (
            <>
              <div className="viewport">
                <Scene p={p} focus={focus} pick={pick} />
              </div>
              <select
                className="part-select"
                aria-label="3D model"
                value={focus}
                onChange={(e) => pick(e.target.value)}
              >
                <option value="">3D · Hammasi</option>
                {parts
                  .filter(
                    (a, i) =>
                      a[0] && parts.findIndex((x) => x[0] === a[0]) === i,
                  )
                  .map(([k, label]) => (
                    <option key={k} value={k}>
                      {partNames[k] || label}
                    </option>
                  ))}
              </select>
              <div className="parts-menu">
                {[
                  ["", "Hammasi"],
                  ...parts.filter(
                    (a, i) =>
                      a[0] && parts.findIndex((x) => x[0] === a[0]) === i,
                  ),
                ].map(([k, label]) => (
                  <button
                    key={k}
                    className={k === focus ? "selected" : ""}
                    onClick={() => pick(k)}
                  >
                    {p.id === "bot" && k === "sensor"
                      ? "Yuz paneli"
                      : k
                        ? partNames[k] || label
                        : label}
                  </button>
                ))}
              </div>
              {hasModel(p) && <Assembly p={p} />}
              <PrintLink p={p} open={store.print} />
              {store.quiz && !p.id.startsWith("p-") && (
                <a className="lesson-quiz" href={"#lab/" + p.id}>
                  <BrainCircuit /> Test ishlash
                </a>
              )}
            </>
          )}
        </div>
        <div className="panel">
          <div className="tabs">
            {tabs.map(([t, I], j) =>
              (j === 2 && !p.wires.length) ||
              (j === 3 && !p.code) ||
              (j === 1 && !p.parts.length) ? null : (
                <button
                  key={t}
                  className={j === tab ? "active" : ""}
                  onClick={() => {
                    setTab(j);
                    if (j === 1 && matchMedia("(max-width:890px)").matches)
                      requestAnimationFrame(() =>
                        document
                          .querySelector(".lesson .panel")
                          ?.scrollIntoView({ block: "start" }),
                      );
                    toggle(false);
                    if (j === 2 && matchMedia("(max-width:890px)").matches)
                      requestAnimationFrame(() =>
                        document
                          .querySelector(".diagram")
                          ?.scrollIntoView({ block: "start" }),
                      );
                  }}
                >
                  <I />
                  {t}
                </button>
              ),
            )}
          </div>
          <div className="content">
            {tab === 0 &&
              (done ? (
                <div className="blank">
                  <CheckCircle2 />
                  <h3>Dars tugallandi!</h3>
                  {store.quiz && !p.id.startsWith("p-") && (
                    <a className="primary" href={"#lab/" + p.id}>
                      Test ishlash
                    </a>
                  )}
                  <p>{p.title} loyihasining barcha bosqichlaridan o‘tdingiz.</p>
                  <button className="primary" onClick={back}>
                    Loyihalarga qaytish
                  </button>
                  <button className="plain" onClick={() => next(0)}>
                    <RotateCcw />
                    Qayta boshlash
                  </button>
                </div>
              ) : (
                <>
                  <button
                    className="plain step-select"
                    onClick={() => toggle(!list)}
                  >
                    {i + 1} / {steps.length} qadam <ChevronDown />
                  </button>
                  <progress value={i + 1} max={steps.length} />
                  {list ? (
                    <div className="steplist">
                      {steps.map(([_, t], j) => (
                        <button
                          className={j === i ? "active" : ""}
                          key={j}
                          onClick={() => next(j)}
                        >
                          {j + 1}. {t}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <>
                      <h3>{title}</h3>
                      <div className="step-tasks" key={i}>
                        {t(body)
                          .split(/(?<=[.!?])\s+(?=[A-ZА-ЯЁ0-9])/u)
                          .map((line, j) => (
                            <label key={j}>
                              <input type="checkbox" />
                              <span translate="no">{line}</span>
                            </label>
                          ))}
                      </div>
                      {key && (
                        <button
                          className="plain highlight"
                          onClick={() => {
                            pick(focus === key ? "" : key);
                            document
                              .querySelector(".visual")
                              .scrollIntoView({ block: "nearest" });
                          }}
                        >
                          <Box />
                          {focus === key
                            ? "To‘liq modelni ko‘rish"
                            : "Detalni 3D da ko‘rish"}
                        </button>
                      )}
                      <div className="check">
                        <CheckCircle2 />
                        <div>
                          <strong>Tekshiring</strong>
                          <p>{check}</p>
                        </div>
                      </div>
                      <Guide p={p} />
                      {!labs[p.template || p.id] &&
                        (last ? (
                          <Practice p={p} />
                        ) : (
                          i === 0 &&
                          (!p.id.startsWith("p-") || p.template) && (
                            <details className="trial">
                              <summary>
                                Barcha qadamlar bajarilgach sinang
                              </summary>
                              <Practice p={p} />
                            </details>
                          )
                        ))}
                    </>
                  )}
                  <div className="row step-buttons">
                    <button
                      className="icon"
                      disabled={!i}
                      title="Oldingi qadam"
                      onClick={() => next(i - 1)}
                    >
                      <ChevronLeft />
                    </button>
                    <button
                      className="primary"
                      onClick={() => next(last ? i : i + 1, last)}
                    >
                      {last ? "Darsni tugatish" : "Keyingi qadam"}
                      {last ? <Check /> : <ArrowRight />}
                    </button>
                  </div>
                </>
              ))}
            {tab === 1 && (
              <>
                <h3>Kerakli detallar</h3>
                <Library
                  projects={[
                    p,
                    ...(store.projects || []).filter((v) => v.id !== p.id),
                  ]}
                  initial={
                    parts.find((a) => a[0] === focus)?.[1] || parts[0][1]
                  }
                />
                <p>Qismni modelda ko‘rish uchun nomini tanlang.</p>
                {parts.map(([k, n, num], idx) => (
                  <button
                    className={"part " + (focus === k ? "active" : "")}
                    key={n}
                    onClick={() => {
                      pick(k === focus ? "" : k);
                      document
                        .querySelector(".visual")
                        .scrollIntoView({ block: "nearest" });
                    }}
                  >
                    {photo(p, idx) ? (
                      <img
                        className="part-photo"
                        src={photo(p, idx)}
                        loading="lazy"
                        alt={n}
                      />
                    ) : (
                      <Box />
                    )}
                    <span>{n}</span>
                    <b>{num} dona</b>
                  </button>
                ))}
                <Reference p={p} />
                <p>
                  Shuningdek, ulash simlari, mos mahkamlagichlar, USB kabel,
                  otvyortka va multimetr tayyorlang.
                </p>
              </>
            )}
            {tab === 2 && <Circuit {...{ lesson, sel, choose }} />}
            {tab === 3 && (
              <>
                <h3>
                  {p.filename.endsWith(".py")
                    ? "Python"
                    : p.filename.endsWith(".ino")
                      ? "Arduino IDE"
                      : p.filename}
                </h3>
                <p>{lesson.setup}</p>
                <CodeBlock filename={p.filename} code={lesson.code} />
              </>
            )}
          </div>
        </div>
      </div>
      <div className="safety">
        <TriangleAlert />
        {lesson.safety}
      </div>
    </section>
  );
}
function Preview({ p, close }) {
  const [progress, update] = useState({}),
    [selected, print] = useState(null);
  const Page = p.kind === "intro" ? IntroLesson : Lesson;
  return (
    <div className="wrap preview-body">
      <Page
        p={p}
        back={close}
        store={{ progress, saved: [], toggle: () => {}, print, go: close }}
        saveProgress={(id, v) => update({ [id]: v })}
      />
      {selected && <PrintDialog p={selected} close={() => print(null)} />}
    </div>
  );
}
function App({ data, reload }) {
  const { saved, setSaved, progress, setProgress, warning } = useStudy(data);
  const translated = React.useMemo(
    () => data.items.map((p) => localizedLesson(p, lang)),
    [data.items],
  );
  const projects = translated.filter(
      (p) => p.published && p.kind === "project",
    ),
    introductions = translated.filter((p) => p.published && p.kind === "intro");

  const [route, routeTo] = useState(location.hash.slice(1) || "home"),
    [board, setBoard] = useState(""),
    [filter, setFilter] = useState(empty),
    [q, setQ] = useState(""),
    [index, setIndex] = useState(0),
    [modal, view] = useState(null),
    [printProject, print] = useState(null),
    [highlight, pick] = useState("");
  const [path, id] = route.split("/"),
    page =
      path === "admin" || path === "lab"
        ? path
        : pages.some((x) => x[0] === path)
          ? path
          : "home",
    intro =
      page !== "admin" &&
      page !== "lab" &&
      introductions.find((x) => x.id === id),
    p =
      intro ||
      (page !== "admin" && page !== "lab" && projects.find((x) => x.id === id));
  useEffect(() => {
    function change() {
      routeTo(location.hash.slice(1) || "home");
      view(null);
      print(null);
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const saveProgress = (id, val) => setProgress((pr) => ({ ...pr, [id]: val }));
  useEffect(() => {
    if (!assessmentsEnabled && page === "lab" && id && id !== "mentor") {
      history.replaceState(history.state, "", "#lab");
      routeTo("lab");
    }
    document.title =
      t(
        page === "lab"
          ? "Laboratoriya"
          : p?.title || pages.find((x) => x[0] === page)?.[1] || "Admin paneli",
      ) + " · Lemase";
    if (p && !progress[p.id]) saveProgress(p.id, { index: 0, done: false });
  }, [route]);
  const go = (to) => {
    setFilter(empty);
    setBoard("");
    setQ("");
    location.hash = to;
  };
  const store = {
    projects,
    introductions,
    print,
    go,
    saved,
    progress,
    quiz: assessmentsEnabled,
    toggle: (id) => setSaved(toggled(saved, id)),
    open: (p) => {
      setQ("");
      location.hash =
        (page === "home" && introductions.includes(p) ? "intro" : page) +
        "/" +
        p.id;
    },
    view: (p) => {
      pick("");
      view(p);
    },
  };
  return (
    <>
      <Header
        {...{ page, go, q, progress, data }}
        search={(v) => {
          if (page === "admin" || page === "lab") location.hash = "home";
          else if (p) location.hash = page;
          setQ(v);
        }}
      />
      {warning}
      <main className="wrap">
        {page === "lab" ? (
          <Suspense fallback={<p>…</p>}>
            <Academy id={id} items={translated} user={data.user} />
          </Suspense>
        ) : page === "shop" ||
          (page === "admin" &&
            (data.user?.role === "seller" ||
              (id === "shop" && data.user?.admin))) ? (
          <Suspense fallback={<p>Yuklanmoqda…</p>}>
            <Shop key={page} data={data} manage={page === "admin"} q={q} />
          </Suspense>
        ) : page === "admin" ? (
          ["teacher", "admin", "editor"].includes(data.user?.role) ? (
            <Suspense fallback={<p>Yuklanmoqda…</p>}>
              <Admin {...{ data, reload, go, Preview }} />
            </Suspense>
          ) : (
            <div className="blank">
              <h2>Bu bo‘lim faqat administrator uchun</h2>
              <button className="primary" onClick={() => go("home")}>
                Loyihalar
              </button>
            </div>
          )
        ) : intro ? (
          <IntroLesson
            key={p.id}
            {...{ p, store, saveProgress }}
            back={() => (location.hash = page)}
          />
        ) : p ? (
          <Lesson
            key={p.id}
            {...{ p, store, saveProgress }}
            back={() => (location.hash = page)}
          />
        ) : (
          <Catalog
            {...{
              store,
              page,
              q,
              board,
              setBoard,
              filter,
              setFilter,
              index,
              setIndex,
            }}
            reset={() => go("home")}
          />
        )}
      </main>
      {printProject && (
        <PrintDialog p={printProject} close={() => print(null)} />
      )}
      {modal && (
        <Modal
          p={modal}
          print={print}
          close={() => view(null)}
          start={() => {
            if (!p) store.open(modal);
            view(null);
          }}
          focus={highlight}
          pick={pick}
        />
      )}
    </>
  );
}
function Root() {
  const [data, set] = useState(null),
    [error, fail] = useState(false);
  async function reload() {
    const next = await api("bootstrap");
    set(next);
  }
  useEffect(() => {
    reload().catch(() => fail(true));
  }, []);
  if (!data)
    return (
      <div className="blank">
        {error ? (
          <>
            <h2>Saytga ulanib bo‘lmadi</h2>
            <button className="primary" onClick={() => location.reload()}>
              Qayta urinish
            </button>
          </>
        ) : (
          <img width="48" src="./logo.svg" alt="Yuklanmoqda…" />
        )}
      </div>
    );
  return <App data={data} reload={reload} />;
}
createRoot(document.getElementById("root")).render(<Root />);
