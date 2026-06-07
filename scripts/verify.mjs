// Headless verification of the Ironclad Roofing site.
// Drives Playwright Chromium directly (the Playwright MCP needs a browser
// extension bridge that isn't available in this environment).
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = "http://localhost:3000";
const OUT = "verification";
fs.mkdirSync(OUT, { recursive: true });

const results = [];
const pass = (name, ok, detail = "") =>
  results.push({ name, ok: !!ok, detail });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function wheelTo(page, totalY, steps = 24) {
  const per = totalY / steps;
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, per);
    await sleep(90);
  }
}

function attachConsole(page, bag) {
  page.on("console", (m) => {
    const t = m.type();
    if (t === "error" || t === "warning") bag.push(`[${t}] ${m.text()}`);
  });
  page.on("pageerror", (e) => bag.push(`[pageerror] ${e.message}`));
}

const browser = await chromium.launch();

// ---------- 1. Desktop run ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const consoleBag = [];
  attachConsole(page, consoleBag);

  await page.goto(BASE, { waitUntil: "networkidle" });

  // Loader plays then reveals hero.
  await sleep(2600);
  const heroHeading = await page.locator("h1").first().innerText().catch(() => "");
  pass("Loader reveals hero", /covered/i.test(heroHeading), heroHeading);

  // Hero storm animates within 3s BEFORE scroll: compare canvas pixels over time.
  const grab = () =>
    page.evaluate(() => {
      const c = document.querySelector("canvas");
      if (!c) return null;
      return c.toDataURL("image/jpeg", 0.3).slice(0, 4000);
    });
  const a = await grab();
  await sleep(1400);
  const b = await grab();
  pass("Hero canvas is animating (pre-scroll)", a && b && a !== b);

  await page.screenshot({ path: `${OUT}/01-hero.png` });

  // Hero subhead/badge actually become visible (regression guard for the
  // gsap.from + inline-opacity:0 bug).
  const subOpacity = await page.evaluate(() => {
    const el = document.querySelector("[data-hero='sub']");
    return el ? parseFloat(getComputedStyle(el).opacity) : -1;
  });
  pass("Hero subhead is visible", subOpacity > 0.5, `opacity ${subOpacity}`);

  // Scroll into the pinned storm section and let the scrub run to the calm.
  await wheelTo(page, 2600, 30);
  await sleep(1200);
  await page.screenshot({ path: `${OUT}/02-storm-calm.png` });
  const statsText = await page.evaluate(() => document.body.innerText);
  pass(
    "Stat count-ups present at calm",
    /Roofs Installed|Years|Warranty|Reviews/i.test(statsText)
  );

  // Continue through services / process.
  await wheelTo(page, 2600, 26);
  await sleep(700);
  await page.screenshot({ path: `${OUT}/03-services.png` });

  // Services cards actually reveal (regression guard).
  const visibleCards = await page.evaluate(() => {
    const cards = [...document.querySelectorAll("#services [data-reveal-item]")];
    return cards.filter((c) => parseFloat(getComputedStyle(c).opacity) > 0.5).length;
  });
  pass("Services cards are revealed", visibleCards > 0, `${visibleCards} visible`);

  // Before/After + drag the slider.
  await wheelTo(page, 2600, 26);
  await sleep(600);
  const range = page.locator('input[type="range"]').first();
  let dragOk = false;
  if (await range.count()) {
    const before = await range.inputValue();
    await range.focus();
    for (let i = 0; i < 20; i++) await page.keyboard.press("ArrowLeft");
    const after = await range.inputValue();
    dragOk = before !== after;
    await page.screenshot({ path: `${OUT}/04-before-after.png` });
  }
  pass("Before/After slider is interactive", dragOk);

  // Reviews + Quote form.
  await wheelTo(page, 3200, 30);
  await sleep(800);
  await page.screenshot({ path: `${OUT}/05-quote.png` });

  // ---- Form: empty submit shows validation errors ----
  await page.evaluate(() =>
    document.querySelector("#quote")?.scrollIntoView({ behavior: "instant", block: "start" })
  );
  await sleep(400);
  const submit = page.getByRole("button", { name: /free inspection/i }).last();
  await submit.click().catch(() => {});
  await sleep(400);
  const errAfterEmpty = await page.locator("p.text-ember").count().catch(() => 0);
  pass("Empty form shows validation errors", errAfterEmpty > 0, `${errAfterEmpty} errors`);

  // ---- Valid submit -> success + /api/quote 200 ----
  let apiStatus = 0;
  page.on("response", (r) => {
    if (r.url().includes("/api/quote")) apiStatus = r.status();
  });
  await page.fill("#fullName", "Dana Carter");
  await page.fill("#phone", "(214) 555-0199");
  await page.fill("#email", "dana@example.com");
  await page.fill("#address", "123 Oak St, Plano");
  await page.selectOption("#service", { index: 1 }).catch(() => {});
  await page.fill("#message", "Hail damage after last week's storm.");
  await submit.click().catch(() => {});
  await page.waitForSelector("text=You're covered", { timeout: 8000 }).catch(() => {});
  const successVisible = await page.locator("text=You're covered").count().catch(() => 0);
  await sleep(600);
  await page.screenshot({ path: `${OUT}/06-success.png` });
  pass("Valid submit shows success state", successVisible > 0);
  pass("/api/quote returned 200", apiStatus === 200, `status ${apiStatus}`);

  // Console cleanliness — assert BEFORE the deliberate negative API probes
  // below (a 422 fetch is logged by the browser as a console error).
  const noise0 = consoleBag.filter(
    (m) => !/Download the React DevTools|Lighthouse|favicon/i.test(m)
  );
  pass(
    "No console errors/warnings during normal use",
    noise0.length === 0,
    noise0.slice(0, 6).join(" | ")
  );

  // ---- API direct checks: invalid (422), honeypot (200 success) ----
  const invalid = await page.evaluate(async () => {
    const r = await fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: "", phone: "", email: "x", address: "", service: "" }),
    });
    return r.status;
  });
  pass("API rejects invalid payload (422)", invalid === 422, `status ${invalid}`);

  const honeypot = await page.evaluate(async () => {
    const r = await fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Bot Bot",
        phone: "5551234567",
        email: "bot@spam.com",
        address: "1 Spam Rd",
        service: "Roof Replacement",
        company: "I am a bot",
      }),
    });
    const j = await r.json();
    return { status: r.status, success: j.success };
  });
  pass(
    "Honeypot path returns success silently (200)",
    honeypot.status === 200 && honeypot.success === true,
    JSON.stringify(honeypot)
  );

  await ctx.close();
}

