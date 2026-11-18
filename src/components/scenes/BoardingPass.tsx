"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { bg, LOOKS } from "@/lib/bg";
import { sound } from "@/lib/audio";
import { BRAND, waLink } from "@/content/brand";
import { useExperience } from "../ExperienceContext";
import s from "./BoardingPass.module.css";
import { lines } from "../ui/lines";

/** O convite final: a assinatura da FASO, sempre igual, e o botão para começar a conversa. */
export default function BoardingPass() {
  const { t, dest, locale } = useExperience();
  const root = useRef<HTMLElement>(null);
  const name = dest.name[locale];

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      ScrollTrigger.create({ trigger: root.current, start: "top 60%", end: "bottom 40%", onToggle: (st) => st.isActive && bg.setLook(LOOKS.invite) });
      const split = new SplitText(q(`.${s.h}`), { type: "words", wordsClass: "split-word" });
      gsap.from(split.words, { yPercent: 110, stagger: 0.03, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 65%" } });
      gsap.from(q(`.${s.stage} > *`), { autoAlpha: 0, y: 30, stagger: 0.12, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: q(`.${s.stage}`)[0], start: "top 85%" } });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="convite" className={s.scene} data-ink="dark" data-fade aria-labelledby="inv-h">
      <h2 id="inv-h" className={s.h}>{BRAND.signature}</h2>
      <div className={s.stage}>
        <a className={s.cta} href={waLink(t.invite.wa(name))} target="_blank" rel="noopener" onClick={() => sound.chime(659.25)} data-magnetic>
          {t.invite.cta}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </a>
        <p className={`${s.note} t-small`}>{lines(t.invite.note)}</p>
      </div>
    </section>
  );
}
