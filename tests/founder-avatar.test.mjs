import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

test("founder photo is not shown or published", async () => {
  const html = await readFile(new URL("../src/index.html", import.meta.url), "utf8");
  assert.doesNotMatch(html, /founder-ahmed-(dark|light)\.png/, "page must not reference the founder portrait");
  assert.doesNotMatch(html, /v13-founder-avatar/, "contact link must not render the avatar figure");
  for (const name of ["founder-ahmed-dark.png", "founder-ahmed-light.png"]) {
    await assert.rejects(access(new URL(`../public/assets/${name}`, import.meta.url)), `${name} must not be deployed`);
  }
});
