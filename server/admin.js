import { localBackend } from "./local.js";
const db = localBackend();
if (!process.argv[2] || !db.promote(process.argv[2])) {
  console.error("Avval mahalliy hisob yarating. npm run admin -- email");
  process.exitCode = 1;
} else console.log("Admin huquqi berildi. Sahifani yangilang.");
db.close();
