"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, isNarrow } from "@/lib/gsap";
import { bg } from "@/lib/bg";
import { mediaFor } from "@/lib/media";
import { project } from "@/lib/geo";
import { DEST_BY_SLUG } from "@/content/destinations";
import { WORLD_DOTS } from "@/content/brand-paths";
import { useExperience } from "../ExperienceContext";
import Picture from "../ui/Picture";
import s from "./Process.module.css";
import { lines } from "../ui/lines";

/* As quatro etapas, uma em cada continente; o balão de cada uma fica num lugar fixo em volta do mapa. */
const STOPS: { slug: string; at: [number, number] }[] = [
  { slug: "rio", at: [190, 470] },
  { slug: "italia", at: [420, 10] },
  { slug: "tanzania", at: [700, 470] },
  { slug: "japao", at: [905, 470] },
];
const VB = { x: 0, y: -60, w: 1000, h: 560 };
const pct = ([x, y]: [number, number]) => ({ left: `${((x - VB.x) / VB.w) * 100}%`, top: `${((y - VB.y) / VB.h) * 100}%` });

/**
 * Como funciona: um mapa do mundo em pontos, minimalista. Presos à rolagem, os pinos acendem um a um,
 * cada um abre o seu balão com a foto e a etapa, e um traço pontilhado liga um ao outro.
 */
export default function Process() {
  const { t, locale } = useExperience();
  const root = useRef<HTMLElement>(null);
  const stops = STOPS.map((st, i) => {
    const d = DEST_BY_SLUG[st.slug]!;
    const P = project(d.geo) as [number, number];
    const photos = mediaFor(st.slug).photos;
    return { ...st, d, P, photo: photos.find((p) => p.role === "arch") ?? photos[0], step: t.how.steps[i]! };
  });
  // traço entre um pino e o próximo: um arco suave
  const arcs = stops.slice(1).map((b, i) => {
    const a = stops[i]!.P;
    const len = Math.hypot(b.P[0] - a[0], b.P[1] - a[1]);
    return `M${a[0]} ${a[1]}Q${(a[0] + b.P[0]) / 2} ${(a[1] + b.P[1]) / 2 - len * 0.28} ${b.P[0]} ${b.P[1]}`;
  });

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const narrow = isNarrow();
      ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", onToggle: (st) => bg.setCovered(st.isActive) });
      const split = new SplitText(q(`.${s.h}`), { type: "words", wordsClass: "split-word" });
      gsap.fromTo(split.words, { yPercent: 110 }, { yPercent: 0, stagger: 0.05, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 75%" } });

      const stage = q(`.${s.stage}`)[0]!;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: stage, start: narrow ? "top 14%" : "center center", end: narrow ? "+=120%" : "+=160%", pin: true, scrub: 0.6 },
      });
      tl.fromTo(q(`.${s.dots}`), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0);
      stops.forEach((_, i) => {
        const at = 0.2 + i * 0.5;
        tl.fromTo(q(`[data-pin="${i}"]`), { scale: 0, transformOrigin: "center" }, { scale: 1, duration: 0.12, ease: "back.out(3)" }, at)
          .fromTo(q(`[data-lead="${i}"]`), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.12 }, at + 0.08)
          .fromTo(q(`[data-bal="${i}"]`), { autoAlpha: 0, scale: 0.85, y: 12 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.16, ease: "back.out(1.6)" }, at + 0.14);
        // o balão se ancora pelo topo (os de cima) ou pela base (os de baixo); no celular fica na grade
        if (!narrow) gsap.set(q(`[data-bal="${i}"]`), { xPercent: -50, yPercent: stops[i]!.at[1] < 200 ? 0 : -100 });
        if (i < stops.length - 1) tl.fromTo(q(`[data-arc="${i}"]`), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.2 }, at + 0.3);
      });
      tl.to({}, { duration: 0.3 });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="como" className={s.scene} data-ink="light" aria-labelledby="how-h">
      <h2 id="how-h" className={`${s.h} t-display`} data-fade>{lines(t.how.h)}</h2>

      <div className={s.stage}>
        <svg className={s.map} viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} aria-hidden="true">
          <path className={s.dots} d={WORLD_DOTS} />
          {arcs.map((d, i) => (
            <path key={i} data-arc={i} className={s.arc} d={d} />
          ))}
          {stops.map((st, i) => (
            <g key={st.slug}>
              <path data-lead={i} className={s.lead} d={`M${st.P[0]} ${st.P[1]}L${st.at[0]} ${st.at[1] + (st.at[1] < 200 ? 110 : -110)}`} />
              <g data-pin={i}>
                <circle className={s.halo} cx={st.P[0]} cy={st.P[1]} r={11} />
                <circle className={s.pin} cx={st.P[0]} cy={st.P[1]} r={4.5} />
              </g>
            </g>
          ))}
        </svg>

        <ol className={s.balloons}>
          {stops.map((st, i) => (
            <li key={st.slug} data-bal={i} className={s.bal} style={pct(st.at)}>
              <span className={s.photo}>{st.photo && <Picture photo={st.photo} alt={st.photo.alt[locale]} sizes="200px" priority />}</span>
              <span className={s.where}>{st.d.region[locale]}</span>
              <h3 className={s.title}>{st.step[0]}</h3>
              <p className={s.text}>{st.step[1]}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
