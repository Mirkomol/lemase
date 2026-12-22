// Parts use the same identifiers as the mesh groups exported by Blender.
const common =
  "Barcha GND nuqtalarini ulang. Signal kuchlanishi shu umumiy nuqtaga nisbatan o‘lchanadi.";
const sensors = [
  ["5V", "HC-SR04 · VCC", "Datchik 5 V bilan ishlaydi."],
  ["GND", "HC-SR04 · GND", common],
];
const sensorCode = `long masofa() {
  digitalWrite(trig, LOW); delayMicroseconds(2);
  digitalWrite(trig, HIGH); delayMicroseconds(10);
  digitalWrite(trig, LOW);
  long us = pulseIn(echo, HIGH, 25000);
  return us ? us / 58 : -1; // sm, -1 aks sado yo‘q
}`;
const motorWires = [
  [
    "4×AA (+)",
    "TB6612 · VM",
    "Motor quvvati uchun kalit va mos sug‘urta ishlating.",
  ],
  ["AA (−) / GND", "TB6612 · GND", common],
  [
    "AO1 / AO2",
    "Chap motor + / −",
    "Chap tomondagi yuritma. Aylanish teskari bo‘lsa, tokni uzib simlarni almashtiring.",
  ],
  [
    "BO1 / BO2",
    "O‘ng motor + / −",
    "O‘ng tomondagi yuritma. G‘ildiraklar oldinga bir xil yo‘nalishda tortishi kerak.",
  ],
];
const stop =
  "Motorlarni bevosita mikrokontrollerga ulamang. Har bir kanalning jami tiqilish toki 1 A dan past bo‘lsin. Birinchi sinovda shassini tayanchga qo‘ying.";
const servo =
  "Servolarni platadan quvvatlamang. Qizish, g‘uvillash yoki qadalish sezilsa, darhol tashqi manbani uzing.";
const uno =
  "Arduino IDE’da mos platani va USB portni tanlang. Kodni yuklagach, Serial Monitor’ni 115200 baud ga sozlang.";
const esp =
  "Arduino IDE Boards Manager orqali “esp32 by Espressif Systems” paketini o‘rnating va ESP32 Dev Module platasini tanlang.";
