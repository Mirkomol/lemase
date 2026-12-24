import { assessmentsEnabled } from "./features.js";
import React, { useState, useEffect } from "react";
import {
  FlaskConical,
  BrainCircuit,
  Trophy,
  MessagesSquare,
  CheckCircle2,
  ArrowRight,
  Printer,
  RotateCcw,
  LockKeyhole,
  Send,
  ArrowLeft,
} from "lucide-react";
import { lang, t } from "./i18n/translate";
import { api } from "./Account";
import Lab from "./Lab";
import "./academy.css";
const l = (uz, en, ru) => ({ uz, en, ru })[lang];
const tests = l("Testlar", "Quizzes", "Тесты"),
  certificates = l("Sertifikatlar", "Certificates", "Сертификаты"),
  points = l("ball", "points", "баллов");
const tabs = [
  ["lab", l("Laboratoriya", "Lab", "Лаборатория"), FlaskConical],
  ...(assessmentsEnabled
    ? [
        ["quiz", tests, BrainCircuit],
        ["awards", certificates, Trophy],
      ]
    : []),
  ["mentor", l("AI ustoz", "AI tutor", "ИИ-наставник"), MessagesSquare],
];
function Mentor() {
  const [text, set] = useState("");
  return (
    <section className="mentor">
      <div className="mentor-icon">
        <MessagesSquare />
      </div>
      <strong>{l("Tez kunda", "Coming soon", "Скоро")}</strong>
      <h2>{l("AI yordamchi ustoz", "AI tutor", "ИИ-наставник")}</h2>
      <p>
        {l(
          "Hozircha faqat interfeys. AI ulanmagan. Savolingiz yuborilmaydi va saqlanmaydi.",
          "Interface preview. No AI is connected. Your question will not be sent or saved.",
          "Предпросмотр интерфейса. ИИ не подключён. Вопрос не отправляется и не сохраняется.",
        )}
      </p>
      <div className="prompt-list">
        {[
          l(
            "LED nega yonmayapti?",
            "Why is my LED off?",
            "Почему не горит светодиод?",
          ),
          l(
            "Servo qanday ishlaydi?",
            "How does a servo work?",
            "Как работает сервопривод?",
          ),
          l("Sxemani tushuntiring", "Explain the circuit", "Объясни схему"),
        ].map((x) => (
          <button key={x} onClick={() => set(x)}>
            {x}
          </button>
        ))}
      </div>
      <div className="compose-demo">
        <textarea
          maxLength={1000}
          value={text}
          onChange={(e) => set(e.target.value)}
          placeholder={l(
            "Savol yozib ko‘ring…",
            "Try writing a question…",
            "Введите вопрос…",
          )}
        />
        <button disabled aria-label="Send">
          <Send />
        </button>
      </div>
    </section>
  );
}
function Certificate({ lesson, user, score }) {
  return (
    <>
      <article className="award-paper">
        <img src="./logo.svg" alt="Lemase" />
        <b>Lemase</b>
        <h2>{l("Sertifikat", "Certificate", "Сертификат")}</h2>
        <h3 translate="no">{user.name}</h3>
        <p>
          {l(
            "Quyidagi dars testini muvaffaqiyatli topshirdi",
            "Successfully passed the lesson quiz",
            "Успешно пройден тест по теме",
          )}
        </p>
        <strong>{t(lesson.title)}</strong>
        <p>3 / 3 · 30 {points}</p>
        <small>
          {new Date(score.earned).toLocaleDateString(lang)} · ID {score.serial}
        </small>
      </article>
      <button className="primary" onClick={() => window.print()}>
        <Printer />
        {l("Chop etish / PDF", "Print / PDF", "Печать / PDF")}
      </button>
    </>
  );
}
function Quiz({ lesson, questions, score, record, user }) {
  const [answers, set] = useState([]),
    [result, show] = useState(null),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  async function grade() {
    wait(true);
    fail("");
    try {
      const row = await api("quiz", "POST", { lesson: lesson.id, answers });
      show(row);
      if (user?.registered) record(row);
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <div className="quiz-main">
      <a href="#lab/quiz" className="plain">
        <ArrowLeft />
        {tests}
      </a>
      <h2>{t(lesson.title)}</h2>
      <p>
        {l(
          "Har bir javob 10 ball. Sertifikat uchun 3 ta to‘g‘ri javob kerak.",
          "10 points per correct answer. Get all three right for a certificate.",
          "10 баллов за правильный ответ. Для сертификата нужны все три.",
        )}
      </p>
      {!user?.registered && (
        <p className="feedback">
          {l(
            "Mashq rejimi. Natijani saqlash va sertifikat olish uchun avval hisobga kiring va profil yarating.",
            "Practice mode. Sign in and set up your profile before taking the quiz to save results and earn certificates.",
            "Режим тренировки. Для сохранения результата и сертификата сначала войдите и создайте профиль.",
          )}
        </p>
      )}
      {questions.map((q, i) => (
        <fieldset
          key={i}
          className={result ? (result.correct[i] ? "passed" : "missed") : ""}
        >
          <legend>
            {i + 1}. {q[{ uz: 0, en: 1, ru: 2 }[lang]]}{" "}
            {result && (result.correct[i] ? "✓" : "✗")}
          </legend>
          {q[3].map((answer, j) => (
            <label key={j}>
              <input
                type="radio"
                name={"q" + i}
                disabled={!!result || busy}
                checked={answers[i] === j}
                onChange={() =>
                  set((old) => {
                    const next = [...old];
                    next[i] = j;
                    return next;
                  })
                }
              />
              {answer}
            </label>
          ))}
        </fieldset>
      ))}
      {error && <p role="alert">{error}</p>}
      {result ? (
        <div className="lab-row">
          <b role="status">
            {result.correct.filter(Boolean).length * 10} / 30 {points}
          </b>
          <button
            className="plain"
            onClick={() => {
              show(null);
              set([]);
            }}
          >
            <RotateCcw />
            {l("Qayta ishlash", "Retry", "Повторить")}
          </button>
          {score?.serial && (
            <a href={"#lab/award-" + lesson.id} className="primary">
              <Trophy />
              {certificates}
            </a>
          )}
        </div>
      ) : (
        <button
          className="primary"
          disabled={busy || answers.filter(Number.isInteger).length !== 3}
          onClick={grade}
        >
          <CheckCircle2 />
          {l("Tekshirish", "Grade quiz", "Проверить")}
        </button>
      )}
    </div>
  );
}
function Results({ id, items, user }) {
  const [data, update] = useState(null),
    [error, fail] = useState("");
  useEffect(() => {
    api("quiz")
      .then(update)
      .catch((e) => fail(e.message));
  }, [user?.email, user?.registered]);
  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p>…</p>;
  const record = (row) =>
    update((d) => ({
      ...d,
      scores: [...d.scores.filter((s) => s.lesson !== row.lesson), row],
    }));
  const available = items.filter((p) => data.questions[p.id]);
  const scores = Object.fromEntries(data.scores.map((s) => [s.lesson, s]));
  const selected = available.find((p) => p.id === id || "award-" + p.id === id);
  const awards = id === "awards" || id.startsWith("award-");
  const total = data.scores.reduce((n, s) => n + s.best * 10, 0);
  if (selected && awards && scores[selected.id]?.serial)
    return (
      <div className="cert-view">
        <a href="#lab/awards" className="plain">
          <ArrowLeft />
          {certificates}
        </a>
        <Certificate
          user={user}
          score={scores[selected.id]}
          lesson={selected}
        />
      </div>
    );
  if (selected && !awards)
    return (
      <Quiz
        key={id}
        lesson={selected}
        questions={data.questions[id]}
        score={scores[id]}
        record={record}
        user={user}
      />
    );
  return (
    <>
      <div className="score-band">
        <Trophy />
        <strong>
          {total} / {available.length * 30} {points}
        </strong>
        <span>
          {l(
            "Har darsning eng yaxshi natijasi hisoblanadi.",
            "Only the best score per lesson counts.",
            "Учитывается лучший результат каждого урока.",
          )}
        </span>
      </div>
      {!user?.registered && (
        <p className="feedback">
          {l(
            "Ball va sertifikatlarni saqlash uchun hisobga kiring.",
            "Sign in to save points and certificates.",
            "Войдите, чтобы сохранить баллы и сертификаты.",
          )}
        </p>
      )}
      <div className="quiz-cards">
        {available.map((p) => {
          const s = scores[p.id],
            earned = awards && s?.serial;
          return (
            <a key={p.id} href={"#lab/" + (earned ? "award-" : "") + p.id}>
              <img
                src={
                  p.cover ||
                  (p.file ? "./boards/" + p.file : "./models/" + p.id + ".webp")
                }
                alt=""
              />
              <div>
                <b>{t(p.title)}</b>
                <small>
                  {earned
                    ? l("Ochish", "Open", "Открыть")
                    : (s?.best || 0) * 10 + " / 30 " + points}
                </small>
              </div>
              {awards ? earned ? <Trophy /> : <LockKeyhole /> : <ArrowRight />}
            </a>
          );
        })}
      </div>
    </>
  );
}
export default function Academy({ id = "lab", items, user }) {
  const current = !assessmentsEnabled
    ? id === "mentor"
      ? "mentor"
      : "lab"
    : id.startsWith("award-")
      ? "awards"
      : tabs.some((x) => x[0] === id)
        ? id
        : "quiz";
  return (
    <section className="academy">
      <div className="lab-links">
        {tabs.map(([key, title, I]) => (
          <a
            key={key}
            href={key === "lab" ? "#lab" : "#lab/" + key}
            aria-current={current === key ? "page" : undefined}
          >
            <I />
            {title}
          </a>
        ))}
      </div>
      <h1>
        {current === "lab"
          ? l(
              "Virtual elektronika laboratoriyasi",
              "Virtual electronics lab",
              "Виртуальная лаборатория электроники",
            )
          : tabs.find((x) => x[0] === current)[1]}
      </h1>
      {current === "lab" ? (
        <Lab />
      ) : current === "mentor" ? (
        <Mentor />
      ) : (
        assessmentsEnabled && <Results {...{ items, user, id }} />
      )}
    </section>
  );
}
