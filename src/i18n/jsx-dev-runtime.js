import * as runtime from "react/jsx-dev-runtime";
import { localized } from "./translate";
export { Fragment } from "react/jsx-dev-runtime";
export const jsxDEV = (type, props, ...rest) =>
  runtime.jsxDEV(type, localized(type, props), ...rest);
