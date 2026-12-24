# Lemase texnik tekshiruvi

## Asosiy xulosa

18 loyiha va 3 kirish darsi bor. Katalogning dastlabki 8 kartasida rasmlar takrorlanmaydi. 10 ta ustaxona loyihasi uchun faqat bosma taglikning raqamli mosligi tasdiqlandi. Eski 8 to‘plamni aynan 3D sahnadagi qurilmaning tayyor konstruktori sifatida sotish tavsiya etilmaydi. Eng muhim keyingi qadam — bitta nusxani bosib, elektronika bilan yig‘ish va o‘lchamlarni qayd qilish.

## 3D va bosma

- `npm test` 10 ta GLB ichidagi frame nuqtalarini mos STL bilan ikki yo‘nalishda taqqoslaydi. XYZ o‘qlari va birliklar almashtirilgach har bir nuqtaning eng yaqin juftigacha masofa 0,03 mm dan kichik. Bu raqam printer aniqligi uchun kafolat bermaydi. Taglik elektronika, sharnir yoki karton qismlarni o‘z ichiga olmaydi.
- 47 ta alohida STL fayli, jumladan 38 ta arxiv detali va 9 ta taglik tekshirildi. Ikki dars bitta taglikdan foydalanadi. Trimesh 5.2.6 barcha jismlarni yopiq va musbat hajmli deb baholadi. Arxivlardagi o‘lchamlar katalogga 0,11 mm aniqlikda mos.
- CuraEngine 5.0.0, umumiy fdmprinter profili, 220 × 220 × 250 mm, 0,4 mm soplo, 0,2 mm qatlam, tayanch yoqilgan. Har bir fayl alohida tayyorlandi. Barcha qatlamlarda X/Y va E buyruqli yo‘llar bor. Standart profil ayrim taqiqlangan hudud parametrlarini tanimadi. Muayyan printer kallagi, qisqichlar va ish maydoni cheklovlari hali tekshirilmagan. Tayyor G-code printerga yuborilmadi.
- Svetoforning body.stl va base.stl fayllarida ikkitadan bog‘lanmagan geometrik jism bor. Bosishdan avval slicer oynasida bo‘laklarni, qatlamlar tutashishini va tayanchni tekshiring. Yopiq geometriya devor qalinligi, moment, mustahkamlik yoki sharnir bo‘shlig‘ini isbotlamaydi.

### Eski modellarning tashqi o‘lcham nisbatlari

`node tools/compare-parts.mjs` asl GLB karkas guruhi va ZIP dan olingan bitta mos nomzodning tashqi o‘lchamlarini kattadan kichikka saralab, eng uzun tomonni 1 ga keltiradi. Karkas bir nechta qismlardan iborat bo‘lishi mumkin. Jadval mutlaq millimetr yoki moslik foizini bildirmaydi.

| Loyiha | Taqqoslangan detal | GLB karkas | STL |
|---|---|---|---|
| car | chassis_car.stl | 1.00 × 0.61 × 0.17 | 1.00 × 0.80 × 0.32 |
| arm | base.stl | 1.00 × 1.00 × 0.24 | 1.00 × 0.73 × 0.25 |
| bot | shell.stl | 1.00 × 0.80 × 0.77 | 1.00 × 1.00 × 0.79 |
| tank | layer_bot.stl | 1.00 × 0.98 × 0.24 | 1.00 × 0.97 × 0.07 |
| weather | Base.stl | 1.00 × 0.72 × 0.32 | 1.00 × 0.62 × 0.25 |
| radar | Base_Swivel.stl | 1.00 × 1.00 × 0.17 | 1.00 × 0.50 × 0.48 |
| drone | Bottom_Plate-2.stl | 1.00 × 0.95 × 0.28 | 1.00 × 1.00 × 0.16 |
| light | body.stl | 1.00 × 0.56 × 0.48 | 1.00 × 0.33 × 0.33 |

| Loyiha | Jismoniy tekshiruv ustuvorligi |
|---|---|
| Mashina | Asl Duemilanove shassisida Uno teshiklari, HC-SR04, reduktor va g‘ildirak oralig‘ini o‘lchang. |
| Qo‘l | Asl Nano tagligiga ESP32 uchun alohida tutqich kerak. Servo valini va jag‘ tishlarini sinang. |
| Tank | 12 V original konstruksiya va darsdagi 4,8 V motorlar o‘lchami, reduktor vali va tasma qadami alohida tekshiriladi. |
| Ob-havo | ESP32-C3 Super Mini korpusiga kattaroq DevKit V1 uchun qayta loyihalash kerak. |
| Mini robot | Besh servoli M5Stack to‘plami ikki servoli Nano darsiga to‘g‘ridan-to‘g‘ri mos emas. |
| Dron | USB stendi uchun. F405 va ESP32-CAM joylarini tekshiring. Parrak va akkumulyatorsiz sinang. Parvozga yaroqlilik baholanmagan. |
| Radar | SG90 va HC-SR04 uchun mos turdagi kronshteyn. Val va datchik teshiklarini sinab ko‘ring. |
| Svetofor | 5 mm LED va korpusning ikki jismli fayllarini sinov bosmasi bilan tekshiring. |

