"use client";

import type { Locale } from "@/lib/time";
import s from "./DemoClock.module.css";

const MONTHS = {
  pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

/**
 * Só no modo demonstração (?demo ou ?data=…): um seletor discreto para mostrar ao cliente
 * como o site muda ao longo do ano. Cada mês recarrega a página no dia 15 daquele mês.
 */
export default function DemoClock({ now, locale }: { now: Date; locale: Locale }) {
  const m = now.getMonth();
  const go = (v: string) => location.assign(`/${locale}?data=${v}`);
  const day = `${now.getDate()} ${MONTHS[locale][m]}`;
  return (
    <div className={s.demo} role="group" aria-label={locale === "pt" ? "Simular outra data" : "Simulate another date"}>
      <span className={s.now} suppressHydrationWarning>
        {locale === "pt" ? "Simulando" : "Simulating"} <b>{day}</b>
      </span>
      <div className={s.months}>
        {MONTHS[locale].map((name, i) => (
          <button key={name} className={i === m ? s.on : ""} onClick={() => go(`${now.getFullYear()}-${String(i + 1).padStart(2, "0")}-15`)} aria-pressed={i === m}>
            {name}
          </button>
        ))}
      </div>
      <button className={s.today} onClick={() => go("hoje")}>
        {locale === "pt" ? "Hoje" : "Today"}
      </button>
    </div>
  );
}
