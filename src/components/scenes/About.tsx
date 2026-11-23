"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { bg, LOOKS } from "@/lib/bg";
import { sound } from "@/lib/audio";
import { useExperience } from "../ExperienceContext";
import FounderLetter from "../ui/FounderLetter";
import { Mono } from "../ui/Mono";
import s from "./About.module.css";
import { lines } from "../ui/lines";

const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZÁÂÃÉÊÍÓÔÕÚÇ0123456789+·";
const pad = (v: string, n: number) => v.toUpperCase().padEnd(n, " ").slice(0, n);

/** Uma linha do painel de partidas: cada letra gira pelas plaquinhas até parar na certa. */
function flapTo(row: HTMLElement | null, text: string, n: number) {
  if (!row) return;
  const cells = [...row.children] as HTMLElement[];
  const target = pad(text, n);
  cells.forEach((cell, i) => {
    const want = target[i]!;
    const b = cell.firstElementChild as HTMLElement;
    if (b.textContent === want) return;
    const spins = 4 + Math.floor(Math.random() * 6) + i * 0.6;
    let k = 0;
    const step = () => {
      const last = k >= spins;
      b.textContent = last ? want : CHARS[Math.floor(Math.random() * CHARS.length)]!;
      cell.classList.remove(s.flip!);
      void cell.offsetWidth;
      cell.classList.add(s.flip!);
      if (!last) {
        k++;
        setTimeout(step, 55 + Math.random() * 25);
      }
    };
    setTimeout(step, i * 38);
  });
}

function Flaps({ n, rowRef, className }: { n: number; rowRef: (el: HTMLDivElement | null) => void; className?: string }) {
  return (
    <div ref={rowRef} className={`${s.flaps} ${className ?? ""}`} style={{ "--n": n } as React.CSSProperties} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={s.cell}>
          <b> </b>
        </span>
      ))}
    </div>
  );
}

const HEAD = 16;
const VAL = 12;

export default function About() {
  const { t } = useExperience();
  const A = t.about;
  const root = useRef<HTMLElement>(null);
  const heads = useRef<(HTMLDivElement | null)[]>([]);
  const vals = useRef<(HTMLDivElement | null)[]>([]);
  const [letter, setLetter] = useState(false);
  const closeLetter = useCallback(() => setLetter(false), []);
  const [now, setNow] = useState("");
  // o menu do topo pode abrir a carta dos fundadores
  useEffect(() => {
    const o = () => setLetter(true);
    window.addEventListener("faso:letter", o);
    return () => window.removeEventListener("faso:letter", o);
  }, []);

  // relógio do painel, na hora de São Paulo
  useEffect(() => {
    const f = () => setNow(new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(new Date()));
    f();
    const id = setInterval(f, 30_000);
    return () => clearInterval(id);
  }, []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      ScrollTrigger.create({ trigger: root.current, start: "top 60%", end: "bottom 40%", onToggle: (st) => st.isActive && bg.setLook(LOOKS.about) });
      let k = 0;
      let timer: ReturnType<typeof setInterval> | undefined;
      const show = () => {
        const pair = A.flaps[k % A.flaps.length]!;
        pair.forEach((line, i) => flapTo(heads.current[i] ?? null, line, HEAD));
      };
      ScrollTrigger.create({
        trigger: q(`.${s.board}`)[0],
        start: "top 85%",
        end: "bottom top",
        onToggle: (st) => {
          clearInterval(timer);
          if (!st.isActive) return;
          show();
          A.rows.forEach(([v], i) => setTimeout(() => flapTo(vals.current[i] ?? null, v, VAL), 500 + i * 260));
          sound.chime(587.33);
          timer = setInterval(() => {
            k++;
            show();
          }, 5200);
        },
      });
      gsap.from(q(`.${s.board}`), { y: 60, autoAlpha: 0, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: q(`.${s.board}`)[0], start: "top 92%" } });
      gsap.from(q(`.${s.col}, .${s.letterWrap}`), { autoAlpha: 0, y: 30, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: q(`.${s.cols}`)[0], start: "top 88%" } });
      return () => clearInterval(timer);
    },
    { scope: root, dependencies: [t] },
  );

  const tick = `${A.ticker}  ·  `;
  return (
    <section ref={root} id="quem" className={s.about} data-ink="dark" data-fade aria-labelledby="about-h">
      <h2 className={s.kicker} id="about-h">{A.label}</h2>

      <div className={s.board}>
        <p className="sr-only">
          {A.flaps.map((f) => f.join(" ")).join(". ")}. {A.rows.map((r) => r.join(" ")).join(". ")}.
        </p>
        <div className={s.boardTop} aria-hidden="true">
          <span className={s.dep}>
            <svg viewBox="0 0 24 24"><path d="M2.5 19h19M3.6 13.4l2.1-.5 2.3 1.6 4-1.2-5-5.3 2.4-.6 7.3 4 3.9-1.1c1-.3 2 .2 2.2 1s-.3 1.6-1.3 1.9L5.8 17.9Z" /></svg>
            {A.board}
          </span>
          <span>GRU · SÃO PAULO</span>
          <span className={s.clock} suppressHydrationWarning>{now}</span>
        </div>
        <div className={s.headRows}>
          {[0, 1].map((i) => (
            <Flaps key={i} n={HEAD} rowRef={(el) => void (heads.current[i] = el)} className={s.big} />
          ))}
        </div>
        <div className={s.ticker} aria-hidden="true">
          <div className={s.tickTrack}>
            <span>{tick.repeat(3)}</span>
            <span>{tick.repeat(3)}</span>
          </div>
        </div>
        <div className={s.rows}>
          {A.rows.map(([, label], i) => (
            <div key={label} className={s.row}>
              <span className={s.code} aria-hidden="true">FS {String(i + 1).padStart(3, "0")}</span>
              <Flaps n={VAL} rowRef={(el) => void (vals.current[i] = el)} />
              <span className={s.status} aria-hidden="true">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={s.cols}>
        <p className={`${s.lead} t-h2`}>{lines(A.lead)}</p>
        <div className={s.col}>
          <p className="t-label">{A.missionL}</p>
          <p>{lines(A.mission)}</p>
        </div>
        <div className={s.col}>
          <p className="t-label">{A.personalL}</p>
          <p>{lines(A.personal)}</p>
        </div>
        <div className={s.col}>
          <p className="t-label">{A.groupL}</p>
          <p>{lines(A.group)}</p>
        </div>
      </div>

      <div className={s.letterWrap}>
        <button className={s.letterBtn} onClick={() => setLetter(true)} data-magnetic data-cursor={A.letterCta}>
          <span className={s.seal} aria-hidden="true">
            <Mono className={s.sealMono} />
          </span>
          <span className={s.letterTxt}>
            <b>{A.letterCta}</b>
            <small>{A.letterHint}</small>
          </span>
          <svg className={s.arrow} viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </div>
      <FounderLetter open={letter} onClose={closeLetter} />
    </section>
  );
}
