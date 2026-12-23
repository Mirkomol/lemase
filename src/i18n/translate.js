import en from "./en.json";
import ru from "./ru.json";
export const lang = (() => {
  try {
    const l = localStorage.getItem("lemase:lang");
    if (l === "ru" || l === "en") return l;
  } catch {}
  return "uz";
})();
const dictionary = lang === "en" ? en : lang === "ru" ? ru : null;
export function t(value) {
  if (!dictionary || typeof value !== "string" || !value.trim()) return value;
  const key = value.trim();
  if (Object.hasOwn(dictionary, key))
    return value.replace(key, () => dictionary[key]);
  return /\d/.test(value)
    ? value.replace(/\b(soat|daq|qadam|dona)\b/g, (word) => dictionary[word])
    : value;
}
// Only localize visible text, never form values, source code or identifiers.
export function localized(type, props) {
  if (
    props.translate === "no" ||
    !dictionary ||
    typeof type !== "string" ||
    ["code", "pre", "textarea"].includes(type)
  )
    return props;
  const out = { ...props };
  for (const k of ["title", "alt", "aria-label", "placeholder"])
    if (out[k]) out[k] = t(out[k]);
  if (Array.isArray(out.children)) out.children = out.children.map(t);
  else if (typeof out.children === "string") out.children = t(out.children);
  return out;
}