## Xavfsizlik

Himoya sozlamalari, autentifikatsiya, rollar, buyurtmalar, fayllarni boshqarish va tayyor testlar ko‘rib chiqildi. Ishlayotgan xizmatga hujum yoki penetratsion sinov o‘tkazilmadi.

- Node.js versiyasida scrypt, xeshlangan sessiya identifikatori, HttpOnly va SameSite cookie, HTTPS manzil uchun Secure bor. Yozuv so‘rovlari X-Lemase va yuborilgan Origin bo‘yicha nazorat qilinadi. Sites tashqi identifikatsiyadan foydalanadi.
- Hajm chegarasi oqim o‘qilayotganda ham qo‘llanadi. 200 000 bayt odatiy so‘rovga va 25 MiB faylga chegara. Mahalliy kirish hisoblagichlari tozalanadi va bir vaqtda 4 tagacha scrypt hisoblashga ruxsat beriladi. Node serverida CSP, sahifani freymga joylash cheklovi va brauzer ruxsatlari siyosati qo‘shildi.
- npm audit va npm audit --omit=dev tekshirilgan lockfile bo‘yicha 0 ta ma’lum muammo qaytardi. 29 avtomatik sinov orasida rollar, buyurtmalar, ruxsatlar, oqim hajmi va fayl testlari bor. Bu to‘liq xavfsizlik kafolati emas.
- Internetga ochishdan avval HTTPS va LEMASE_ORIGIN ni sozlang. Admin uchun MFA, proksi darajasida limit, shifrlangan zaxira va tiklash sinovini joriy qiling. Node cheklovlari xotirada va IP bo‘yicha ishlaydi. Proksi barcha so‘rovni bitta IP sifatida uzatishi mumkin. Monitoring har bir jarayon yoki Worker nusxasida alohida. Uzoq muddatli kuzatuv uchun markaziy log va ogohlantirish kerak.

## Resurs o‘lchovlari

Node.js 24, x86-64 Linux, 2 vCPU limit, kichik vaqtinchalik SQLite, lokal tarmoqsiz loopback, production build. Natijalar bir martalik qisqa o‘lchov. P95 so‘rovlarning 95 foizi shu vaqt ichida tugaganini bildiradi.

| Sinov | Natija |
|---|---|
| Server bo‘sh turganda | 41,6 MiB RSS |
| 10 parallel oqimda jami 120 so‘rov, yarmi bootstrap va yarmi drone.glb | 69,7 MiB kuzatilgan cho‘qqi, 0,38 s umumiy, 0,53 CPU-s, P95 68 ms |
| 4 parallel yangi hisob | 190,9 MiB cho‘qqi, 1,51 CPU-s, P95 797 ms |
| 390 px mobil Chromium, sovuq yuklash | Bosh sahifa 2,30 MB, 0 GLB. Qo‘l 2,80 MB, dron 3,45 MB, har birida bitta GLB |
| Disk | dist taxminan 23 MiB. 18 faol GLB jami 9,12 MB, eng kattasi 1,59 MB. Foydalanuvchi fayllari va baza alohida. |

Grafika qurilma brauzerida chiziladi. GLB baytlari GPU xotira sarfiga teng emas. Natijalar haqiqiy telefon yoki Raspberry Pi o‘lchovi emas. Kichik guruh uchun Raspberry Pi 4 yoki 5, 4 GB RAM, SSD yoki 2 vCPU va 2 GB RAM VPS bilan boshlash mumkin. Qurilma tanlashdan oldin haqiqiy foydalanuvchi oqimini sinang. Birinchi optimallashtirishlar — JavaScript va CSS uchun Brotli, versiyalangan 3D fayllar uchun brauzer keshi, faqat dars ochilganda kod va tarjimalarni olish. Ko‘p yozuvli yukda SQLite kutish vaqtini kuzating.

## 47 ta STL bo‘yicha natija

Quyidagi qatlamlar ustunida bosma yo‘li aniqlangan qatlamlar soni va slicer hosil qilgan jami son ko‘rsatiladi. Hajm geometrik jismga tegishli. Filament sarfi to‘ldirish va tayanchga bog‘liq.

