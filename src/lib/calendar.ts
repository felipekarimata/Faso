import { WINDOWS, SEASONS, type SeasonKey } from "@/content/calendar";

export const SITE_TZ = "America/Sao_Paulo";

/** "MM-DD" de uma data, num fuso. */
export function monthDay(date: Date, tz = SITE_TZ): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, month: "2-digit", day: "2-digit" }).formatToParts(date);
  const m = parts.find((p) => p.type === "month")!.value;
  const d = parts.find((p) => p.type === "day")!.value;
  return `${m}-${d}`;
}

/** Ano civil de uma data, num fuso. */
export function yearIn(date: Date, tz = SITE_TZ): number {
  return Number(new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric" }).format(date));
}

export function windowIndex(md: string): number {
  let idx = WINDOWS.length - 1; // antes de 01-01 não existe; o fallback é a última janela do ano anterior
  for (let i = 0; i < WINDOWS.length; i++) if (WINDOWS[i]![0] <= md) idx = i;
  return idx;
}

export function windowOf(slug: string) {
  const i = WINDOWS.findIndex((w) => w[1] === slug);
  if (i < 0) return null;
  const start = WINDOWS[i]![0];
  const next = WINDOWS[(i + 1) % WINDOWS.length]![0];
  return { index: i, start, end: dayBefore(next) };
}

export function dayBefore(md: string): string {
  const [m, d] = md.split("-").map(Number) as [number, number];
  const dt = new Date(Date.UTC(2027, m - 1, d - 1)); // 2027: ano não bissexto, referência estável
  return `${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

export function seasonOf(md: string): SeasonKey {
  if (md >= "12-21" || md < "03-21") return "verao";
  if (md < "06-21") return "outono";
  if (md < "09-23") return "inverno";
  return "primavera";
}

export function seasonInfo(key: SeasonKey) {
  return SEASONS.find((s) => s.key === key)!;
}

/**
 * Destino do dia. Se o destino da janela ainda não tem mídia, usa o mais
 * próximo no calendário que tenha (primeiro o seguinte, depois o anterior).
 */
export function destinationOfDay(date: Date, hasMedia: (slug: string) => boolean, tz = SITE_TZ) {
  const i = windowIndex(monthDay(date, tz));
  const planned = WINDOWS[i]![1];
  if (hasMedia(planned)) return { slug: planned, planned, fallback: false };
  for (let k = 1; k < WINDOWS.length; k++) {
    for (const j of [i + k, i - k]) {
      const s = WINDOWS[((j % WINDOWS.length) + WINDOWS.length) % WINDOWS.length]![1];
      if (hasMedia(s)) return { slug: s, planned, fallback: true };
    }
  }
  return { slug: planned, planned, fallback: false };
}

/** Dias inteiros entre a data (no fuso) e a próxima ocorrência de MM-DD. */
export function daysUntil(md: string, date: Date, tz = SITE_TZ): number {
  const y = yearIn(date, tz);
  const [cm, cd] = monthDay(date, tz).split("-").map(Number) as [number, number];
  const [m, d] = md.split("-").map(Number) as [number, number];
  const base = Date.UTC(y, cm - 1, cd);
  let target = Date.UTC(y, m - 1, d);
  if (target <= base) target = Date.UTC(y + 1, m - 1, d);
  return Math.round((target - base) / 864e5);
}

export function nextWindow(date: Date, tz = SITE_TZ) {
  const i = windowIndex(monthDay(date, tz));
  const [start, slug] = WINDOWS[(i + 1) % WINDOWS.length]!;
  return { slug, start, days: daysUntil(start, date, tz) };
}

/** Os seis da estação: quatro internacionais cuja janela começa na estação (com mídia primeiro) e os dois do Brasil. */
export function sixForSeason(key: SeasonKey, hasMedia: (slug: string) => boolean): string[] {
  const inSeason = WINDOWS.filter(([start]) => seasonOf(start) === key).map(([, s]) => s);
  const ranked = [...inSeason].sort((a, b) => Number(hasMedia(b)) - Number(hasMedia(a)));
  const four = ranked.slice(0, 4).sort((a, b) => inSeason.indexOf(a) - inSeason.indexOf(b));
  return [...four, ...seasonInfo(key).brasil];
}

/** Posição (0..1) de MM-DD ao longo do ano, para o anel do calendário. */
export function yearFraction(md: string): number {
  const [m, d] = md.split("-").map(Number) as [number, number];
  return (Date.UTC(2027, m - 1, d) - Date.UTC(2027, 0, 1)) / (365 * 864e5);
}
