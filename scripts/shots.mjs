// Section screenshots. Uses reduced-motion (disables Lenis) so native
// scrollIntoView is reliable for QA of layout + imagery.
import { chromium } from "playwright";
import fs from "node:fs";

const OUT = "verification";
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run(width, height, prefix) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await sleep(1500);
  await page.screenshot({ path: `${OUT}/${prefix}-hero.png` });

  for (const sel of ["#services", "#before-after", "#service-area", "#reviews", "#quote"]) {
    await page.evaluate((s) => {
      const el = document.querySelector(s);
      if (el) el.scrollIntoView({ behavior: "instant", block: "start" });
    }, sel);
    await sleep(700);
    await page.screenshot({ path: `${OUT}/${prefix}-${sel.replace("#", "")}.png` });
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await sleep(700);
  await page.screenshot({ path: `${OUT}/${prefix}-footer.png` });
  await ctx.close();
}

const browser = await chromium.launch();
await run(1440, 900, "D");
await run(390, 844, "M");
await browser.close();
console.log("shots done");
