"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, isReduced } from "@/lib/gsap";
import { bg, LOOKS } from "@/lib/bg";
import { WINDOWS } from "@/content/calendar";
import { DEST_BY_SLUG } from "@/content/destinations";
import { monthDay, windowIndex, windowOf, yearFraction } from "@/lib/calendar";
import { formatDay } from "@/lib/time";
import { hasMedia } from "@/lib/media";
import { glue, keepWhole } from "@/lib/text";
import { useExperience } from "../ExperienceContext";
import DestinationCard from "../ui/DestinationCard";
import s from "./World.module.css";
import { lines } from "../ui/lines";

const R = 168;
const C = 200;
const STEP_MS = 6000;
const pos = (md: string, r = R) => {
  const a = yearFraction(md) * Math.PI * 2 - Math.PI / 2;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
};

/**
 * O mundo inteiro: o destino de hoje é só o destaque da temporada. O anel do ano
 * passa sozinho pelos destinos (o fundo troca junto, como um filme); o visitante
 * assume quando quiser.
 */
export default function World() {
  const { t, locale, now, dest, season, six, openDest } = useExperience();
  const root = useRef<HTMLElement>(null);
  const today = monthDay(now);
  const current = windowIndex(today);
  const [auto, setAuto] = useState(current);
  const [hover, setHover] = useState<string | null>(null);
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(true);
  const shownSlug = hover ?? WINDOWS[auto]![1];
  const shown = DEST_BY_SLUG[shownSlug]!;
  const months = locale === "pt" ? ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"] : ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  const period = (slug: string) => {
    const w = windowOf(slug);
    return w ? `${formatDay(w.start, locale)} ${t.cal.to} ${formatDay(w.end, locale)}` : "";
  };

  useEffect(() => {
    if (isReduced()) setPlaying(false);
  }, []);

  // passa sozinho pelos destinos enquanto a cena está na tela
  useEffect(() => {
    if (!inView || !playing || hover) return;
    const id = setInterval(() => setAuto((i) => (i + 1) % WINDOWS.length), STEP_MS);
    return () => clearInterval(id);
  }, [inView, playing, hover]);

  // o fundo acompanha o destino em cena (sem mídia, o vídeo atual continua)
  useEffect(() => {
    if (inView) bg.peek(shownSlug);
  }, [inView, shownSlug]);

  const onPeek = useCallback((slug: string | null) => setHover(slug), []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 55%",
        end: "bottom 45%",
        onToggle: (st) => {
          setInView(st.isActive);
          if (st.isActive) bg.setLook(LOOKS.six);
          else bg.peek(null);
        },
      });
      const split = new SplitText(q(`.${s.h}`), { type: "words", wordsClass: "split-word" });
      gsap.from(split.words, { yPercent: 110, stagger: 0.04, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.from(q(`.${s.p}, .${s.play}`), { autoAlpha: 0, y: 20, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 60%" } });
      gsap
        .timeline({ scrollTrigger: { trigger: q(`.${s.ringBox}`)[0], start: "top 80%" } })
        .fromTo(q(`.${s.circle}`), { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.8, ease: "power2.inOut" })
        .from(q(`.${s.dot}`), { scale: 0, transformOrigin: "center", stagger: 0.035, duration: 0.6, ease: "back.out(2.4)" }, 0.4)
        .from(q(`.${s.month}`), { autoAlpha: 0, stagger: 0.03, duration: 0.4 }, 0.6);
      gsap.from(q(`.${s.cards} > li`), { y: 50, autoAlpha: 0, stagger: 0.07, duration: 1, ease: "expo.out", scrollTrigger: { trigger: q(`.${s.cards}`)[0], start: "top 92%" } });
      // o pouso: cada foto nasce em traço, quase um desenho, e ganha a cor real ao chegar
      q(`.${s.cards} img`).forEach((img) => {
        gsap.fromTo(img, { filter: "grayscale(1) contrast(2.2) brightness(1.35) sepia(0.25)", opacity: 0.55 }, { filter: "grayscale(0) contrast(1) brightness(1) sepia(0)", opacity: 1, ease: "none", scrollTrigger: { trigger: img, start: "top 95%", end: "top 45%", scrub: true } });
      });
    },
    { scope: root },
  );

  const [tx, ty] = pos(today);
  return (
    <section ref={root} id="mundo" className={s.scene} data-ink="dark" data-fade aria-labelledby="world-h">
      <div className={s.top}>
        <div className={s.copy}>
          <h2 id="world-h" className={`${s.h} t-display`}>{lines(t.world.h(keepWhole(dest.name[locale])))}</h2>
          <p className={`${s.p} t-lead`}>{lines(t.world.p)}</p>
          <button className={s.play} onClick={() => setPlaying((p) => !p)} aria-pressed={playing} data-magnetic>
            <span className={s.icon} aria-hidden="true">{playing ? <><i /><i /></> : <b />}</span>
            {playing ? t.world.pause : t.world.play}
          </button>
        </div>

        <div className={s.ringBox}>
          <svg viewBox="0 0 400 400" className={s.svg} role="group" aria-label={t.cal.h}>
            <circle className={s.circle} cx={C} cy={C} r={R} />
            {months.map((m, i) => {
              const [x, y] = pos(`${String(i + 1).padStart(2, "0")}-15`, R + 22);
              return (
                <text key={m} className={s.month} x={x} y={y} textAnchor="middle" dominantBaseline="middle">
                  {m}
                </text>
              );
            })}
            <circle cx={tx} cy={ty} r={3.5} className={s.today} />
            {WINDOWS.map(([start, slug], i) => {
              const [x, y] = pos(start);
              const d = DEST_BY_SLUG[slug]!;
              const on = slug === shownSlug;
              return (
                <g
                  key={slug}
                  className={`${s.dot} ${i === current ? s.cur : ""} ${on ? s.on : ""} ${hasMedia(slug) ? "" : s.soon}`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${d.name[locale]}, ${period(slug)}. ${d.why[locale]}`}
                  data-cursor={t.cursor.open}
                  onPointerEnter={() => setHover(slug)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(slug)}
                  onBlur={() => setHover(null)}
                  onClick={() => openDest(slug)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openDest(slug);
                    }
                  }}
                >
                  {i === current && <circle className={s.pulse} cx={x} cy={y} r={9} />}
                  <circle className={s.c} cx={x} cy={y} r={on ? 8.5 : 5.5} />
                  <circle cx={x} cy={y} r={16} fill="transparent" />
                </g>
              );
            })}
          </svg>
          <div className={s.mid} aria-live="polite">
            <small key={`p${shownSlug}`} className="t-label">{period(shownSlug) || shown.region[locale]}</small>
            <b key={`n${shownSlug}`} className="t-h1">{glue(shown.name[locale])}</b>
            <small key={`w${shownSlug}`} className={s.why}>{lines(shown.why[locale])}</small>
          </div>
        </div>
      </div>

      <div className={s.season}>
        <p className="t-label">{t.world.season(season)}</p>
        <ul className={s.cards}>
          {six.map((slug) => (
            <li key={slug}>
              <DestinationCard slug={slug} active={shownSlug === slug} onPeek={onPeek} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
