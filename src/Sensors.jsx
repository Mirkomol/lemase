/** @jsxImportSource ./i18n */
import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Power, RotateCcw } from "lucide-react";
import { lang } from "./i18n/translate";
import { CodeBlock } from "./LessonControls";
import "./sensors.css";

const L = (uz, en, ru) => ({ uz, en, ru })[lang];
const ground = L("Umumiy manfiy kontakt.", "Common ground.", "Общая земля.");
const supply = L("Modul quvvati.", "Module supply.", "Питание модуля.");
export const sensors = {
  arduino: {
    name: "HC-SR04",
    pic: "3942-00",
    title: L("Masofani o‘lchash", "Measure distance", "Измерение расстояния"),
    pins: [
      ["GND", "GND", ground],
      [
        "D7",
        "TRIG",
        L(
          "Uno 10 mikrosoniyalik impuls yuboradi.",
          "The Uno sends a 10 µs pulse.",
          "Uno посылает импульс 10 мкс.",
        ),
      ],
      [
        "D8",
        "ECHO",
        L(
          "Qaytgan impuls 5 V. Uni 3,3 V plataga bevosita ulamang.",
          "The echo is 5 V. Never wire it directly to a 3.3 V board.",
          "Эхо выдаёт 5 В. Не подключайте напрямую к плате 3,3 В.",
        ),
      ],
      ["5V", "VCC", supply],
    ],
    help: L(
      "Kartonni sensor qarshisida 20 sm, keyin 40 sm da tuting. Serial Monitor’da 115200 ni tanlang. −1 aks sado kelmaganini bildiradi.",
      "Hold a card 20 cm then 40 cm away. Set Serial Monitor to 115200. −1 means no echo.",
      "Держите картон на 20 и 40 см. Выберите 115200 бод в Serial Monitor. −1 означает отсутствие эха.",
    ),
    unit: "cm",
    min: 2,
    max: 150,
    start: 20,
    read: (v) => "ECHO ≈ " + v * 58 + " µs",
    url: "https://learn.adafruit.com/distance-measurement-ultrasound-hcsr04",
    code: `void setup() {
  Serial.begin(115200);
  pinMode(7, OUTPUT);
  pinMode(8, INPUT);
}
void loop() {
  digitalWrite(7, LOW);
  delayMicroseconds(2);
  digitalWrite(7, HIGH);
  delayMicroseconds(10);
  digitalWrite(7, LOW);
  unsigned long us = pulseIn(8, HIGH, 25000);
  Serial.println(us ? long(us / 58) : -1L);
  delay(150);
}`,
  },
  esp32: {
    name: "DHT22",
    pic: "dht22-module",
    title: L(
      "Havo namligini o‘lchash",
      "Measure humidity",
      "Влажность воздуха",
    ),
    pins: [
      ["GND", "GND / −", ground],
      [
        "GPIO 4",
        "DATA / S",
        L(
          "Namlik qiymati shu simdan keladi. Kamida 2 soniya kuting.",
          "Humidity data returns here. Wait at least 2 seconds between readings.",
          "Данные поступают по этому проводу. Интервал — от 2 секунд.",
        ),
      ],
      ["3V3", "VCC / +", supply],
    ],
    help: L(
      "3,3 V ga mos, ichki tortuvchi rezistorli 3 pinli modul ishlating. Arduino IDE’da DHT sensor library va Adafruit Unified Sensor ni o‘rnating. 115200 baud’da kaftingizni yaqinlashtirib, qiymatni kuzating.",
      "Use a 3.3 V compatible three-pin module with a pull-up. Install DHT sensor library and Adafruit Unified Sensor. Watch at 115200 baud as you bring your hand closer.",
      "Нужен модуль на 3,3 В с тремя контактами и подтягивающим резистором. Установите DHT sensor library и Adafruit Unified Sensor. Поднесите ладонь и следите за показаниями на 115200 бод.",
    ),
    unit: "% RH",
    min: 0,
    max: 100,
    start: 48,
    read: (v) => "Serial · " + v + ".0 % RH",
    url: "https://learn.adafruit.com/dht/overview",
    code: `#include <DHT.h>
DHT sensor(4, DHT22);
void setup() {
  Serial.begin(115200);
  sensor.begin();
}
void loop() {
  delay(2500);
  float h = sensor.readHumidity();
  if (isnan(h)) Serial.println("DATA?");
  else { Serial.print(h, 1); Serial.println(" % RH"); }
}`,
  },
  raspberry: {
    name: "BH1750",
    pic: "4681-05",
    title: L("Yorug‘likni o‘lchash", "Measure light", "Измерение освещённости"),
    pins: [
      ["GND · 6", "GND", ground],
      [
        "GPIO 2 · 3",
        "SDA",
        L(
          "I²C ma’lumot simi. Oxirgi raqam jismoniy pinni ko‘rsatadi.",
          "I²C data. The last number is the physical pin.",
          "Данные I²C. Последнее число — физический контакт.",
        ),
      ],
      [
        "GPIO 3 · 5",
        "SCL",
        L(
          "I²C takt simi, jismoniy pin 5.",
          "I²C clock, physical pin 5.",
          "Тактовый сигнал I²C, контакт 5.",
        ),
      ],
      [
        "3V3 · 1",
        "VIN",
        L(
          "Jismoniy pin 1. Pi GPIO ga 5 V bermang.",
          "Physical pin 1. Keep 5 V off the GPIO.",
          "Контакт 1. Не подавайте 5 В на GPIO.",
        ),
      ],
    ],
    help: L(
      "Pi OS’da sudo raspi-config → Interface Options → I2C ni yoqing. Terminalda quyidagi buyruqlarni bajaring. 23 manzili chiqsa, kodni light.py deb saqlang va python3 light.py ni ishga tushiring. Sensorni soyaga oling.",
      "Enable I2C under sudo raspi-config → Interface Options. Run these commands. Look for 23, save as light.py and run python3 light.py. Shade the sensor.",
      "Включите I2C в sudo raspi-config → Interface Options. Выполните команды. Найдите 23, сохраните код в light.py и запустите python3 light.py. Затените датчик.",
    ),
    unit: "lx",
    min: 0,
    max: 1500,
    start: 450,
    read: (v) => "0x23 · RAW ≈ " + Math.round(v * 1.2),
    url: "https://learn.adafruit.com/adafruit-bh1750-ambient-light-sensor",
    code: `from smbus2 import SMBus, i2c_msg
from time import sleep
with SMBus(1) as bus:
    while True:
        bus.write_byte(0x23, 0x20)
        sleep(0.2)
        msg = i2c_msg.read(0x23, 2)
        bus.i2c_rdwr(msg)
        high, low = list(msg)
        print(round((high * 256 + low) / 1.2, 1), "lx")
        sleep(0.8)`,
  },
};

