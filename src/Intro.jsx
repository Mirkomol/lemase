/** @jsxImportSource ./i18n */
import { SensorGuide, sensors } from "./Sensors";
import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  Eye,
  EyeOff,
  Lightbulb,
  MousePointerClick,
  RotateCcw,
  Package,
} from "lucide-react";
import { Practice, Reference } from "./Practice";
import { Save, CodeBlock } from "./LessonControls";
import "./intro.css";

const labels = ["Tanishuv", "Tayyorlash", "Dasturlash", "Sinov"];
const photo = (p) => p.cover || "./boards/" + p.file;
const style = (p) => ({ "--tint": p.tint, "--ink": p.ink });

export function IntroList({ courses, store, expanded = false }) {
  return (
    <section className={expanded ? "intro-index" : "intro-strip"}>
      {expanded ? (
        <div className="intro-heading">
          <div>
            <BookOpen /> Kirish darslari
          </div>
          <h1>Elektronikaga ilk qadam</h1>
          <p>
            Platani tanlang, rasmdagi qismlar bilan tanishing va birinchi
            dasturingizni yozing.
          </p>
        </div>
      ) : (
        <div className="row">
          <h2>Kirish darslari</h2>
          <a className="plain" href="#intro" onClick={() => store.go("intro")}>
            Barchasi <ArrowRight />
          </a>
        </div>
      )}
      <div className="intro-list">
        {courses.map((p) => {
          const pr = store.progress[p.id];
          return (
            <article key={p.id} style={style(p)} className="intro-tile">
              <div className="intro-cover">
                <img src={photo(p)} alt={p.title} />
                {sensors[p.template || p.id] && (
                  <img
                    className="intro-sensor"
                    src={"./parts/" + sensors[p.template || p.id].pic + ".jpg"}
                    alt={sensors[p.template || p.id].name}
                  />
                )}
                {expanded && <Save p={p} store={store} />}
              </div>
              <div className="intro-caption">
                {expanded && (
                  <div className="intro-time">
                    <Clock3 />
                    {p.time} daqiqa <span>·</span> {labels.length} qadam
                  </div>
                )}
                <h3>
                  <button onClick={() => store.open(p)}>
                    {expanded ? p.title : p.board}
                  </button>
                </h3>
                {expanded && <p>{p.summary}</p>}
                <div className="intro-project">
                  {expanded && <Lightbulb />}
                  {p.project}
                </div>
                {(expanded || pr) && (
                  <div className="start-label">
                    {pr?.done ? (
                      <>
                        <CheckCircle2 />
                        Tugallandi
                      </>
                    ) : pr ? (
                      "Davom ettirish"
                    ) : (
                      "Darsni boshlash"
                    )}{" "}
                    {expanded && <ArrowRight />}
                  </div>
                )}
              </div>
              {!expanded && <ChevronRight />}
            </article>
          );
        })}
      </div>
      {!courses.length && (
        <p className="intro-none">
          Bunday dars topilmadi. Plata nomi bilan qidirib ko‘ring.
        </p>
      )}
    </section>
  );
}

function PhotoGuide({ p }) {
  const [selected, select] = useState(0);
  const [markers, show] = useState(true);
  const [, , title, detail] = p.parts[selected];
  return (
    <figure className="photo-guide">
      <div className="guide-stage">
        <div className="guide-photo">
          <img src={photo(p)} alt={p.title + " platasi"} />
          {markers &&
            p.parts.map(([x, y, name], i) => (
              <button
                key={name}
                className="marker"
                style={{ left: x + "%", top: y + "%" }}
                aria-label={name}
                title={name}
                aria-pressed={i === selected}
                onClick={() => select(i)}
              >
                {i + 1}
              </button>
            ))}
        </div>
        <div className="guide-tools">
          {markers && (
            <span>
              <MousePointerClick /> Raqamlarni bosib ko‘ring
            </span>
          )}
          <button className="plain" onClick={() => show(!markers)}>
            {markers ? (
              <>
                <EyeOff />
                Yashirish
              </>
            ) : (
              <>
                <Eye />
                Raqamlarni ko‘rsatish
              </>
            )}
          </button>
        </div>
      </div>
      <figcaption>
        <div aria-live="polite">
          <h3>
            <b>{selected + 1}</b>
            {title}
          </h3>
          <p>{detail}</p>
        </div>
        {p.cover ? (
          <small>{p.credit}</small>
        ) : (
          <small>
            Foto ·{" "}
            <a
              href={"https://commons.wikimedia.org/wiki/File:" + p.source}
              target="_blank"
              rel="noreferrer"
            >
              {p.artist}
            </a>{" "}
            ·{" "}
            <a
              href={
                "https://creativecommons.org/" +
                (p.shareAlike
                  ? "licenses/by-sa/4.0/"
                  : "publicdomain/zero/1.0/")
              }
              target="_blank"
              rel="noreferrer"
            >
              {p.shareAlike ? "CC BY-SA 4.0" : "CC0"}
            </a>
          </small>
        )}
      </figcaption>
    </figure>
  );
}

