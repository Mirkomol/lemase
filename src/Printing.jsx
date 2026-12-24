/** @jsxImportSource ./i18n */
import { t } from "./i18n/translate";
import React, { useState, useRef, useEffect, Suspense, lazy } from "react";
import {
  Printer,
  Box,
  Download,
  X,
  ExternalLink,
  ChevronRight,
  Move3d,
  FileArchive,
  Info,
} from "lucide-react";
import { labs, devices } from "./workshops";
import kits from "./prints.json";
import "./printing.css";

const STLPreview = lazy(() => import("./STLPreview"));
const archive = (id) =>
  window.lemasePrints?.[id + ".zip"] ?? "./prints/" + id + ".zip";
const poster = (id) =>
  window.lemasePrints?.[id + ".webp"] ?? "./prints/" + id + ".webp";
const lengthText = ({ files, bytes }) =>
  files.length + " " + t("ta STL") + " · " + Math.ceil(bytes / 1024) + " KB";

export function PrintLink({ p, open, compact = false }) {
  const kit = kits[p.template || p.id],
    device = devices[p.template || p.id];
  if (p.print)
    return (
      <a
        className={compact ? "print-mini" : "print-link"}
        href={p.print}
        download={(p.template || p.id) + "." + p.print.split(".").pop()}
      >
        <Download />
        {p.print.endsWith(".zip") ? "ZIP" : "STL"}
        {!compact && " yuklash"}
      </a>
    );
  if (labs[p.template || p.id] && !p.hideKit && !p.glb)
    return (
      <a
        className={compact ? "print-mini" : "print-link"}
        href={"./prints/" + (device?.id || "bench") + ".stl"}
        download={"Lemase-" + (device?.id || "bench") + "-M3.stl"}
      >
        <Download />
        {compact
          ? "STL"
          : "STL · " +
            (device ? [...device.size, 4] : [150, 80, 3]).join(" × ") +
            " mm · 4 × Ø3.4 mm"}
      </a>
    );
  if (!kit || p.hideKit) return null;
  if (compact)
    return (
      <button
        className="print-mini"
        title={t(kit.title) + " · " + t("3D chop etish")}
        aria-label={t(p.title) + " · " + t("STL fayllari")}
        onClick={() => open(p)}
      >
        <Printer />
        STL
      </button>
    );
  return (
    <>
      <button className="print-link" onClick={() => open(p)}>
        <img src={poster(p.template || p.id)} alt="" />
        <span>
          <strong>{kit.title}</strong>
          <small>{lengthText(kit)}</small>
        </span>
        <span className="print-action">
          <Printer />
          3D chop etish
          <ChevronRight />
        </span>
      </button>
      <details className="guide">
        <summary>STL mosligi</summary>
        <strong>Muqobil to‘plam · 3D maketdan farq qiladi</strong>
        <p>{kit.info}</p>
        <p>{kit.tip}</p>
      </details>
    </>
  );
}

