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

test("name story and principles are real markup, and the name is told once", async () => {
  const html = await read("../src/index.html");
  assert.match(html, /<section class="sx-story" id="name"/);
  assert.match(html, /<section class="v13-section sx-principles" id="principles"/);
  assert.equal(html.match(/Behind the name/g).length, 1, "the name story replaces the old About card");
});

test("footer links contact and legal pages that exist", async () => {
  const html = await read("../src/index.html");
  const footer = html.slice(html.indexOf('<footer class="sx-footer"'), html.indexOf("</footer>"));
  assert.match(footer, /href="mailto:hello@sardio\.dev"/);
  for (const page of ["terms", "privacy"]) {
    assert.match(footer, new RegExp(`href="/${page}\\.html"`));
    await access(new URL(`../public/${page}.html`, import.meta.url));
  }
  assert.match(footer, /id="v13Year"/, "main.js keeps the year current");
});

test("positioning copy: a studio, no single-tool or developer-tool claims", async () => {
  const html = await read("../src/index.html");
  assert.doesNotMatch(html, /first tool for developer workflows|developer-workflow tool|one tool, one job/i);
});

test("story colours are never baked in by animation (theme switch safe)", async () => {
  const js = await read("../src/motion.js");
  assert.doesNotMatch(js, /fill:\s*'var\(--surface\)'/);
  assert.match(js, /\.sx-cut/);
});

test("lamp exposes an aim hook that stays inside its swing limits", async () => {
  const js = await read("../src/main.js");
  assert.match(js, /window\.SardioLamp\?\.aim/);
  assert.match(js, /clamp\(aim, swingMin, swingMax\)/);
});
