/** @jsxImportSource ./i18n */
import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { api } from "./Account";
import { lessonText, localizedLesson } from "./studio";
import { lang } from "./i18n/translate";
import en from "./i18n/en.json";
import ru from "./i18n/ru.json";
export function Window({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return createPortal(
    <dialog className="studio-window" ref={ref} onCancel={close}>
      <div className="window-head">
        <strong>{title}</strong>
        <button type="button" className="plain" onClick={close}>
          × <span>Yopish</span>
        </button>
      </div>
      {children}
    </dialog>,
    document.body,
  );
}
export function Tools({ p, set, Preview }) {
  const [language, change] = useState("uz"),
    [preview, show] = useState(false);
  const fields = p.translations?.[language] || {};
  const dictionary = language === "en" ? en : ru;
  const fieldsWithDefaults = Object.fromEntries(
    lessonText(p).map(([k, v]) => [k, fields[k] || dictionary[v] || v]),
  );
  const item = localizedLesson(
    {
      ...p,
      id: p.id || "p-preview",
      view: p.view || [0.7, 0.55],
      translations: language === "uz" ? {} : { [language]: fieldsWithDefaults },
    },
    language,
  );
  return (
    <div className="translate-bar">
      <div className="studio-tools">
        {["uz", "ru", "en"].map((l) => (
          <button
            type="button"
            key={l}
            aria-pressed={language === l}
            onClick={() => change(l)}
          >
            {l.toUpperCase()}
          </button>
        ))}
        <button type="button" onClick={() => show(true)}>
          ▶ <span>Jonli ko‘rish</span>
        </button>
      </div>
      {language !== "uz" && (
        <p>
          Asosiy darsni UZ bo‘limida tahrirlang. Bo‘sh tarjimalar uchun mavjud
          matn ishlatiladi.
        </p>
      )}
      {language !== "uz" && (
        <div className="translation-fields">
          {lessonText(p).map(([k, value]) => (
            <label key={k}>
              <small>{k}</small>
              <span translate="no">{value}</span>
              <textarea
                value={fields[k] || ""}
                placeholder={dictionary[value] || value}
                onChange={(e) =>
                  set("translations", {
                    ...p.translations,
                    [language]: { ...fields, [k]: e.target.value },
                  })
                }
              />
            </label>
          ))}
        </div>
      )}
      {preview && (
        <Window
          title={"Preview · " + language.toUpperCase()}
          close={() => show(false)}
        >
          <Preview p={item} close={() => show(false)} />
        </Window>
      )}
    </div>
  );
}
export function Insights() {
  const [data, set] = useState(),
    [error, fail] = useState("");
  useEffect(() => {
    api("insights")
      .then(set)
      .catch((e) => fail(e.message));
  }, []);
  if (!data) return <p>{error || "…"}</p>;
  const { people, sales, timeline, activity } = data;
  const fmt = (n) => Number(n || 0).toLocaleString(lang);
  const labels = {
    new: "Yangi",
    confirmed: "Tasdiqlangan",
    sent: "Jo‘natilgan",
    cancelled: "Bekor qilingan",
    done: "Yetkazilgan",
  };
  return (
    <section className="inventory insights">
      <h2>Analitika</h2>
      <div className="metrics">
        {[
          ["Foydalanuvchilar", people.users],
          ["Yangi · 30 kun", people.recent],
          ["Progress saqlaganlar", people.engaged],
          ["Buyurtmalar", sales.reduce((s, x) => s + x.orders, 0)],
          ["Yetkazilgan · UZS", sales.find((x) => x.status === "done")?.total],
        ].map(([k, v]) => (
          <div key={k}>
            {k}
            <strong>{fmt(v)}</strong>
          </div>
        ))}
      </div>
      <h3>Buyurtmalar</h3>
      {sales.length ? (
        sales.map((x) => (
          <p key={x.status}>
            {labels[x.status] || x.status} · {x.orders} · {fmt(x.total)} UZS
          </p>
        ))
      ) : (
        <p>Hozircha bo‘sh</p>
      )}
      {timeline.length > 0 && (
        <details>
          <summary>30 kun · Buyurtmalar / Yetkazilgan · UZS</summary>
          {timeline.map((d) => (
            <p key={d.day}>
              {d.day} · {d.orders} / {fmt(d.total)} UZS
            </p>
          ))}
        </details>
      )}
      <h3>Harakatlar tarixi</h3>
      {activity.map((a) => (
        <div className="audit-line" key={a.seq}>
          <small>{new Date(a.stamp).toLocaleString(lang)}</small>
          <b>{a.actor}</b>
          <span>
            {a.action.replace("/api/", "")} · {a.target}
          </span>
        </div>
      ))}
    </section>
  );
}
