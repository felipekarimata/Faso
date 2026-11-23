"use client";

import { useState } from "react";
import Link from "next/link";
import { BRAND } from "@/content/brand";
import { DEST_BY_SLUG } from "@/content/destinations";
import { useExperience } from "../ExperienceContext";
import { Logo } from "../ui/Mono";
import s from "./Footer.module.css";

/* Os destinos do site, agrupados por região, na ordem em que se lê um mapa. */
const REGIONS: [number, string[]][] = [
  [0, ["grecia", "italia", "franca", "portugal", "suica", "islandia", "noruega"]],
  [1, ["japao", "indonesia", "emirados"]],
  [2, ["marrocos", "tanzania", "africa-do-sul", "maldivas", "seicheles"]],
  [3, ["eua", "mexico", "peru", "argentina", "polinesia"]],
  [4, ["trancoso", "rio", "foz", "amazonia", "lencois", "pantanal", "noronha", "jericoacoara"]],
];

export default function Footer() {
  const { t, locale } = useExperience();
  const F = t.footer;
  // no celular as regiões vêm fechadas; um toque abre (uma de cada vez)
  const [openR, setOpenR] = useState<number | null>(null);

  return (
    <footer className={s.footer}>
      <div className={s.body} data-ink="light">
        {/* o horizonte do rodapé: o Matterhorn, em Zermatt (Pexels) */}
        <img className={s.bodyImg} src="/media/intro/footer.webp" alt="" loading="lazy" decoding="async" />
        <div className={s.brand} data-fade>
          <Logo className={s.logo} />
          <p className={s.sig}>{BRAND.signature}</p>
        </div>

        <nav className={s.dirs} aria-label={F.destH} data-fade>
          <p className={`${s.dirsH} t-label`}>{F.destH}</p>
          <div className={s.grid}>
            {REGIONS.map(([r, slugs]) => (
              <div key={r} className={s.region} data-open={openR === r || undefined}>
                <h3 className={s.regionH}>
                  <button type="button" aria-expanded={openR === r} aria-controls={`reg-${r}`} onClick={() => setOpenR(openR === r ? null : r)}>
                    {F.regions[r]}
                    <svg className={s.chev} viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" /></svg>
                  </button>
                </h3>
                <ul id={`reg-${r}`}>
                  {slugs.map((slug) => {
                    const d = DEST_BY_SLUG[slug];
                    if (!d) return null;
                    const country = d.region[locale];
                    const place = d.name[locale];
                    // no exterior o país vem primeiro; no Brasil, o lugar
                    const [main, sub] = d.brasil ? [place, country] : [country, place === country ? "" : place];
                    return (
                      <li key={slug}>
                        <Link href={`/${locale}/destinos/${slug}`}>
                          <span>{main}</span>
                          {sub && <small>{sub}</small>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <div className={s.base}>
          <span>© {BRAND.year} {BRAND.name}</span>
          <a href={BRAND.instagram} target="_blank" rel="noopener">Instagram {BRAND.instagramLabel}</a>
          <a href={`tel:${BRAND.phone}`}>{BRAND.phoneLabel}</a>
          <a href={BRAND.privacy} target="_blank" rel="noopener">{F.privacy}</a>
          <a className={s.credit} href={BRAND.credit} target="_blank" rel="noopener">{F.by}</a>
        </div>
      </div>
    </footer>
  );
}
