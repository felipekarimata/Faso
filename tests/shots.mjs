/* Capturas de cada cena (desktop 1440x900 e celular 390x844). Uso: node tests/shots.mjs [url] [outdir] [desktop|mobile|both] */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const URL = process.argv[2] ?? "http://localhost:3100/pt";
const OUT = process.argv[3] ?? "shots";
const WHICH = process.argv[4] ?? "both";
await mkdir(OUT, { recursive: true });
const hasChrome = (await import("node:fs")).existsSync("/Applications/Google Chrome.app");
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required", "--enable-unsafe-swiftshader"] });
const errors = [];
async function run(name, viewport, mobile) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errors.push(`[${name}] ${m.type()}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`[${name}] pageerror: ${e.message}`));
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/${name}-00-preloader.png` });
  const btn = page.getByRole("button", { name: /silêncio|silence/i });
  await btn.waitFor({ state: "visible", timeout: 15000 });
  await page.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => /silêncio|silence/i.test(b.textContent) && !b.disabled), null, { timeout: 15000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${name}-01-preloader-ready.png` });
  await btn.click();
  await page.waitForTimeout(3600);
  await page.screenshot({ path: `${OUT}/${name}-02-casa.png` });
  const H = await page.evaluate(() => window.innerHeight);
  // posições de cada cena (pin-spacer quando houver)
  const ids = ["casa", "chegada", "experiencias", "carta", "quem", "tudo", "como", "cuidado", "mundo", "convite"];
  const tops = await page.evaluate((ids) => ids.map((id) => {
    const el = document.getElementById(id);
    const sp = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
    return { id, top: sp.getBoundingClientRect().top + scrollY, h: sp.offsetHeight };
  }), ids);
  const go = async (y, label, wait = 1700) => {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(wait);
    await page.screenshot({ path: `${OUT}/${name}-${label}.png` });
  };
  const casa = tops[0];
  await go(casa.top + (casa.h - H) * 0.28, "03-casa-q");
  await go(casa.top + (casa.h - H) * 0.55, "04-casa-abrindo");
  await go(casa.top + (casa.h - H) * 0.8, "05-casa-travessia");
  let i = 6;
  for (const t of tops.slice(1)) {
    const pinned = t.h > H * 1.6;
    await go(t.top + 2, `${String(i++).padStart(2, "0")}-${t.id}`);
    if (pinned) await go(t.top + (t.h - H) * 0.6, `${String(i++).padStart(2, "0")}-${t.id}-meio`);
    else if (t.h > H * 1.1) await go(t.top + t.h - H, `${String(i++).padStart(2, "0")}-${t.id}-fim`);
  }
  await go(1e6, `${String(i++).padStart(2, "0")}-rodape`);
  await ctx.close();
}
if (WHICH !== "mobile") await run("d", { width: 1440, height: 900 }, false);
if (WHICH !== "desktop") await run("m", { width: 390, height: 844 }, true);
await browser.close();
console.log(errors.length ? errors.join("\n") : "sem erros no console");