export const lessons = {
  car: {
    parts: [
      ["frame", "4WD shassi va vintlar", 1],
      ["motors", "3–6 V reduktorli DC motor", 4],
      ["wheels", "65 mm g‘ildirak", 4],
      ["control", "Arduino Uno R3 + TB6612FNG", 1],
      ["sensor", "HC-SR04 va ushlagich", 1],
      ["power", "4×AA NiMH blok, kalit va USB manba", 1],
    ],
    steps: [
      [
        "frame",
        "Shassini tayyorlang",
        "Pastki plastinani tekis joyga qo‘ying. To‘rtta metall ustunchani burchaklarga pastdan vint bilan qotiring. Datchik uchun teshiklar old tomonda qolsin.",
        "Ustunchalar tik, plastina qiyshaymagan.",
      ],
      [
        "motors",
        "Motorlarni mahkamlang",
        "Har bir reduktorni yon tirqishga joylang, o‘qlar tashqariga qarasin. Bir tomondagi ikkita motor simini bir juft qilib parallel ulang.",
        "Har motorning tiqilish toki 4,8 V da 0,5 A dan past.",
      ],
      [
        "wheels",
        "G‘ildiraklarni o‘rnating",
        "G‘ildirak markazidagi yassi qismni o‘q bilan moslang va bosib kiriting. Korpus va g‘ildirak orasida 2 mm bo‘shliq qoldiring.",
        "To‘rt g‘ildirak ham shassiga tegmay aylanadi.",
      ],
      [
        "control",
        "Plata va drayverni ulang",
        "Yuqori plastinani o‘rnating. Uno va TB6612 ni izolyatsion taglikka qotiring. Sxemadagi A va B kanallarini ulang. STBY hamda ikkala PWM kirishini 5V ga torting.",
        "Motor chiqishlari Uno pinlariga tegmaydi.",
      ],
      [
        "sensor",
        "Masofa datchigini ulang",
        "Datchikni old chetga, ko‘zlarini yo‘lga parallel o‘rnating. Trig impuls yuboradi, Echo esa aks sado vaqtini bildiradi. D9 va D10 ni sxemadan tekshiring.",
        "Datchik qarshisida shassi yoki sim yo‘q.",
      ],
      [
        "power",
        "Quvvatni ajrating",
        "Batareya qutisini pastki qavatga mahkamlang. Kalit o‘chiq holda VM va umumiy GND ni ulang. Uno uchun alohida USB quvvat ishlating.",
        "Musbat qutblar bir-biriga ulanmagan.",
      ],
      [
        "",
        "To‘xtashni sinang",
        "Kod bo‘limidagi dasturni yuklang. Avval g‘ildiraklarni ko‘tarib, motor manbasini yoqing. 15 sm va 40 sm uzoqlikda karton tuting. So‘ng tekis maydonda qisqa sinov qiling.",
        "25 sm dan yaqin to‘siqda yoki aks sado yo‘qolganda motorlar to‘xtaydi.",
      ],
    ],
    wires: [
      ...sensors,
      ["D9", "HC-SR04 · Trig", "10 mikrosoniyalik impuls yuboradi."],
      ["D10", "HC-SR04 · Echo", "Aks sado davomiyligini o‘lchaydi."],
      [
        "5V",
        "VCC / STBY / PWMA / PWMB",
        "Drayver mantiqi va ikkala kanalni yoqadi.",
      ],
      ["D2 / D3", "AIN1 / AIN2", "Chap g‘ildiraklar yo‘nalishi."],
      ["D4 / D5", "BIN1 / BIN2", "O‘ng g‘ildiraklar yo‘nalishi."],
      ...motorWires,
    ],
    safety: stop,
    setup: uno,
    code: `const int trig=9, echo=10;
${sensorCode}
void setup(){
  Serial.begin(115200);
  pinMode(trig,OUTPUT); pinMode(echo,INPUT);
  for(int i=2;i<=5;i++) pinMode(i,OUTPUT);
}
void loop(){
  long cm=masofa();
  Serial.println(cm);
  digitalWrite(2,cm>25); digitalWrite(3,LOW);
  digitalWrite(4,cm>25); digitalWrite(5,LOW);
  delay(80);
}`,
  },
  arm: {
    parts: [
      ["frame", "4 o‘qli yengil qo‘l karkasi", 1],
      ["upper", "MG90S · taglik va yelka", 2],
      ["lower", "MG90S · tirsak", 1],
      ["claw", "SG90 va qisqich", 1],
      ["control", "ESP32 DevKit V1", 1],
      ["power", "Barqaror 5 V, 5 A manba", 1],
    ],
    steps: [
      [
        "frame",
        "Taglikni yig‘ing",
        "Karkas to‘plamidagi pastki diskni stolga qisqich bilan qotiring. Buriluvchi disk ostiga podshipnikni o‘rnating.",
        "Disk bo‘shliqsiz buriladi.",
      ],
      [
        "control",
        "Servolarni markazlang",
        "Hali richaglarni taqmang. Sxema bo‘yicha servo signallarini ulang. Kodni yuklang va tashqi 5 V ni yoqing. Barcha motorlar 90° ga kelgach, quvvatni uzing.",
        "To‘rtta servo ham markaz holatida.",
      ],
      [
        "upper",
        "Taglik va yelkani biriktiring",
        "Birinchi MG90S ni taglik ichiga, ikkinchisini yelka kronshteyniga qotiring. Markazda qo‘l tik tursin. Richaglarni markaziy vint bilan mahkamlang.",
        "Yelka o‘qi yerga parallel.",
      ],
      [
        "lower",
        "Tirsakni yig‘ing",
        "Uchinchi servoni yuqori bo‘g‘inga o‘rnating. Bilakni yelkaga 90° qilib ulang. Simlarni bukilish joyida erkin halqa qoldirib bog‘lang.",
        "Bilak siljiganda simlar taranglashmaydi.",
      ],
      [
        "claw",
        "Qisqichni sozlang",
        "SG90 ni bilak uchiga o‘rnating. Servo markazida qisqich yarim ochiq bo‘lsin. Ikkala jag‘ tishlarini teng tutashtiring.",
        "Jag‘lar bir xil oraliqda turibdi.",
      ],
      [
        "power",
        "Quvvatni tekshiring",
        "Qizil simlarni 5 V taqsimlagichga, jigarrang simlarni umumiy GND ga ulang. ESP32 ni USB orqali quvvatlang.",
        "Tashqi 5 V simi ESP32 ning 3V3 piniga ulanmagan.",
      ],
      [
        "",
        "Harakatni sinang",
        "Serial Monitor’da 3 95 yuboring. Birinchi son servo raqami, ikkinchisi burchak. Avval har bo‘g‘inni 5° dan siljiting, keyin qisqich bilan gubkani ushlang.",
        "Harakat silliq, motor qizimaydi.",
      ],
    ],
    wires: [
      ["GPIO 13", "Taglik · S", "Qo‘lni chap va o‘ngga buradi."],
      ["GPIO 14", "Yelka · S", "Qo‘l balandligini o‘zgartiradi."],
      ["GPIO 25", "Tirsak · S", "Bilak burchagini o‘zgartiradi."],
      ["GPIO 26", "Qisqich · S", "Jag‘larni ochadi va yopadi."],
      ["5V (+)", "4 ta servo · V+", "Qizil quvvat simlarini parallel ulang."],
      ["GND / 5V (−)", "4 ta servo · GND", common],
    ],
    safety: servo,
    setup:
      esp +
      " ESP32Servo kutubxonasini o‘rnating. Serial Monitor’da Newline va 115200 baud ni tanlang.",
    code: `#include <ESP32Servo.h>
Servo motor[4];
int pins[]={13,14,25,26};
void setup(){
  Serial.begin(115200);
  for(int i=0;i<4;i++){
    motor[i].attach(pins[i],1000,2000);
    motor[i].write(90);
  }
}
void loop(){
  if(!Serial.available()) return;
  String s=Serial.readStringUntil('\\n');
  int i,a;
  if(sscanf(s.c_str(),"%d %d",&i,&a)==2 &&
     i>=0 && i<4 && a>=70 && a<=110)
    motor[i].write(a);
}`,
  },
  tank: {
    parts: [
      ["frame", "Ikki tasmali shassi", 1],
      ["motors", "4,8 V reduktorli motor", 2],
      ["wheels", "Tasma va g‘ildiraklar to‘plami", 2],
      ["control", "Raspberry Pi 4 + TB6612FNG", 1],
      ["camera", "Pi Camera v2 va CSI kabel", 1],
      ["power", "4×AA NiMH va USB-C 5 V / 3 A", 1],
    ],
    steps: [
      [
        "frame",
        "Korpusni tayyorlang",
        "Pastki plitaga yon devorlarni biriktiring. Chap va o‘ng o‘qlar bir xil balandlikda bo‘lsin. Plataning ustunchalarini joylashtiring.",
        "Shassi tekis turadi.",
      ],
      [
        "motors",
        "Motorlarni mahkamlang",
        "Motorlarni orqadagi ikki uyaga parallel o‘rnating. Yetakchi g‘ildiraklarni o‘qlarning yassi qismiga mahkamlang.",
        "Har motorning tiqilish toki 1 A dan past.",
      ],
      [
        "wheels",
        "Tasmalarni kiydiring",
        "Roliklarni joylashtiring. Tasmani avval orqa tishlarga, so‘ng old g‘ildirakka o‘tkazing. Taranglagichni to‘plam ko‘rsatmasiga moslang.",
        "Tasma qo‘lda aylantirilganda chiqib ketmaydi.",
      ],
      [
        "control",
        "Drayverni ulang",
        "Pi va drayverni izolyatsion ustunchalarga o‘rnating. Sxemadagi BCM raqamlarini ishlating. Faqat 3,3 V mantiqiy quvvatni ulang.",
        "GPIO kirishlarida 5 V yo‘q.",
      ],
      [
        "camera",
        "Kamerani joylang",
        "Pi o‘chirilgan holda CAMERA ulagichining qulfiga ehtiyotkorlik bilan tegib oching. Lenta kontaktlarini port kontaktlariga qaratib oxirigacha kiriting va qulflang.",
        "Kabel ikki chetidan bir xil chuqurlikda.",
      ],
      [
        "power",
        "Manbalarni ulang",
        "Motor kalitini o‘chirib, batareyani VM ga va umumiy GND ga ulang. Raspberry Pi OS o‘rnatilgan microSD ni joylang. USB-C orqali Pi ni ishga tushiring.",
        "Pi yuklanadi, yuritma hali o‘chiq.",
      ],
      [
        "",
        "Kadr va yurishni sinang",
        "Dastlab motor quvvatisiz kodni ishga tushiring. rasm.jpg faylini oching. Keyin robotni ko‘tarib, motorlarni yoqing va kodni qayta sinang.",
        "Kamera rasm oladi, tasmalar yarim soniyadan keyin to‘xtaydi.",
      ],
    ],
    wires: [
      [
        "3V3 · pin 1",
        "VCC / STBY / PWMA / PWMB",
        "Mantiqiy kirishlarni 3,3 V bilan yoqing.",
      ],
      ["BCM 17 / 27", "AIN1 / AIN2", "Fizik pinlar 11 va 13."],
      ["BCM 22 / 23", "BIN1 / BIN2", "Fizik pinlar 15 va 16."],
      ["CAMERA", "Pi Camera · CSI", "Tasvirni lenta kabel orqali uzatadi."],
      ...motorWires,
    ],
    safety: stop,
    setup:
      "Raspberry Pi OS Bookworm tizimida sudo apt install python3-gpiozero python3-picamera2 buyrug‘ini bajaring. Kodni tank.py qilib saqlang va python3 tank.py orqali ishga tushiring.",
    code: `from gpiozero import Motor
from picamera2 import Picamera2
from time import sleep
left = Motor(17, 27)
right = Motor(22, 23)
cam = Picamera2()
try:
    cam.start()
    sleep(2)
    cam.capture_file("rasm.jpg")
    left.forward()
    right.forward()
    sleep(0.5)
finally:
    left.stop()
    right.stop()
    cam.close()`,
  },
  drone: {
    parts: [
      ["frame", "FPV X-rama, ustunlar va vintlar", 1],
      ["motors", "Rama va ESC ga mos BLDC motor", 4],
      ["control", "Betaflight F4 + 4-in-1 ESC to‘plami", 1],
      ["control", "ESP32 DevKit V1 va USB kabel", 1],
      ["camera", "5 V analog FPV kamera", 1],
      ["power", "Mos LiPo, XT60 va himoya cheklagichi", 1],
      ["props", "Mos parraklar (2 CW, 2 CCW)", 4],
    ],
    steps: [
      [
        "frame",
        "Ramani yig‘ing",
        "X-ramaning pastki plastinasiga to‘rtta yelkani mahkamlang. Ustunchalarni o‘rnating. Old tomonni rangli lenta bilan belgilang. Ushbu dars stol ustidagi yig‘ish va telemetriya sinovigacha olib boradi.",
        "Diagonal motor markazlari orasidagi masofalar teng.",
      ],
      [
        "motors",
        "Motorlarni o‘rnating",
        "Har yelka uchiga bittadan mos motor qo‘ying. Ishlab chiqaruvchi ko‘rsatgan uzunlikdagi vintlardan foydalaning. Parraklarni alohida saqlang.",
        "Vint uchlari motor chulg‘amlariga tegmaydi.",
      ],
      [
        "control",
        "ESC va parvoz platasini joylang",
        "Pastga ESC ni, uning tepasiga yumshoq tayanchlarda F4 platasini o‘rnating. F4 strelkasi oldinga qarasin. Har motorning uch simini mos ESC guruhiga ulang. ESC va FC orasida faqat tekshirilgan komplekt shleyfini ishlating.",
        "Betaflight motor tartibi va shleyf pinlari plata hujjatiga mos.",
      ],
      [
        "camera",
        "FPV kamerani ulang",
        "Kamerani old yon tayanchlar orasiga mahkamlang. Faqat 5 V kamerani FC ning 5V, GND va CAM nuqtalariga ulang. Bu analog video kirishi.",
        "Kamera linzasi to‘silmagan. Video uzatgich bu darsga kirmaydi.",
      ],
      [
        "control",
        "ESP32 bilan aloqa o‘rnating",
        "ESP32 bu yerda ma’lumot o‘quvchi modul. Bo‘sh UART2 da MSP ni 115200 tezlikda yoqing va sozlamani saqlang. 3,3 V TX va RX ni kesishgan holda ulang.",
        "UART2 boshqa qurilmaga ajratilmagan, GND umumiy.",
      ],
      [
        "power",
        "Quvvat qismini tekshiring",
        "LiPo ni ulamang. XT60 simlarining qutbini va ESC kirishida qisqa tutashuv yo‘qligini multimetrda tekshiring. FPV to‘plamiga mos batareyani faqat o‘lcham uchun joylab, tasma bilan bog‘lang.",
        "Batareya ulagichi uzilgan, yalang‘och kontakt yo‘q.",
      ],
      [
        "control",
        "Qiyalikni o‘qing",
        "F4 va ESP32 ni alohida USB kabellar bilan quvvatlang. Kodni ESP32 ga yuklang. Serial Monitor’da 115200 ni tanlang. Ramani qo‘lda sekin qiyalating.",
        "Roll va pitch qiymatlari qiyalikka mos o‘zgaradi.",
      ],
      [
        "props",
        "Parrak yo‘nalishini aniqlang",
        "USB ni uzing. 3D modelda diagonal juftlarni toping. CW va CCW belgilarini motor sxemasi bilan taqqoslang. Dars tugaguncha parraklarni taqmang.",
        "Stend sinovi tugadi. Parvoz uchun pult, qabul qilgich, failsafe sozlamasi va tajribali ustoz bilan alohida tekshiruv zarur.",
      ],
    ],
    wires: [
      [
        "M1 … M4",
        "ESC · 1 … 4",
        "Har bir motorning uch fazasini o‘z ESC chiqish guruhiga ulang.",
      ],
      [
        "ESC",
        "FC · shleyf",
        "Tok uzilganida BAT, GND, tok sensori va S1–S4 tartibini ikkala plata hujjatidan solishtiring.",
      ],
      ["FC · 5V", "Kamera · V+", "Faqat 5 V ga mos kamera uchun."],
      ["FC · CAM", "Kamera · VIDEO", "Analog videosignal kirishi."],
      ["FC · GND", "Kamera va ESP · GND", common],
      ["FC · TX2", "ESP · GPIO 16", "ESP32 RX2 ma’lumot qabul qiladi."],
      ["FC · RX2", "ESP · GPIO 17", "ESP32 TX2 so‘rov yuboradi."],
    ],
    safety:
      "Faqat parraklarsiz va LiPo uzilgan holatda ishlang. Kavsharlashni tajribali kishi bilan bajaring. Ushbu darsda motorlar yoqilmaydi.",
    setup:
      esp +
      " Kod faqat MSP v1 orqali qiyalik burchaklarini o‘qiydi. FC dagi akselerometr faol bo‘lsin.",
    code: `// MSP_ATTITUDE, 115200 baud
void setup(){
  Serial.begin(115200);
  Serial2.begin(115200, SERIAL_8N1, 16, 17);
  Serial2.setTimeout(100);
}
void loop(){
  byte req[]={36,77,60,0,108,108}, b[12];
  Serial2.write(req,6);
  delay(200);
  if(Serial2.readBytes(b,12)!=12) return;
  if(b[0]!=36 || b[1]!=77 || b[2]!=62 ||
     b[3]!=6 || b[4]!=108) return;
  byte crc=0;
  for(int i=3;i<12;i++) crc ^= b[i];
  if(crc) return;
  int16_t roll=b[5] | b[6]<<8;
  int16_t pitch=b[7] | b[8]<<8;
  Serial.printf("Roll %.1f  Pitch %.1f\\n",
    roll/10.0, pitch/10.0);
}`,
  },
  bot: {
    parts: [
      ["frame", "Mini robot korpusi va oyoqlar", 1],
      ["motors", "SG90 servo", 2],
      ["control", "Arduino Nano 5 V", 1],
      ["sensor", "Ko‘k LED va 330 Ω rezistor", 2],
      ["power", "5 V / 3 A servo manbasi", 1],
    ],
    steps: [
      [
        "frame",
        "Korpusni tayyorlang",
        "Yengil plastik korpusda oyoq o‘qlarini bir xil balandlikda joylang. Tagliklarga sirpanmaydigan rezina yopishtiring.",
        "Ikkala oyoq bir tekis turadi.",
      ],
      [
        "sensor",
        "Ko‘zlarni ulang",
        "LED larni yuz paneliga kiriting. Har bir uzun oyoqqa alohida 330 Ω rezistor ulang. Qisqa oyoqlar GND ga boradi.",
        "Har bir LED o‘z rezistoriga ega.",
      ],
      [
        "control",
        "Servolarni markazlang",
        "Sxemaga qarab Nano va servo signallarini ulang. Kodni yuklang va servo manbasini yoqing. Dastur dastlab ikkala o‘qni 90° ga keltiradi.",
        "O‘qlar tinch holatda.",
      ],
      [
        "motors",
        "Oyoqlarni joylang",
        "Quvvatni uzing. Servo richaglarini markazda, oyoqlarni parallel holatda mahkamlang. Korpusni yopishdan oldin simlar erkinligini tekshiring.",
        "Servo richagi korpusga tegmaydi.",
      ],
      [
        "power",
        "Salomlashuvni sinang",
        "USB va servo manbasini qayta ulang. Serial Monitor orqali s harfini yuboring. Yuklamasiz sinovdan keyin robotni tekis stolga qo‘ying.",
        "Ko‘zlar yonadi, robot uch marta tebranadi.",
      ],
    ],
    wires: [
      ["D9 / D10", "Chap / o‘ng · S", "Ikki servoning signal simlari."],
      [
        "D4 / D5",
        "330 Ω → LED 1 / 2",
        "Har bir yorug‘lik diodiga alohida rezistor.",
      ],
      ["5V (+)", "Servo · V+", "Alohida manbadan quvvat bering."],
      ["GND / 5V (−)", "Servo va LED · GND", common],
    ],
    safety: servo,
    setup: uno + " Servo kutubxonasi kerak.",
    code: `#include <Servo.h>
Servo a,b;
void setup(){
  Serial.begin(115200);
  a.attach(9); b.attach(10);
  a.write(90); b.write(90);
  for(int p=4;p<=5;p++){
    pinMode(p,OUTPUT); digitalWrite(p,HIGH);
  }
}
void loop(){
  if(Serial.read()!='s') return;
  for(int i=0;i<3;i++){
    a.write(78); b.write(102); delay(450);
    a.write(102); b.write(78); delay(450);
  }
  a.write(90); b.write(90);
}`,
  },
  weather: {
    parts: [
      ["frame", "Teshikli korpus", 1],
      ["display", "SSD1306 I²C OLED 128×64", 1],
      ["sensor", "DHT22 modul, 3,3 V", 1],
      ["control", "ESP32 DevKit V1", 1],
      ["power", "USB 5 V manba", 1],
    ],
    steps: [
      [
        "frame",
        "Korpusni tayyorlang",
        "Ekran oynasini va USB tirqishini o‘lchang. Datchik uchun yon tomondan havo kiradigan joy tanlang.",
        "Havo yo‘li yopilmagan.",
      ],
      [
        "display",
        "OLED ni ulang",
        "Ekranni to‘rtta ustunchaga o‘rnating. SDA va SCL ni mos ravishda GPIO 21 va 22 ga ulang.",
        "Ekran 3,3 V ga mos, I²C manzili 0x3C.",
      ],
      [
        "sensor",
        "Datchikni mahkamlang",
        "Ichki tortuvchi rezistorli DHT22 modulini platadan uzoqroq o‘rnating. DATA chiqishini GPIO 4 ga ulang.",
        "Datchik yuzasi havoga ochiq.",
      ],
      [
        "control",
        "Quvvat yo‘llarini tekshiring",
        "Ikkala modulni 3V3 va GND ga parallel ulang. VCC va GND belgilari bo‘yicha tekshiring.",
        "5 V signal GPIO ga bormaydi.",
      ],
      [
        "power",
        "O‘lchashni boshlang",
        "USB ni ulang va kodni yuklang. Datchik yoniga iliq kaftingizni tutib, ikki-uch o‘lchov kuting.",
        "Harorat va namlik har 2,5 soniyada yangilanadi.",
      ],
    ],
    wires: [
      ["3V3", "OLED va DHT · VCC", "3,3 V modullar ishlating."],
      ["GND", "OLED va DHT · GND", common],
      ["GPIO 21", "OLED · SDA", "I²C ma’lumot liniyasi."],
      ["GPIO 22", "OLED · SCL", "I²C takt liniyasi."],
      ["GPIO 4", "DHT22 · DATA", "Harorat va namlik signali."],
    ],
    safety:
      "Quvvatni uzib ulang. Datchikni suvdan va issiq platadan uzoq tuting.",
    setup:
      esp +
      " Adafruit SSD1306, Adafruit GFX, DHT sensor library va Adafruit Unified Sensor kutubxonalarini o‘rnating.",
    code: `#include <Wire.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>
DHT d(4,DHT22);
Adafruit_SSD1306 oled(128,64,&Wire,-1);
void setup(){
  Wire.begin(21,22); d.begin();
  if(!oled.begin(SSD1306_SWITCHCAPVCC,0x3C))
    while(true) delay(1000);
  oled.setTextColor(SSD1306_WHITE);
  oled.setTextSize(2);
}
void loop(){
  delay(2500);
  float t=d.readTemperature(),h=d.readHumidity();
  oled.clearDisplay(); oled.setCursor(0,8);
  if(isnan(t)||isnan(h)) oled.print("Xato");
  else oled.printf("%.1f C\\n%.1f %%",t,h);
  oled.display();
}`,
  },
  radar: {
    parts: [
      ["frame", "Aylana taglik va kronshteyn", 1],
      ["control", "Arduino Uno R3", 1],
      ["motors", "SG90 servo", 1],
      ["sensor", "HC-SR04", 1],
      ["power", "5 V / 2 A servo manbasi", 1],
    ],
    steps: [
      [
        "frame",
        "Taglikni belgilang",
        "Disk markazini toping. 30°, 90° va 150° belgilarini qo‘ying. 90° old tomonga qarasin.",
        "Disk stolga mahkamlangan.",
      ],
      [
        "motors",
        "Servoni joylang",
        "Servoni o‘qi disk markaziga keladigan qilib qotiring. Richagni hali taqmang. Signal simini D6 ga ulang.",
        "Servo korpusi siljimaydi.",
      ],
      [
        "sensor",
        "Datchikni ulang",
        "Trig va Echo ni D9 va D10 ga ulang. Simlarga yarim aylanish uchun yetarli zaxira qoldiring.",
        "Simlar o‘qqa o‘ralmagan.",
      ],
      [
        "control",
        "Markazni sozlang",
        "USB va tashqi servo quvvatini ulang, kodni yuklang. Servoning markazga kelishini kuting. Quvvatni uzing va datchikli richagni oldinga qaratib mahkamlang.",
        "Datchik 90° chiziqqa mos.",
      ],
      [
        "power",
        "Masofalarni o‘qing",
        "Quvvatni yoqing. Serial Monitor’dan s yuboring. Oldinga 30 sm masofada karton qo‘yib, burchak va santimetr juftliklarini kuzating.",
        "90° da taxminan 30 sm chiqadi. −1 aks sado yo‘qligini anglatadi.",
      ],
    ],
    wires: [
      ...sensors,
      ["D9", "HC-SR04 · Trig", "Impuls beradi."],
      ["D10", "HC-SR04 · Echo", "Qaytgan impulsni qabul qiladi."],
      ["D6", "Servo · S", "Burchak signali."],
      ["5V (+)", "Servo · V+", "Tashqi manba."],
      ["GND / 5V (−)", "Servo · GND", common],
    ],
    safety: servo,
    setup: uno + " Servo kutubxonasi kerak.",
    code: `#include <Servo.h>
const int trig=9,echo=10;
Servo servo;
${sensorCode}
void setup(){
  Serial.begin(115200);
  pinMode(trig,OUTPUT); pinMode(echo,INPUT);
  servo.attach(6); servo.write(90);
}
void loop(){
  if(Serial.read()!='s') return;
  for(int a=30;a<=150;a+=5){
    servo.write(a); delay(a==30?600:130);
    Serial.print(a); Serial.print(",");
    Serial.println(masofa());
  }
  servo.write(90);
}`,
  },
  light: {
    parts: [
      ["frame", "Svetofor maketi va maket plata", 1],
      ["control", "Arduino Nano 5 V", 1],
      ["red", "Qizil LED va 330 Ω rezistor", 1],
      ["yellow", "Sariq LED va 330 Ω rezistor", 1],
      ["green", "Yashil LED va 330 Ω rezistor", 1],
      ["power", "USB kabel", 1],
    ],
    steps: [
      [
        "frame",
        "Maketni tayyorlang",
        "Uch tirqishli svetoforni tiklang. Maket plataning manfiy yo‘lagini GND uchun belgilang.",
        "Maketingiz barqaror turibdi.",
      ],
      ...["Qizil", "Sariq", "Yashil"].map((c, i) => [
        ["red", "yellow", "green"][i],
        c + " chiroqni ulang",
        c +
          " LED ni " +
          ["yuqori", "o‘rta", "pastki"][i] +
          " tirqishga joylang. Uzun oyoqni 330 Ω rezistor orqali D" +
          (i + 2) +
          " ga, qisqa oyoqni umumiy manfiy yo‘lakka ulang.",
        "LED oyoqlari alohida qatorlarda.",
      ]),
      [
        "control",
        "Umumiy simni ulang",
        "Nano GND pinini manfiy yo‘lakka ulang. D2, D3, D4 ning har biri o‘z rezistoriga borishini kuzating.",
        "Uchta mustaqil rezistor bor.",
      ],
      [
        "power",
        "Chiroqlarni sinang",
        "USB kabelni ulang va kodni yuklang. Qizil va yashil davomiyligini o‘zgartirib, qayta yuklab ko‘ring.",
        "Qizil, yashil va sariq navbat bilan yonadi.",
      ],
    ],
    wires: [
      ["D2", "330 Ω → qizil LED +", "Yuqori chiroq."],
      ["D3", "330 Ω → sariq LED +", "O‘rta chiroq."],
      ["D4", "330 Ω → yashil LED +", "Pastki chiroq."],
      ["GND", "Barcha LED (−)", common],
    ],
    safety:
      "USB ni ulashdan avval har bir LED ning tok cheklovchi rezistorini tekshiring.",
    setup: uno,
    code: `void setup(){
  for(int p=2;p<=4;p++) pinMode(p,OUTPUT);
}
void yoq(int pin,int ms){
  digitalWrite(pin,HIGH);
  delay(ms);
  digitalWrite(pin,LOW);
}
void loop(){
  yoq(2,4000);
  yoq(4,4000);
  yoq(3,1200);
}`,
  },
};
