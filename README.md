# Lemase

Lemase — o‘zbek tilida elektronika va robototexnikani 3D modellar yordamida o‘rganish uchun veb-ilova. 3 ta kirish darsi va 18 ta amaliy loyihada Arduino Uno, Arduino Nano, ESP32 va Raspberry Pi 4 bilan ishlanadi.

## Ishga tushirish

Node.js 24 LTS va npm kerak. Repozitoriy ildizida quyidagi buyruqlarni bajaring.

```sh
npm ci
npm run dev
```

Ilova brauzer va server qismlaridan iborat. `npm run build` brauzer fayllarini yig‘adi. `npm run preview` mahalliy API bilan ishlaydi. Faqat `dist/` nusxasini statik hostingga joylash yetarli emas.

## Hisob va admin paneli

**ChatGPT Sites** kirishni boshqaradi. Hisob menyusidagi **Ro‘yxatdan o‘tish** orqali ismingizni saqlang. **Chiqish** Sites sessiyasini tugatadi. Yopiq sayt yana ochilganda qayta kirish talab qilinadi. Foydalanuvchi identifikatori va sayt egasining serverdagi maxfiy `OWNER_EMAIL` qiymati orqali admin tekshiriladi. Faqat Sites tomonidan tasdiqlangan so‘rovlarda ushbu sarlavhalarga ishoning. Sayt auditoriyasi alohida sozlanadi.

**Mahalliy nusxa** alohida ishlaydi. **Kirish** orqali email va parol bilan hisob yarating. O‘z emailingizni quyidagi namunaga qo‘yib, server terminalida admin huquqini bering. Sahifani yangilang.

```sh
npm run admin -- ism@example.com
npm test
```

Mahalliy SQLite bazasi va yuklamalar loyiha papkasidan tashqarida `../.lemase-data/` ichida saqlanadi. Parollar scrypt bilan xeshlanadi. Mahalliy Vite serverini ochiq internetga chiqarmang. Sites varianti uchun `server/build-site.js` Worker va brauzer fayllarini alohida yig‘adi. Hosting manifestida D1 uchun `DB`, R2 uchun `BUCKET` kerak. `drizzle/` ichidagi sxema migratsiyasini nashr qilishda Sites qo‘llaydi.

**Admin paneli** (`/#admin`) orqali loyihalar va kirish darslarini yarating, tahrirlang, nashr qiling, qoralamaga qaytaring yoki o‘chiring. Dastlabki 11 dars ham tahrirlanadi. Qadamlar va simlar tartibini, kodni, detallar sonini va rasm belgilarini o‘zgartiring. Nomi va majburiy maydonlari to‘ldirilgan materialni muqovasiz qoralama saqlash mumkin. Nashr uchun yangi materialga muqova kerak.

**Fayllar** bo‘limi JPG, PNG, WebP, ichki resursli GLB 2.0, STL va ZIP yuklamalarini qabul qiladi. Har biri 25 MB gacha. Bog‘langan faylni o‘chirishdan oldin uni tegishli darslardan ajrating. Yangi STL va ZIP fayllari bevosita yuklab olinadi. Dastlabki bosma to‘plamlar uchun interaktiv ko‘rish saqlangan.

**Foydalanuvchilar** bo‘limida o‘quvchi profilini oldindan qo‘shish, ismini o‘zgartirish va natijalari bilan o‘chirish mumkin. Profil ochish saytga kirish huquqini bermaydi. Profilni o‘chirish ChatGPT yoki mahalliy kirish hisobini o‘chirmaydi. Profil egalari uchun natijalar serverga, mehmonlar uchun brauzerga yoziladi.

## Kirish darslari

`/#intro` sahifasidagi uchta darsda platani tanish, tayyorlash, kod yozish va natijani tekshirish bosqichlari bor. Fotosuratdagi raqamlarni bosib qismlarning vazifasini o‘qing. Virtual mashqlar brauzerda ishlaydi. Haqiqiy platada sinash uchun kodni yuklab olib, darsdagi ko‘rsatmalarni bajaring.

