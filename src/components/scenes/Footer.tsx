"use client";

import { BRAND } from "@/content/brand";
import { useExperience } from "../ExperienceContext";
import { Logo } from "../ui/Mono";
import s from "./Footer.module.css";

export default function Footer() {
  const { t } = useExperience();
  return (
    <footer className={s.footer} data-ink="light">
      <div className={s.top} data-fade>
        <Logo className={s.logo} />
        <p className={`${s.sig} t-lead`}>{BRAND.signature}</p>
      </div>
      <div className={s.cols}>
        <div>
          <p className="t-label">WhatsApp</p>
          <a href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noopener">{BRAND.whatsappLabel}</a>
        </div>
        <div>
          <p className="t-label">{t.footer.phone}</p>
          <a href={`tel:${BRAND.phone}`}>{BRAND.phoneLabel}</a>
        </div>
        <div>
          <p className="t-label">Instagram</p>
          <a href={BRAND.instagram} target="_blank" rel="noopener">{BRAND.instagramLabel}</a>
        </div>
      </div>
      <div className={s.base}>
        <span>© {BRAND.year} {BRAND.name}</span>
        <a href={BRAND.privacy} target="_blank" rel="noopener">{t.footer.privacy}</a>
        <a className={s.credit} href={BRAND.credit} target="_blank" rel="noopener">{t.footer.by}</a>
      </div>
    </footer>
  );
}
