import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("motion libraries are self-hosted and deferred (no CDN, no render blocking)", async () => {
  const html = await read("../src/index.html");
  for (const lib of ["gsap.min.js", "ScrollTrigger.min.js", "SplitText.min.js", "lenis.min.js"]) {
    assert.match(html, new RegExp(`<script src="assets/vendor/${lib.replace(".", "\\.")}" defer></script>`));
    await access(new URL(`../public/assets/vendor/${lib}`, import.meta.url));
  }
  assert.match(html, /<script src="assets\/motion\.js" defer><\/script>/);
  assert.doesNotMatch(html, /cdn\.jsdelivr|unpkg\.com|cdnjs/);
});

test("motion layer turns itself off for reduced motion", async () => {
  const js = await read("../src/motion.js");
  assert.match(js, /prefers-reduced-motion: reduce/);
  assert.match(js, /if \(reduce\) return;/);
});

test("name story, principles and footer wordmark are real markup, and the name is told once", async () => {
  const html = await read("../src/index.html");
  assert.match(html, /<section class="sx-story" id="name"/);
  assert.match(html, /<section class="v13-section sx-principles" id="principles"/);
  assert.match(html, /class="sx-footmark-svg"/);
  assert.equal(html.match(/Behind the name/g).length, 1, "the name story replaces the old About card");
});

test("lamp exposes an aim hook that stays inside its swing limits", async () => {
  const js = await read("../src/main.js");
  assert.match(js, /window\.SardioLamp\?\.aim/);
  assert.match(js, /clamp\(aim, swingMin, swingMax\)/);
});
