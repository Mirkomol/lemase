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
  const kit = kits[p.template || p.id];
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
  );
}

function PrintFiles({ kit, p }) {
  const [index, select] = useState(0),
    [bundle, setBundle] = useState(null),
    [failed, error] = useState(false);
  const file = kit.files[index];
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
    if (!bundle) return;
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
                  bytes={bundle[file.name]}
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
              <small>{file.size.join(" × ")} mm</small>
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
          <p>{kit.info}</p>
          <div className="print-list" aria-label="STL fayllari">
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
