"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, isReduced } from "@/lib/gsap";
import { bg } from "@/lib/bg";
import { mediaFor, type Photo } from "@/lib/media";
import { DESTINATIONS } from "@/content/destinations";
import { shuffle } from "@/lib/random";
import { useExperience } from "../ExperienceContext";
import Picture from "../ui/Picture";
import s from "./Process.module.css";
import { lines } from "../ui/lines";

/** Fotos de atmosfera: primeiro as do destino aberto, depois as de outros destinos (o mundo, não só um lugar). */
function atmosphere(slug: string): Photo[] {
  const own = mediaFor(slug).photos.filter((p) => p.role !== "hero");
  const others = DESTINATIONS.filter((d) => d.slug !== slug).flatMap((d) => mediaFor(d.slug).photos.filter((p) => p.role === "arch"));
  return [...own.slice(0, 2), ...others];
}

export default function Process() {
  const { t, dest, locale } = useExperience();
  const root = useRef<HTMLElement>(null);
  const base = useMemo(() => atmosphere(dest.slug), [dest.slug]);
  const [pics, setPics] = useState(base.slice(0, 4));
  useEffect(() => setPics([...base.slice(0, 2), ...shuffle(base.slice(2)).slice(0, 2)]), [base]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const reduced = isReduced();
      ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", onToggle: (st) => bg.setCovered(st.isActive) });
      const split = new SplitText(q(`.${s.h}`), { type: "words", wordsClass: "split-word" });
      gsap.fromTo(split.words, { yPercent: 110 }, { yPercent: 0, stagger: 0.05, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 75%" } });
      const tl = gsap.timeline({ scrollTrigger: { trigger: q(`.${s.steps}`)[0], start: "top 80%" } });
      tl.fromTo(q(`.${s.line}`), { scaleX: 0 }, { scaleX: 1, duration: reduced ? 0.01 : 1.8, ease: "expo.inOut" }, 0)
        .fromTo(q(`.${s.arch}`), { clipPath: "inset(100% 0% 0% 0% round 999px 999px 0 0)" }, { clipPath: "inset(0% 0% 0% 0% round 999px 999px 0 0)", duration: reduced ? 0.01 : 1.3, stagger: 0.14, ease: "expo.inOut" }, 0.1)
        .fromTo(q(`.${s.arch} img`), { scale: 1.25 }, { scale: 1, duration: 1.8, stagger: 0.14, ease: "expo.out" }, 0.1)
        .fromTo(q(`.${s.txt} > *`), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.8, ease: "expo.out" }, 0.5);
    },
    { scope: root, dependencies: [pics] },
  );

  return (
    <section ref={root} id="como" className={s.scene} data-ink="light" aria-labelledby="how-h">
      <h2 id="how-h" className={`${s.h} t-display`} data-fade>{lines(t.how.h)}</h2>
      <div className={s.wrap} data-fade>
      <span className={s.line} aria-hidden="true" />
      <ol className={s.steps}>
        {t.how.steps.map(([title, text], i) => (
          <li key={title} className={s.step}>
            <div className={s.arch}>{pics[i] && <Picture photo={pics[i]!} alt={pics[i]!.alt[locale]} sizes="(max-width: 820px) 44vw, 20vw" />}</div>
            <div className={s.txt}>
              <span className={s.n}>{i + 1}</span>
              <h3 className="t-h2">{title}</h3>
              <p className="t-small">{lines(text)}</p>
            </div>
          </li>
        ))}
      </ol>
      </div>
    </section>
  );
}
