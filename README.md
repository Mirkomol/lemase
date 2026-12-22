# Lemase

Lemase — o‘zbek tilida elektronika va robototexnikani 3D modellar yordamida o‘rganish uchun veb-ilova. Sakkizta amaliy darsda Arduino Uno, Arduino Nano, ESP32 va Raspberry Pi 4 bilan ishlanadi.

## Ishga tushirish

Node.js 22.12+ va npm kerak. Repozitoriy ildizida quyidagi buyruqlarni bajaring.

```sh
npm ci
npm run dev
```

`npm run build` statik saytni `dist/` ichiga yig‘adi. `npm run preview` shu nusxani lokal serverda ochadi. Ilova hash manzillardan foydalanadi, masalan `/#home/car`. Kirish hisobi, tashqi API yoki maxfiy kalit talab qilinmaydi. Saqlangan loyihalar va natijalar faqat joriy brauzerning localStorage xotirasida turadi.

## Darslar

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

Lokal server ishlab turganda Python Playwright va Chromium o‘rnatilgan muhitda `python tools/check.py` buyrug‘ini bajaring. Server manzilini `LEMASE_URL` orqali o‘zgartirish mumkin.
