const basic = [
  {
    id: "pulse",
    title: "Birinchi LED",
    desc: "D9 chiqishini bir soniya yoqing, bir soniya o‘chiring. 10 soniyada 5 ta chaqnashni sanang.",
    parts: [
      ["frame", "STL · 150 × 80 × 3 mm", 1],
      ["control", "Arduino Uno R3", 1],
      ["board", "Maket plata · 170 kontakt", 1],
      ["red", "Qizil LED", 1],
      ["res0", "Rezistor · 330 Ω (R1)", 1],
      ["cables", "Ulash simlari", 3],
    ],
    photos: ["base.webp", "uno", "65-03", "297-00", "pulse-res0.webp", "758-04"],
    wires: [
      ["D9", "R1 → LED 1 (+)", "Rezistor tokni cheklaydi. Uzun oyoq anod."],
      [
        "GND",
        "LED 1 (−)",
        "Qisqa oyoq katod. Umumiy GND yo‘lagini Uno GND ga ulang.",
      ],
    ],
    steps: [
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
      [
        "red",
        "D9 · Qizil LED",
        "LED oyoqlarini turli yo‘laklarga joylang. Uzun oyoqqa 330 Ω rezistorning bir uchini ulang. Ikkinchi uchini yuqorida ko‘rsatilgan pinga sim bilan ulang. Qisqa oyoqni Uno GND bilan tutashtiring.",
        "Har bir LED uchun alohida rezistor bo‘lsin. LED teskari bo‘lsa yonmaydi.",
      ],
      [
        "control",
        "Kodni yuklang",
        "Arduino IDE 2 → Boards Manager → Arduino AVR Boards → Install. Tools → Board → Arduino Uno. Qo‘shimcha kutubxona kerak emas. Sxema bilan har bir simni solishtiring. USB orqali ulang va Tools → Port dan yangi portni tanlang. Kodni yangi sketchga ko‘chiring. Verify, keyin Upload ni bosing.",
        "Done uploading yozuvini kuting. Port chiqmasa, ma’lumot uzatuvchi USB kabel bilan sinang.",
      ],
      [
        "red",
        "Natijani tekshiring",
        "D9 chiqishini bir soniya yoqing, bir soniya o‘chiring. 10 soniyada 5 ta chaqnashni sanang.",
        "Chiroq yonmasa, USB ni uzing va LED yo‘nalishini, GND hamda pin raqamlarini tekshiring.",
      ],
      [
        "control",
        "Kodni o‘zgartirib sinang",
        "delay(1000) bir soniya kutadi. Ikkala 1000 ni 500 ga almashtiring va qayta yuklang.",
        "10 s → 10 ×",
      ],
    ],
    setup:
      "Arduino IDE 2 → Boards Manager → Arduino AVR Boards → Install. Tools → Board → Arduino Uno. Qo‘shimcha kutubxona kerak emas.",
    board: "Arduino Uno",
    view: [0.38, 0.95],
    level: 0,
    time: 10,
    color: "#e0f6f4",
    safety:
      "Ulanishlarni faqat USB uzilganda o‘zgartiring. 5V ni GND bilan tutashtirmang. 3D simlar yo‘nalishi shartli, pinlarni Sxema bo‘limidan oling.",
    code: "void setup() {\n  pinMode(9, OUTPUT);\n}\nvoid loop() {\n  digitalWrite(9, HIGH);\n  delay(1000);\n  digitalWrite(9, LOW);\n  delay(1000);\n}",
  },
  {
    id: "distance",
    title: "Ultratovushli o‘lchagich",
    desc: "Serial Monitor’da 115200 ni tanlang. Kartonni 20 va 40 sm da tuting. −1 aks sado yo‘qligini bildiradi.",
    parts: [
      ["frame", "STL · 150 × 80 × 3 mm", 1],
      ["control", "Arduino Uno R3", 1],
      ["board", "Maket plata · 170 kontakt", 1],
      ["sensor", "HC-SR04", 1],
      ["cables", "Ulash simlari", 4],
    ],
    photos: ["base.webp", "uno", "65-03", "3942-00", "758-04"],
    wires: [
      ["5V", "HC-SR04 VCC", "5 V"],
      ["GND", "HC-SR04 GND", "0 V"],
      ["D7", "HC-SR04 TRIG", "10 µs"],
      ["D8", "HC-SR04 ECHO", "5 V · Uno R3"],
    ],
    steps: [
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
      [
        "sensor",
        "HC-SR04",
        "Moduldagi yozuvlarni o‘qing. VCC ni 5V ga, GND ni GND ga ulang. TRIG dan D7 ga, ECHO dan D8 ga sim torting. Sensor oldini ochiq qoldiring.",
        "ECHO 5 V. ESP32 yoki Raspberry Pi GPIO ga bevosita ulamang.",
      ],
      [
        "control",
        "Kodni yuklang",
        "Arduino IDE 2 → Boards Manager → Arduino AVR Boards → Install. Tools → Board → Arduino Uno. Qo‘shimcha kutubxona kerak emas. Sxema bilan har bir simni solishtiring. USB orqali ulang va Tools → Port dan yangi portni tanlang. Kodni yangi sketchga ko‘chiring. Verify, keyin Upload ni bosing.",
        "Done uploading yozuvini kuting. Port chiqmasa, ma’lumot uzatuvchi USB kabel bilan sinang.",
      ],
      [
        "sensor",
        "Natijani tekshiring",
        "Serial Monitor’da 115200 ni tanlang. Kartonni 20 va 40 sm da tuting. −1 aks sado yo‘qligini bildiradi.",
        "Natija −1 bo‘lsa, tekis nishonni tik tuting va TRIG bilan ECHO joyini tekshiring.",
      ],
      [
        "control",
        "Kodni o‘zgartirib sinang",
        "pulseIn qaytgan impuls uzunligini mikrosoniyada o‘lchaydi. Signal borib qaytgani uchun taxminan 58 µs bir santimetrga teng. 1740 µs ni hisoblang.",
        "1740 / 58 = 30 cm",
      ],
    ],
    setup:
      "Arduino IDE 2 → Boards Manager → Arduino AVR Boards → Install. Tools → Board → Arduino Uno. Qo‘shimcha kutubxona kerak emas.",
    board: "Arduino Uno",
    view: [0.38, 0.95],
    level: 1,
    time: 26,
    color: "#e0f6f4",
    safety:
      "Ulanishlarni faqat USB uzilganda o‘zgartiring. 5V ni GND bilan tutashtirmang. 3D simlar yo‘nalishi shartli, pinlarni Sxema bo‘limidan oling.",
    code: "void setup() {\n  Serial.begin(115200);\n  pinMode(7, OUTPUT);\n  pinMode(8, INPUT);\n}\nvoid loop() {\n  digitalWrite(7, LOW);\n  delayMicroseconds(2);\n  digitalWrite(7, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(7, LOW);\n  unsigned long us = pulseIn(8, HIGH, 25000);\n  long cm = us ? long(us / 58) : -1;\n  Serial.println(cm);\n  delay(100);\n}",
  },
];
const nano = "Arduino Nano",
  esp = "ESP32",
  pi = "Raspberry Pi";
