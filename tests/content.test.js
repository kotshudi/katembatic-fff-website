import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderContent, safeUrl } from "../src/render.js";
import { validateContent } from "../src/validation.js";
const prepared = JSON.parse(
  readFileSync(
    new URL("../src/prepared-content.json", import.meta.url),
    "utf8",
  ),
);
test("authored company content validates and names the co-founder", () => {
  assert.equal(validateContent(prepared), prepared);
  assert.equal(prepared.profile.cofounder, "Moise Diangelo Katemba");
  assert.equal(prepared.projects.length, 12);
});
test("all project details are rendered with a meaningful stage", () => {
  const html = renderContent(prepared);
  for (const p of prepared.projects) {
    assert.ok(html.includes(`id="project-${p.id}"`));
    assert.ok(p.progress.length > 30);
  }
  assert.equal((html.match(/<details>/g) || []).length, 12);
});
test("untrusted text is escaped and dangerous URLs cannot be published", () => {
  const c = structuredClone(prepared);
  c.profile.name = "<script>alert(1)</script>";
  c.projects[0].url = "javascript:alert(1)";
  assert.throws(() => validateContent(c), /HTTPS/);
  assert.equal(safeUrl(c.projects[0].url), "");
  assert.ok(!renderContent(c).includes("<script>"));
});
test("incomplete and duplicate projects are rejected", () => {
  const c = structuredClone(prepared);
  c.projects.push({ ...c.projects[0] });
  assert.throws(() => validateContent(c), /unique/);
  c.projects.pop();
  c.projects[0].description = "";
  assert.throws(() => validateContent(c), /required/);
});
test("public email must be valid", () => {
  const c = structuredClone(prepared);
  c.profile.email = "not an email";
  assert.throws(() => validateContent(c), /email/);
});