// ---------- 2. Responsive ----------
for (const [w, h, tag] of [
  [375, 812, "mobile-375"],
  [768, 1024, "tablet-768"],
]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  const bag = [];
  attachConsole(page, bag);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await sleep(2200);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  );
  pass(`No horizontal overflow @ ${w}px`, overflow <= 1, `overflow ${overflow}px`);
  await page.screenshot({ path: `${OUT}/09-${tag}.png` });
  await ctx.close();
}

// ---------- 3. Reduced motion ----------
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  const bag = [];
  attachConsole(page, bag);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await sleep(1500);
  const heroText = await page.locator("h1").first().innerText().catch(() => "");
  pass("Reduced-motion: hero usable", /covered/i.test(heroText), heroText);
  await page.evaluate(() => document.querySelector("#storm")?.scrollIntoView());
  await sleep(800);
  await page.screenshot({ path: `${OUT}/08-reduced-motion.png` });
  const rmErrors = bag.filter((m) => m.startsWith("[pageerror]"));
  pass("Reduced-motion: no pageerrors", rmErrors.length === 0, rmErrors.join(" | "));
  await ctx.close();
}

await browser.close();

// ---------- Report ----------
const passed = results.filter((r) => r.ok).length;
console.log("\n==== VERIFICATION RESULTS ====");
for (const r of results) {
  console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.detail ? "  — " + r.detail : ""}`);
}
console.log(`\n${passed}/${results.length} checks passed`);
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(results, null, 2));
process.exit(passed === results.length ? 0 : 1);
