/** @jsxImportSource ./i18n */
import React from "react";
import { lessons } from "./lessons";
// Every connection maps to an explanation in lessons.js. Each tuple is
// [wire index, source pin, destination pin, optional wire colour].
const diagrams = {
  car: [
    [
      "Uno",
      "HC-SR04",
      [
        [0, "5V", "VCC"],
        [1, "GND", "GND"],
        [2, "D9", "Trig"],
        [3, "D10", "Echo"],
      ],
    ],
    [
      "Uno",
      "TB6612FNG",
      [
        [4, "5V", "VCC / STBY"],
        [4, "5V", "PWMA / PWMB"],
        [5, "D2", "AIN1"],
        [5, "D3", "AIN2"],
        [6, "D4", "BIN1"],
        [6, "D5", "BIN2"],
      ],
    ],
    ...drive("Uno GND"),
  ],
  tank: [
    [
      "Raspberry Pi",
      "TB6612FNG",
      [
        [0, "3V3", "VCC / STBY"],
        [0, "3V3", "PWMA / PWMB"],
        [1, "GPIO 17", "AIN1"],
        [1, "GPIO 27", "AIN2"],
        [2, "GPIO 22", "BIN1"],
        [2, "GPIO 23", "BIN2"],
      ],
    ],
    ["Raspberry Pi", "Pi Camera v2", [[3, "CAMERA", "CSI"]]],
    ...drive("Pi GND", 4),
  ],
  bot: [
    [
      "Nano",
      "SG90",
      [
        [0, "D9", "Chap · S"],
        [0, "D10", "O‘ng · S"],
      ],
    ],
    [
      "Nano",
      "Ko‘zlar",
      [
        [1, "D4", "LED 1 (+)", "led"],
        [1, "D5", "LED 2 (+)", "led"],
        [3, "GND", "LED 1, 2 (−)"],
      ],
    ],
    [
      "5 V manba",
      "SG90",
      [
        [2, "5V", "V+ × 2"],
        [3, "− / Nano GND", "GND × 2"],
      ],
    ],
  ],
  radar: [
    [
      "Uno",
      "HC-SR04",
      [
        [0, "5V", "VCC"],
        [1, "GND", "GND"],
        [2, "D9", "Trig"],
        [3, "D10", "Echo"],
      ],
    ],
    [
      "Uno va 5 V",
      "SG90",
      [
        [4, "D6", "Signal"],
        [5, "5V manba", "V+"],
        [6, "− / Uno GND", "GND"],
      ],
    ],
  ],
  light: [
    [
      "Nano",
      "Svetofor",
      [
        [0, "D2", "Qizil (+)", "led"],
        [1, "D3", "Sariq (+)", "led"],
        [2, "D4", "Yashil (+)", "led"],
        [3, "GND", "LED 1–3 (−)"],
      ],
    ],
  ],
  weather: [
    [
      "ESP32",
      "SSD1306",
      [
        [0, "3V3", "VCC"],
        [1, "GND", "GND"],
        [2, "GPIO 21", "SDA"],
        [3, "GPIO 22", "SCL"],
      ],
    ],
    [
      "ESP32",
      "DHT22",
      [
        [0, "3V3", "VCC"],
        [1, "GND", "GND"],
        [4, "GPIO 4", "DATA"],
      ],
    ],
  ],
  arm: [
    [
      "ESP32",
      "Servo · signal",
      [
        [0, "GPIO 13", "Taglik"],
        [1, "GPIO 14", "Yelka"],
        [2, "GPIO 25", "Tirsak"],
        [3, "GPIO 26", "Qisqich"],
      ],
    ],
    [
      "5 V manba",
      "4 ta servo",
      [
        [4, "5V", "V+ × 4"],
        [5, "− / ESP GND", "GND × 4"],
      ],
    ],
  ],
  drone: [
    [
      "BLDC motor",
      "ESC",
      [
        [0, "M1 / M2", "1 / 2"],
        [0, "M3 / M4", "3 / 4"],
      ],
    ],
    ["4-in-1 ESC", "F4", [[1, "Shleyf", "ESC port"]]],
    [
      "F4",
      "FPV kamera",
      [
        [2, "5V", "V+"],
        [3, "CAM", "VIDEO"],
        [4, "GND", "GND"],
      ],
    ],
    [
      "F4 · UART2",
      "ESP32",
      [
        [5, "TX2", "GPIO 16"],
        [6, "RX2", "GPIO 17"],
        [4, "GND", "GND"],
      ],
    ],
  ],
};
function drive(pin, i = 7) {
  return [
    [
      "4×AA",
      "TB6612FNG",
      [
        [i, "+ / kalit", "VM"],
        [i + 1, "− / " + pin, "GND"],
      ],
    ],
    [
      "TB6612FNG",
      "Motorlar",
      [
        [i + 2, "AO1 / AO2", "Chap + / −"],
        [i + 3, "BO1 / BO2", "O‘ng + / −"],
      ],
    ],
  ];
}
export function color(a, i) {
  return /GND/.test(a)
    ? "#454e66"
    : /5V|3V|\(\+\)|^\+/.test(a)
      ? "#e94152"
      : ["#7853e6", "#009d83", "#da8706", "#2787e8"][i % 4];
}
export function Wiring({ p, sel, choose, lesson }) {
  const sections =
    diagrams[p.template || p.id] &&
    JSON.stringify(
      lessons[p.template || p.id].wires.map((w) => w.slice(0, 2)),
    ) === JSON.stringify(p.wires.map((w) => w.slice(0, 2)))
      ? diagrams[p.template || p.id]
      : [[p.board, "Ulanish", p.wires.map(([a, b], i) => [i, a, b])]];
  let y = 0;
  const height = sections.reduce(
    (h, [, , list]) => h + 64 + list.length * 34,
    0,
  );
  return (
    <div className="diagram">
      <div className="row">
        <strong>Ulanish sxemasi</strong>
        <span>{p.board}</span>
      </div>
      <svg
        viewBox={"0 0 526 " + height}
        aria-label={p.title + " ulanish sxemasi"}
      >
        {sections.map(([a, b, pins], k) => {
          const top = y,
            h = 48 + pins.length * 34;
          y += h + 16;
          return (
            <g transform={"translate(0 " + top + ")"} key={k}>
              {[a, b].map((name, j) => (
                <g key={j} transform={"translate(" + (j ? 361 : 1) + " 0)"}>
                  <rect
                    width="164"
                    height={h}
                    fill={j ? "#23344f" : "#136b77"}
                    rx="14"
                  />
                  <text
                    x="82"
                    y="27"
                    textAnchor="middle"
                    fill="white"
                    fontWeight="700"
                    fontSize="16"
                  >
                    {name}
                  </text>
                  <path d="M12 37h140" stroke="#ffffff45" />
                </g>
              ))}
              {pins.map(([i, left, right, led], j) => {
                const c = color(left, i),
                  on = sel === i;
                return (
                  <g
                    key={j}
                    transform={"translate(0 " + (56 + j * 34) + ")"}
                    role="button"
                    aria-label={left + " — " + right}
                    aria-pressed={on}
                    tabIndex={0}
                    onClick={() => choose(i)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        choose(i);
                      }
                    }}
                    className="pin"
                  >
                    <rect
                      x="8"
                      y="-15"
                      width="510"
                      height="30"
                      rx="6"
                      fill={on ? "#b2a9ff44" : "transparent"}
                    />
                    <path
                      d="M151 0H375"
                      stroke={c}
                      strokeWidth={on ? 6 : 3.5}
                    />
                    {led && (
                      <>
                        <rect
                          x="223"
                          y="-11"
                          width="80"
                          height="22"
                          fill="#fff6da"
                          stroke={c}
                          strokeWidth="2"
                          rx="5"
                        />
                        <text x="263" y="5" textAnchor="middle" fontSize="14">
                          330 Ω
                        </text>
                      </>
                    )}
                    {[left, right].map((t, n) => (
                      <g key={n}>
                        <circle
                          cx={n ? 375 : 151}
                          r="6"
                          stroke="#ffcf71"
                          strokeWidth="3"
                          fill={on ? "white" : "#2c2e42"}
                        />
                        <text
                          x={n ? 390 : 136}
                          y="5"
                          textAnchor={n ? "start" : "end"}
                          fill="white"
                          fontSize="15"
                          fontWeight={on ? 720 : 500}
                        >
                          {t}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
      <div
        className="notice"
        style={{ borderLeftColor: color(lesson.wires[sel][0], sel) }}
      >
        <strong>
          {lesson.wires[sel][0]} ↔ {lesson.wires[sel][1]}
        </strong>
        <p>{lesson.wires[sel][2]}</p>
      </div>
    </div>
  );
}
