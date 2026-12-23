export const roles = {
  student: "O‘quvchi",
  teacher: "O‘qituvchi",
  editor: "Muharrir",
  seller: "Sotuvchi",
  admin: "Administrator",
};
export function lessonText(p) {
  const entries = [];
  for (const key of [
    "title",
    "board",
    "desc",
    "safety",
    "setup",
    "project",
    "summary",
    "about",
    "goal",
    "needs",
    "tool",
    "run",
    "logic",
    "test",
    "fix",
    "steps",
    "wires",
    "parts",
  ]) {
    const v = p[key];
    if (typeof v === "string" && v) entries.push([key, v]);
    else if (Array.isArray(v))
      v.forEach((row, i) => {
        if (typeof row === "string") entries.push([key + "." + i, row]);
        else
          row.forEach((value, j) => {
            if (
              typeof value === "string" &&
              value &&
              !(j === 0 && ["steps", "parts"].includes(key))
            )
              entries.push([[key, i, j].join("."), value]);
          });
      });
  }
  return entries;
}
export function localizedLesson(p, language) {
  const fields = p.translations?.[language];
  if (!fields) return p;
  const copy = structuredClone(p);
  for (const [key] of lessonText(p))
    if (fields[key]) {
      const path = key.split("."),
        last = path.pop();
      path.reduce((obj, k) => obj[k], copy)[last] = fields[key];
    }
  return copy;
}
export async function optimize(file) {
  if (!/image\/(png|jpeg|webp)/.test(file.type)) return file;
  const bitmap = await createImageBitmap(file);
  try {
    const ratio = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    canvas
      .getContext("2d")
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.85),
    );
    if (
      !blob ||
      blob.type !== "image/webp" ||
      (ratio === 1 && blob.size >= file.size)
    )
      return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", {
      type: blob.type,
    });
  } finally {
    bitmap.close();
  }
}