export function SensorGuide({ p, children }) {
  const id = p.template || p.id,
    demo = sensors[id];
  const [show, toggle] = useState(false),
    [pins, setPins] = useState([]),
    [on, power] = useState(false),
    [value, setValue] = useState(demo?.start);
  if (!demo || !p.file) return children;
  function clear() {
    power(false);
    setPins([]);
    setValue(demo.start);
  }
  const ready = pins.length === demo.pins.length;
  return (
    <div className="sensor-guide">
      <div className="guide-choice">
        <button aria-pressed={!show} onClick={() => toggle(false)}>
          <img src={"./boards/" + p.file} alt="" />
          <span>
            {L("Plata", "Board", "Плата")}
            <b>{p.board}</b>
          </span>
        </button>
        <button aria-pressed={show} onClick={() => toggle(true)}>
          <img src={"./parts/" + demo.pic + ".jpg"} alt="" />
          <span>
            {L("Sensor bilan sinash", "Try a sensor", "Опыт с датчиком")}
            <b>{demo.name}</b>
          </span>
          {show ? <Check /> : <ArrowRight />}
        </button>
      </div>
      {show ? (
        <div className="sensor-card">
          <h2>{demo.title}</h2>
          <div className="sensor-pair">
            <figure>
              <img src={"./boards/" + p.file} alt={p.board} />
              <figcaption>{p.board}</figcaption>
            </figure>
            <span>+</span>
            <figure>
              <img src={"./parts/" + demo.pic + ".jpg"} alt={demo.name} />
              <figcaption>{demo.name}</figcaption>
            </figure>
          </div>
          <p>
            {L(
              "Haqiqiy qurilmada avval quvvatni uzing. Pinlarni moduldagi yozuvdan toping. Demoda ulash uchun har bir qatorni bosing.",
              "Disconnect real hardware before wiring. Follow the labels on the module. Tap each row to connect the demo.",
              "Отключите питание перед сборкой. Сверяйтесь с маркировкой модуля. Нажмите каждую строку для подключения в демо.",
            )}
          </p>
          <div className="pin-list">
            {demo.pins.map(([a, b, why], i) => (
              <button
                key={a}
                aria-pressed={pins.includes(i)}
                disabled={on}
                onClick={() =>
                  setPins((prev) =>
                    prev.includes(i)
                      ? prev.filter((n) => n !== i)
                      : [...prev, i],
                  )
                }
                style={{
                  "--lead":
                    i === 0
                      ? "#69738b"
                      : i === demo.pins.length - 1
                        ? "#e14e56"
                        : i === 1
                          ? "#038c83"
                          : "#7754ee",
                }}
              >
                <b>{a}</b>
                <i />
                <b>{b}</b>
                <span>{pins.includes(i) ? <Check /> : "+"}</span>
                {pins.includes(i) && <small>{why}</small>}
              </button>
            ))}
          </div>
          <div className="sensor-actions">
            <button
              className="primary"
              disabled={!ready}
              onClick={() => power(!on)}
            >
              <Power />
              {on
                ? L("To‘xtatish", "Stop", "Стоп")
                : L("Demoni yoqish", "Start demo", "Запуск демо")}
            </button>
            <b>
              {pins.length} / {demo.pins.length}
            </b>
            <button
              className="plain"
              aria-label="Qayta boshlash"
              onClick={clear}
            >
              <RotateCcw />
            </button>
          </div>
          {on && (
            <div className="sensor-value">
              <small>{L("Simulyatsiya", "Simulation", "Симуляция")}</small>
              <output>
                {value} {demo.unit}
              </output>
              <input
                type="range"
                aria-label={demo.title}
                value={value}
                min={demo.min}
                max={demo.max}
                onChange={(e) => setValue(Number(e.target.value))}
              />
              <code>{demo.read(value)}</code>
            </div>
          )}
          <details>
            <summary>
              {L(
                "Qurilmada sinash va kod",
                "Hardware instructions and code",
                "Инструкция и код",
              )}
            </summary>
            <p>{demo.help}</p>
            {id === "raspberry" && (
              <pre>
                sudo apt install python3-smbus2 i2c-tools{"\n"}i2cdetect -y 1
              </pre>
            )}
            <CodeBlock
              code={demo.code}
              filename={id === "raspberry" ? "light.py" : demo.name + ".ino"}
            />
            <a href={demo.url} target="_blank" rel="noreferrer">
              Adafruit · {demo.name} ↗
            </a>
          </details>
          <button className="plain" onClick={() => toggle(false)}>
            <ArrowLeft />
            {L("Plataga qaytish", "Back to board", "К плате")}
          </button>
        </div>
      ) : (
        children
      )}
    </div>
  );
}
