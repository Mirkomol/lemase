// Each bit in a frame is one output, starting at D9. Values are shared
// by the sketch generator and the simulation so their timings cannot drift.
export const labs = {
  pulse: [1, 1000, [1, 0], "01.Basics/Blink"],
  fade: [1, 10, [], "01.Basics/Fade"],
  beacon: [
    1,
    150,
    [
      1, 0, 1, 0, 1, 0, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1, 0, 1,
      0, 1, 0, 0, 0, 0, 0, 0,
    ],
    "01.Basics/Blink",
  ],
  alternate: [2, 500, [1, 2], "05.Control/ForLoopIteration"],
  chase: [3, 300, [1, 2, 4], "05.Control/ForLoopIteration"],
  bounce: [3, 250, [1, 2, 4, 2], "05.Control/Arrays"],
  binary: [3, 1000, [0, 1, 2, 3, 4, 5, 6, 7], "05.Control/Arrays"],
  clocks: [2, 250, [0, 1, 0, 1, 2, 3, 2, 3], "02.Digital/BlinkWithoutDelay"],
  distance: [0, 100, [], "HC-SR04"],
  parking: [1, 100, [], "HC-SR04"],
};
const topics = [
  "delay(1000) bir soniya kutadi. Ikkala 1000 ni 500 ga almashtiring va qayta yuklang.",
  "analogWrite qiymati 0 dan 255 gacha oshadi. delay(10) ni delay(5) ga almashtiring.",
  "frames ichida 1 chiroqni yoqadi, 0 o‘chiradi. Bir xil uchta 1 ketma-ket kelsa, LED 450 ms yonadi. 150 ni 200 ga almashtiring.",
  "frames ichida 1 qizil, 2 sariq, 0 tanaffus. {1, 2} o‘rniga {1, 0, 2, 0} yozing.",
  "bitRead eng kichik bitni D9 ga, keyingilarini D10 va D11 ga uzatadi. {1, 2, 4} ni {4, 2, 1} ga o‘zgartiring.",
  "Massivdagi har bir son bitta kadr. {1, 2, 4, 2} oxiriga 0 qo‘shing.",
  "bitRead sonning har bir bitini alohida LED ga uzatadi. frames ichida faqat 5 ni qoldiring.",
  "millis() ishga tushgandan beri o‘tgan millisekundlarni beradi. 250 ni 500 ga almashtiring.",
  "pulseIn qaytgan impuls uzunligini mikrosoniyada o‘lchaydi. Signal borib qaytgani uchun taxminan 58 µs bir santimetrga teng. 1740 µs ni hisoblang.",
  "cm >= 2 sharti xato natijalarni chiqarib tashlaydi. Koddagi cm <= 20 ni cm <= 30 ga almashtiring. Kartonni 25 sm ga qo‘ying.",
];
const checks = [
  "10 s → 10 ×",
  "≈ 2.55 s",
  "3 × 200 ms = 600 ms",
  "LED → OFF → LED → OFF",
  "D11 → D10 → D9",
  "5 × 250 ms = 1.25 s",
  "5 = 4 + 1 → D11 + D9",
  "D9 · 1 s / D10 · 2 s",
  "1740 / 58 = 30 cm",
  "25 cm → ON",
];
const titles = [
  [
    "Birinchi LED",
    "D9 chiqishini bir soniya yoqing, bir soniya o‘chiring. 10 soniyada 5 ta chaqnashni sanang.",
  ],
  [
    "Nafas oluvchi chiroq",
    "PWM impuls kengligini o‘zgartirib yorqinlikni boshqaring. Taxminan 5 soniyada yorug‘lik noldan maksimumga chiqib qaytadi.",
  ],
  [
    "Morse alifbosi · SOS",
    "Uch qisqa, uch uzun va uch qisqa chaqnashni kuzating. Uzun signal qisqasidan uch baravar davom etadi.",
  ],
  [
    "Navbatli signal",
    "Qizil va sariq LED har yarim soniyada o‘rin almashadi. Ikkisi birga yonsa, rezistorlar bir yo‘lakka tushmaganini tekshiring.",
  ],
  [
    "Yuguruvchi chiroq",
    "D9 → D10 → D11 tartibida har 300 ms da bitta chiroq yonadi. Keyin qizilga qaytadi.",
  ],
  [
    "Ikki tomonlama skaner",
    "Qizil, sariq, yashil, sariq ketma-ketligini yarating. Sikl bir soniya davom etadi.",
  ],
  [
    "Ikkilik hisoblagich",
    "Qizilga 1, sariqqa 2, yashilga 4 ball bering. Yonganlarini qo‘shing. Har soniya 0 dan 7 gacha sanab qaytadi.",
  ],
  [
    "Mustaqil taymerlar",
    "millis() bilan ikki davrni parallel o‘lchang. Qizil chiroq to‘rt marta yonib o‘chguncha sariq bir siklni tugatadi.",
  ],
  [
    "Ultratovushli o‘lchagich",
    "Serial Monitor’da 115200 ni tanlang. Kartonni 20 va 40 sm da tuting. −1 aks sado yo‘qligini bildiradi.",
  ],
  [
    "Avtoturargoh indikatori",
    "115200 baud’da masofani kuzating. Kartonni 30 dan 15 sm ga suring. Qizil LED faqat 2–20 sm oraliqda yonadi. Bu o‘quv maketi.",
  ],
];
export function source(id) {
  const file = labs[id]?.[3];
  if (!file) return null;
  return file === "HC-SR04"
    ? "https://learn.adafruit.com/distance-measurement-ultrasound-hcsr04"
    : "https://github.com/arduino/arduino-examples/blob/main/examples/" +
        file +
        "/" +
        file.split("/")[1] +
        ".ino";
}
function sketch(id) {
  const [n, ms, pattern, ref] = labs[id];
  const sonar = ref === "HC-SR04";
  const body =
    id === "pulse"
      ? `digitalWrite(9, HIGH);
  delay(${ms});
  digitalWrite(9, LOW);
  delay(${ms});`
      : sonar
        ? `digitalWrite(7, LOW);
  delayMicroseconds(2);
  digitalWrite(7, HIGH);
  delayMicroseconds(10);
  digitalWrite(7, LOW);
  unsigned long us = pulseIn(8, HIGH, 25000);
  long cm = us ? long(us / 58) : -1;
  Serial.println(cm);${n ? "\n  digitalWrite(9, cm >= 2 && cm <= 20);" : ""}
  delay(100);`
        : id === "fade"
          ? `static int level = 0, step = 1;
  analogWrite(9, level);
  if (level == 255 || level == 0) step = level ? -1 : 1;
  level += step;
  delay(10);`
          : id === "clocks"
            ? `unsigned long now = millis();
  digitalWrite(9, (now / 250) % 2);
  digitalWrite(10, (now / 1000) % 2);`
            : `const byte frames[] = {${pattern.join(", ")}};
  for (byte mask : frames) {
    for (byte i=0; i<${n}; i++) digitalWrite(9+i, bitRead(mask, i));
    delay(${ms});
  }`;
  return `void setup() {
  ${[...Array.from({ length: n }, (_, i) => "pinMode(" + (9 + i) + ", OUTPUT);"), ...(sonar ? ["Serial.begin(115200);", "pinMode(7, OUTPUT);", "pinMode(8, INPUT);"] : [])].join("\n  ")}
}
void loop() {
  ${body}
}`;
}
export const workshops = Object.keys(labs).map((id, index) => {
  const [n, , , ref] = labs[id],
    sensor = ref === "HC-SR04";
  const [title, desc] = titles[index];
  const parts = [
    ["frame", "STL · 150 × 80 × 3 mm", 1],
    ["control", "Arduino Uno R3", 1],
    ["board", "Mini breadboard · 170", 1],
  ];
  const photos = ["base.webp", "uno", "64-06"],
    wires = [],
    steps = [
      [
        "frame",
        "Ish joyini tayyorlang",
        "USB kabelni uzing. Taglikni to‘rtta M3 vint va gayka bilan stendga mahkamlang. Uno ostiga izolyatsion tirgak qo‘ying. Maket platani o‘ngga yopishtiring.",
        "Taglik ixtiyoriy. Vintlar plata ostidagi kontaktlarga tegmasin.",
      ],
      [
        "board",
        "Yo‘laklarni toping",
        "Maket platadagi markaziy ariqchani toping. Bir tomondagi beshta tutash teshikni multimetr bilan tekshiring. Ariqchadan o‘tganda kontakt uzilishi kerak.",
        "Har bir signalga alohida yo‘lak ajrating. GND uchun umumiy yo‘lakni belgilang.",
      ],
    ];
  for (let i = 0; i < n; i++) {
    const key = ["red", "yellow", "green"][i],
      label = ["Qizil LED", "Sariq LED", "Yashil LED"][i],
      pin = "D" + (9 + i);
    parts.push([key, label, 1], ["res" + i, "330 Ω · R" + (i + 1), 1]);
    photos.push(["297-00", "2739-00", "298-00"][i], "2781-02");
    wires.push(
      [
        pin,
        "R" + (i + 1) + " → LED " + (i + 1) + " (+)",
        "Rezistor tokni cheklaydi. Uzun oyoq anod.",
      ],
      [
        "GND",
        "LED " + (i + 1) + " (−)",
        "Qisqa oyoq katod. Umumiy GND yo‘lagini Uno GND ga ulang.",
      ],
    );
    steps.push([
      key,
      pin + " · " + label,
      "LED oyoqlarini turli yo‘laklarga joylang. Uzun oyoqqa 330 Ω rezistorning bir uchini ulang. Ikkinchi uchini yuqorida ko‘rsatilgan pinga sim bilan ulang. Qisqa oyoqni Uno GND bilan tutashtiring.",
      "Har bir LED uchun alohida rezistor bo‘lsin. LED teskari bo‘lsa yonmaydi.",
    ]);
  }
  if (sensor) {
    parts.push(["sensor", "HC-SR04", 1]);
    photos.push("3942-00");
    wires.push(
      ["5V", "HC-SR04 VCC", "5 V"],
      ["GND", "HC-SR04 GND", "0 V"],
      ["D7", "HC-SR04 TRIG", "10 µs"],
      ["D8", "HC-SR04 ECHO", "5 V · Uno R3"],
    );
    steps.push([
      "sensor",
      "HC-SR04",
      "Moduldagi yozuvlarni o‘qing. VCC ni 5V ga, GND ni GND ga ulang. TRIG dan D7 ga, ECHO dan D8 ga sim torting. Sensor oldini ochiq qoldiring.",
      "ECHO 5 V. ESP32 yoki Raspberry Pi GPIO ga bevosita ulamang.",
    ]);
  }
  parts.push(["cables", "Jumper", wires.length + Number(n > 0)]);
  photos.push("758-04");
  const setup =
    "Arduino IDE 2 → Boards Manager → Arduino AVR Boards → Install. Tools → Board → Arduino Uno. Qo‘shimcha kutubxona kerak emas.";
  steps.push(
    [
      "control",
      "Kodni yuklang",
      setup +
        " Sxema bilan har bir simni solishtiring. USB orqali ulang va Tools → Port dan yangi portni tanlang. Kodni yangi sketchga ko‘chiring. Verify, keyin Upload ni bosing.",
      "Done uploading yozuvini kuting. Port chiqmasa, ma’lumot uzatuvchi USB kabel bilan sinang.",
    ],
    [
      sensor ? "sensor" : "red",
      "Natijani tekshiring",
      desc,
      sensor
        ? "Natija −1 bo‘lsa, tekis nishonni tik tuting va TRIG bilan ECHO joyini tekshiring."
        : "Chiroq yonmasa, USB ni uzing va LED yo‘nalishini, GND hamda pin raqamlarini tekshiring.",
    ],
  );
  steps.push([
    "control",
    "Kodni o‘zgartirib sinang",
    topics[index],
    checks[index],
  ]);
  return {
    id,
    title,
    desc,
    parts,
    photos,
    wires,
    steps,
    setup,
    board: "Arduino Uno",
    view: [0.38, 0.95],
    level: index < 5 ? 0 : 1,
    time: 10 + index * 2,
    color: ["#e0f6f4", "#ece7ff", "#ffeadb", "#deeeff"][index % 4],
    safety:
      "Ulanishlarni faqat USB uzilganda o‘zgartiring. 5V ni GND bilan tutashtirmang. 3D simlar yo‘nalishi shartli, pinlarni Sxema bo‘limidan oling.",
    code: sketch(id),
  };
});
