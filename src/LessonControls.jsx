/** @jsxImportSource ./i18n */
import React, { useState } from "react";
import { Bookmark, Download, Copy } from "lucide-react";
export function Save({ p, store }) {
  const saved = store.saved.includes(p.id);
  return (
    <button
      className={"save icon " + (saved ? "chosen" : "")}
      title={saved ? "Saqlanganlardan olib tashlash" : "Saqlash"}
      aria-pressed={saved}
      onClick={() => store.toggle(p.id)}
    >
      <Bookmark fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
export function CodeBlock({ filename, code }) {
  const [copied, set] = useState("Nusxalash");
  return (
    <>
      <div className="codebar">
        <a
          href={"data:text/plain;charset=utf-8," + encodeURIComponent(code)}
          download={filename}
        >
          <Download /> Yuklash
        </a>
        <button
          className="plain"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              set("Nusxalandi");
            } catch {
              set("Kodni qo‘lda belgilang");
            }
          }}
        >
          <Copy />
          {copied}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </>
  );
}
