import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("waitlist stores sign-ups instead of opening an email draft", async () => {
  const js = await read("../src/main.js");
  const handler = js.slice(js.indexOf("function handleWaitlistSubmit"), js.indexOf("form?.addEventListener('submit'"));
  assert.match(js, /WAITLIST_ENDPOINT = 'https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/formResponse'/);
  assert.match(js, /WAITLIST_EMAIL_FIELD = 'entry\.\d+'/);
  assert.match(handler, /fetch\(WAITLIST_ENDPOINT/, "submit should post to the stored-list endpoint");
  assert.doesNotMatch(handler, /window\.location\.href\s*=\s*`mailto:/, "submit must not hand off to the mail app");
});

test("waitlist form tells people where their email is stored", async () => {
  const html = await read("../src/index.html");
  const form = html.slice(html.indexOf('id="waitlistForm"'), html.indexOf("</form>", html.indexOf('id="waitlistForm"')));
  assert.match(form, /name="email"[^>]*required/);
  assert.match(form, /name="company"/, "honeypot field should be present");
  assert.match(form, /store your email address with Google Forms/);
});
