import "@testing-library/jest-dom";
import { TextDecoder, TextEncoder } from "util";

if (typeof global.TextEncoder === "undefined") {
  Object.defineProperty(global, "TextEncoder", { value: TextEncoder });
}

if (typeof global.TextDecoder === "undefined") {
  Object.defineProperty(global, "TextDecoder", { value: TextDecoder });
}
