import { styleText } from "node:util";

const ICONS = {
  success: styleText("green", "✔"),
  error: styleText("red", "✖"),
  info: styleText("blue", "ℹ"),
  play: styleText("cyan", "▶"),
  skip: styleText("dim", "○"),
};

export const logger = {
  title: (text) => console.log(`\n${styleText(["cyan", "bold"], "✦ " + text)}`),
  step: (text) => console.log(`${ICONS.play} ${styleText("dim", text)}`),
  success: (text) => console.log(`${ICONS.success} ${styleText("green", text)}`),
  error: (text) => console.log(`${ICONS.error} ${styleText(["red", "bold"], text)}`),
  info: (text) => console.log(`${ICONS.info} ${styleText("blue", text)}`),
  skip: (text) => console.log(`${ICONS.skip} ${styleText("dim", text)}`),
  dim: (text) => console.log(styleText("dim", text)),
  empty: () => console.log(""),
};
