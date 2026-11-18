/* Fluxos: troca de destino pelo calendário, inglês, link direto. Uso: node tests/flow.mjs [base] [outdir] */
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const BASE = process.argv[2] ?? "http://localhost:3100";
const OUT = process.argv[3] ?? "shots-flow";
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const errors = [];
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
page.on("console", (m) => (m.type() === "error" || (m.type() === "warning" && !m.text().includes("GL Driver"))) && errors.push(m.text()));
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
const enter = async () => {
  await page.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => /silêncio|silence/i.test(b.textContent) && !b.disabled), null, { timeout: 15000 });
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /silêncio|silence/i }).click();
  await page.waitForTimeout(3000);
};
const ok = (cond, msg) => console.log(`${cond ? "✓" : "✗"} ${msg}`);

// 1. home → anel do mundo → Grécia
await page.goto(`${BASE}/pt`, { waitUntil: "networkidle" });
await enter();
const y = await page.evaluate(() => document.getElementById("mundo").getBoundingClientRect().top + scrollY);
await page.evaluate((y) => scrollTo(0, y), y);
await page.waitForTimeout(2500);
await page.getByRole("button", { name: /Santorini e Míconos/ }).first().click();
await page.waitForTimeout(1100);
await page.screenshot({ path: `${OUT}/1-cortina.png` });
await page.waitForTimeout(3500);
await page.screenshot({ path: `${OUT}/2-novo-destino.png` });
ok(page.url().endsWith("/pt/destinos/grecia"), `URL mudou para /pt/destinos/grecia (${page.url()})`);
ok((await page.evaluate(() => scrollY)) < 5, "voltou ao topo, na casa");
ok((await page.locator("#arrival-name").textContent())?.replace(/\u00a0/g, " ") === "Santorini e Míconos", "chegada mostra Santorini e Míconos");
ok((await page.locator("#casa h2").textContent())?.replace(/\u00a0/g, " ") === "Santorini e MíconosGrécia", "casa sugere Santorini e Míconos, com o país (Grécia) ao lado");
// abre a janela pelo botão
await page.evaluate(() => scrollTo(0, innerHeight * 1.6));
await page.waitForTimeout(1800);
await page.getByRole("button", { name: "Abrir a janela", exact: true }).click({ force: true });
await page.waitForTimeout(3500);
await page.screenshot({ path: `${OUT}/3-janela-aberta.png` });
// voltar no navegador
await page.goBack();
await page.waitForTimeout(4000);
ok(!page.url().includes("/destinos/"), `voltar retorna à home (${page.url()})`);

// 2. inglês, link direto
await page.goto(`${BASE}/en/destinos/japao`, { waitUntil: "networkidle" });
await page.waitForTimeout(4500);
await page.screenshot({ path: `${OUT}/4-en-preloader.png` });
ok((await page.locator("#pre-msg").textContent())?.replace(/\u00a0/g, " ").includes("Kyoto and Naoshima"), "inglês: 'the window opens onto Kyoto and Naoshima'");
await enter();
await page.screenshot({ path: `${OUT}/5-en-casa.png` });
const lang = await page.evaluate(() => document.documentElement.lang);
ok(lang === "en", `html lang = ${lang}`);
const ogImg = await page.evaluate(() => document.querySelector('meta[property="og:image"]')?.getAttribute("content"));
ok(!!ogImg, `og:image = ${ogImg}`);
const hreflang = await page.evaluate(() => [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => l.hreflang).join(","));
ok(hreflang.includes("pt-BR") && hreflang.includes("en"), `hreflang: ${hreflang}`);
await browser.close();
console.log(errors.length ? "\nConsole:\n" + [...new Set(errors)].join("\n") : "\nConsole limpo.");
