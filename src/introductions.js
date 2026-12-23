export const introductions = [
  {
    id: "arduino",
    board: "Arduino Uno",
    title: "Arduino Uno R3",
    file: "uno.jpg",
    source: "Arduino_Uno_dllu.jpg",
    artist: "Dllu",
    shareAlike: true,
    tint: "#dcf7f6",
    ink: "#006e72",
    time: 15,
    project: "Miltillovchi LED",
    filename: "miltillash.ino",
    summary:
      "Chiroq va motorlarni boshqarishni o‘rganish uchun qulay mikrokontroller platasi.",
    about:
      "Mikrokontroller — xotiraga yozilgan buyruqlarni bajaradigan kichik chip. Uno R3 yoqilishi bilan oxirgi yuklangan dastur ishga tushadi. U tugmadan signal o‘qishi yoki chiroqni yoqishi mumkin.",
    goal: "Platadagi L yozuvli chiroqni har yarim soniyada yoqib, o‘chiramiz. LED — tok o‘tganda yorug‘lik chiqaradigan diod.",
    parts: [
      [
        66,
        46,
        "ATmega328P",
        "Bu chip dasturingizni saqlaydi va buyruqlarni bajaradi.",
      ],
      [
        20,
        51,
        "USB-B porti",
        "Kompyuterdan quvvat va dastur shu kabel orqali keladi.",
      ],
      [
        44,
        25,
        "Raqamli pinlar",
        "Pin — ulanish nuqtasi. 13-pin platadagi L chirog‘i bilan bog‘langan.",
      ],
      [
        38,
        74,
        "Quvvat uyasi",
        "Bu alohida manba uchun. Hozir USB yetarli, uyani bo‘sh qoldiring.",
      ],
    ],
    needs: "Uno R3, kompyuter va ma’lumot uzata oladigan USB-B kabeli.",
    tool: "Arduino IDE",
    url: "https://www.arduino.cc/en/software/",
    setup: [
      "Kompyuterga Arduino IDE 2 dasturini o‘rnating. Uno’ni quruq, tok o‘tkazmaydigan joyga qo‘ying. Pinlarga sim ulamang.",
      "USB orqali ulang. ON chirog‘i yonadi. IDE ichida Boards Manager’ni ochib, Arduino AVR Boards paketi o‘rnatilganini tekshiring.",
      "Tools → Board menyusida Arduino Uno’ni, Tools → Port menyusida plata ulanganda paydo bo‘lgan portni tanlang.",
    ],
    run: "Arduino IDE’da File → New Sketch ni tanlang. Oynadagi matnni to‘liq quyidagi kod bilan almashtiring va Upload (→) tugmasini bosing.",
    logic:
      "setup() bir marta pinni chiqish qilib sozlaydi. loop() doim takrorlanadi. HIGH chiroqni yoqadi, LOW o‘chiradi. delay(500) yarim soniya kutadi.",
    code: `void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);
}`,
    test: "L chirog‘i bir soniyada bir marta miltillaydi. Ikkala 500 ni ham 1000 ga o‘zgartirib, kodni qayta yuklang. Endi bitta to‘liq sikl ikki soniya davom etadi.",
    fix: "ON doim yonib turishi tabiiy. L belgisini qidiring. Port ko‘rinmasa, ma’lumot uzatadigan boshqa kabelni sinang.",
  },
  {
    id: "raspberry",
    board: "Raspberry Pi",
    title: "Raspberry Pi 4 Model B",
    file: "pi.png",
    source: "Raspberry_Pi_4_B.png",
    artist: "Batocera Team",
    tint: "#ffebf3",
    ink: "#a72c60",
    time: 35,
    project: "Protsessor termometri",
    filename: "harorat.py",
    summary:
      "Linux va Python dasturlarini ishlatadigan, monitorga ulanadigan kichik kompyuter.",
    about:
      "Raspberry Pi 4 — barcha asosiy qismlari bitta plataga joylashgan kompyuter. microSD kartada operatsion tizim va fayllar turadi. Raspberry Pi OS yuklangach, bir vaqtning o‘zida bir nechta dastur ishlata olasiz.",
    goal: "Python yordamida chipning ichki haroratini o‘qiymiz va Selsiy darajasida ko‘rsatamiz. Xona haroratini o‘lchash uchun alohida sensor kerak.",
    parts: [
      [
        36,
        55,
        "Protsessor",
        "Kumush rangli qopqoq ostidagi chip dasturlarni bajaradi. Unda ichki harorat sensori bor.",
      ],
      [
        41,
        85,
        "USB-C quvvat porti",
        "Pi 4 uchun 5,1 V va 3 A beradigan mos quvvat adapterini ulang.",
      ],
      [
        53,
        77,
        "Micro-HDMI 0",
        "USB-C ga eng yaqin video port. Birinchi monitor shu yerga ulanadi.",
      ],
      [
        26,
        39,
        "GPIO qatori",
        "Sensor va boshqa qurilmalar uchun pinlar. GPIO signallari 3,3 V bilan ishlaydi. Ularga 5 V bermang.",
      ],
    ],
    needs:
      "Pi 4 B, 5,1 V / 3 A USB-C adapter, 32 GB microSD, karta o‘quvchili kompyuter, monitor, micro-HDMI kabeli, klaviatura va sichqoncha.",
    tool: "Raspberry Pi Imager",
    url: "https://www.raspberrypi.com/software/",
    setup: [
      "Agar Pi’da Raspberry Pi OS tayyor bo‘lsa, ish stolini oching va keyingi qadamga o‘ting. Aks holda microSD kartadagi kerakli fayllarni saqlab oling. Tizim yozilganda kartadagi barcha ma’lumotlar o‘chadi.",
      "Kompyuterda Imager’ni oching. Raspberry Pi 4, Raspberry Pi OS (64-bit) ish stoli versiyasi va kerakli microSD kartani tanlang. Foydalanuvchi nomi va parolni sozlab, kartani tekshiring va yozishni boshlang.",
      "Yozish va tekshiruv tugagach, kartani xavfsiz chiqaring va quvvati uzilgan Pi tagidagi uyaga joylang. Monitorni HDMI 0 ga, klaviatura va sichqonchani USB ga ulang. Quvvatni oxirida ulang va ish stoli ochilishini kuting.",
    ],
    run: "Pi ish stolida Terminal’ni oching. nano harorat.py buyrug‘ini kiriting. Kodni joylang, Ctrl+O, Enter va Ctrl+X bilan saqlab chiqing. So‘ng python3 harorat.py buyrug‘ini bajaring.",
    logic:
      "Linux sensor qiymatini darajaning mingdan bir ulushida beradi. int() matnni songa aylantiradi. 1000 ga bo‘lsak, Selsiy darajasi chiqadi. .1f natijani bir kasr xonasigacha yaxlitlaydi.",
    code: `from pathlib import Path

sensor = Path("/sys/class/thermal/thermal_zone0/temp")
raw = int(sensor.read_text())
temp = raw / 1000
print(f"CPU {temp:.1f} °C")`,
    test: "Masalan, 46500 qiymati ekranda CPU 46.5 °C bo‘lib chiqadi. Brauzerni ochib, bir daqiqadan so‘ng dasturni yana ishga tushiring. Harorat o‘zgardimi? Ish tugagach, menyudan Shut Down ni tanlang. Pi o‘chgach, quvvatni uzing.",
    fix: "Fayl topilmasa, kodni Pi’ning o‘zida ishlatayotganingizni tekshiring. Terminalda cat /sys/class/thermal/thermal_zone0/temp buyrug‘i sensorning xom qiymatini ko‘rsatadi.",
  },
  {
    id: "esp32",
    board: "ESP32",
    title: "ESP32 DevKit",
    file: "esp32.jpg",
    source: "ESP32_Espressif_ESP-WROOM-32_Dev_Board.jpg",
    artist: "Ubahnverleih",
    tint: "#eeeaff",
    ink: "#6043ce",
    time: 20,
    project: "Tugma hisoblagichi",
    filename: "hisoblagich.ino",
    summary:
      "Wi-Fi va Bluetooth orqali ma’lumot uzata oladigan mikrokontroller platasi.",
    about:
      "ESP32 — dastur bajaradigan va simsiz aloqa qila oladigan chip. DevKit platasida unga USB porti, quvvat boshqaruvi va tugmalar qo‘shilgan. Masalan, tugma bosilganda telefonga xabar yuborish mumkin.",
    goal: "Avval tugma bosilishini aniqlaymiz. BOOT har bosilganda sonni bittaga oshirib, kompyuterga USB orqali chiqaramiz. Wi-Fi ulanishi kerak emas.",
    parts: [
      [
        57,
        32,
        "ESP-WROOM-32",
        "Metall qopqoqli modul ichida chip va xotira bor. Uchidagi qora qism — antenna.",
      ],
      [
        22,
        71,
        "Micro-USB porti",
        "Dastur yuklash, quvvat berish va natijani kompyuterga uzatish uchun ishlatiladi.",
      ],
      [
        32,
        80,
        "BOOT tugmasi",
        "Bu platada BOOT bosilganda GPIO0 yerga (GND) ulanadi. Uni faqat dastur ishga tushgach bosing.",
      ],
      [
        15,
        62,
        "EN tugmasi",
        "Platani qayta ishga tushiradi. Hisob ham noldan boshlanadi.",
      ],
    ],
    needs:
      "ESP-WROOM-32 modulli klassik DevKit (BOOT tugmasi GPIO0 da), kompyuter va ma’lumot uzatuvchi Micro-USB kabeli.",
    tool: "Arduino IDE",
    url: "https://www.arduino.cc/en/software/",
    setup: [
      "Arduino IDE 2 ni o‘rnating. File → Preferences ichidagi Additional Boards Manager URLs maydoniga quyidagi manzilni qo‘shing.",
      "Boards Manager’da esp32 deb qidiring va esp32 by Espressif Systems paketini o‘rnating.",
      "Platani USB orqali ulang. Tools → Board ichida ESP32 Dev Module’ni, Tools → Port ichida yangi portni tanlang. GPIO pinlari 3,3 V bilan ishlaydi. Bu mashqda ularga sim ulamang.",
    ],
    packageUrl:
      "https://espressif.github.io/arduino-esp32/package_esp32_index.json",
    run: "Arduino IDE’da yangi sketch oching. Matnni quyidagi kod bilan almashtiring, Upload (→) ni bosing. Yuklash tugagach, Tools → Serial Monitor ni ochib, tezlikni 115200 baud qilib belgilang.",
    logic:
      "INPUT_PULLUP pinni odatda HIGH holatida ushlaydi. BOOT bosilganda qiymat LOW bo‘ladi. 30 millisoniyalik kutish kontakt tebranishini kamaytiradi. Tugma qo‘yib yuborilguncha hisob takrorlanmaydi.",
    code: `const int button = 0;
int countPresses = 0;

void setup() {
  Serial.begin(115200);
  pinMode(button, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(button) == HIGH) return;
  delay(30);
  if (digitalRead(button) == LOW) {
    countPresses++;
    Serial.println(countPresses);
    while (digitalRead(button) == LOW) {
      delay(10);
    }
    delay(30);
  }
}`,
    test: "BOOT ni uch marta bosib, har safar qo‘yib yuboring. Serial Monitor’da alohida satrlarda 1, 2, 3 chiqadi. EN ni bir marta bosing, biroz kuting va BOOT ni bosing. Hisob yana 1 dan boshlanadi.",
    fix: "Matn tushunarsiz bo‘lsa, 115200 baud ni tekshiring. Plata qayta yoqilayotganda BOOT bosilib qolsa, yuklash rejimi ochiladi. BOOT ni qo‘yib yuboring va EN ni bir marta bosing.",
  },
];
