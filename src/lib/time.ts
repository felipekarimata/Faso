export type Locale = "pt" | "en";

/** Hora local num fuso IANA: texto formatado e hora (0..23). */
export function localTime(tz: string, locale: Locale, now = new Date()): { text: string; hour: number } {
  try {
    const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: tz }).format(now));
    if (locale === "pt") {
      const p = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz }).formatToParts(now);
      return { text: `${p.find((x) => x.type === "hour")!.value}h${p.find((x) => x.type === "minute")!.value}`, hour };
    }
    const text = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(now).toLowerCase();
    return { text, hour };
  } catch {
    return { text: "", hour: 12 };
  }
}

export type DayPhase = "manha" | "tarde" | "noite";
export function dayPhase(hour: number): DayPhase {
  if (hour >= 6 && hour < 12) return "manha";
  if (hour >= 12 && hour < 18) return "tarde";
  return "noite";
}

export function formatDay(md: string, locale: Locale): string {
  const [m, d] = md.split("-").map(Number) as [number, number];
  return new Intl.DateTimeFormat(locale === "pt" ? "pt-BR" : "en-US", { day: "numeric", month: "short", timeZone: "UTC" })
    .format(new Date(Date.UTC(2027, m - 1, d)))
    .replace(".", "")
    .replace(" de ", " ");
}
