/** @jsxImportSource ./i18n */
import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Moon,
  Sun,
  BookOpen,
  Boxes,
  RotateCcw,
  Undo2,
  Power,
  Plus,
  ArrowRight,
} from "lucide-react";
import { sensors } from "./Sensors";
import { photo } from "./Practice";
import { labs, source } from "./workshops";
import { t } from "./i18n/translate";
const Viewer = lazy(() => import("./Viewer"));
export function Theme() {
  const [dark, set] = useState(
    () => document.documentElement.dataset.mode === "dark",
  );
  return (
    <button
      aria-pressed={dark}
      onClick={() => {
        const mode = dark ? "light" : "dark";
        document.documentElement.dataset.mode = mode;
        set(!dark);
        try {
          localStorage.setItem("lemase:mode", mode);
        } catch {}
      }}
    >
      {dark ? <Sun /> : <Moon />}
      {dark ? "Kunduzgi rejim" : "Tungi rejim"}
    </button>
  );
}
function Pop({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return createPortal(
    <dialog
      aria-label={t(title)}
      className="work-pop"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <header>
          <h2>{title}</h2>
          <button aria-label="Yopish" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </section>
    </dialog>,
    document.body,
  );
}
const facts = [
  [
    /HC-SR04/,
    "5 V · 2–400 cm",
    "TRIG → 10 µs · ECHO → µs / 58 ≈ cm",
    "ECHO 5 V. ESP32 yoki Raspberry Pi GPIO ga bevosita ulamang.",
  ],
  [
    /MG90S|SG90/,
    "PWM · 50 Hz",
    "GND / V+ / S",
    "Servo uchun alohida manba ishlating. GND ni kontroller bilan birlashtiring.",
  ],
  [
    /DHT22/,
    "≥ 2 s",
    "VCC / DATA / GND",
    "O‘lchovlar orasida kamida ikki soniya kuting.",
  ],
  [/BH1750/, "3.3 V · lx", "VIN / GND / SDA / SCL", sensors.raspberry.help],
  [/SSD1306/, "I²C", "SDA / SCL", "Manzilni I²C skaner bilan tekshiring."],
  [
    /Rezistor/,
    "330 Ω",
    "R1",
    "Har bir LED uchun alohida rezistor bo‘lsin. LED teskari bo‘lsa yonmaydi.",
  ],
  [
    /LED|330 Ω/,
    "330 Ω",
    "A (+) / K (−)",
    "Har bir LED uchun alohida rezistor bo‘lsin. LED teskari bo‘lsa yonmaydi.",
  ],
  [/ESP32/, "GPIO · 3.3 V", "GPIO / GND", "GPIO ga 5 V bermang."],
  [
    /Arduino/,
    "GPIO · 5 V",
    "D0–D13 / A0–A5",
    "Motorni GPIO orqali quvvatlamang.",
  ],
  [
    /TB6612|DC motor|reduktorli/i,
    "H-bridge",
    "VM / GND",
    "Motorni GPIO orqali quvvatlamang.",
  ],
  [/Raspberry Pi/, "GPIO · 3.3 V", "BCM / GND", "GPIO ga 5 V bermang."],
];
export function Library({ projects, initial, introductions = [] }) {
  const [open, toggle] = useState(false),
    [idx, choose] = useState(0),
    [q, search] = useState("");
  const entries = new Map();
  for (const p of projects)
    p.parts.forEach(([key, label, count], i) => {
      if (!entries.has(label))
        entries.set(label, { key, label, img: photo(p, i), uses: [] });
      entries.get(label).uses.push({ p, count });
    });
  for (const [id, sensor] of Object.entries(sensors)) {
    if (!introductions.some((p) => p.id === id)) continue;
    const label = sensor.name;
    const entry = entries.get(label) || {
      key: "sensor",
      label,
      img: "./parts/" + sensor.pic + ".jpg",
      uses: [],
    };
    entry.uses.push({
      p: {
        id,
        kind: "intro",
        title: sensor.title,
        board: {
          raspberry: "Raspberry Pi",
          esp32: "ESP32",
          arduino: "Arduino Uno",
        }[id],
        steps: [["sensor", sensor.title, sensor.help]],
      },
      count: 1,
    });
    entries.set(label, entry);
  }
  const all = [...entries.values()],
    entry = all[idx] || all[0];
  if (!entry) return null;
  const { key, label, img, uses } = entry;
  const p = uses[0].p,
    step = p.steps.find((row) => row[0] === key);
  const fact = facts.find(([re]) => re.test(label));
  return (
    <>
      <button
        className="open-book"
        onClick={() => {
          search("");
          choose(
            Math.max(
              0,
              all.findIndex((a) => a.label === initial),
            ),
          );
          toggle(true);
        }}
      >
        <BookOpen />
        Komponentlar ensiklopediyasi
      </button>
      {open && (
        <Pop title="Komponentlar ensiklopediyasi" close={() => toggle(false)}>
          <input
            placeholder="Detal yoki plata qidiring"
            value={q}
            onChange={(e) => {
              search(e.target.value);
              const i = all.findIndex((a) => matches(a, e.target.value));
              if (i >= 0) choose(i);
            }}
          />
          <div className="dex">
            <article key={idx}>
              <div className="relic">
                <strong>#{String(idx + 1).padStart(3, "0")}</strong>
                {img ? <img src={img} alt={label} /> : <Boxes size={90} />}
                <small>{fact?.[1] || t(p.board)}</small>
              </div>
              <h2>{label}</h2>
              <b>{fact?.[2] || t(step?.[1] || p.title)}</b>
              <p>{fact?.[3] || step?.[2] || p.safety}</p>
              {uses.map(({ p, count }) => (
                <a
                  key={p.id}
                  href={(p.kind === "intro" ? "#intro/" : "#home/") + p.id}
                  onClick={() => toggle(false)}
                >
                  {p.title} · ×{count}
                  <ArrowRight />
                </a>
              ))}
            </article>
            <div className="part-inventory">
              {all.map(
                (a, i) =>
                  matches(a, q) && (
                    <button
                      key={a.label}
                      aria-pressed={a === entry}
                      onClick={() => choose(i)}
                    >
                      {a.img ? (
                        <img loading="lazy" src={a.img} alt="" />
                      ) : (
                        <Boxes />
                      )}
                      {a.label}
                    </button>
                  ),
              )}
              {!all.some((a) => matches(a, q)) && <p>Topilmadi</p>}
            </div>
          </div>
        </Pop>
      )}
    </>
  );
  function matches(a, v) {
    return [a.label, t(a.label), ...a.uses.map((u) => u.p.board)]
      .join(" ")
      .toLowerCase()
      .includes(v.toLowerCase().trim());
  }
}
export function Assembly({ p }) {
  const [open, toggle] = useState(false);
  return (
    <>
      <button className="build-btn" onClick={() => toggle(true)}>
        <Boxes />
        Virtual yig‘ish
        <ArrowRight />
      </button>
      {open && <Build p={p} close={() => toggle(false)} />}
    </>
  );
}
function Build({ p, close }) {
  const id = p.template || p.id,
    bench = !p.glb && labs[id],
    drone = id === "drone";
  const [n, set] = useState(0),
    [chosen, pick] = useState(""),
    [error, warn] = useState("");
  const pieces = p.parts.flatMap(([key, label, count], i) =>
    key === "cables" || (drone && ["props", "power"].includes(key))
      ? []
      : Array.from({ length: count }, (_, j) => ({ key, label, i, j, count })),
  );
  const bolts = bench ? 4 : ["light", "weather"].includes(id) ? 0 : 4;
  const start = pieces.length + bolts,
    end = start + p.wires.length;
  const task = pieces[n],
    bolt = n - pieces.length,
    wire = p.wires[n - start],
    on = n > end;
  const counts = Object.create(null);
  for (const item of pieces.slice(0, n))
    counts[item.key] = (counts[item.key] || 0) + 1;
  const placed = Object.keys(counts);
  if ((id === "timer" && counts.display) || (id === "booth" && counts.camera))
    placed.push("moving");
  for (let i = 0; i < Math.min(bolt, bolts); i++)
    placed.push("bolt" + [1, 2, 3, 0][i]);
  if (bench) {
    for (let i = 0; i < Math.min(n - start, p.wires.length); i++)
      placed.push(i ? "lead" + i : "cables");
  } else if (n >= end) placed.push("cables");
  const target =
    task?.key ||
    (bolt >= 0 && bolt < bolts ? "bolt" + [1, 2, 3, 0][bolt] : null);
  function go(num) {
    set(num);
    pick("");
    warn("");
  }
  function place(key) {
    if (!task || !key) return;
    if (key === target && chosen === task.i) go(n + 1);
    else warn("Avval mos detalni tanlang, keyin belgilangan joyga qo‘ying.");
  }
  return (
    <Pop title="Virtual yig‘ish" close={close}>
      <div className="assembly">
        <section>
          <div className="build-model">
            <Suspense fallback="…">
              <Viewer
                full
                p={p}
                focus=""
                pick={place}
                assembly={{
                  target,
                  placed,
                  counts,
                  started: on,
                  cable:
                    bench && wire
                      ? n === start
                        ? "cables"
                        : "lead" + (n - start)
                      : null,
                }}
              />
            </Suspense>
          </div>
          <div className="build-tools">
            <button
              disabled={!n}
              onClick={() => go(0)}
              aria-label="Qayta boshlash"
            >
              <RotateCcw />
            </button>
            <progress max={end + 1} value={n} />
            <strong>
              {n}/{end + 1}
            </strong>
            <button disabled={!n} onClick={() => go(n - 1)} aria-label="Ortga">
              <Undo2 />
            </button>
          </div>
          <small>
            {drone
              ? "Faqat USB. LiPo va parraklarni yechib qo‘ying."
              : "O‘quv simulyatsiyasi. Mahkamlash nuqtalari shartli."}
          </small>
        </section>
        <section className="build-next">
          {task ? (
            <>
              <small>01 · Detallar</small>
              <h3>
                {task.label}{" "}
                {task.count > 1 && ` · ${task.j + 1}/${task.count}`}
              </h3>
              <p>Detalni tanlang va modeldagi joyiga bosing.</p>
              <div className="bin">
                {p.parts.map(
                  ([k, name], i) =>
                    pieces.slice(n).some((a) => a.i === i) && (
                      <button
                        key={i}
                        draggable
                        onDragStart={(e) => {
                          pick(i);
                          e.dataTransfer.setData(
                            "application/x-lemase-part",
                            String(i),
                          );
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        aria-pressed={chosen === i}
                        onClick={() => {
                          pick(i);
                          warn(i === task.i ? "" : "Boshqa detalni tanlang.");
                        }}
                      >
                        {photo(p, i) ? (
                          <img draggable={false} src={photo(p, i)} alt="" />
                        ) : (
                          <Boxes />
                        )}
                        {name}
                      </button>
                    ),
                )}
              </div>
              <button
                className="primary"
                disabled={chosen !== task.i}
                onClick={() => place(target)}
              >
                Joyiga qo‘yish
              </button>
            </>
          ) : bolt < bolts ? (
            <>
              <small>02 · {bench ? "M3" : "Vintlar"}</small>
              <h3>Vintlarni diagonal tartibda mahkamlang</h3>
              <div className="fasten">
                {[0, 2, 3, 1].map((j) => (
                  <button
                    key={j}
                    disabled={j < bolt}
                    onClick={() =>
                      j === bolt
                        ? go(n + 1)
                        : warn("Raqamlar tartibiga rioya qiling.")
                    }
                  >
                    <Plus />
                    {j + 1}
                  </button>
                ))}
              </div>
            </>
          ) : wire ? (
            <>
              <small>
                03 · {n - start + 1}/{p.wires.length}
              </small>
              <h3>
                {wire[0]} → {wire[1]}
              </h3>
              <p>{wire[2]}</p>
              <div className="connect">
                {[0, 1].map((side) => (
                  <div key={side}>
                    {[...new Set(p.wires.slice(n - start).map((w) => w[side]))]
                      .sort()
                      .map((pin) => (
                        <button
                          key={pin}
                          aria-pressed={!side && chosen === pin}
                          onClick={() => {
                            if (
                              pin !== wire[side] ||
                              (side && chosen !== wire[0])
                            )
                              return warn(
                                "Avval chapdagi pinni, keyin mos kontaktni tanlang.",
                              );
                            if (side) go(n + 1);
                            else {
                              pick(pin);
                              warn("");
                            }
                          }}
                        >
                          {pin}
                        </button>
                      ))}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <small>04 · Demo</small>
              <h3>{on ? "Simulyatsiya ishlamoqda" : "Ishga tushirish"}</h3>
              <p>{on ? (drone ? p.safety : p.desc) : p.safety}</p>
              <button
                className="primary"
                onClick={() => go(on ? end : end + 1)}
              >
                <Power />
                {on ? "O‘chirish" : "Yoqish"}
              </button>
            </>
          )}
          <p role="status">{error}</p>
        </section>
      </div>
    </Pop>
  );
}
export function Guide({ p }) {
  const id = p.template || p.id,
    link = source(id);
  return (
    <details className="guide">
      <summary>Ulash va ishga tushirish</summary>
      <p>{p.safety}</p>
      <ol>
        {p.wires.map(([a, b, why], i) => (
          <li key={i}>
            <b>
              {a} → {b}
            </b>
            <br />
            {why}
          </li>
        ))}
      </ol>
      <p>{p.setup}</p>
      {id !== "tank" && id !== "booth" && (
        <p>
          USB orqali ulang. Arduino IDE → Tools → Board va Port ni tanlang. Kod
          → Verify → Upload. Port ko‘rinmasa, USB kabelni tekshiring.
        </p>
      )}
      {link && (
        <a target="_blank" rel="noreferrer" href={link}>
          {labs[id][3]} ↗
        </a>
      )}
    </details>
  );
}
