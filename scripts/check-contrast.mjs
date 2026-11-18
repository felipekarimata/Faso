#!/usr/bin/env node
/* Valida o contraste WCAG AA dos pares de cor usados no site. Texto normal: 4.5; texto grande (24px+): 3. */
const C = {
  sand50: "#eeece3", sand100: "#e6e3d6", sage300: "#b9c098", olive700: "#43542c", olive900: "#2c3a1c",
  olive950: "#1e2614", earth800: "#321f16", earth950: "#24140d", sky400: "#849cc1", white: "#ffffff", chat: "#ece5d8",
};
const mix = (fg, bg, a) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [f, b] = [p(fg), p(bg)];
  return "#" + f.map((v, i) => Math.round(v * a + b[i] * (1 - a)).toString(16).padStart(2, "0")).join("");
};
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

const PAIRS = [
  ["Títulos e botões de contorno", C.olive700, C.sand50, false],
  ["Texto corrido", C.earth800, C.sand50, false],
  ["ink-muted (marrom 72%) no creme", mix(C.earth800, C.sand50, 0.72), C.sand50, false],
  ["Botão cheio", C.sand50, C.olive700, false],
  ["Texto creme no verde profundo", C.sand50, C.olive900, false],
  ["Verde claro no verde profundo (só texto grande)", C.sage300, C.olive900, true],
  ["Texto creme no marrom", C.sand50, C.earth800, false],
  ["Balão da solução", C.olive950, C.sage300, false],
  ["Balão do imprevisto", C.earth800, C.white, false],
  ["Cabeçalho do chat", C.sand50, C.olive700, false],
  ["Rótulo creme 68% sobre scrim marrom 82%", mix(C.sand50, C.earth800, 0.68), C.earth800, false],
  ["Creme sobre scrim marrom (foto)", C.sand50, mix(C.earth800, "#808080", 0.7), false],
  ["Botão do WhatsApp", C.olive700, C.sand50, false],
  ["Cartão de embarque", C.olive700, "#efebe0", false],
];

let fail = 0;
for (const [name, fg, bg, large] of PAIRS) {
  const r = ratio(fg, bg);
  const need = large ? 3 : 4.5;
  const ok = r >= need;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${r.toFixed(2).padStart(5)}:1 (mín. ${need})  ${name}  ${fg} / ${bg}`);
}
if (fail) {
  console.error(`\n${fail} par(es) abaixo do AA.`);
  process.exit(1);
}
console.log("\nTodos os pares passam no WCAG AA.");
