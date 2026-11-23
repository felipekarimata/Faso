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
import { Mono } from "../ui/Mono";
import { sound } from "@/lib/audio";

/**
 * A chegada: o destino em tela cheia e, presos à rolagem, o mapa com o caminho desde São Paulo
 * (com as escalas reais), a duração da viagem, a hora local e a diferença de fuso.
 */
/* ritmo das mensagens na linha do tempo presa à rolagem */
const SLOT0 = 0.35;
const SLOT = 0.5;

/* ícones de traço das caixinhas: roteiro, hotel, mesas, seguro, imprevistos */
const ICONS = [
  "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2ZM9 4v14M15 6v14",
  "M14.5 9.5a4 4 0 1 0-1.2 1.2L20 17.4V20h-2.6v-1.6h-1.6v-1.6h-1.6M8 8h.01",
  "M7 3v7a2 2 0 0 0 2 2v9M11 3v7M9 3v7M16 21V3c2.5 1.5 3 5 3 8h-3",
  "M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3ZM9 12l2 2 4-4",
  "M12 4 2.8 19.5h18.4L12 4ZM12 10v4.5M12 17.2v.3",
];

export default function FlightRoute() {
  const { t, dest, locale, now } = useExperience();
  const A = t.arrival;
  const root = useRef<HTMLElement>(null);
  const fl = FLIGHTS[dest.slug] ?? { hours: 0, stops: [] };
  const pts = useMemo(() => [ORIGIN, ...fl.stops, dest.geo], [fl.stops, dest.geo]);
  const wide = useMemo(() => routePath(pts, 2.3), [pts]);
  const tall = useMemo(() => routePath(pts, 1.05, true), [pts]);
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
      const k = arc.scale * (narrow ? 2.2 : 1);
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
      (q(`.${s.dots}`)[0] as unknown as SVGPathElement).style.strokeWidth = String(2.6 * Math.max(0.35, arc.scale));
      const L = line.getTotalLength();
      const plane = q("#plane")[0]!;
      const turbEl = q("#turb")[0]!;
      const turb = { on: false };
      let last = 0;
      const place = (p: number) => {
        const a = line.getPointAtLength(L * p);
        const b = line.getPointAtLength(Math.min(L, L * p + 1));
        const j = turb.on ? Math.sin(performance.now() / 40) * 2.4 * k : 0;
        plane.setAttribute("transform", `translate(${a.x} ${a.y + j}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + j * 1.5}) scale(${k * 3.2})`);
        turbEl.setAttribute("transform", `translate(${a.x} ${a.y - 30 * k}) scale(${k * 1.4})`);
        last = p;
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

      // o mapa e os dados entram quando a cena chega
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: "top 55%" } })
        .fromTo(q(`.${s.mapWrap}`), { autoAlpha: 0, scale: 1.06 }, { autoAlpha: 1, scale: 1, duration: 1.2, ease: "expo.out" }, 0)
        .fromTo(q("[data-pt]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: 0.2 }, 0.3)
        .fromTo(q(`.${s.fact}`), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.8, ease: "expo.out" }, 0.4)
        .fromTo(q(`.${s.drag}`), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "expo.out" }, 0.6);

      /* arraste: a pessoa leva o avião pela rota com o botão da FASO e as mensagens chegam uma a uma */
      const ns = q(`.${s.note}`);
      const track = q(`.${s.track}`)[0] as HTMLElement;
      const knob = q(`.${s.knob}`)[0] as HTMLElement;
      const fill = q(`.${s.fill}`)[0] as HTMLElement;
      const hint = q(`.${s.dragHint}`)[0] as HTMLElement | undefined;
      let cur = -2;
      const shake = () => place(last);
      const setP = (p: number) => {
        p = Math.max(0, Math.min(1, p));
        line.style.strokeDashoffset = String(L * (1 - p));
        place(p);
        knob.style.left = `${p * 100}%`;
        fill.style.width = `${p * 100}%`;
        knob.setAttribute("aria-valuenow", String(Math.round(p * 100)));
        // a etapa da viagem ao lado do botão
        const phase = p < 0.03 ? 0 : p < 0.14 ? 1 : p < 0.8 ? 2 : p < 0.93 ? 3 : p < 0.99 ? 4 : 5;
        if (hint && hint.dataset.phase !== String(phase)) {
          hint.dataset.phase = String(phase);
          hint.textContent = A.phases[phase]!;
          gsap.fromTo(hint, { autoAlpha: 0, x: 8 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: "power2.out" });
        }
        const i = p < 0.04 ? -1 : Math.min(ns.length - 1, Math.floor(((p - 0.04) / 0.96) * ns.length));
        if (i !== cur) {
          if (i > cur && i >= 0) sound.chime(880 - i * 60);
          cur = i;
          ns.forEach((n, j) => n.classList.toggle(s.show!, j === i));
          root.current?.classList.toggle(s.started!, i >= 0);
          // imprevistos: o avião treme e o sinal acende
          const on = false;
          if (on !== turb.on) {
            turb.on = on;
            gsap.to(turbEl, { opacity: on ? 1 : 0, duration: 0.25 });
            if (on) gsap.ticker.add(shake);
            else gsap.ticker.remove(shake);
          }
        }
        if (p >= 0.985) gsap.fromTo("#ringB", { attr: { r: 2 * k }, opacity: 1 }, { attr: { r: 34 * k }, opacity: 0, duration: 0.8, overwrite: true });
      };
      gsap.set(line, { strokeDasharray: L });
      setP(0);
      let dragging = false;
      const fromEvent = (e: PointerEvent) => {
        const r = track.getBoundingClientRect();
        setP((e.clientX - r.left) / r.width);
      };
      const down = (e: PointerEvent) => {
        dragging = true;
        track.setPointerCapture(e.pointerId);
        fromEvent(e);
      };
      const move = (e: PointerEvent) => dragging && fromEvent(e);
      const up = () => (dragging = false);
      const key = (e: KeyboardEvent) => {
        const v = Number(knob.getAttribute("aria-valuenow")) / 100;
        if (e.key === "ArrowRight" || e.key === "ArrowUp") (e.preventDefault(), setP(v + 0.05));
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") (e.preventDefault(), setP(v - 0.05));
      };
      track.addEventListener("pointerdown", down);
      track.addEventListener("pointermove", move);
      track.addEventListener("pointerup", up);
      track.addEventListener("pointercancel", up);
      knob.addEventListener("keydown", key);
      return () => {
        gsap.ticker.remove(shake);
        track.removeEventListener("pointerdown", down);
        track.removeEventListener("pointermove", move);
        track.removeEventListener("pointerup", up);
        track.removeEventListener("pointercancel", up);
        knob.removeEventListener("keydown", key);
      };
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
          <g id="turb" opacity="0">
            <rect x="-15" y="-13" width="30" height="24" rx="6" className={s.turbBox} />
            <path d="M0 -8L8 6H-8Z" className={s.turbSign} />
            <path d="M0 -3V1.5M0 3.6V3.8" className={s.turbMark} />
          </g>
          <g id="plane">
            <path d="M-9 0L6 -1.6L11 0L6 1.6Z M-1 -1.2L-5 -8H-2.6L3 -1.2Z M-1 1.2L-5 8H-2.6L3 1.2Z M-8 -.8L-10.5 -4H-9L-6 -.8Z M-8 .8L-10.5 4H-9L-6 .8Z" fill="#eeece3" />
          </g>
        </svg>
      </div>

      {/* o planejamento, em ordem: caixinhas de mensagem que chegam enquanto o avião cruza o mapa */}
      <div className={s.notesBox} data-fade>
      <p className={s.notesH}>
        <span className={s.notesDot} aria-hidden="true" />
        {lines(A.notes.h)}
      </p>
      <ol className={s.notes} aria-label={A.notes.label}>
        {A.notes.steps.map(([h, p], i) => (
          <li key={h} className={`${s.note} ${i === A.notes.steps.length - 1 ? s.warn : ""}`}>
            <span className={s.icon} aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d={ICONS[i] ?? ICONS[0]} />
              </svg>
            </span>
            <span className={s.noteTxt}>
              <b>{h}</b>
              <span>{p}</span>
            </span>
          </li>
        ))}
      </ol>
      </div>

      <div className={s.drag}>
        <div className={s.track}>
          <span className={s.rail} />
          <span className={s.fill} />
          <button className={s.knob} role="slider" aria-label={A.drag} aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} data-cursor={A.drag}>
            <Mono className={s.knobMono} />
          </button>
        </div>
        <p className={s.dragHint} aria-live="polite">{A.phases[0]}</p>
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
