import { workshops } from "./workshops.js";
export const assets = {
  ...Object.fromEntries(workshops.map((p) => [p.id, p.photos])),
  car: ["four.webp", "3777-00", "wheel.webp", "uno", "3942-00", "pack.webp"],
  arm: ["realarm.webp", "1143-08", "1143-08", "169-06", "esp32", "pwr5.webp"],
  tank: ["track3.webp", "3777-00", "wheels.webp", "pi", "3099-04", "usbc.webp"],
  bot: ["pisloth.webp", "169-06", "nano.webp", "301-00", "power5.webp"],
  weather: ["case.webp", "326-04", "dht22-module", "esp32", "usb.webp"],
  drone: [
    "frame21.webp",
    "motors.webp",
    "stack.webp",
    "esp32",
    "micro.webp",
    "realbat.webp",
    "prop.webp",
  ],
  radar: ["pan2.webp", "uno", "169-06", "3942-00", "power3.webp"],
  light: ["64-06", "nano.webp", "297-00", "2739-00", "298-00", "592-01"],
};
