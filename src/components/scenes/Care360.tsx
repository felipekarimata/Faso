"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { bg, LOOKS } from "@/lib/bg";
import { useExperience } from "../ExperienceContext";
import s from "./Care360.module.css";
import { lines } from "../ui/lines";

/* Uma foto para cada frente de cuidado (Pexels, uso livre). A legenda diz de onde é: nunca inventar lugar. */
const PHOTOS: { file: string; pt: string; en: string }[] = [
  { file: "positano", pt: "Positano, Costa Amalfitana, Itália", en: "Positano, Amalfi Coast, Italy" },
  { file: "kyoto", pt: "Templo Kiyomizu-dera, Kyoto, Japão", en: "Kiyomizu-dera Temple, Kyoto, Japan" },
  { file: "patagonia", pt: "Torres del Paine, Patagônia, Chile", en: "Torres del Paine, Patagonia, Chile" },
  { file: "maldivas", pt: "Resort sobre a água, Maldivas", en: "Overwater resort, Maldives" },
  { file: "cidade-do-cabo", pt: "Table Mountain e o porto, Cidade do Cabo", en: "Table Mountain and the harbour, Cape Town" },
  { file: "paris", pt: "A Torre Eiffel vista do Sena, Paris", en: "The Eiffel Tower from the Seine, Paris" },
  { file: "machu-picchu", pt: "Machu Picchu, Peru", en: "Machu Picchu, Peru" },
  { file: "santorini", pt: "Oia ao entardecer, Santorini, Grécia", en: "Oia at dusk, Santorini, Greece" },
  { file: "bora-bora", pt: "A lagoa de Bora Bora, Polinésia Francesa", en: "The Bora Bora lagoon, French Polynesia" },
  { file: "lofoten", pt: "Reinefjord, Ilhas Lofoten, Noruega", en: "Reinefjord, Lofoten Islands, Norway" },
  { file: "zermatt", pt: "O Matterhorn visto de Zermatt, Suíça", en: "The Matterhorn from Zermatt, Switzerland" },
  { file: "tanzania", pt: "Girafa na savana, Tanzânia", en: "Giraffe on the savanna, Tanzania" },
];

/**
 * Tudo o que a FASO cuida, em doze frentes, num carrossel: uma foto de destino em cada cartão,
 * de onde ela é, e embaixo o cuidado. Arraste para o lado ou use as setas.
 */
export default function Care360() {
  const { t, locale } = useExperience();
  const root = useRef<HTMLElement>(null);
  const items = t.care360.items;
  const [mi, setMi] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const step = () => {
    const el = strip.current;
    const a = el?.children[0] as HTMLElement | undefined;
    const b = el?.children[1] as HTMLElement | undefined;
    return a && b ? b.offsetLeft - a.offsetLeft : el?.clientWidth ?? 1;
  };
  const onStrip = () => {
    const el = strip.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const i = el.scrollLeft >= max - 4 ? items.length - 1 : Math.round(el.scrollLeft / step());
    if (i !== mi) setMi(Math.max(0, Math.min(items.length - 1, i)));
  };
  // trackpad: gesto mais lateral que vertical move só o carrossel; a página fica parada
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    let idle: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 0.6) return;
      e.preventDefault();
      e.stopPropagation();
      // sem encaixe enquanto desliza (senão volta a cada empurrão); encaixa no cartão mais próximo ao parar
      el.style.scrollSnapType = "none";
      el.scrollLeft += e.deltaX;
      clearTimeout(idle);
      idle = setTimeout(() => (el.style.scrollSnapType = ""), 180);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);
  const go = (i: number) => strip.current?.scrollTo({ left: Math.max(0, i) * step(), behavior: "smooth" });

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      ScrollTrigger.create({ trigger: root.current, start: "top 60%", end: "bottom 40%", onToggle: (st) => st.isActive && bg.setLook(LOOKS.care360) });
      gsap.from(q(`.${s.head} > *, .${s.nav}`), { autoAlpha: 0, y: 30, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.from(q(`.${s.slide}`), { autoAlpha: 0, x: 60, stagger: 0.08, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: q(`.${s.strip}`)[0], start: "top 85%" } });
    },
    { scope: root, dependencies: [items.length] },
  );

  return (
    <section ref={root} id="tudo" className={s.scene} data-ink="dark" data-fade aria-labelledby="c360-h">
      <div className={s.top}>
        <div className={s.head}>
          <p className="t-label">{t.care360.hint}</p>
          <h2 id="c360-h" className="t-h1">{lines(t.care360.h)}</h2>
        </div>
        <div className={s.nav}>
          <div className={s.meter} aria-hidden="true">
            <i style={{ "--p": (mi + 1) / items.length } as React.CSSProperties} />
          </div>
          <button className={s.arrow} onClick={() => go(mi - 1)} disabled={mi === 0} aria-label={t.exp.prev}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          </button>
          <button className={s.arrow} onClick={() => go(mi + 1)} disabled={mi === items.length - 1} aria-label={t.exp.next}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        </div>
      </div>

      <div ref={strip} className={s.strip} onScroll={onStrip}>
        {items.map(([title, line], i) => {
          const ph = PHOTOS[i % PHOTOS.length]!;
          const place = locale === "pt" ? ph.pt : ph.en;
          return (
            <article key={title} className={s.slide} aria-roledescription="slide">
              <div className={s.photo}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/media/care/${ph.file}.webp`}
                  srcSet={`/media/care/${ph.file}-800.webp 800w, /media/care/${ph.file}.webp 1400w`}
                  sizes="(max-width: 820px) 84vw, 34vw"
                  alt={place}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <p className={s.place}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.8-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></svg>
                {place}
              </p>
              <h3 className={s.title}>{title}</h3>
              <p className={s.line}>{lines(line)}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
