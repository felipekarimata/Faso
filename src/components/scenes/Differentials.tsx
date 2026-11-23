"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, isNarrow } from "@/lib/gsap";
import { bg } from "@/lib/bg";
import { coverOf } from "@/lib/media";
import { useExperience } from "../ExperienceContext";
import { Mono } from "../ui/Mono";
import Picture from "../ui/Picture";
import { lines } from "../ui/lines";
import s from "./Differentials.module.css";

/**
 * Por que a FASO: o caderno do roteiro, o mesmo que chega na casa do cliente.
 * Presa à rolagem, a capa abre e mostra as páginas (foto, mapa e os dias, com as dicas reais do destino);
 * em volta, os diferenciais aparecem um a um, só o tópico.
 */
export default function Differentials() {
  const { t, dest, locale, media } = useExperience();
  const D = t.diff;
  const root = useRef<HTMLElement>(null);
  const cover = coverOf(dest.slug);
  const days = dest.tips.slice(0, 3).map((tip, i) => ({ tip: tip[locale], photo: media.photos[i + 1] ?? media.photos[i] }));

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const narrow = isNarrow();
      ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", onToggle: (st) => bg.setCovered(st.isActive) });
      gsap.from(q(`.${s.head} > *`), { autoAlpha: 0, y: 30, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });

      const stage = q(`.${s.stage}`)[0]!;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: stage, start: narrow ? "top 12%" : "center center", end: narrow ? "+=110%" : "+=140%", pin: true, scrub: 0.6 },
      });
      tl.fromTo(q(`.${s.book}`), { xPercent: -25, rotate: -3 }, { xPercent: 0, rotate: 0, duration: 0.6, ease: "power2.inOut" }, 0)
        .fromTo(q(`.${s.cover}`), { rotateY: 0 }, { rotateY: -180, duration: 0.6, ease: "power2.inOut" }, 0)
        .fromTo(q(`.${s.inside} > *`), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.2, stagger: 0.06 }, 0.45)
        .fromTo(q(".routeDraw"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.5 }, 0.55)
        .fromTo(q(`.${s.point}`), { autoAlpha: 0, scale: 0.9, y: 14 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.18, stagger: 0.16, ease: "back.out(2)" }, 0.75)
        .to({}, { duration: 0.3 });
    },
    { scope: root, dependencies: [dest.slug] },
  );

  return (
    <section ref={root} id="diferenciais" className={s.scene} data-ink="light" aria-labelledby="diff-h">
      <div className={s.head} data-fade>
        <p className="t-label">{D.label}</p>
        <h2 id="diff-h" className="t-display">{lines(D.h)}</h2>
      </div>

      <div className={s.stage}>
        {/* os diferenciais, só o tópico, em volta do caderno */}
        <ul className={s.points}>
          {D.points.map((p, i) => (
            <li key={p} className={`${s.point} ${s[`p${i}`]}`}>
              <Mono className={s.tick} />
              <span>{p}</span>
            </li>
          ))}
        </ul>

        <div className={s.book}>
          {/* página da direita: os dias */}
          <div className={`${s.page} ${s.right}`}>
            <div className={s.inside}>
              <p className={s.pLabel}>{D.daysLabel}</p>
              <div className={s.day}>
                <b>{D.day(1)}</b>
                <span>{D.arrive}</span>
              </div>
              {days.map((d, i) => (
                <div key={i} className={`${s.day} ${s.dayPic}`}>
                  {d.photo && <Picture photo={d.photo} alt="" sizes="80px" className={s.thumb} />}
                  <div>
                    <b>{D.day(i + 2)}</b>
                    <span>{d.tip}</span>
                  </div>
                </div>
              ))}
              <div className={s.day}>
                <b>{D.day(days.length + 2)}</b>
                <span>{D.back}</span>
              </div>
            </div>
          </div>
          {/* a capa: por fora, o caderno verde com lacre; por dentro, a primeira página com foto e mapa */}
          <div className={s.cover}>
            <div className={`${s.face} ${s.front}`}>
              <span className={s.bookLabel}>{D.bookLabel}</span>
              <Mono className={s.bookMono} />
              <span className={s.bookTitle}>{dest.name[locale]}</span>
              <span className={s.bookFor}>{D.bookFor}</span>
              <span className={s.seal}>
                <Mono className={s.sealMono} />
              </span>
            </div>
            <div className={`${s.face} ${s.back}`}>
              <div className={s.inside}>
                <p className={s.pLabel}>{D.bookLabel}</p>
                <p className={s.pTitle}>{dest.name[locale]}</p>
                {cover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className={s.photo} src={cover.src} alt="" loading="lazy" decoding="async" />
                )}
                {/* mapinha da cidade, à mão: costa, ruas, um parque, o rio e o caminho dos dias */}
                <svg className={s.map} viewBox="0 0 200 110" aria-hidden="true">
                  <defs>
                    <clipPath id="landClip">
                      <path d="M0 0H200V58Q184 50 172 62T146 76Q134 92 112 88T78 98Q58 104 40 96T0 102Z" />
                    </clipPath>
                  </defs>
                  {/* mar: traços leves */}
                  <path className={s.sea} d="M120 104h22M150 96h18M170 84h22M176 100h16M60 108h18" />
                  <path className={s.land} d="M0 0H200V58Q184 50 172 62T146 76Q134 92 112 88T78 98Q58 104 40 96T0 102Z" />
                  <path className={s.coast} d="M200 58Q184 50 172 62T146 76Q134 92 112 88T78 98Q58 104 40 96T0 102" />
                  <g clipPath="url(#landClip)">
                    <path className={s.street} d="M0 22H200M0 46H200M0 70H200M24 0V110M58 0V110M96 0V110M132 0V110M168 0V110M0 8L120 92" />
                    <path className={s.river} d="M-4 34Q30 28 52 40T104 52T150 30T206 20" />
                    <circle className={s.park} cx="114" cy="22" r="10" />
                    <circle className={s.tree} cx="110" cy="19" r="1.6" />
                    <circle className={s.tree} cx="117" cy="24" r="1.6" />
                    <circle className={s.tree} cx="112" cy="26" r="1.4" />
                  </g>
                  <path className="routeDraw" d="M36 64Q60 50 80 58T120 44T160 34" />
                  {[[36, 64], [80, 58], [120, 44], [160, 34]].map(([x, y], k) => (
                    <g key={k} transform={`translate(${x} ${y})`} className={s.mapPin}>
                      <path d="M0 0C-4 -5 -5 -8 -5 -10A5 5 0 0 1 5 -10C5 -8 4 -5 0 0Z" />
                      <circle cy="-10" r="1.6" className={s.pinDot} />
                    </g>
                  ))}
                  <g className={s.compass} transform="translate(186 14)">
                    <path d="M0 -8L3 3L0 1L-3 3Z" />
                    <text y="-11" textAnchor="middle">N</text>
                  </g>
                </svg>
              </div>
            </div>
          </div>
        </div>
        <p className={s.bookCap}>{D.bookCap}</p>
      </div>
    </section>
  );
}
