"use client";

import { useMemo, useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, isNarrow } from "@/lib/gsap";
import { bg, LOOKS } from "@/lib/bg";
import { routePath } from "@/lib/geo";
import { localTime } from "@/lib/time";
import { glue } from "@/lib/text";
import { ORIGIN } from "@/content/destinations";
import { FLIGHTS, tzDiff } from "@/content/flights";
import { WORLD_DOTS } from "@/content/brand-paths";
import { useExperience } from "../ExperienceContext";
import s from "./FlightRoute.module.css";
import { lines } from "../ui/lines";

/**
 * A chegada: o destino em tela cheia e, presos à rolagem, o mapa com o caminho desde São Paulo
 * (com as escalas reais), a duração da viagem, a hora local e a diferença de fuso.
 */
export default function FlightRoute() {
  const { t, dest, locale, now } = useExperience();
  const A = t.arrival;
  const root = useRef<HTMLElement>(null);
  const fl = FLIGHTS[dest.slug] ?? { hours: 0, stops: [] };
  const pts = useMemo(() => [ORIGIN, ...fl.stops, dest.geo], [fl.stops, dest.geo]);
  const wide = useMemo(() => routePath(pts, 2.3), [pts]);
  const tall = useMemo(() => routePath(pts, 1.15), [pts]);
  const lt = localTime(dest.tz, locale, now);
  const diff = tzDiff(dest.tz, now);
  const name = dest.name[locale];
  const route = fl.stops.length ? `${A.stops(fl.stops.length)} ${fl.via?.[locale] ?? ""}` : fl.via ? `${A.viaAny} ${fl.via[locale]}` : A.direct;

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const narrow = isNarrow();
      const arc = narrow ? tall : wide;
      const map = q(`.${s.map}`)[0] as unknown as SVGSVGElement;
      map.setAttribute("viewBox", arc.viewBox.join(" "));
      const k = arc.scale;
      const line = q("#arcLine")[0] as unknown as SVGPathElement;
      line.setAttribute("d", arc.d);
      q("#arcBase")[0]!.setAttribute("d", arc.d);
      // pontos: origem, escalas e destino
      q("[data-pt]").forEach((g) => {
        const i = Number(g.dataset.pt);
        const [x, y] = arc.P[i]!;
        const last = i === arc.P.length - 1, first = i === 0;
        const big = first || last;
        g.setAttribute("transform", `translate(${x} ${y})`);
        const c = g.querySelector("circle")!;
        c.setAttribute("r", String((big ? 5 : 3.4) * k));
        const ring = g.querySelector("[data-ring]");
        ring?.setAttribute("r", String(12 * k));
        g.querySelectorAll("text").forEach((tx, j) => {
          const left = !first && arc.P[i]![0] < arc.P[0]![0] && last;
          tx.setAttribute("x", String((left ? -16 : 16) * k));
          tx.setAttribute("text-anchor", left ? "end" : "start");
          tx.setAttribute("y", String((j === 0 ? 4 : 22) * k));
          tx.setAttribute("font-size", String((j === 0 ? (big ? 17 : 12) : 10.5) * k));
        });
      });
      (q(`.${s.dots}`)[0] as unknown as SVGPathElement).style.strokeWidth = String(2.6 * Math.max(0.35, k));
      const L = line.getTotalLength();
      const plane = q("#plane")[0]!;
      const place = (p: number) => {
        const a = line.getPointAtLength(L * p);
        const b = line.getPointAtLength(Math.min(L, L * p + 1));
        plane.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI}) scale(${k * 2.1})`);
      };
      place(0);
      gsap.set(line, { strokeDasharray: L, strokeDashoffset: L });

      ScrollTrigger.create({ trigger: root.current, start: "top 60%", end: "bottom 40%", onToggle: (st) => st.isActive && bg.setLook(LOOKS.arrival) });

      // o nome entra letra por letra assim que a janela se abre
      const split = new SplitText(q(`.${s.name}`), { type: "chars,words", charsClass: s.ch, wordsClass: "split-word" });
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: "top 70%" } })
        .fromTo(split.chars, { yPercent: 115, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 1.3, ease: "expo.out", stagger: 0.03 })
        .fromTo(q(`.${s.region}, .${s.why}`), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1, ease: "expo.out" }, 0.3);

      // presa à rolagem: o mapa aparece, o avião cruza com as escalas, os dados acendem
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top top", end: narrow ? "+=110%" : "+=150%", pin: true, scrub: 0.6 },
      });
      tl.fromTo(q(`.${s.mapWrap}`), { autoAlpha: 0, scale: 1.1 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "power2.out" }, 0)
        .fromTo(q("[data-pt]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, stagger: 0.25 }, 0.2)
        .to(line, { strokeDashoffset: 0, duration: 1.4, onUpdate() { place(this.progress()); } }, 0.3)
        .fromTo("#ringB", { attr: { r: 2 * k }, opacity: 1 }, { attr: { r: 34 * k }, opacity: 0, duration: 0.4 }, 1.7)
        .fromTo(q(`.${s.fact}`), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: 0.14, duration: 0.4, ease: "power2.out" }, 0.5)
        .to({}, { duration: 0.4 });
    },
    { scope: root, dependencies: [dest.slug] },
  );

  return (
    <section ref={root} id="chegada" className={s.scene} data-ink="dark" aria-labelledby="arrival-name">
      <div className={s.scrim} aria-hidden="true" />
      <div className={s.head} data-fade>
        <p className={`${s.region} t-label`}>{dest.region[locale]}</p>
        <h2 id="arrival-name" className={`${s.name} t-display-xl`}>{glue(name)}</h2>
        <p className={`${s.why} t-lead`}>{lines(dest.why[locale])}</p>
      </div>

      <div className={s.mapWrap} data-fade aria-hidden="true">
        <svg className={s.map} viewBox="0 30 1000 385">
          <path className={s.dots} d={WORLD_DOTS} />
          <path id="arcBase" className={s.arc} />
          <path id="arcLine" className={s.arcLine} />
          <g data-pt="0">
            <circle className={s.pt} r={0} />
            <circle data-ring className={s.ring} r={0} />
            <text className={s.code}>GRU</text>
            <text className={s.place}>{`${A.from}, ${A.country}`}</text>
          </g>
          {fl.stops.map((h, i) => (
            <g key={h.code} data-pt={i + 1}>
              <circle className={s.stop} r={0} />
              <text className={s.stopCode}>{h.code}</text>
            </g>
          ))}
          <g data-pt={fl.stops.length + 1}>
            <circle className={s.pt} r={0} />
            <circle id="ringB" className={s.ring} r={0} />
            <text className={s.code}>{dest.geo.airport}</text>
            <text className={s.place}>{`${name}, ${dest.region[locale]}`}</text>
          </g>
          <g id="plane">
            <path d="M-9 0L6 -1.6L11 0L6 1.6Z M-1 -1.2L-5 -8H-2.6L3 -1.2Z M-1 1.2L-5 8H-2.6L3 1.2Z M-8 -.8L-10.5 -4H-9L-6 -.8Z M-8 .8L-10.5 4H-9L-6 .8Z" fill="#eeece3" />
          </g>
        </svg>
      </div>

      <dl className={s.facts} data-fade>
        <div className={s.fact}>
          <dt className="t-label">{A.flight}</dt>
          <dd>
            <small>{A.about} </small>
            {A.hours(fl.hours)}
          </dd>
        </div>
        <div className={s.fact}>
          <dt className="t-label">{A.route}</dt>
          <dd className={s.small}>
            {route}
            {fl.then && <small> {fl.then[locale]}</small>}
          </dd>
        </div>
        <div className={s.fact}>
          <dt className="t-label">{A.time}</dt>
          <dd suppressHydrationWarning>{lt.text}</dd>
        </div>
        <div className={s.fact}>
          <dt className="t-label">{A.diff}</dt>
          <dd suppressHydrationWarning>
            {diff === 0 ? A.same : A.diffH(diff)}
            {diff !== 0 && <small> {A.diffNote}</small>}
          </dd>
        </div>
      </dl>
    </section>
  );
}