const servo =
  "https://github.com/arduino-libraries/Servo/blob/master/examples/Sweep/Sweep.ino";
const sonar =
  "https://learn.adafruit.com/distance-measurement-ultrasound-hcsr04";
const servoPins = [
  ["D9", "SG90 · S", "PWM"],
  ["5 V / 2 A (+)", "SG90 · V+", "5 V"],
  ["GND / 5 V (−)", "SG90 · GND", "0 V"],
];
const data = [
  {
    id: "gate",
    name: ["Avtomatik shlagbaum", "Mini barrier gate", "Мини-шлагбаум"],
    board: nano,
    size: [150, 78],
    time: 24,
    color: "#fff0d2",
    url: servo,
    parts: [
      ["mount", "Kartondan ustun"],
      ["motors", "SG90 servo", "169-06"],
      ["moving", "80 mm · karton to‘siq"],
    ],
    build: [
      "Yengil to‘siqni tugma orqali ko‘taring. 40 mm baland ustunga SG90 ni yonboshlab o‘rnating. Richagni yechib, avval 90° holatini toping. Quvvatni uzib, kartonni gorizontal mahkamlang.",
      "Lift a lightweight barrier with a switch. Mount the SG90 sideways on a 40 mm post. Centre at 90° with the horn off. Cut power before fitting the horizontal strip.",
      "Закрепите SG90 боком на стойке 40 мм. Выставьте 90° без качалки. Отключите питание и закрепите горизонтальную планку.",
    ],
    test: [
      "D2 va GND ni jumper bilan tutashtiring. To‘siq 65° ko‘tariladi. Simni uzganda tushadi. Teskari bo‘lsa 155 ni 25 ga almashtiring.",
      "Bridge D2 to GND. The gate rises 65° and drops when released. For reverse travel change 155 to 25.",
      "Соедините D2 и GND. Шлагбаум поднимется на 65° и опустится после размыкания. Для реверса замените 155 на 25.",
    ],
    wires: [
      ...servoPins,
      ["D2", "Jumper A", "INPUT_PULLUP"],
      ["GND", "Jumper B", "A ↔ B"],
    ],
    code: `#include <Servo.h>
Servo gate;
void setup(){ pinMode(2,INPUT_PULLUP); gate.attach(9); gate.write(90); }
void loop(){ gate.write(digitalRead(2)==LOW ? 155 : 90); delay(30); }`,
  },
  {
    id: "timer",
    name: ["OLED stol taymeri", "OLED desk timer", "Настольный таймер OLED"],
    board: esp,
    size: [94, 75],
    time: 18,
    color: "#efe7ff",
    url: "https://learn.adafruit.com/monochrome-oled-breakouts",
    parts: [
      ["mount", "Karton stend"],
      ["display", "SSD1306 OLED · I²C 128×64", "326-04"],
    ],
    build: [
      "30 soniyalik taymer yasang. Ekranni buklangan karton stendga qo‘ying. 3,3 V ga mos to‘rt pinli OLED ishlating.",
      "Build a 30-second timer. Mount a 3.3 V compatible four-pin OLED on folded cardboard.",
      "Соберите таймер на 30 секунд. Установите четырёхконтактный OLED на 3,3 В на картонную подставку.",
    ],
    test: [
      "EN tugmasi bilan qayta boshlang. Ekran 30 dan 0 gacha sanaydi. Ekran qorong‘i qolsa, I²C skanerda 0x3C yoki 0x3D ni tekshiring.",
      "Press EN to restart the countdown from 30. Check 0x3C or 0x3D with an I²C scanner if blank.",
      "Нажмите EN для отсчёта от 30 до 0. При пустом экране проверьте 0x3C и 0x3D сканером I²C.",
    ],
    wires: [
      ["3V3", "OLED · VCC", "3.3 V"],
      ["GND", "OLED · GND", "0 V"],
      ["GPIO 21", "OLED · SDA", "I²C DATA"],
      ["GPIO 22", "OLED · SCL", "I²C CLK"],
    ],
    libs: "Adafruit SSD1306 + Adafruit GFX + Adafruit BusIO",
    code: `#include <Wire.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 oled(128,64,&Wire,-1);
unsigned long start;
void setup(){
 Wire.begin(21,22);
 if(!oled.begin(SSD1306_SWITCHCAPVCC,0x3C)) while(true) delay(100);
 oled.setTextColor(SSD1306_WHITE); oled.setTextSize(4); start=millis();
}
void loop(){
 int n=30-min(30UL,(millis()-start)/1000);
 oled.clearDisplay(); oled.setCursor(38,8); oled.print(n);
 oled.fillRect(4,52,4*n,7,SSD1306_WHITE); oled.display(); delay(100);
}`,
  },
  {
    id: "booth",
    name: ["Avtomatik fotostudiya", "Time-lapse camera", "Интервальная камера"],
    board: pi,
    size: [138, 104],
    time: 35,
    color: "#dbf6e8",
    url: "https://www.raspberrypi.com/documentation/computers/camera_software.html",
    parts: [
      ["mount", "Karton kamera stendi"],
      ["camera", "Pi Camera v2", "3099-04"],
    ],
    build: [
      "Har 5 soniyada surat oladigan kamera yarating. Pi 4 ni o‘chiring. Kamera shleyfini CAMERA ulagichiga kontaktlar mos keladigan qilib joylang. Qulfini yoping va kamerani stendga o‘rnating.",
      "Take a photo every 5 seconds. Unplug Pi 4. Align the ribbon contacts in CAMERA, close the latch and fix the camera to the stand.",
      "Снимайте кадр каждые 5 секунд. Обесточьте Pi 4. Совместите контакты шлейфа в CAMERA, закройте защёлку и установите камеру на стойку.",
    ],
    test: [
      "O‘zingizga tegishli buyumni har kadrdan keyin suring. Papkada 6 ta turli JPG bo‘lishi kerak. Kamera topilmasa, Pi ni o‘chirib shleyfni tekshiring.",
      "Move an object between shots. Check for six JPG files. If undetected, power down before checking the ribbon.",
      "Перемещайте предмет между кадрами. Проверьте шесть файлов JPG. Если камера не найдена, отключите питание и проверьте шлейф.",
    ],
    wires: [["CAMERA", "Pi Camera v2", "CSI · 15 pin"]],
    code: `from picamera2 import Picamera2
from time import sleep, time_ns
from pathlib import Path

folder = Path("photos-" + str(time_ns()))
folder.mkdir()
with Picamera2() as cam:
    cam.configure(cam.create_still_configuration())
    cam.start()
    sleep(2)
    for i in range(6):
        cam.capture_file(str(folder / f"{i:02}.jpg"))
        if i < 5:
            sleep(5)
    cam.stop()`,
  },
  {
    id: "dial",
    name: [
      "Strelkali namlik o‘lchagich",
      "Humidity dial",
      "Стрелочный гигрометр",
    ],
    board: nano,
    size: [134, 85],
    time: 48,
    color: "#ffe7cc",
    url: "https://learn.adafruit.com/dht/overview",
    parts: [
      ["mount", "Karton shkala"],
      ["motors", "SG90 servo", "169-06"],
      ["sensor", "DHT22 modul · 5 V", "dht22-module"],
      ["moving", "Karton strelka"],
    ],
    build: [
      "Havo namligini strelka bilan ko‘rsating. 3 pinli DHT22 modulni motor issiqligidan uzoqqa o‘rnating. SG90 ni 90° ga keltiring. Tokni uzib, strelkani 50% chizig‘iga tik qo‘ying.",
      "Keep a three-pin DHT22 away from motor heat. Centre the SG90 at 90°. Cut power and align the pointer vertically at 50%.",
      "Установите трёхконтактный DHT22 вдали от мотора. Выставьте SG90 на 90°. Отключите питание и закрепите стрелку вертикально на 50%.",
    ],
    test: [
      "115200 baud’da qiymatni tekshiring. 0%, 50%, 100% mos ravishda 30°, 90°, 150°. Har 2,5 soniyada yangilanadi. NaN chiqsa DATA ni tekshiring.",
      "At 115200 baud compare 0%, 50%, 100% with 30°, 90°, 150°. Updates every 2.5 s. Check DATA for NaN.",
      "На 115200 бод сравните 0%, 50%, 100% с 30°, 90°, 150°. Обновление каждые 2,5 с. При NaN проверьте DATA.",
    ],
    wires: [
      ...servoPins,
      ["5V", "DHT22 · VCC", "5 V"],
      ["GND", "DHT22 · GND", "0 V"],
      ["D4", "DHT22 · DATA", "DATA"],
    ],
    libs: "Servo + DHT sensor library + Adafruit Unified Sensor",
    code: `#include <Servo.h>
#include <DHT.h>
Servo needle;
DHT dht(4,DHT22);
void setup(){ Serial.begin(115200); dht.begin(); needle.attach(9); needle.write(90); }
void loop(){
 delay(2500);
 float h=dht.readHumidity();
 Serial.println(h);
 if(!isnan(h)) needle.write(constrain(30+int(1.2*h),30,150));
}`,
  },
  {
    id: "platter",
    name: [
      "Aylanuvchi ko‘rgazma stendi",
      "Display turntable",
      "Вращающийся стенд",
    ],
    board: nano,
    size: [152, 114],
    time: 55,
    color: "#ffe2e8",
    url: "https://learn.adafruit.com/adafruit-tb6612-h-bridge-dc-stepper-motor-driver-breakout/pinouts",
    parts: [
      ["driver", "TB6612FNG", "2448-06"],
      ["motors", "Reduktorli DC motor · 3–6 V, 6 rpm", "3777-00"],
      ["moving", "Ø85 mm · karton disk"],
    ],
    build: [
      "Yengil buyum uchun sekin aylanuvchi stend yasang. 6 rpm reduktorli motorni tik mahkamlang. Karton diskni markazidan mos mufta bilan ulang. Avval yuksiz sinang.",
      "Mount a 6 rpm geared motor vertically. Centre a light cardboard disc on a matching hub. Test unloaded first.",
      "Закрепите мотор-редуктор на 6 об/мин вертикально. Установите лёгкий диск на подходящую ступицу. Сначала проверьте без груза.",
    ],
    test: [
      "4×AA NiMH manbasini alohida kalit orqali ulang. Disk 5 soniya aylanib 2 soniya turadi. Motor qizisa quvvatni uzing. Tiqilish toki 1 A dan past bo‘lsin.",
      "Switch on a separate 4×AA NiMH pack. Expect 5 s running, 2 s stopped. Cut power if hot. Use a motor with stall current below 1 A.",
      "Подключите отдельный блок 4×AA NiMH через выключатель. Вращение 5 с, пауза 2 с. При нагреве отключите питание. Ток блокировки ниже 1 А.",
    ],
    wires: [
      ["5V", "VCC / STBY", "5 V"],
      ["GND / AA (−)", "GND", "0 V"],
      ["4×AA (+)", "VM", "4.8 V"],
      ["D5", "PWMA", "HIGH"],
      ["D7", "AIN1", "HIGH / LOW"],
      ["D8", "AIN2", "LOW"],
      ["AO1", "Motor +", "A"],
      ["AO2", "Motor −", "A"],
    ],
    code: `void setup(){
 pinMode(5,OUTPUT); pinMode(7,OUTPUT); pinMode(8,OUTPUT);
 digitalWrite(8,LOW); digitalWrite(5,HIGH);
}
void loop(){
 digitalWrite(7,HIGH); delay(5000);
 digitalWrite(7,LOW); delay(2000);
}`,
  },
  {
    id: "touch",
    name: ["Sensorli tungi chiroq", "Touch nightlight", "Сенсорный ночник"],
    board: esp,
    size: [125, 90],
    time: 21,
    color: "#eee6ff",
    url: "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/touch.html",
    parts: [
      ["mount", "Chiroq tagligi"],
      ["sensor", "Mis folga tasmasi", "3483-00"],
      ["moving", "Qog‘oz diffuzor va sariq LED + 330 Ω"],
    ],
    build: [
      "Klassik ESP32 DevKit uchun folgali sensor yasang. Folgani plastik yuzaga yopishtiring. GPIO 4 simi qisqa bo‘lsin. Bitta sariq LED ustidan yupqa qog‘oz gumbaz qo‘ying.",
      "Use a classic ESP32 DevKit. Stick foil to plastic with a short GPIO 4 wire. Fit a thin paper dome over one yellow LED.",
      "Используйте классический ESP32 DevKit. Приклейте фольгу к пластику и коротким проводом подключите GPIO 4. Накройте жёлтый светодиод бумажным куполом.",
    ],
    test: [
      "Ishga tushganda 2 soniya tegmang. Folgaga tekkanda LED yonadi. 115200 baud’da ikkala qiymatni solishtirib, zarur bo‘lsa 70% chegarani sozlang.",
      "Leave untouched for 2 s at boot. Touch to light up. Compare readings at 115200 baud and adjust the 70% threshold.",
      "Не касайтесь фольги первые 2 с. При касании LED загорается. Сравните показания на 115200 бод и настройте порог 70%.",
    ],
    wires: [
      ["GPIO 4", "T0 · Cu", "Touch"],
      ["GPIO 18", "330 Ω · A", "3.3 V"],
      ["330 Ω · B", "LED (+)", "Anode"],
      ["GND", "LED (−)", "Cathode"],
    ],
    code: `uint32_t baseline=0;
void setup(){
 Serial.begin(115200); pinMode(18,OUTPUT);
 for(int i=0;i<40;i++){ baseline+=touchRead(4); delay(50); }
 baseline/=40;
}
void loop(){
 uint32_t value=touchRead(4);
 Serial.println(value); digitalWrite(18,value*100<baseline*70);
 delay(50);
}`,
  },
  {
    id: "lid",
    name: ["Kontaktsiz qopqoq", "Touchless lid", "Бесконтактная крышка"],
    board: nano,
    size: [175, 110],
    time: 43,
    color: "#d7f4ef",
    url: sonar,
    parts: [
      ["mount", "Karton quti"],
      ["motors", "SG90 servo", "169-06"],
      ["sensor", "HC-SR04", "3942-00"],
      ["moving", "Yengil qopqoq"],
    ],
    build: [
      "Qutining orqa qirrasiga qog‘oz sharnir yasang. SG90 o‘qini sharnirga moslang. Richagni 90° da, quvvatni uzib mahkamlang. Sensor oldinga qarasin.",
      "Make a paper hinge along the back of the box. Align the SG90 axis with it. Centre at 90°, disconnect power and attach the horn. Point the sensor forward.",
      "Сделайте бумажную петлю сзади коробки. Совместите ось SG90 с петлёй. Выставьте 90°, обесточьте и закрепите качалку. Направьте датчик вперёд.",
    ],
    test: [
      "Karton nishonni 10 sm ga olib keling. Qopqoq ochiladi. 20 sm dan uzoqlashtiring, 2 soniyada yopiladi. Qo‘lni sharnirdan uzoq tuting.",
      "Hold cardboard 10 cm away to open. Move beyond 20 cm and wait 2 s for closure. Keep fingers away from the hinge.",
      "Поднесите картон на 10 см. Уберите дальше 20 см и подождите 2 с до закрытия. Держите руки вдали от петли.",
    ],
    wires: [
      ...servoPins,
      ["5V", "HC-SR04 VCC", "5 V"],
      ["GND", "HC-SR04 GND", "0 V"],
      ["D7", "TRIG", "10 µs"],
      ["D8", "ECHO", "5 V"],
    ],
    code: `#include <Servo.h>
Servo lid;
unsigned long seen;
bool openNow=false;
void setup(){ pinMode(7,OUTPUT); pinMode(8,INPUT); lid.attach(9); lid.write(90); }
void loop(){
 digitalWrite(7,LOW); delayMicroseconds(2); digitalWrite(7,HIGH);
 delayMicroseconds(10); digitalWrite(7,LOW);
 unsigned long cm=pulseIn(8,HIGH,25000)/58;
 if(cm>=2 && cm<=15){ seen=millis(); openNow=true; }
 if(millis()-seen>=2000) openNow=false;
 lid.write(openNow?155:90); delay(100);
}`,
  },
  {
    id: "door",
    name: ["Eshik ochilish indikatori", "Door indicator", "Индикатор двери"],
    board: nano,
    size: [130, 75],
    time: 16,
    color: "#dcedff",
    url: "https://docs.arduino.cc/built-in-examples/digital/InputPullupSerial/",
    parts: [
      ["mount", "Karton rom"],
      ["moving", "Karton eshik"],
      ["sensor", "Folga kontaktlari"],
      ["red", "Qizil LED + 330 Ω", "297-00"],
    ],
    build: [
      "Kartondan eshik va rom yasang. Ikkita folga bo‘lagini eshik yopilganda bir-biriga tegadigan qilib joylang. Birini D2 ga, ikkinchisini GND ga ulang.",
      "Build a cardboard door and frame. Make two foil pads touch only when closed. Connect one to D2 and the other to GND.",
      "Сделайте картонную дверь и раму. Две полоски фольги должны соприкасаться только при закрытии. Подключите их к D2 и GND.",
    ],
    test: [
      "Eshik ochilganda LED yonadi. Yopilganda o‘chmasa, quvvatni uzib kontaktni multimetrda tekshiring. INPUT_PULLUP ochiq kontaktni HIGH deb o‘qiydi.",
      "The LED lights when open. If it stays on, disconnect power and check continuity. INPUT_PULLUP reads an open switch as HIGH.",
      "LED горит при открытии. Если он не гаснет, отключите питание и прозвоните контакт. INPUT_PULLUP даёт HIGH при размыкании.",
    ],
    wires: [
      ["D2", "A · foil", "INPUT_PULLUP"],
      ["GND", "B · foil", "0 V"],
      ["D6", "330 Ω → LED (+)", "Anode"],
      ["GND", "LED (−)", "Cathode"],
    ],
    code: `void setup(){ pinMode(2,INPUT_PULLUP); pinMode(6,OUTPUT); }
void loop(){
 bool opened=digitalRead(2)==HIGH;
 delay(30);
 if(opened==(digitalRead(2)==HIGH)) digitalWrite(6,opened);
}`,
  },
];
export const devices = Object.fromEntries(data.map((p) => [p.id, p]));
export const labs = {
  pulse: [1, 1000, [1, 0], "01.Basics/Blink"],
  distance: [0, 100, [], "HC-SR04"],
  ...Object.fromEntries(
    data.map((p) => [p.id, [0, 0, [], new URL(p.url).hostname]]),
  ),
};
export const source = (id) =>
  devices[id]?.url ||
  (id === "pulse"
    ? "https://github.com/arduino/arduino-examples/blob/main/examples/01.Basics/Blink/Blink.ino"
    : id === "distance"
      ? sonar
      : null);
