import React, { useState } from "react";
import {
  Power,
  Undo2,
  RotateCcw,
  Lightbulb,
  Activity,
  Cable,
} from "lucide-react";
import { measure } from "./circuit";
import { lang } from "./i18n/translate";
const l = (uz, en, ru) => ({ uz, en, ru })[lang];
const notes = {
  open: l(
    "Zanjir ochiq. Ikkita nuqtani bosib sim torting.",
    "Open circuit. Tap two terminals to connect them.",
    "Цепь разомкнута. Нажмите две клеммы для соединения.",
  ),
  short: l(
    "Rezistor ulanmagan. Himoya quvvatni uzdi.",
    "No series resistor. Power blocked.",
    "Нет последовательного резистора. Питание заблокировано.",
  ),
  bypass: l(
    "Tok LED orqali o‘tmayapti.",
    "The current bypasses the LED.",
    "Ток идёт в обход светодиода.",
  ),
  reverse: l(
    "LED teskari. A ni musbat tomonga ulang.",
    "LED reversed. Connect A towards positive.",
    "Светодиод перевёрнут. Подключите A со стороны плюса.",
  ),
  ready: l(
    "Zanjir yopiq. Quvvatni yoqing.",
    "Circuit closed. Turn on power.",
    "Цепь замкнута. Включите питание.",
  ),
  over: l(
    "Tok 20 mA dan yuqori. Qarshilikni oshiring.",
    "Over 20 mA. Increase resistance.",
    "Ток выше 20 мА. Увеличьте сопротивление.",
  ),
  low: l(
    "Kuchlanish yetarli emas.",
    "Supply voltage is too low.",
    "Напряжение недостаточно.",
  ),
  lit: l(
    "LED yondi. Rezistorni o‘zgartirib ko‘ring.",
    "LED is on. Try changing resistance.",
    "Светодиод горит. Измените сопротивление.",
  ),
};
const pins = [
  [78, 105, "+"],
  [78, 258, "−"],
  [223, 105, "R1"],
  [365, 105, "R2"],
  [480, 105, "A"],
  [480, 258, "K"],
];
function Breadboard() {
  const [wires, wire] = useState([]),
    [active, pick] = useState(null),
    [on, power] = useState(false),
    [v, volt] = useState(5),
    [r, resist] = useState(330),
    [vf, color] = useState(2);
  const { status, ma } = measure(wires, v, r, vf, on);
  const hue = vf === 2 ? "#ff4747" : vf === 2.2 ? "#19db86" : "#44a4ff";
  function edit(next) {
    wire(next);
    pick(null);
    power(false);
  }
  function tap(i) {
    const occupied = wires.find((pair) => pair.includes(i));
    if (occupied) return edit(wires.filter((x) => x !== occupied));
    if (active === null || active === i)
      return pick(active === null ? i : null);
    edit([...wires, [active, i]]);
  }
  const matched = status === "lit" && ma >= 5 && ma <= 12;
  return (
    <div className="bench-grid">
      <div>
        <div className="board-lab">
          <div className="lab-row">
            <b>DC · {v} V</b>
            <button
              className={"toggle-power " + (on ? "powered" : "")}
              aria-pressed={on}
              onClick={() => power(!on)}
            >
              <Power size={17} />
              {on ? "ON" : "OFF"}
            </button>
          </div>
          <svg viewBox="0 0 560 329" role="group" aria-label="LED">
            <rect
              x="24"
              y="65"
              width="108"
              height="236"
              rx="22"
              fill="#364768"
              stroke="#6e7996"
            />
            <path
              d="M78 132V164M58 164H98M68 177H88M78 177V229"
              stroke="white"
              strokeWidth="5"
            />
            <path
              d="M223 105H365M480 105V258"
              stroke="#b3c6d5"
              strokeWidth="7"
            />
            <rect
              x="248"
              y="84"
              width="92"
              height="42"
              rx="12"
              fill="#e0b07e"
            />
            {[
              ...(r === 100
                ? ["#85462c", "#161722", "#85462c"]
                : r === 220
                  ? ["red", "red", "#85462c"]
                  : r === 330
                    ? ["orange", "orange", "#85462c"]
                    : r === 470
                      ? ["#ffd800", "violet", "#85462c"]
                      : ["#85462c", "#161722", "red"]),
              "#e9c84e",
            ].map((c, i) => (
              <rect
                key={i}
                x={260 + i * 18}
                y="84"
                width="8"
                height="42"
                fill={c}
              />
            ))}
            <text x="294" y="58">
              {r} Ω
            </text>
            <path
              d="M457 202V174a23 23 0 0 1 46 0v28Z"
              fill={hue}
              opacity={status === "lit" ? Math.min(1, 0.5 + ma / 24) : 0.25}
              style={{
                filter:
                  status === "lit"
                    ? "drop-shadow(0 0 18px " + hue + ")"
                    : "none",
              }}
            />
            <path
              d="M453 202H507"
              stroke={hue}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <text x="296" y="212" className="reading">
              {ma.toFixed(1)} mA
            </text>
            {wires.map(([a, b], i) => {
              const [x, y] = pins[a],
                [xx, yy] = pins[b],
                bend = y === yy ? (y === 105 ? -64 : 55) : 0;
              return (
                <path
                  key={i}
                  pointerEvents="none"
                  d={`M${x} ${y} Q${(x + xx) / 2 + bend / 5} ${(y + yy) / 2 + bend} ${xx} ${yy}`}
                  stroke={
                    [a, b].includes(1)
                      ? "#69caff"
                      : [a, b].includes(0)
                        ? "#ff6868"
                        : "#f6be58"
                  }
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                />
              );
            })}
            {pins.map(([x, y, name], i) => (
              <g
                key={name}
                role="button"
                tabIndex={0}
                aria-label={name}
                onClick={() => tap(i)}
                onKeyDown={(e) => {
                  if (["Enter", " "].includes(e.key)) {
                    e.preventDefault();
                    tap(i);
                  }
                }}
                className="terminal"
              >
                <circle cx={x} cy={y} r="35" fill="transparent" />
                <circle
                  cx={x}
                  cy={y}
                  r="14"
                  stroke={active === i ? "#ffba50" : "white"}
                  strokeWidth={active === i ? 7 : 4}
                  fill={active === i ? "#efac42" : "#132544"}
                />
                <text x={x} y={y + (y === 105 ? -30 : 44)}>
                  {name}
                </text>
              </g>
            ))}
          </svg>
          <div className="lab-row controls">
            <button
              onClick={() =>
                edit([
                  [0, 2],
                  [3, 4],
                  [5, 1],
                ])
              }
            >
              <Cable />
              {l("Namuna", "Example", "Пример")}
            </button>
            <button onClick={() => edit(wires.slice(0, -1))} aria-label="Undo">
              <Undo2 />
            </button>
            <button onClick={() => edit([])} aria-label="Reset">
              <RotateCcw />
            </button>
          </div>
        </div>
        <p
          role="status"
          className={
            "feedback " +
            (["over", "short", "reverse"].includes(status) ? "bad" : "")
          }
        >
          {notes[status]}
        </p>
      </div>
      <section className="lesson-controls">
        <h2>{l("LED zanjiri", "LED circuit", "Цепь светодиода")}</h2>
        <p>
          {l(
            "Ulangan nuqtani yana bossangiz, sim uziladi.",
            "Tap a connected terminal to remove its wire.",
            "Нажмите занятую клемму, чтобы убрать провод.",
          )}
        </p>
        <b>+ → R1　 R2 → A　 K → −</b>
        {[
          [
            l("Kuchlanish", "Voltage", "Напряжение"),
            v,
            volt,
            [1.5, 3.3, 5],
            "V",
          ],
          [
            l("Qarshilik", "Resistance", "Сопротивление"),
            r,
            resist,
            [100, 220, 330, 470, 1000],
            "Ω",
          ],
          ["LED · Vf", vf, color, [2, 2.2, 3], "V"],
        ].map(([label, value, set, values, unit]) => (
          <label key={label}>
            {label}
            <select value={value} onChange={(e) => set(+e.target.value)}>
              {values.map((x) => (
                <option key={x} value={x}>
                  {x} {unit}{" "}
                  {set === color ? { 2: "🔴", 2.2: "🟢", 3: "🔵" }[x] : ""}
                </option>
              ))}
            </select>
          </label>
        ))}
        <div className={"lab-task " + (matched ? "achieved" : "")}>
          <Lightbulb /> {matched ? "✓ " : ""}
          {l(
            "Vazifa: LED tokini 5–12 mA oralig‘iga keltiring.",
            "Goal: get 5–12 mA through the LED.",
            "Задача: получите ток 5–12 мА через светодиод.",
          )}
          <small>I = (V − Vf) / R</small>
        </div>
      </section>
    </div>
  );
}
function Servo() {
  const [width, set] = useState(1500);
  const angle = (width - 1000) * 0.18;
  return (
    <div className="bench-grid">
      <div className="board-lab">
        <div className="lab-row">
          <b>PWM · 50 Hz</b>
          <strong>{Math.round(angle)}°</strong>
        </div>
        <svg viewBox="0 0 560 330">
          <path
            d="M110 172a170 170 0 0 1 340 0"
            fill="none"
            stroke="#7185b0"
            strokeWidth="4"
            strokeDasharray="3 9"
          />
          <rect
            x="196"
            y="120"
            width="168"
            height="110"
            rx="18"
            fill="#3158dc"
            stroke="#83acff"
            strokeWidth="3"
          />
          <g transform={`rotate(${angle - 90} 280 168)`}>
            <rect
              x="264"
              y="18"
              width="32"
              height="185"
              rx="16"
              fill="#e7eeff"
            />
            {[38, 57, 76, 95, 114].map((y) => (
              <circle key={y} cx="280" cy={y} r="5" fill="#485579" />
            ))}
          </g>
          <circle cx="280" cy="168" r="24" fill="#b9c5dc" />
          <circle cx="280" cy="168" r="11" fill="#334264" />
          <text x="90" y="200">
            0°
          </text>
          <text x="470" y="200">
            180°
          </text>
          <path
            d={`M35 300H50V255h${width * 0.012}V300H290V255h${width * 0.012}V300H525`}
            fill="none"
            stroke="#6ce5c7"
            strokeWidth="4"
          />
        </svg>
      </div>
      <section className="lesson-controls">
        <h2>{l("Servomotor", "Servo motor", "Сервопривод")}</h2>
        <p>
          {l(
            "Impuls vaqtini suring va richag qanday burilishini kuzating.",
            "Adjust the pulse width and watch the horn rotate.",
            "Измените длительность импульса и следите за рычагом.",
          )}
        </p>
        <label>
          {l("Impuls", "Pulse", "Импульс")} · {width} μs
          <input
            type="range"
            min="1000"
            max="2000"
            step="5"
            value={width}
            onChange={(e) => set(+e.target.value)}
          />
        </label>
        <div className="lab-row">
          {[1000, 1500, 2000].map((n) => (
            <button key={n} onClick={() => set(n)}>
              {n} μs
            </button>
          ))}
        </div>
        <div className={"lab-task " + (width === 1250 ? "achieved" : "")}>
          <Activity />
          {l(
            "Vazifa: 45° burchak hosil qiling.",
            "Goal: reach 45°.",
            "Задача: установите угол 45°.",
          )}{" "}
          {width === 1250 ? "✓" : ""}
          <small>1000–2000 μs · 0–180°</small>
        </div>
      </section>
    </div>
  );
}
export default function Lab() {
  const [servo, select] = useState(false);
  return (
    <>
      <div className="lab-select">
        {["LED", "Servo PWM"].map((name, i) => (
          <button
            key={i}
            aria-pressed={!!i === servo}
            onClick={() => select(!!i)}
          >
            {name}
          </button>
        ))}
      </div>
      {servo ? <Servo /> : <Breadboard />}
      <p className="lab-note">
        {l(
          "O‘quv modeli. Haqiqiy detalning tok limiti va impuls oralig‘ini texnik hujjatdan tekshiring.",
          "Educational model. Check actual current limits and pulse ranges in the component datasheet.",
          "Учебная модель. Сверьте ток и диапазон импульсов с документацией детали.",
        )}
      </p>
    </>
  );
}
