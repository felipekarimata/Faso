"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { bg, LOOKS } from "@/lib/bg";
import { useExperience } from "../ExperienceContext";
import Picture from "../ui/Picture";
import s from "./Care360.module.css";
import { lines } from "../ui/lines";

/**
 * Tudo o que a FASO cuida, em doze frentes. À esquerda, uma janela em arco com as fotos do destino
 * que troca a cada frente; à direita, a lista que acende conforme a rolagem passa por ela.
 */
export default function Care360() {
  const { t, media, dest, locale } = useExperience();
  const root = useRef<HTMLElement>(null);
  const items = t.care360.items;
  const [active, setActive] = useState(0);
  // celular: carrossel de arrastar para o lado, um item por vez
  const [mi, setMi] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const onStrip = () => {
    const el = strip.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== mi) setMi(Math.max(0, Math.min(items.length - 1, i)));
  };
  const goMob = (i: number) => strip.current?.scrollTo({ left: i * strip.current.clientWidth, behavior: "smooth" });
  const photos = media.photos.length ? media.photos : [];

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      ScrollTrigger.create({ trigger: root.current, start: "top 60%", end: "bottom 40%", onToggle: (st) => st.isActive && bg.setLook(LOOKS.care360) });
      gsap.from(q(`.${s.head} > *`), { autoAlpha: 0, y: 30, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.fromTo(q(`.${s.arch}`), { clipPath: "inset(100% 0 0 0 round 999px 999px 0 0)" }, { clipPath: "inset(0% 0 0 0 round 999px 999px 0 0)", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: root.current, start: "top 65%" } });
      q(`.${s.item}`).forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 58%",
          end: "bottom 58%",
          onToggle: (st) => st.isActive && setActive(i),
        });
      });
    },
    { scope: root, dependencies: [items.length] },
  );

  const n = photos.length;
  const cur = n ? active % n : 0;
  const pad = (i: number) => String(i + 1).padStart(2, "0");

  return (
    <section ref={root} id="tudo" className={s.scene} data-ink="dark" data-fade aria-labelledby="c360-h">
      <div className={s.media}>
        <div className={s.sticky}>
          <div className={s.arch}>
            {photos.map((p, i) => (
              <div key={p.id} className={`${s.pic} ${i === cur ? s.on : ""}`} aria-hidden={i !== cur}>
                <Picture photo={p} alt={i === cur ? p.alt[locale] : ""} sizes="(max-width: 820px) 90vw, 40vw" />
              </div>
            ))}
            {!n && <div className={s.palette} style={{ background: `linear-gradient(170deg, ${dest.palette.join(", ")})` }} />}
          </div>
          <div className={s.meter} aria-hidden="true">
            <b>{pad(active)}</b>
            <span>/ {pad(items.length - 1)}</span>
            <i style={{ "--p": (active + 1) / items.length } as React.CSSProperties} />
          </div>
          {n > 0 && <p className={`${s.cap} t-small`}>{photos[cur]!.alt[locale]}</p>}
        </div>
      </div>

      <div className={s.list}>
        <div className={s.head}>
          <p className="t-label">{t.care360.hint}</p>
          <h2 id="c360-h" className="t-h1">{lines(t.care360.h)}</h2>
        </div>

        {/* só no celular */}
        <div className={s.mob}>
          <div className={s.mobNav}>
            <div className={s.meter} aria-hidden="true">
              <b>{pad(mi)}</b>
              <span>/ {pad(items.length - 1)}</span>
              <i style={{ "--p": (mi + 1) / items.length } as React.CSSProperties} />
            </div>
            <button className={s.arrow} onClick={() => goMob(mi - 1)} disabled={mi === 0} aria-label={t.exp.prev}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
            </button>
            <button className={s.arrow} onClick={() => goMob(mi + 1)} disabled={mi === items.length - 1} aria-label={t.exp.next}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          </div>
          <div ref={strip} className={s.strip} onScroll={onStrip}>
            {items.map(([title, line], i) => {
              const p = n ? photos[i % n]! : null;
              return (
                <article key={title} className={s.slide} aria-roledescription="slide" aria-label={`${pad(i)} / ${pad(items.length - 1)}`}>
                  <div className={s.slideArch}>
                    {p ? <Picture photo={p} alt={p.alt[locale]} sizes="90vw" /> : <div className={s.palette} style={{ background: `linear-gradient(170deg, ${dest.palette.join(", ")})` }} />}
                  </div>
                  <span className={s.n}>{pad(i)}</span>
                  <h3 className={s.title}>{title}</h3>
                  <p className={s.line}>{lines(line)}</p>
                </article>
              );
            })}
          </div>
        </div>
        <ol className={s.items}>
          {items.map(([title, line], i) => (
            <li key={title} className={`${s.item} ${i === active ? s.cur : ""}`}>
              <span className={s.n}>{pad(i)}</span>
              <div>
                <h3 className={s.title}>{title}</h3>
                <p className={s.line}>{lines(line)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
