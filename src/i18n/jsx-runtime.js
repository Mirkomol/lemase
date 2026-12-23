import * as runtime from "react/jsx-runtime";
import { localized } from "./translate";
export { Fragment } from "react/jsx-runtime";
export const jsx = (type, props, key) =>
  runtime.jsx(type, localized(type, props), key);
export const jsxs = (type, props, key) =>
  runtime.jsxs(type, localized(type, props), key);