| Dars | Mashq | Wikimedia Commons fotosurati | Litsenziya |
|---|---|---|---|
| `/#intro/arduino` | Uno R3 ichki LED chirog‘i | [Arduino Uno dllu.jpg — Dllu](https://commons.wikimedia.org/wiki/File:Arduino_Uno_dllu.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `/#intro/raspberry` | Pi 4 Model B protsessorining harorati | [Raspberry Pi 4 B.png — Batocera Team](https://commons.wikimedia.org/wiki/File:Raspberry_Pi_4_B.png) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `/#intro/esp32` | Klassik ESP32 DevKit BOOT tugmasi hisoblagichi | [ESP32 Espressif ESP-WROOM-32 Dev Board.jpg — Ubahnverleih](https://commons.wikimedia.org/wiki/File:ESP32_Espressif_ESP-WROOM-32_Dev_Board.jpg) | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |

Fotosuratlar `public/boards` ichida saqlanadi. Raqamli belgilar va fon ranglari sahifada alohida qatlam sifatida qo‘shiladi.

## 3D loyiha darslari

- Aqlli robot mashina, robot qo‘l va gusenitsali tank
- Mini robot va FPV mini dron
- Ob-havo stansiyasi, ultratovushli radar va svetofor

Modelni aylantirish uchun suring, masshtabni o‘zgartirish uchun ikki barmoq yoki sichqoncha g‘ildiragidan foydalaning. Detalni bosib ajrating. **Sxema** bo‘limida tanlangan simning vazifasi ko‘rsatiladi. **Kod** bo‘limidan misolni nusxalang yoki yuklab oling. Interaktiv modellar uchun WebGL 2 kerak. U bo‘lmasa statik tasvir ko‘rsatiladi.

3D modellar tushuntirish uchun chizilgan, ishlab chiqarish o‘lchamlari yoki aniq plata maketi sifatida ishlatilmaydi. Pinlarni har doim o‘z modul hujjatingiz bilan tekshiring. Elektr ulanishlarini manbadan uzilgan holda bajaring. Kod va sxemalar fizik qurilmalarda sinalmagan. Dron bo‘yicha dars parraklarsiz USB telemetriya sinovi bilan tugaydi. Parvoz sozlamalari kiritilmagan.

## Tuzilishi

- `src/projects.js` — katalog va model parametrlari
- `src/lessons.js` — detallar, ko‘rsatmalar, ulanishlar va dastur namunalari
- `src/Wiring.jsx` — SVG pin diagrammalari
- `src/Viewer.jsx` — Three.js 3D ko‘ruvchi
- `public/models` — tayyor GLB va WebP fayllari

### Modellarni qayta yaratish

Tayyor modellar repozitoriyda bor. Ularni o‘zgartirish uchun Blender 4.3 va Cycles kerak. Quyidagi misol dronni yangilaydi.

```sh
blender -b -t 2 --factory-startup --python-exit-code 1 -P tools/models.py -- drone
node tools/pack.mjs
```

Boshqa model nomlari — car, arm, bot, tank, radar, weather, light.

### Tekshiruv

Lokal server ishlab turganda Python Playwright va Chromium o‘rnatilgan muhitda `python tools/check.py` buyrug‘ini bajaring. Kirish darslarini `python tools/check_intro.py` bilan tekshiring. Server manzilini `LEMASE_URL` orqali o‘zgartirish mumkin.

## 3D chop etish

Katalogdagi **STL** yoki dars ichidagi **3D chop etish** tugmasi orqali detalni ko‘rish, o‘lchamini tekshirish, bitta STL yoki butun ZIP to‘plamini olish mumkin. Bosma oynasida ko‘rinadigan geometriya bevosita arxivdagi STL fayldan o‘qiladi. Rangli dars modeli tushuntirish uchun yaratilgan.

8 ta ZIP to‘plamida 38 ta STL fayl bor. Ayrim detallarni bir necha nusxada chop etish kerak bo‘ladi. Har bir to‘plamdagi `Lemase.txt` faylida asl manba, bosma uchun kiritilgan o‘zgarishlar va moslik izohi, `LICENSE.txt` faylida muallif litsenziyasi bor. Qayta tarqatishda shu ma’lumotlarni birga saqlang. Manbalar aniq Git commitlariga bog‘langan.

| Loyiha | Bosma model va muallif | Litsenziya | STL |
|---|---|---|---|
| Aqlli robot mashina | [4WD shassi](https://github.com/ijafarov7/mindflex-bci-rc-car/tree/af541b79e049cc21de7e39919d5c1194e544c34a) — Moritz Brutter, ijafarov7 | MIT | [1 fayl](public/prints/car.zip) |
| Robot qo‘l | [Pocket Arm](https://github.com/Normansrule/robo-odyssey/tree/3b4e616ed343bae26c6c8af1eabcd1c9a2facd5e/robots/t1-pocket-arm) — Aleksander Norman va robo-odyssey jamoasi | MIT | [6 fayl](public/prints/arm.zip) |
| Gusenitsali tank | [TRIP shassisi](https://github.com/DavDori/TRIP-Tracked-Robot/tree/3569e35497b35825dc060cb4eca3eab00b991b88) — DavDori · TRIP | Apache-2.0 | [6 fayl](public/prints/tank.zip) |
| Mini robot | [Walk-chan roboti](https://github.com/tomorrow56/M5Stack_Walk-chan/tree/0de15759cfe325ab7294463f98b0413ab1b5c5bd) — ThousanDIY | MIT | [11 fayl](public/prints/bot.zip) |
| Ob-havo stansiyasi | [RoomState korpusi](https://github.com/thozoz/roomstate/tree/35fe48de854964f787a37464243d430e9f1e6777) — thozoz © 2026 | CC BY 4.0 | [4 fayl](public/prints/weather.zip) |
| FPV mini dron | [FPV X-rama](https://github.com/AmitBatsri/custom-fpv-quadcopter/tree/f8e9c84ccc93169168116faaadfb66638792dc3c) — AmitBatsri | MIT | [4 fayl](public/prints/drone.zip) |
| Ultratovushli radar | [Sonar tayanchi](https://github.com/tchovardas/arduino-sonar-radar/tree/f16667d9931be1b707c383980f553fdaa00f0ac4) — Theodosios Chovardas | MIT | [2 fayl](public/prints/radar.zip) |
| Aqlli svetofor | [Svetofor korpusi](https://github.com/kocyunus/traffic-light-arduino/tree/2b874ba6677a232205b560dad0732d61113cd7e0) — Yunus Koç | MIT | [4 fayl](public/prints/light.zip) |

STL fayllarni millimetrda 100% masshtab bilan oching. Har bir loyihada ko‘rsatilgan platani, mexanik o‘lchamlarni va bosma stoliga sig‘ishini tekshiring. Masalan, Walk-chan beshta servo bilan ishlaydi, RoomState korpusi esa ESP32-C3 Super Mini uchun. Dron ramasi faqat o‘quv maketi uchun. Geometriya dasturiy tekshirildi, jismoniy bosma va yig‘ish sinovlari o‘tkazilmadi.

`python tools/check_prints.py` katalogdan barcha ZIP va STL fayllarni yuklab, baytma-bayt asl nusxaga solishtiradi. Ishlayotgan server manzilini `LEMASE_URL` bilan belgilang.

## Do‘kon

`/#shop` — 3D bosma mahsulotlar va sensorlar katalogi. `/#admin/shop` — mahsulotlar, zaxira va buyurtmalar boshqaruvi. Birinchi ochishda to‘rtta mahsulot namunaviy narx va qoldiq bilan sotuvga chiqadi. Ularni haqiqiy buyurtmalarni olishdan avval tekshiring. Tahrirlangan va o‘chirilgan mahsulotlar keyingi ochilishda qayta yozilmaydi. Admin rasm, narx, qoldiq va tavsifni tekshirgach **Sotuvga chiqarish** ni belgilaydi. Narxlar so‘mda.

Savat brauzerda saqlanadi. Buyurtma uchun tizimga kirish, ism, telefon va shahar yoki tuman kerak. Xaridor o‘z buyurtmalarini ko‘radi. Admin buyurtmani tasdiqlaydi, jo‘natadi, yetkazilgan deb belgilaydi yoki bekor qiladi. Yakunlangan va bekor qilingan buyurtma holati o‘zgarmaydi. To‘lov va yetkazib berish telefon orqali kelishiladi. Sayt pul yechmaydi.

Narx serverda qayta hisoblanadi. Mavjud qoldiqdan buyurtma soni bir martada band qilinadi. Bekor qilish qoldiqni tiklaydi. Mahsulot o‘chirilsa ham oldingi buyurtmalardagi nom va narx saqlanadi.


## Tillar va valyuta

UZ, RU va EN menyusi interfeys va mavjud darslar tilini o‘zgartiradi. Birinchi ochilishda o‘zbek tili tanlanadi. Til shu brauzerda saqlanadi. Yangi matnlar kiritilgan tilda ko‘rinadi. Qo‘shimcha tarjimalar uchun `src/i18n/en.json` va `src/i18n/ru.json` lug‘atlariga asl matnni kalit sifatida qo‘shing. Texnik tarjimalarni ishlatishdan avval tekshiring.

Do‘konda narxlar va buyurtmalar faqat so‘mda (UZS) hisoblanadi.

## Docker Compose

Docker Engine va Compose v2 kerak. Manba kodidan ishga tushirish uchun loyiha papkasida quyidagi buyruqni bajaring.

```sh
docker compose up -d --build --wait
```

Tayyor Linux AMD64 paketidan foydalanilsa, arxivni ochib, `compose.yaml` joylashgan papkada quyidagilarni bajaring.

```sh
docker load -i lemase.tar.gz
docker compose up -d --no-build --wait
```

[Mahalliy sayt](http://localhost:8080) orqali shaxsiy hisob yarating. Docker bazasi va foydalanuvchilari ChatGPT Sites bazasidan mustaqil. Quyidagi email o‘rniga o‘z hisobingizni yozing. Keyin sahifani yangilang.

```sh
docker compose exec lemase node server/admin.js ism@example.com
docker compose ps
docker compose logs --tail 50 lemase
docker compose down
```

Bitta Node.js 24 jarayoni statik fayllar va API ga xizmat qiladi. Konteyner oddiy foydalanuvchi nomidan, faqat o‘qiladigan tizim bilan ishlaydi. SQLite va fayllar /data manzilidagi lemase-data hajmida saqlanadi. Zaxira olish uchun xizmatni to‘xtatib, hajmni to‘liq nusxalang. `down -v` ma’lumotlarni o‘chiradi. Bir vaqtning o‘zida bitta xizmat nusxasidan foydalaning.

Portni LEMASE_PORT orqali sozlang. Tashqi trafik uchun HTTPS reverse proxy ishlating va LEMASE_ORIGIN ni tashqi manzilga belgilang, masalan `https://shop.example.com`. Oxiriga / qo‘ymang. Proxy orqali alohida mijoz IP manzillari uzatilmasa, kirish urinishlari limiti umumiy bo‘ladi.

## 3D animatsiyalar

Loyihaning 3D oynasida **Animatsiya** tugmasini bosing. Vaqt chizig‘ini surib harakatni bosqichma-bosqich ko‘rish, tezlikni 1×, 0.5× yoki 0.25× ga sozlash mumkin. × tugmasi modelni asl holatiga qaytaradi.

Sakkizta asosiy loyiha uchun harakatlar `src/motion.js` da model qismlarining nomlari va aylanish o‘qlariga bog‘langan. GLB geometriyasini almashtirganda ularni tekshiring va `npm test` ni bajaring. Admin yuklagan GLB ichida animatsiya bo‘lsa, birinchi davomiyligi musbat klip ishlatiladi. Statik GLB markazi atrofida aylanadi. Namoyishlar o‘quv uchun mo‘ljallangan. Ob-havo ko‘rsatkichlari namunaviy, fizik hisoblash va mikrokontroller kodini bajarish ko‘zda tutilmagan.

## Darslar studiyasi

`/#admin` sahifasida darsni sudrab yangi joyga tashlang yoki ↑ ↓ ni bosing. Qidiruv vaqtida tartib o‘zgarmaydi. Kirish darslari va loyihalar alohida tartiblanadi. Nusxalash qoralama ochadi. O‘zgarishlarni yozish uchun **Saqlash** ni bosing. **Versiyalar** orqali oxirgi 30 ta eski holatdan birini tahrirga qaytaring, nashr belgisini tekshiring va saqlang. O‘chirilgan darslarni tiklash uchun bazaning zaxira nusxasi kerak.

**Jonli ko‘rish** saqlanmagan darsni alohida oynada ochadi. Bu yerda bajarilgan qadamlar o‘quvchi hisobiga yozilmaydi. UZ asosiy matn uchun, RU va EN alohida tarjimalar uchun ishlatiladi. Bo‘sh tarjima lug‘atga yoki mavjud matnga qaytadi. Detal qatoriga alohida rasm biriktirish mumkin.

| Rol | Huquqlar |
| --- | --- |
| Administrator | Barcha bo‘limlar, profillar, rollar, analitika va jurnal |
| Muharrir | Darslar, nashr, tartib, versiyalar va media |
| O‘qituvchi | Qoralama yaratish va tahrirlash, nashrdagi darsni nusxalash, fayl yuklash |
| Sotuvchi | Do‘kon, mahsulot rasmlari, zaxira va buyurtmalar |
| O‘quvchi | Nashr qilingan darslar, shaxsiy natijalar va xaridlar |

Rollar ro‘yxatdan o‘tgan profilga **Foydalanuvchilar** orqali biriktiriladi. Tizim egasining huquqi server sozlamasidan olinadi. Sites’ga kirish siyosati alohida boshqariladi. **Analitika va tarix** yetkazilgan buyurtmalar summasini, holatlar taqsimotini, oxirgi 30 kunlik buyurtmalarni, ro‘yxatdan o‘tgan hamda dars yoki natija saqlagan profillarni, oxirgi 150 boshqaruv amalini ko‘rsatadi. Yetkazilgan buyurtmalar summasi bank tushumini tasdiqlamaydi.

`drizzle/0002_studio.sql` yangi rol, tartib, versiya va jurnal jadvalini qo‘shadi. Docker ishga tushganda migratsiya avtomatik bajariladi. Yangilash oldidan /data hajmini zaxiralang. Dars va eski versiyalariga biriktirilgan fayllar o‘chirishdan himoyalangan. Jurnal va versiyalar disk sarfini kuzating.

Rasm brauzerda 1600 px gacha va WebP 85% sifatda optimallashtiriladi. Kichikroq asl fayl o‘lchami mos bo‘lsa saqlanadi. GLB fayllar uchun 25 MiB, uchburchakli geometriya uchun 500 000 uchburchak va 1 500 000 cho‘qqi chegarasi bor. Tekshiruv GLB metama’lumotlari asosida bajariladi. Bu bosma mosligini tekshirmaydi.

### Amaliy mashqlar va manbalar

`src/Practice.jsx` ichida har bir mashqning UZ, RU, EN matni va asosiy manba havolasi mavjud. Qadam ichidagi belgilash vaqtinchalik, qadamlararo progress alohida saqlanadi. Mashqlarni jismoniy qurilmada takrorlab tekshirish lozim.

- [Arduino Blink](https://github.com/arduino/arduino-examples/blob/main/examples/01.Basics/Blink/Blink.ino), [Servo Sweep](https://github.com/arduino-libraries/Servo/blob/master/examples/Sweep/Sweep.ino), [ESP32 GPIO](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/gpio.html)
- [Raspberry Pi kamerasi](https://www.raspberrypi.com/documentation/computers/camera_software.html#rpicam-hello), [harorat](https://www.raspberrypi.com/documentation/computers/os.html#measure_temp)
- [TB6612](https://learn.adafruit.com/adafruit-tb6612-h-bridge-dc-stepper-motor-driver-breakout/pinouts), [DHT22](https://learn.adafruit.com/dht/overview), [ultratovush](https://learn.adafruit.com/distance-measurement-ultrasound-hcsr04), [Betaflight xavfsizligi](https://betaflight.com/docs/wiki/guides/current/Safety)

Logotip [egasi taqdim etgan rasm](https://chatgpt.com/s/m_6b2bb27995f081918a4583f11f89a879) asosida moslashtirildi. `public/parts` ichidagi dastlabki JPG fotosuratlar © Adafruit Industries. Manba URL shakli `https://cdn-shop.adafruit.com/640x480/<fayl nomi>`. [Servo va simlar](https://learn.adafruit.com/adafruit-arduino-lesson-14-servo-motors/parts), [LED](https://learn.adafruit.com/adafruit-arduino-lesson-2-leds/parts). Suratlar aniq mahsulot komplektatsiyasini kafolatlamaydi. Tijoriy tarqatishdan oldin foydalanish huquqlarini tekshiring yoki o‘z suratlaringizni yuklang.

## Laboratoriya va AI ustoz

- `/#lab` — LED zanjiri va servo PWM tajribalari. Ikki terminalni tanlab sim ulang. Ulangan terminalni qayta bosish simni uzadi. Namunaviy zanjir uchun + → R1, R2 → A, K → −. 5 V manba, 330 Ω rezistor va 2 V LED bilan tok taxminan 9,1 mA. Servo modelida 50 Hz signalning 1000–2000 μs oralig‘i 0–180° ga chiziqli o‘giriladi. Bu soddalashtirilgan mashqlar. Haqiqiy komponent parametrlari turlicha.
- `/#lab/mentor` — AI ustoz maketi. Model, tarmoq so‘rovi va chat tarixi yo‘q.

Testlar, ballar va sertifikatlar vaqtincha o‘chirilgan. Oldingi natijalar bazada saqlanadi. Qayta yoqish uchun `src/features.js` ichidagi `assessmentsEnabled` qiymatini `true` qilib, server va frontendni qayta yig‘ing.

`drizzle/0003_learning.sql` baholar va sertifikatlar jadvalini qo‘shadi. Lokal Docker serveri migratsiyani boshlanishda bajaradi. Yangilashdan oldin ma’lumotlar hajmini zaxiralang.

8 loyihadagi barcha 46 ta detal qatorida fotosurat bor. [Qo‘shimcha fotosuratlar va manbalar](public/parts/SOURCES.txt) orasida Adafruit, Arduino, Pololu, Waveshare, SunFounder, GEPRC, BETAFPV, SpeedyBee va RaceDayQuads bor. Ayrim suratlar komponent turini yoki to‘plamning asosiy qismini ko‘rsatadi. Xaridda darsdagi kuchlanish, tok, o‘lcham va ulanishlarni tekshiring. Savdo uchun alohida ishlatishdan avval manbaning litsenziya shartlarini tekshiring.

## Virtual ustaxona

Bosh sahifada tungi rejim tanlovi brauzerda saqlanadi. **Komponentlar ensiklopediyasi** nashrdagi loyihalardan tuziladi. Katalog dastlab murakkablik va vaqt bo‘yicha saralanadi. **Muallif tartibi** admin belgilagan tartibni qo‘llaydi.

**Virtual yig‘ish** oynasida detalni tanlab, shaffof joyiga bosing yoki sudrab olib boring. Kichik ekranda **Joyiga qo‘yish** ham ishlaydi. Vintli mashqlarda raqamlarga rioya qiling. Har bir sim uchun avval manbani, so‘ng mos kontaktni tanlang. Barcha bosqichlardan so‘ng **Yoqish** tugmasi ochiladi. Orqaga qaytish yoki boshidan boshlash mumkin. Oynani yopish mashqni tugatadi. Dars qadami odatdagidek saqlanadi.

Mashq oldindan berilgan tartibni tekshiradi. U real tok, to‘qnashuv va mexanik yukni hisoblamaydi. Eski modellarda ayrim qismlar bitta guruhga birlashtirilgan, vintlar joyi shartli. Admin yuklaydigan GLB faylida yuqori darajadagi obyekt nomlarini detallar kalitlariga moslang. Yangi GLB uchun individual harakatlar klipini model ichiga kiriting. Dron mashqi USB orqali qiyalik ma’lumotlarini o‘qishga mo‘ljallangan. LiPo va parraklarni yeching.

### Ustaxona loyihalari

Katalogni yon tomonga surish, sichqoncha bilan sudrash yoki strelkalar bilan boshqarish mumkin. Avtomatik aylantirishni pauza tugmasi to‘xtatadi. Tanlangan tartib va oxirgi joylashuv joriy tabda saqlanadi. Kirish darslaridagi **Sensor bilan sinash** bo‘limida HC-SR04, DHT22 va BH1750 uchun ulanish, demo va kod joylangan. Blender orqali maxsus qism rasmlarini yangilash uchun `blender -b -t 2 -P tools/part-views.py` ishlating. 10 ta ustaxona darsi, elektron sxemalar va manba havolalari `src/workshops.js` ichida. Birinchi LED va masofa o‘lchagichga shlagbaum, OLED taymer, Raspberry Pi kamera, strelkali gigrometr, aylanuvchi stend, sensorli chiroq, qopqoq va eshik indikatori qo‘shilgan. Avvalgi ID bo‘yicha admin tahrirlagan darslar bazada qoladi. Tayyor animatsiya mikrokontroller kodini bajarmaydi. [Bosma, resurs va xavfsizlik hisoboti](AUDIT.md).

- [Arduino misollari](https://github.com/arduino/arduino-examples/tree/main/examples) — Blink, Fade, BlinkWithoutDelay, Arrays va ForLoopIteration.
- [Adafruit HC-SR04](https://learn.adafruit.com/distance-measurement-ultrasound-hcsr04) — 5 V Echo chiqishi va 3,3 V kirishlarni himoyalash.
- [Betaflight Safety](https://betaflight.com/docs/wiki/guides/current/Safety) va [MSP](https://github.com/betaflight/betaflight/blob/master/src/main/msp/msp.c) — stend xavfsizligi va MSP_ATTITUDE.
- [Arduino Servo](https://github.com/arduino-libraries/Servo/blob/master/examples/Sweep/Sweep.ino), [TB6612](https://learn.adafruit.com/adafruit-tb6612-h-bridge-dc-stepper-motor-driver-breakout/pinouts), [DHT](https://learn.adafruit.com/dht/overview), [Raspberry Pi kamera](https://www.raspberrypi.com/documentation/computers/camera_software.html), [ESP32 GPIO](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/gpio.html).

`sh tools/build-benches.sh` Blender 4.3 va npm paketlari bilan 10 ta ustaxona modelini yaratadi. Bitta model uchun `sh tools/build-benches.sh gate` ishlating. Asosiy ikki darsda `bench.stl` 150 × 80 × 3 mm. Boshqa sakkizta darsning 4 mm qalinlikdagi tagliklari alohida. Ø3,4 mm teshiklar M3 bilan stendga mahkamlashga mo‘ljallangan. Platani alohida izolyatsion tirgak bilan o‘rnating. Qolgan konstruksiya karton, tayyor modul va mahkamlagichlardan yasaladi. Simlar tasviri soddalashtirilgan. Elektr ulanishi uchun sxemani ishlating.

Eski 8 ta ZIP uchun **Barcha detallar** tugmasi bir nechta STL bo‘lganda fayllarni bir xil masshtabda yonma-yon ko‘rsatadi. **STL mosligi** bo‘limi muallif to‘plami va dars orasidagi farqlarni tushuntiradi. `npm test` yangi taglik yopiq ekanini, teshiklar, GLB o‘lchami, sim guruhlari va animatsiya qaytishini tekshiradi.

### Monitoring

Admin panelidagi **Monitoring** 10 soniyada bir marta `GET /api/monitor` orqali joriy jarayon yoki Worker nusxasining API so‘rovlari, 4xx, 5xx, o‘rtacha javob vaqti, DB tekshiruvi va ish vaqtini ko‘rsatadi. Node.js versiyasida RSS ham mavjud. Statik fayllar va monitoring so‘rovlarining o‘zi hisobga kirmaydi. Sanagichlar xotirada turadi va qayta ishga tushganda noldan boshlanadi. Worker nusxalari orasida jamlanmaydi.