function lesson(p) {
  const { id, name, board, time, color, code, wires, size, build, test } = p;
  const setup =
    board === pi
      ? "Raspberry Pi OS Bookworm · sudo apt install python3-picamera2 · rpicam-hello --list-cameras · python3 booth.py"
      : "Arduino IDE 2 → Boards Manager → " +
        (board === esp
          ? "esp32 by Espressif Systems → ESP32 Dev Module"
          : "Arduino AVR Boards → Arduino Nano · ATmega328P") +
        (p.libs ||
        p.parts.some((r) => r[0] === "motors" && r[1].startsWith("SG90"))
          ? " · Library Manager → " + (p.libs || "Servo")
          : "");
  const parts = [
    ["frame", "STL · " + size.join(" × ") + " × 4 mm"],
    [
      "control",
      board === pi ? "Raspberry Pi 4 + USB-C 5 V / 3 A" : board,
      board === pi ? "pi" : board === esp ? "esp32" : "nano.webp",
    ],
    ...p.parts,
    [
      "cables",
      board === pi ? "CSI · 15 pin" : "Ulash simlari",
      board === pi ? "1647-03" : "758-04",
    ],
  ];
  const safety = [
    "Ulashda quvvatni uzing. Motor uchun alohida manba va umumiy GND ishlating. 3,3 V pinlarga 5 V bermang.",
    "Disconnect before wiring. Use separate motor power and common ground. Keep 5 V away from 3.3 V inputs.",
    "Отключите питание перед сборкой. Для моторов используйте отдельный источник и общую землю. Не подавайте 5 В на входы 3,3 В.",
  ];
  const texts = (i) => [
    [
      "frame",
      ["Taglikni tayyorlang", "Prepare the base", "Подготовьте основание"][i],
      [
        "STL faqat taglik uchun. To‘rtta M3 vint bilan stendga mahkamlang. Platani izolyatsion tirgakka o‘rnating.",
        "Only the base is printed. Fix it to the stand with four M3 screws. Insulate the board with spacers.",
        "Печатается только основание. Закрепите его четырьмя винтами M3. Поставьте плату на изолирующие стойки.",
      ][i],
      safety[i],
    ],
    [p.parts[0][0], name[i], build[i], p.parts.map((a) => a[1]).join(" · ")],
    [
      "cables",
      ["Simlarni ulang", "Connect the wires", "Подключите провода"][i],
      wires.map(([a, b]) => a + " → " + b + ".").join(" "),
      safety[i],
    ],
    [
      "control",
      ["Dasturni ishga tushiring", "Run the program", "Запустите программу"][i],
      setup,
      board === pi ? "python3 booth.py" : "Tools → Port → Verify → Upload",
    ],
    [p.parts.at(-1)[0], ["Sinov", "Try it", "Проверка"][i], test[i], name[i]],
  ];
  const translations = {};
  for (const [l, i] of [
    ["en", 1],
    ["ru", 2],
  ]) {
    const fields = (translations[l] = {
      title: name[i],
      desc: build[i],
      safety: safety[i],
    });
    texts(i).forEach((row, j) =>
      row
        .slice(1)
        .forEach((v, k) => (fields["steps." + j + "." + (k + 1)] = v)),
    );
  }
  return {
    id,
    board,
    time,
    color,
    code,
    wires,
    setup,
    translations,
    view: [0.4, 0.65],
    level: time <= 24 ? 0 : 1,
    title: name[0],
    desc: build[0],
    safety: safety[0],
    steps: texts(0),
    parts: parts.map(([k, l]) => [
      k,
      l,
      k === "cables" && board !== pi ? wires.length : 1,
    ]),
    photos: parts.map(([key, , image]) => image || id + "-" + key + ".webp"),
  };
}
export const workshops = [...basic, ...data.map(lesson)];
