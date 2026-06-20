// Captures desktop and mobile screenshots of the running dev server into
// docs/screenshots. Run the app first (npm run dev), then: node scripts/shots.mjs
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "..", "docs", "screenshots");
const URL = process.env.SHOT_URL ?? "http://localhost:5173";
mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fresh(page) {
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  await sleep(600); // fonts + entry animation
}

async function preset(page, name) {
  await page.getByRole("button", { name, exact: true }).click();
  await sleep(300);
}

async function run() {
  const browser = await chromium.launch();

  // ---------- desktop ----------
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 1024 },
    deviceScaleFactor: 2,
  });
  const dp = desktop.newPage ? await desktop.newPage() : null;
  const d = dp ?? (await desktop.newPage());

  await fresh(d);
  await preset(d, "What to eat");
  await d.screenshot({ path: `${OUT}/desktop-setup.png` });

  // live one by one
  const rollOnce = d.getByRole("button", { name: "roll once", exact: true });
  for (let i = 0; i < 14; i++) {
    await rollOnce.click();
    await sleep(120);
  }
  await sleep(800);
  await d.screenshot({ path: `${OUT}/desktop-live.png` });

  // complete with a target
  await d.getByRole("button", { name: "500", exact: true }).click(); // target 500
  await d.getByRole("button", { name: "x500", exact: true }).click(); // batch 500
  await d.getByRole("button", { name: /^roll x/i }).click();
  await sleep(2600);
  await d.screenshot({ path: `${OUT}/desktop-result.png` });
  await d.screenshot({ path: `${OUT}/desktop-result-full.png`, fullPage: true });

  await desktop.close();

  // ---------- mobile ----------
  const mobile = await browser.newContext({
    viewport: { width: 402, height: 874 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  const m = await mobile.newPage();

  await fresh(m);
  await preset(m, "What to eat");
  await m.screenshot({ path: `${OUT}/mobile-setup.png` });

  await m.getByRole("button", { name: "200", exact: true }).click().catch(() => {});
  await m.getByRole("button", { name: "100", exact: true }).click(); // target 100
  await m.getByRole("button", { name: "x100", exact: true }).click();
  await m.getByRole("button", { name: /^roll x/i }).click();
  await sleep(2600);
  await m.screenshot({ path: `${OUT}/mobile-result.png`, fullPage: true });

  await mobile.close();
  await browser.close();
  console.log("Screenshots written to", OUT);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