function Experiment({ id }) {
  const [delay, setDelay] = useState(500);
  const [count, setCount] = useState(0);
  const [raw, setRaw] = useState(46500);
  return (
    <div className="experiment">
      <strong>Virtual mashq</strong>
      {id === "esp32" ? (
        <div className="row">
          <button onClick={() => setCount(count + 1)}>BOOT</button>
          <button onClick={() => setCount(0)}>EN</button>
          <output>Hisob · {count}</output>
        </div>
      ) : id === "arduino" ? (
        <>
          <div className="row">
            <label htmlFor="delay">Kutish vaqti</label>
            <output>{delay} ms</output>
            <i key={delay} style={{ animationDuration: delay * 2 + "ms" }} />
          </div>
          <input
            type="range"
            id="delay"
            min="250"
            max="1500"
            step="250"
            value={delay}
            onChange={(e) => setDelay(+e.target.value)}
          />
          <div>To‘liq sikl · {(2 * delay) / 1000} soniya</div>
        </>
      ) : (
        <>
          <div className="row">
            <label htmlFor="raw">Sensor · {raw}</label>
            <output>{(raw / 1000).toFixed(1)} °C</output>
          </div>
          <input
            type="range"
            id="raw"
            min="30000"
            max="80000"
            step="100"
            value={raw}
            onChange={(e) => setRaw(+e.target.value)}
          />
        </>
      )}
    </div>
  );
}

export function IntroLesson({ p, store, saveProgress, back }) {
  const { index, done } = store.progress[p.id] || { index: 0, done: false };
  const panel = useRef();
  function move(i, finished = false) {
    saveProgress(p.id, { index: i, done: finished });
    requestAnimationFrame(() =>
      panel.current?.scrollIntoView({ block: "start" }),
    );
  }
  return (
    <section className="lesson intro-lesson" style={style(p)}>
      <button className="plain" onClick={back}>
        <ArrowLeft />
        Orqaga
      </button>
      <div className="row">
        <h1>{p.title}</h1>
        <Save p={p} store={store} />
      </div>
      <div className="intro-columns">
        <SensorGuide p={p}>
          <PhotoGuide p={p} />
        </SensorGuide>
        <div className="intro-panel" ref={panel}>
          {done ? (
            <div className="intro-finish">
              <CheckCircle2 />
              <h2>Dars tugallandi!</h2>
              {store.quiz && !p.id.startsWith("p-") && (
                <a className="primary" href={"#lab/" + p.id}>
                  Test ishlash
                </a>
              )}
              <p>{p.project} loyihasining barcha qadamlarini o‘tdingiz.</p>
              <a
                className="primary"
                href="#intro"
                onClick={() => store.go("intro")}
              >
                Kirish darslari <ArrowRight />
              </a>
              <button className="plain" onClick={() => move(0)}>
                <RotateCcw />
                Qayta boshlash
              </button>
            </div>
          ) : (
            <>
              <div className="row intro-overline">
                <span>
                  {index + 1} / {labels.length} · {labels[index]}
                </span>
                <span>
                  <Clock3 />
                  {p.time} daqiqa
                </span>
              </div>
              <div className="intro-steps">
                {labels.map((name, i) => (
                  <button
                    title={name}
                    key={name}
                    aria-label={name}
                    aria-current={index === i ? "step" : undefined}
                    className={index >= i ? "filled" : ""}
                    onClick={() => move(i)}
                  />
                ))}
              </div>
              <div className="intro-content" key={index}>
                {index === 0 && (
                  <>
                    <h2>{p.board} nima?</h2>
                    <p>
                      {p.summary} {p.about}
                    </p>
                    <div className="intro-callout">
                      <strong>
                        <Lightbulb /> {p.project}
                      </strong>
                      <p>{p.goal}</p>
                    </div>
                    <strong>
                      <Package /> Kerakli jihozlar
                    </strong>
                    <p>{p.needs}</p>
                    <Reference p={p} />
                  </>
                )}
                {index === 1 && (
                  <>
                    <h2>Platani ishga tayyorlaymiz</h2>
                    {p.url && (
                      <a
                        className="plain"
                        href={p.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {p.tool} dasturini yuklab olish <ExternalLink />
                      </a>
                    )}
                    <ol>
                      {p.setup.map((step, i) => (
                        <li key={i}>
                          {step}
                          {!i && p.packageUrl && <code>{p.packageUrl}</code>}
                        </li>
                      ))}
                    </ol>
                  </>
                )}
                {index === 2 && (
                  <>
                    <h2>{p.project}</h2>
                    <p>{p.run}</p>
                    <CodeBlock code={p.code} filename={p.filename} />
                    <strong>Kod qanday ishlaydi?</strong>
                    <p>{p.logic}</p>
                  </>
                )}
                {index === 3 && (
                  <>
                    <h2>Natijani tekshiring</h2>
                    <p>{p.test}</p>
                    {p.experiment && <Experiment id={p.experiment} />}
                    <strong>Ishlamasa, nima qilamiz?</strong>
                    <p>{p.fix}</p>
                    <Practice p={p} />
                    {store.quiz && !p.id.startsWith("p-") && (
                      <a className="lesson-quiz" href={"#lab/" + p.id}>
                        Test ishlash
                      </a>
                    )}
                  </>
                )}
              </div>
              <div className="row intro-next">
                <button
                  className="plain"
                  disabled={index === 0}
                  onClick={() => move(index - 1)}
                >
                  <ChevronLeft />
                  Oldingi
                </button>
                {index === labels.length - 1 ? (
                  <button className="primary" onClick={() => move(index, true)}>
                    Tugatish <CheckCircle2 />
                  </button>
                ) : (
                  <button className="primary" onClick={() => move(index + 1)}>
                    Keyingi qadam <ArrowRight />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