function PrintFiles({ kit, p }) {
  const [index, select] = useState(0),
    [bundle, setBundle] = useState(null),
    [failed, error] = useState(false);
  const file = kit.files[index] || { label: "STL", size: [] };
  const url = archive(p.template || p.id);
  useEffect(() => {
    const abort = new AbortController();
    async function read() {
      try {
        const [res, { unzipSync }] = await Promise.all([
          fetch(url, { signal: abort.signal }),
          import("three/addons/libs/fflate.module.js"),
        ]);
        if (!res.ok) throw Error();
        const data = unzipSync(new Uint8Array(await res.arrayBuffer()));
        if (!kit.files.every((f) => data[f.name])) throw Error();
        setBundle(data);
      } catch {
        if (!abort.signal.aborted) error(true);
      }
    }
    read();
    return () => abort.abort();
  }, [url, kit]);
  const [individual, setIndividual] = useState(null);
  useEffect(() => {
    if (!bundle || index < 0) return;
    const blob = new Blob([bundle[file.name]], { type: "model/stl" });
    const link = URL.createObjectURL(blob);
    setIndividual({ file, link });
    return () => URL.revokeObjectURL(link);
  }, [bundle, file]);
  const fallback = (
    <img className="poster" src={poster(p.template || p.id)} alt={kit.title} />
  );
  return (
    <>
      <div className="print-grid">
        <div className="print-left">
          <div className="print-stage">
            {bundle ? (
              <Suspense fallback={fallback}>
                <STLPreview
                  bytes={
                    index < 0
                      ? kit.files.map((f) => bundle[f.name])
                      : bundle[file.name]
                  }
                  fallback={index === 0 ? fallback : null}
                />
              </Suspense>
            ) : (
              fallback
            )}
            <span className="move-note">
              <Move3d />{" "}
              {failed
                ? "STL ochilmadi"
                : bundle
                  ? "Aylantirish uchun suring"
                  : "Yuklanmoqda…"}
            </span>
          </div>
          <div className="print-size">
            <span>
              <strong>{file.label}</strong>
              <small>
                {index < 0 ? "Bir xil masshtab" : file.size.join(" × ") + " mm"}
              </small>
            </span>
            {individual?.file === file && (
              <a
                className="single-download"
                href={individual.link}
                title={file.name + " faylini yuklash"}
                download={file.name}
              >
                <Download />
                STL
              </a>
            )}
          </div>
        </div>
        <div className="print-right">
          <div className="kit-heading">
            <h3>{kit.title}</h3>
            <span>{kit.files.length} ta STL</span>
          </div>
          <strong>Muqobil to‘plam · 3D maketdan farq qiladi</strong>
          <p>{kit.info}</p>
          <div className="print-list" aria-label="STL fayllari">
            {kit.files.length > 1 && (
              <button
                className="all-stl"
                aria-pressed={index === -1}
                onClick={() => select(-1)}
              >
                <Box />
                Barcha detallar
              </button>
            )}
            {kit.files.map((item, i) => (
              <button
                key={item.name}
                aria-pressed={index === i}
                onClick={() => select(i)}
              >
                <Box />
                <span>{item.label}</span>
                <ChevronRight />
              </button>
            ))}
          </div>
          <a
            className="primary kit-download"
            download={"Lemase-" + (p.template || p.id) + ".zip"}
            href={url}
          >
            <FileArchive />
            ZIP yuklash · {Math.ceil(kit.bytes / 1024)} KB
          </a>
        </div>
      </div>
      <div className="print-advice">
        <Info />
        <p>
          {kit.tip} Faylni slicer dasturida 100% masshtabda oching. Chop
          etishdan avval jihozlar va stol o‘lchamini tekshiring.
        </p>
      </div>
      <div className="credits">
        <span>
          {kit.author} · {kit.license}
        </span>
        <a href={kit.source} target="_blank" rel="noopener noreferrer">
          Asl loyiha
          <ExternalLink />
        </a>
      </div>
      <small className="license-note">
        Joylashuv chop etish uchun moslandi.{" "}
        {(p.template || p.id) === "tank"
          ? "Chap yo‘naltirgich yuzalari yo‘nalishi tuzatildi. "
          : (p.template || p.id) === "bot"
            ? "Tishli g‘ildirakdagi ortiqcha yuzalar olib tashlandi. "
            : ""}
        Litsenziya va manba ZIP ichida. Lemase’da jismoniy chop sinovi
        o‘tkazilmagan.
      </small>
    </>
  );
}
export function PrintDialog({ p, close }) {
  const ref = useRef();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="print-dialog"
      aria-labelledby="print-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="row">
        <div className="print-head">
          <Printer />
          <h2 id="print-title">3D chop etish</h2>
        </div>
        <button className="icon" onClick={close} aria-label="Yopish">
          <X />
        </button>
      </div>
      <PrintFiles p={p} kit={kits[p.template || p.id]} />
    </dialog>
  );
}