| Loyiha | STL | X × Y × Z, mm | Jism | Hajm, sm³ | Qatlam |
|---|---|---|---:|---:|---:|
| car | chassis_car.stl | 102.0 × 127.74 × 40.99 | 1 | 90.0 | 205/205 |
| arm | base.stl | 150.0 × 110.0 × 36.8 | 1 | 108.9 | 184/184 |
| arm | turntable.stl | 70.0 × 70.0 × 30.0 | 1 | 18.67 | 150/150 |
| arm | upper_arm.stl | 103.0 × 20.0 × 5.0 | 1 | 7.02 | 25/25 |
| arm | forearm.stl | 85.0 × 33.0 × 5.0 | 1 | 9.3 | 25/25 |
| arm | jaw_fixed.stl | 49.0 × 12.5 × 20.1 | 1 | 5.53 | 101/101 |
| arm | jaw_moving.stl | 43.0 × 16.0 × 5.0 | 1 | 2.31 | 25/25 |
| tank | layer_bot.stl | 115.44 × 112.0 × 8.0 | 1 | 51.72 | 40/40 |
| tank | layer_mid.stl | 132.99 × 112.0 × 5.5 | 1 | 26.08 | 28/28 |
| tank | layer_top.stl | 94.0 × 114.0 × 3.0 | 1 | 19.6 | 15/15 |
| tank | motor_support.stl | 42.0 × 52.0 × 5.0 | 1 | 7.55 | 25/25 |
| tank | track_l.stl | 130.0 × 27.46 × 26.99 | 1 | 19.19 | 135/135 |
| tank | track_r.stl | 130.0 × 27.46 × 26.99 | 1 | 19.19 | 135/135 |
| weather | Base.stl | 93.2 × 58.2 × 23.6 | 1 | 22.55 | 118/118 |
| weather | Lid.stl | 93.2 × 58.2 × 4.0 | 1 | 10.36 | 20/20 |
| weather | Lid_Spacer_5mm.stl | 94.0 × 59.0 × 5.0 | 1 | 2.76 | 25/25 |
| weather | Lid_Spacer_8mm.stl | 94.0 × 59.0 × 8.0 | 1 | 4.44 | 40/40 |
| bot | shell.stl | 42.5 × 54.0 × 54.0 | 1 | 10.23 | 270/270 |
| bot | foot_1.stl | 32.5 × 54.0 × 17.0 | 1 | 5.8 | 85/85 |
| bot | foot_2.stl | 32.5 × 54.0 × 17.0 | 1 | 5.8 | 85/85 |
| bot | Joint-L.stl | 21.4 × 18.0 × 23.2 | 1 | 1.74 | 116/116 |
| bot | Joint-R.stl | 21.4 × 18.0 × 23.2 | 1 | 1.74 | 116/116 |
| bot | bracket_front.stl | 40.8 × 49.65 × 15.65 | 1 | 6.7 | 78/78 |
| bot | bracket_rear.stl | 41.5 × 39.3 × 6.65 | 1 | 6.08 | 33/33 |
| bot | gear.stl | 18.21 × 18.21 × 3.7 | 1 | 0.54 | 19/19 |
| bot | RackGear.stl | 56.65 × 26.15 × 5.0 | 1 | 2.27 | 25/25 |
| bot | Guide.stl | 42.35 × 12.9 × 10.8 | 1 | 1.91 | 54/54 |
| bot | holder_NP-40.stl | 50.6 × 60.55 × 13.6 | 1 | 10.39 | 68/68 |
| drone | Top_Plate_CAM-1.stl | 80.96 × 80.96 × 37.37 | 1 | 13.82 | 187/187 |
| drone | Bottom_Plate-2.stl | 80.96 × 80.96 × 13.17 | 1 | 12.5 | 66/66 |
| drone | Arm-4.stl | 83.95 × 83.95 × 4.0 | 1 | 6.29 | 20/20 |
| drone | Spacer-1.stl | 6.34 × 6.34 × 50.0 | 1 | 1.12 | 250/250 |
| radar | Component5.stl | 48.49 × 27.57 × 26.08 | 1 | 5.14 | 130/130 |
| radar | Base_Swivel.stl | 20.04 × 40.31 × 19.34 | 1 | 6.09 | 97/97 |
| light | body.stl | 20.0 × 60.0 × 20.0 | 2 | 13.52 | 100/100 |
| light | base.stl | 95.0 × 40.0 × 40.0 | 2 | 12.87 | 200/200 |
| light | front_panel.stl | 10.0 × 47.99 × 7.0 | 1 | 0.99 | 34/34 |
| light | rear_cover.stl | 14.0 × 52.0 × 4.0 | 1 | 1.88 | 20/20 |
| bench | bench.stl | 150.0 × 80.0 × 3.0 | 1 | 35.89 | 15/15 |
| booth | booth.stl | 138.0 × 104.0 × 4.0 | 1 | 57.26 | 20/20 |
| dial | dial.stl | 134.0 × 85.0 × 4.0 | 1 | 45.42 | 20/20 |
| door | door.stl | 130.0 × 75.0 × 4.0 | 1 | 38.86 | 20/20 |
| gate | gate.stl | 150.0 × 78.0 × 4.0 | 1 | 46.66 | 20/20 |
| lid | lid.stl | 175.0 × 110.0 × 4.0 | 1 | 76.86 | 20/20 |
| platter | platter.stl | 152.0 × 114.0 × 4.0 | 1 | 69.17 | 20/20 |
| timer | timer.stl | 94.0 × 75.0 × 4.0 | 1 | 28.06 | 20/20 |
| touch | touch.stl | 125.0 × 90.0 × 4.0 | 1 | 44.86 | 20/20 |
