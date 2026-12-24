/** @jsxImportSource ./i18n */
import React from "react";
import { lang } from "./i18n/translate";
import { FlaskConical, ExternalLink } from "lucide-react";
const guides = {
  car: [
    "Adafruit · TB6612",
    "https://learn.adafruit.com/adafruit-tb6612-h-bridge-dc-stepper-motor-driver-breakout/pinouts",
    "Avval motor batareyasini uzib, Uno’ni USB orqali yoqing. Serial Monitor’da 115200 ni tanlang. Kartonni 15 va 40 sm ga suring. Qiymat −1 bo‘lsa, D9 (Trig) va D10 (Echo) ni tekshiring. 25 sm dan uzoqda motorlar ishga tushishi mumkin.",
    "Disconnect motor power. Power the Uno by USB. At 115200 baud, move cardboard from 15 to 40 cm. For −1, check D9 (Trig) and D10 (Echo). Motors may start beyond 25 cm.",
    "Отключите питание моторов. Подайте питание Uno по USB. При 115200 бод переместите картон с 15 на 40 см. При −1 проверьте D9 (Trig) и D10 (Echo). Дальше 25 см моторы могут запуститься.",
  ],
  arm: [
    "Arduino · Sweep",
    "https://github.com/arduino-libraries/Servo/blob/master/examples/Sweep/Sweep.ino",
    "Richaglarni yechib, servolarni markazlang. Serial Monitor’da 115200 va Newline ni tanlang. «3 95» yuboring, keyin «3 90». Faqat to‘rtinchi servo 5° siljib qaytishi kerak. G‘uvillasa quvvatni uzing.",
    "Remove the horns. Set 115200 baud and Newline. Send “3 95”, then “3 90”. Only servo 4 should move by 5° and return. Cut power if it buzzes.",
    "Снимите качалки. Выберите 115200 бод и Newline. Отправьте «3 95», затем «3 90». Только четвёртый привод должен повернуться на 5° и вернуться. При гудении отключите питание.",
  ],
  tank: [
    "Raspberry Pi · Camera",
    "https://www.raspberrypi.com/documentation/computers/camera_software.html#rpicam-hello",
    "Motor batareyasini uzing. Raspberry Pi OS Bookworm terminalida rpicam-hello --list-cameras buyrug‘ini bajaring. Kamera modeli chiqmasa, Pi’ni o‘chirib, CSI kabelini tekshiring.",
    "Disconnect motor power. On Bookworm run rpicam-hello --list-cameras. If the camera is missing, power down before reseating the CSI cable.",
    "Отключите питание моторов. В Bookworm выполните rpicam-hello --list-cameras. Если камеры нет, обесточьте Pi перед проверкой шлейфа CSI.",
  ],
  bot: [
    "Arduino · Servo",
    "https://github.com/arduino-libraries/Servo/blob/master/examples/Sweep/Sweep.ino",
    "Oyoqlarni erkin tuting. Serial Monitor’da 115200 ni tanlab, kichik s yuboring. Uch tebranishdan so‘ng ikkala servo 90° ga qaytadi. Bittasi jim qolsa, quvvatni uzib D9 va D10 ni tekshiring.",
    "Keep the feet clear. Send lowercase s at 115200 baud. After three cycles both servos should return to 90°. Power off before checking D9 and D10.",
    "Освободите ноги. Отправьте строчную s при 115200 бод. Через три цикла оба привода вернутся на 90°. Отключите питание перед проверкой D9 и D10.",
  ],
  weather: [
    "Adafruit · DHT22",
    "https://learn.adafruit.com/dht/overview",
    "DHT22 ni har 2 soniyadan tez o‘qimang. Kod 2,5 soniya kutadi. Uchta natijani yozib, keyin kaftingizni sensorga yaqin tuting. «Xato» chiqsa, quvvatni uzib DATA simini tekshiring.",
    "Read DHT22 no faster than once every 2 seconds. The sketch waits 2.5 s. Record three readings, then hold your palm near the sensor. If “Xato” appears, disconnect power and check DATA.",
    "Не опрашивайте DHT22 чаще раза в 2 секунды. Код ждёт 2,5 с. Запишите три показания и поднесите ладонь. При «Xato» отключите питание и проверьте DATA.",
  ],
  drone: [
    "Betaflight · Safety",
    "https://betaflight.com/docs/wiki/guides/current/Safety",
    "Barcha parraklarni yeching. LiPo uzilgan holda faqat USB bilan ishlang. 115200 baud’da Roll va Pitch ni kuzating. Platani sekin yon tomonga og‘diring. Roll o‘zgarishi kerak. Motorlarni yoqmang.",
    "Remove every propeller. Disconnect LiPo and use USB only. Watch Roll and Pitch at 115200 baud. Tilt sideways to change Roll. Do not arm.",
    "Снимите все винты. Отключите LiPo, используйте только USB. Следите за Roll и Pitch при 115200 бод. Наклоните плату вбок, проверьте Roll. Не запускайте моторы.",
  ],
  radar: [
    "Adafruit · HC-SR04",
    "https://learn.adafruit.com/distance-measurement-ultrasound-hcsr04",
    "Karton devorni sensordan 30 sm oldinga qo‘ying. 115200 baud’da s yuboring. «90,30» taxminan 90° yo‘nalishda 30 sm degani. −1 aks sado qaytmaganini bildiradi. Echo 5 V, uni 3,3 V kirishga to‘g‘ridan to‘g‘ri ulamang.",
    "Place cardboard 30 cm ahead. Send s at 115200 baud. “90,30” means 30 cm at 90°. −1 means no echo. Never connect 5 V Echo directly to a 3.3 V input.",
    "Поставьте картон в 30 см. Отправьте s на 115200 бод. «90,30» означает 30 см при 90°. −1 означает отсутствие эха. Не подключайте Echo 5 В напрямую к входу 3,3 В.",
  ],
  light: [
    "Arduino · Blink",
    "https://docs.arduino.cc/built-in-examples/basics/Blink/",
    "Har LED uchun alohida 330 Ω rezistor ishlating. Sekundomerda qizildan keyingi qizilgacha vaqtni o‘lchang. 4 + 4 + 1,2 = 9,2 soniya. Kodda 1200 ni 2000 ga almashtirsangiz, sikl 10 soniya bo‘ladi.",
    "Use one 330 Ω resistor per LED. Time red to red. 4 + 4 + 1.2 = 9.2 seconds. Change 1200 to 2000 for a 10-second cycle.",
    "Для каждого светодиода нужен свой резистор 330 Ом. От красного до красного проходит 4 + 4 + 1,2 = 9,2 с. Замените 1200 на 2000 для цикла 10 с.",
  ],
  arduino: [
    "Arduino · Blink",
    "https://docs.arduino.cc/built-in-examples/basics/Blink/",
    "Ikkala delay(500) ni delay(250) ga almashtiring. 5 soniyada L chirog‘i 10 marta yonadimi?",
    "Change both delay(500) calls to delay(250). Does L blink 10 times in 5 seconds?",
    "Замените оба delay(500) на delay(250). Мигнёт ли L 10 раз за 5 секунд?",
  ],
  raspberry: [
    "Raspberry Pi · vcgencmd",
    "https://www.raspberrypi.com/documentation/computers/os.html#measure_temp",
    "Terminalda vcgencmd measure_temp ni bajaring. Python dasturi natijasi bilan solishtiring. Ikki o‘lchov orasida chip harorati biroz o‘zgarishi mumkin.",
    "Run vcgencmd measure_temp in Terminal and compare with Python. The chip temperature can change slightly between readings.",
    "Выполните vcgencmd measure_temp в терминале и сравните с Python. Температура чипа может немного измениться.",
  ],
  esp32: [
    "Espressif · GPIO",
    "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/gpio.html",
    "Dastur ishga tushgach BOOT ni 2 soniya bosib turing. Hisob faqat bir marta oshishi kerak. Qo‘yib yuboring va yana bosing. Reset paytida BOOT ni bosmang.",
    "After startup hold BOOT for 2 seconds. The count should rise only once. Release and press again. Do not hold BOOT during reset.",
    "После запуска удерживайте BOOT 2 секунды. Счётчик должен увеличиться один раз. Отпустите и нажмите снова. Не удерживайте BOOT при сбросе.",
  ],
};
export function Practice({ p }) {
  const g = guides[p.template || p.id];
  if (!g) return null;
  return (
    <aside className="practice">
      <strong>
        <FlaskConical /> <span>Kichik tajriba</span>
      </strong>
      <p>{g[{ uz: 2, en: 3, ru: 4 }[lang]]}</p>
      <a href={g[1]} target="_blank" rel="noreferrer">
        {g[0]} <ExternalLink size={14} />
      </a>
    </aside>
  );
}
export function photo(p, i) {
  const key = p.photos?.[i];
  if (key?.startsWith("/api/files/")) return key;
  if (!key) return null;
  if (key.endsWith(".webp")) return "./parts/" + key;
  return key.includes("-")
    ? "./parts/" + key + ".jpg"
    : "./boards/" + key + (key === "pi" ? ".png" : ".jpg");
}
export function Reference({ p }) {
  const id = p.template || p.id;
  if (!guides[id] && !p.photos) return null;
  const list =
    p.kind === "intro"
      ? [
          [
            { arduino: "260-00", esp32: "592-01", raspberry: "4148-00" }[id],
            "USB",
          ],
        ]
      : [
          ...(p.photos?.includes("758-04") || id === "booth"
            ? []
            : [["758-04", "Ulash simlari"]]),
          ...(["car", "tank"].includes(id) ? [["2448-06", "TB6612FNG"]] : []),
          ...(id === "touch" ? [["2739-00", "Sariq LED"]] : []),
          ...(["light", "bot", "touch", "door"].includes(id)
            ? [["pulse-res0.webp", "Rezistor · 330 Ω (R1)"]]
            : []),
        ];
  return (
    <div className="references">
      <div>
        {list.map(([key, label]) => (
          <figure key={key}>
            <img loading="lazy" src={photo({ photos: [key] }, 0)} alt={label} />
            <figcaption>{label}</figcaption>
          </figure>
        ))}
      </div>
      <small>
        Rasmlar namuna. Model va pinlarni xariddan avval tekshiring.
      </small>{" "}
      <a href="https://learn.adafruit.com/" target="_blank" rel="noreferrer">
        Adafruit ↗
      </a>{" "}
      ·{" "}
      <a href="./parts/SOURCES.txt" target="_blank" rel="noreferrer">
        Foto manbalari ↗
      </a>
    </div>
  );
}
