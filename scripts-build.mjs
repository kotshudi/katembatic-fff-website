import { readFileSync, writeFileSync } from "node:fs";
import { renderContent } from "./src/render.js";
import { validateContent } from "./src/validation.js";
const content = validateContent(
  JSON.parse(readFileSync("src/prepared-content.json", "utf8")),
);
const html = readFileSync("index.html", "utf8").replace(
  /<main id="main-content" tabindex="-1">[\s\S]*?<\/main>/,
  `<main id="main-content" tabindex="-1">${renderContent(content)}</main>`,
);
writeFileSync("index.html", html);
