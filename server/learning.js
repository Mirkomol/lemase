// The answer index is kept server-side. Keep question IDs stable across translations.
const bank = {
  arduino: [
    [
      "O‘rnatilgan LED belgisi?",
      "Built-in LED constant?",
      "Константа встроенного светодиода?",
      ["LED_BUILTIN", "RX", "A5"],
      0,
    ],
    [
      "Yarim soniya kutish buyrug‘i?",
      "How do you wait half a second?",
      "Как подождать полсекунды?",
      ["delay(5)", "delay(500)", "delay(5000)"],
      1,
    ],
    [
      "Qaysi funksiya takrorlanadi?",
      "Which function repeats?",
      "Какая функция повторяется?",
      ["setup()", "pinMode()", "loop()"],
      2,
    ],
  ],
  esp32: [
    [
      "Darsdagi BOOT tugmasi qaysi pinda?",
      "Which pin is BOOT in this lesson?",
      "К какому выводу подключена BOOT?",
      ["GPIO 5", "GPIO 0", "GPIO 22"],
      1,
    ],
    [
      "ESP32 mantiqiy kuchlanishi?",
      "ESP32 logic voltage?",
      "Логическое напряжение ESP32?",
      ["3.3 V", "5 V", "9 V"],
      0,
    ],
    [
      "INPUT_PULLUP bilan tugma bosilganda signal qanday?",
      "With INPUT_PULLUP, what does a press read?",
      "Какой сигнал даёт нажатие с INPUT_PULLUP?",
      ["HIGH", "PWM", "LOW"],
      2,
    ],
  ],
  raspberry: [
    [
      "Protsessor haroratini qaysi buyruq ko‘rsatadi?",
      "Which command shows CPU temperature?",
      "Какая команда показывает температуру процессора?",
      ["ls", "vcgencmd measure_temp", "pwd"],
      1,
    ],
    [
      "Sensor 46500 ni qaytardi. Bu necha daraja?",
      "The sensor reads 46500. What is the temperature?",
      "Датчик вернул 46500. Сколько это градусов?",
      ["465 °C", "4.65 °C", "46.5 °C"],
      2,
    ],
    [
      "Darsdagi dastur tili?",
      "Which language is used?",
      "На каком языке программа?",
      ["Python", "Java", "CSS"],
      0,
    ],
  ],
  car: [
    [
      "Motor drayveri qaysi?",
      "Which is the motor driver?",
      "Где драйвер моторов?",
      ["DHT22", "TB6612FNG", "HC-SR04"],
      1,
    ],
    [
      "Kodda harakat chegarasi necha sm?",
      "What is the distance threshold in the code?",
      "Какой порог расстояния в коде?",
      ["25", "5", "80"],
      0,
    ],
    [
      "Aks sado bo‘lmasa funksiya nima qaytaradi?",
      "What does the function return without an echo?",
      "Что возвращает функция без эха?",
      ["0", "1", "−1"],
      2,
    ],
  ],
  arm: [
    [
      "Servolar markaziy holati?",
      "Servo centre angle?",
      "Центральный угол сервопривода?",
      ["0°", "180°", "90°"],
      2,
    ],
    [
      "Qisqich signal pini?",
      "Which pin controls the gripper?",
      "Какой вывод управляет захватом?",
      ["GPIO 26", "GPIO 13", "GPIO 14"],
      0,
    ],
    [
      "Qisqichni 95° ga sozlash buyrug‘i?",
      "Set the gripper to 95°. Which command?",
      "Как задать угол захвата 95°?",
      ["0 95", "3 95", "4 95"],
      1,
    ],
  ],
  tank: [
    [
      "Kamera interfeysi?",
      "Camera interface?",
      "Интерфейс камеры?",
      ["CSI", "PWM", "SPI"],
      0,
    ],
    [
      "Kameralarni qaysi buyruq sanaydi?",
      "Which command lists cameras?",
      "Какая команда выводит список камер?",
      ["lsusb -V", "pwd", "rpicam-hello --list-cameras"],
      2,
    ],
    [
      "Chap motor uchun qaysi BCM pinlar?",
      "Which BCM pins control the left motor?",
      "Какие BCM управляют левым мотором?",
      ["22 / 23", "17 / 27", "2 / 3"],
      1,
    ],
  ],
  bot: [
    [
      "Darsda nechta servo ishlatilgan?",
      "How many servos are used?",
      "Сколько сервоприводов?",
      ["4", "2", "1"],
      1,
    ],
    [
      "Salomlashishni boshlash buyrug‘i?",
      "Which command starts the greeting?",
      "Какая команда запускает приветствие?",
      ["s", "a", "0"],
      0,
    ],
    [
      "Servo signallarini qayerga ulaysiz?",
      "Which pins carry servo signals?",
      "Куда подключить сигналы сервоприводов?",
      ["D2 / D3", "D4 / D5", "D9 / D10"],
      2,
    ],
  ],
  weather: [
    [
      "Namlik sensori qaysi?",
      "Which sensor measures humidity?",
      "Какой датчик измеряет влажность?",
      ["SSD1306", "HC-SR04", "DHT22"],
      2,
    ],
    [
      "Koddagi OLED manzili?",
      "OLED address in the code?",
      "Адрес OLED в коде?",
      ["0x3C", "0xFF", "0x20"],
      0,
    ],
    [
      "O‘lchovlar orasidagi kutish vaqti?",
      "Delay between readings?",
      "Задержка между измерениями?",
      ["25 ms", "2500 ms", "250 ms"],
      1,
    ],
  ],
  drone: [
    [
      "Stend sinovida nechta parrak o‘rnatiladi?",
      "How many propellers stay fitted during bench tests?",
      "Сколько пропеллеров оставляют для стендовой проверки?",
      ["4", "0", "2"],
      1,
    ],
    [
      "MSP ulanish tezligi?",
      "MSP baud rate?",
      "Скорость MSP?",
      ["9600", "57600", "115200"],
      2,
    ],
    [
      "Parvoz platasining TX2 chiqishi qayerga boradi?",
      "Where does flight controller TX2 connect?",
      "Куда идёт TX2 полётного контроллера?",
      ["ESP32 RX2", "ESP32 TX2", "5 V"],
      0,
    ],
  ],
  radar: [
    [
      "Trig signali qaysi pinda?",
      "Which pin sends Trig?",
      "Вывод Trig?",
      ["D9", "D10", "D6"],
      0,
    ],
    [
      "Qaysi oraliq skanerlanadi?",
      "Which range is scanned?",
      "Диапазон сканирования?",
      ["0°–90°", "30°–150°", "90°–180°"],
      1,
    ],
    [
      "580 μs aks sado qancha masofa?",
      "What distance corresponds to a 580 μs echo?",
      "Какое расстояние соответствует эху 580 мкс?",
      ["1 cm", "100 cm", "10 cm"],
      2,
    ],
  ],
  light: [
    [
      "Har bir LED uchun rezistor?",
      "Resistor for each LED?",
      "Резистор для каждого светодиода?",
      ["3 Ω", "33 Ω", "330 Ω"],
      2,
    ],
    [
      "To‘liq sikl davomiyligi?",
      "Full cycle duration?",
      "Длительность полного цикла?",
      ["9.2 s", "8 s", "4 s"],
      0,
    ],
    [
      "Yashil LED qaysi pinga ulangan?",
      "Green LED pin?",
      "Вывод зелёного светодиода?",
      ["D2", "D4", "D3"],
      1,
    ],
  ],
};
export async function learning({
  db,
  profile,
  items,
  method,
  input,
  json,
  check,
}) {
  const available = items.filter(
    (p) => p.published && Object.hasOwn(bank, p.id),
  );
  const questions = Object.fromEntries(
    available.map((p) => [p.id, bank[p.id].map((q) => q.slice(0, 4))]),
  );
  if (method === "GET") {
    const scores = profile
      ? (
          await db
            .prepare(
              "SELECT lesson,best,earned,serial FROM quiz_scores WHERE member=?",
            )
            .bind(profile.id)
            .all()
        ).results
      : [];
    return json({
      questions,
      scores: scores.filter((s) => Object.hasOwn(questions, s.lesson)),
    });
  }
  check(method === "POST");
  const { lesson, answers } = input;
  check(
    typeof lesson === "string" &&
      Object.hasOwn(questions, lesson) &&
      Array.isArray(answers) &&
      answers.length === 3 &&
      answers.every((n) => Number.isInteger(n) && n >= 0 && n <= 2),
  );
  const correct = bank[lesson].map((q, i) => q[4] === answers[i]);
  const count = correct.filter(Boolean).length;
  if (!profile) return json({ correct, best: count, lesson });
  const result = await db
    .prepare(
      `INSERT INTO quiz_scores(member,lesson,best,earned,serial) VALUES(?,?,?,?,?)
 ON CONFLICT(member,lesson) DO UPDATE SET best=max(best,excluded.best),earned=coalesce(earned,excluded.earned),serial=coalesce(serial,excluded.serial)
 RETURNING lesson,best,earned,serial`,
    )
    .bind(
      profile.id,
      lesson,
      count,
      count === 3 ? Date.now() : null,
      count === 3 ? crypto.randomUUID() : null,
    )
    .first();
  return json({ ...result, correct });
}
