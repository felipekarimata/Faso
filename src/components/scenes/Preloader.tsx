"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, isReduced } from "@/lib/gsap";
import { bg } from "@/lib/bg";
import { readMem, writeMem } from "@/lib/random";
import { useExperience } from "../ExperienceContext";
import { Mono } from "../ui/Mono";
import { BRAND } from "@/content/brand";
import s from "./Preloader.module.css";
import { keepWhole } from "@/lib/text";
import { lines } from "../ui/lines";

export default function Preloader({ onEnter }: { onEnter: (withSound: boolean) => void }) {
  const { t, dest, locale } = useExperience();
  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const [ready, setReady] = useState(false);
  const [returning, setReturning] = useState(false);
  useEffect(() => setReturning(readMem().visits > 1), []);

  useGSAP(
    () => {
      const r = isReduced();
      const mem = readMem();
      writeMem({ ...mem, visits: mem.visits + 1 });
      const draw = gsap
        .timeline()
        .fromTo(path.current, { drawSVG: "0%" }, { drawSVG: "100%", duration: r ? 0.01 : 2.2, ease: "power2.inOut" })
        .fromTo(`.${s.bar} i`, { scaleX: 0 }, { scaleX: 0.72, duration: 1.8, ease: "power1.out" }, 0);
      Promise.all([Promise.race([bg.ready, new Promise((res) => setTimeout(res, 5000))]), draw.then()]).then(() => {
        gsap
          .timeline({ onComplete: () => setReady(true) })
          .to(`.${s.bar} i`, { scaleX: 1, duration: 0.35 })
          .to(path.current, { fillOpacity: 1, strokeOpacity: 0, duration: 0.7, ease: "power2.out" }, 0)
          .to(`.${s.loading}`, { autoAlpha: 0, duration: 0.3 }, 0.2)
          .fromTo(`.${s.msg}`, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "expo.out" }, 0.35)
          .fromTo(`.${s.actions} > *`, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "expo.out" }, 0.5);
      });
    },
    { scope: root },
  );

  const go = (withSound: boolean) => {
    const r = isReduced();
    gsap
      .timeline({ onComplete: () => onEnter(withSound) })
      .to(`.${s.inner}`, { y: -40, autoAlpha: 0, duration: r ? 0.1 : 0.55, ease: "power2.in" })
      .to(root.current, { yPercent: -100, borderBottomLeftRadius: "50% 18vh", borderBottomRightRadius: "50% 18vh", duration: r ? 0.2 : 1.15, ease: "expo.inOut" }, "-=0.15");
  };

  const name = dest.name[locale];
  return (
    <div ref={root} className={s.root} role="dialog" aria-modal="true" aria-labelledby="pre-msg">
      <div className={s.inner}>
        <Mono className={s.mono} title="FASO" pathClass={s.path} pathRef={path} />
        <div className={s.status}>
          <div className={s.loading}>
            <p className="t-label">{t.pre.loading}</p>
            <div className={s.bar} aria-hidden="true">
              <i />
            </div>
          </div>
          <p id="pre-msg" className={`${s.msg} t-h2`} aria-live="polite">
            {lines((returning ? t.pre.back : t.pre.first)(keepWhole(name)))}
          </p>
        </div>
        <div className={s.actions}>
          <button className={s.primary} disabled={!ready} onClick={() => go(true)} data-magnetic>
            <span className={s.eq} aria-hidden="true"><i /><i /><i /></span>
            {t.pre.withSound}
          </button>
          <button className={s.ghost} disabled={!ready} onClick={() => go(false)} data-magnetic>
            {t.pre.silent}
          </button>
        </div>
      </div>
      <p className={s.sig}>{BRAND.signature}</p>
    </div>
  );
}
