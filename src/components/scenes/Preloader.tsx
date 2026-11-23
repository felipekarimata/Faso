"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { bg } from "@/lib/bg";
import { sound } from "@/lib/audio";
import { unlockSfx, wings, crack, paper, key, stamp } from "@/lib/sfx";
import { readMem, writeMem } from "@/lib/random";
import { BRAND } from "@/content/brand";
import { useExperience } from "../ExperienceContext";
import { Mono } from "../ui/Mono";
import { MONO } from "@/content/brand-paths";
import s from "./Preloader.module.css";

const SEEN = "faso:intro";

/** Já viu a abertura neste navegador? (?intro força rever, para apresentar ao cliente.) */
function seenIntro() {
  try {
    if (new URLSearchParams(location.search).has("intro")) return false;
    return localStorage.getItem(SEEN) === "1";
  } catch {
    return false;
  }
}

/** O céu do fundo segue a hora de quem visita: nascer do sol, sol alto, entardecer ou lua. */
function skyNow(): "dawn" | "day" | "dusk" | "night" {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  if (h >= 5 && h < 9) return "dawn";
  if (h >= 9 && h < 16.5) return "day";
  if (h >= 16.5 && h < 19.5) return "dusk";
  return "night";
}

/**
 * A abertura, só na primeira visita.
 * O monograma se desenha; uma ave em traço fino chega trazendo a carta; o monograma vira o lacre e o
 * envelope se desenha em volta. Um toque no selo abre a carta (e libera o som: o navegador só toca
 * depois de um gesto); sem toque, ela abre sozinha. A carta diz em uma frase o que é a FASO, e o
 * passaporte recebe o carimbo: cuidamos de tudo para você. Depois, a casa.
 */
export default function Preloader({ onEnter }: { onEnter: () => void }) {
  const { t, locale, now } = useExperience();
  const P = t.pre;
  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const logoPath = useRef<SVGPathElement>(null);
  const [typed, setTyped] = useState("");
  const done = useRef(false);

  const date = new Intl.DateTimeFormat(locale === "pt" ? "pt-BR" : "en-GB", { day: "2-digit", month: "short", year: "numeric" })
    .format(now)
    .replace(/\./g, "")
    .replace(/ de /g, " ")
    .toUpperCase();

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(root);
      const sky = skyNow();
      el.dataset.sky = sky;
      const file = sky === "day" ? "day" : sky === "night" ? "night" : "dawn";
      (q(`.${s.photo}`)[0] as HTMLImageElement).src = `/media/intro/${file}${innerWidth < 900 ? "-1200" : ""}.webp`;
      const mem = readMem();
      writeMem({ ...mem, visits: mem.visits + 1 });
      const ready = Promise.race([bg.ready, new Promise((res) => setTimeout(res, 3000))]);

      const finish = () => {
        if (done.current) return;
        done.current = true;
        try {
          localStorage.setItem(SEEN, "1");
        } catch {}
        onEnter();
      };
      const all: gsap.core.Animation[] = [];
      const leave = () => {
        all.forEach((a) => a.kill());
        gsap.to(el, { autoAlpha: 0, duration: 0.7, ease: "power2.out", onComplete: finish });
      };

      // visita de volta: só o monograma, enquanto o destino carrega
      if (seenIntro()) {
        gsap.set(q(`.${s.stage}, .${s.sky}, .${s.skip}, .${s.logoIntro}`), { autoAlpha: 0 });
        gsap.fromTo(q(`.${s.quick}`), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
        ready.then(leave);
        return;
      }
      gsap.set(q(`.${s.quick}`), { autoAlpha: 0 });

      /* ---------- som: o primeiro toque destrava os efeitos e a música ---------- */
      let unlocked = false;
      const unlock = () => {
        if (unlocked) return;
        unlocked = unlockSfx();
        let pref: string | null = null;
        try {
          pref = localStorage.getItem("faso-sound");
        } catch {}
        if (pref !== "0" && !sound.on) sound.set(true);
      };

      /* ---------- 1. o monograma, o céu e a ave que chega ---------- */
      const W = innerWidth, H = innerHeight;
      const narrow = W < 700;
      const bird = q(`.${s.bird}`)[0]!;
      const flapN = gsap.to(q(`.${s.wingNear}`), { scaleY: -0.5, svgOrigin: "65 44", duration: 0.16, yoyo: true, repeat: -1, ease: "sine.inOut" });
      const flapF = gsap.to(q(`.${s.wingFar}`), { scaleY: -0.5, svgOrigin: "65 44", duration: 0.16, yoyo: true, repeat: -1, ease: "sine.inOut" });
      const flutter = gsap.delayedCall(0.6, function tick() {
        if (unlocked) wings(4, 0.16);
        flutter.restart(true);
      });
      all.push(flapN, flapF, flutter);

      const inPath = narrow
        ? [{ x: -0.7 * W, y: -0.05 * H }, { x: -0.3 * W, y: -0.22 * H }, { x: -0.05 * W, y: -0.1 * H }, { x: 0, y: 0 }]
        : [{ x: -0.62 * W, y: 0.16 * H }, { x: -0.34 * W, y: -0.16 * H }, { x: -0.1 * W, y: -0.12 * H }, { x: 0, y: 0 }];
      const outPath = [{ x: 0.12 * W, y: -0.14 * H }, { x: 0.36 * W, y: -0.36 * H }, { x: 0.7 * W, y: -0.55 * H }];

      let state: "flying" | "waiting" | "open" = "flying";
      let openSoon = false;
      const intro = gsap.timeline({ paused: true });
      all.push(intro);
      intro
        .fromTo(q(`.${s.sky}`), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.4, ease: "power1.out" }, 0)
        .fromTo(path.current, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.8, ease: "power2.inOut" }, 0)
        .to(path.current, { fillOpacity: 1, strokeOpacity: 0, duration: 0.5 }, 1.7)
        .fromTo(bird, { autoAlpha: 0, x: inPath[0]!.x, y: inPath[0]!.y }, { autoAlpha: 1, duration: 0.4 }, 0.5)
        .fromTo(q(".birddraw"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.7, stagger: 0.05 }, 0.5)
        .to(bird, { motionPath: { path: inPath, curviness: 1.25 }, duration: 1.8, ease: "power1.inOut" }, 0.5)
        .to(bird, { rotate: -8, duration: 0.6, yoyo: true, repeat: 2, ease: "sine.inOut" }, 0.6)
        .addLabel("arrive", 2.3)
        // o monograma vira o lacre de cera; o envelope se desenha em volta
        .set(q(`.${s.tiny}`), { autoAlpha: 0 }, "arrive")
        .fromTo(q(`.${s.wax}`), { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5, ease: "back.out(2.2)" }, "arrive")
        .to(path.current, { autoAlpha: 0, duration: 0.3 }, "arrive")
        .fromTo(q(`.${s.env}`), { autoAlpha: 0, scale: 0.12 }, { autoAlpha: 1, scale: 1, duration: 0.75, ease: "expo.out" }, "arrive")
        .fromTo(q(".envdraw"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.8, stagger: 0.05, ease: "power2.out" }, "arrive")
        .to(bird, { motionPath: { path: outPath, curviness: 1.2 }, duration: 1.4, ease: "power1.in" }, "arrive+=0.15")
        .to(bird, { autoAlpha: 0, duration: 0.4 }, "arrive+=1.1")
        .call(() => {
          flapN.kill();
          flapF.kill();
          flutter.kill();
        }, [], "arrive+=1.5")
        .fromTo(q(`.${s.hint}`), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5 }, "arrive+=0.6")
        .call(() => {
          state = "waiting";
          if (openSoon) open();
          else all.push(gsap.delayedCall(1.1, open));
        }, [], "arrive+=0.7");

      /* ---------- 2. a carta abre e conta o que é a FASO; 3. o carimbo ---------- */
      const text = P.letter;
      const typing = { n: 0 };
      let lastKey = 0;
      function open() {
        if (state === "open") return;
        state = "open";
        const tl = gsap.timeline();
        all.push(tl);
        tl.to(q(`.${s.hint}`), { autoAlpha: 0, duration: 0.25 }, 0)
          .call(() => crack(), [], 0)
          // o selo de qualidade descola: levanta, gira um pouco e sai
          .to(q(`.${s.sealBox}`), { scale: 1.12, y: -10, rotate: -6, duration: 0.22, ease: "power2.out" }, 0)
          .to(q(`.${s.wax}`), { boxShadow: "0 28px 34px -10px rgba(20,12,8,0.45)", duration: 0.22 }, 0)
          .to(q(`.${s.sealBox}`), { x: () => innerWidth * 0.18, y: () => -innerHeight * 0.28, rotate: 28, scale: 0.7, autoAlpha: 0, duration: 0.6, ease: "power2.in" }, 0.24)
          .call(() => paper(0.7), [], 0.45)
          .to(q(`.${s.flap}`), { rotateX: 180, duration: 0.75, ease: "power2.inOut" }, 0.45)
          .set(q(`.${s.flap}`), { zIndex: 1 }, 0.82)
          .call(() => paper(0.4), [], 1.1)
          .to(q(`.${s.tilt}`), { y: "26vh", autoAlpha: 0, duration: 0.7, ease: "power2.in" }, 1.35)
          // a carta e o passaporte aparecem juntos: a frase é escrita enquanto o passaporte é carimbado
          .fromTo(q(`.${s.book}`), { autoAlpha: 0, scale: 0.45, y: "14vh", rotateX: 35 }, { autoAlpha: 1, scale: 1, y: 0, rotateX: 0, duration: 1.1, ease: "expo.out" }, 1.1)
          .fromTo(q(".pdraw"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.7, stagger: 0.04 }, 1.8)
          .to(typing, {
            n: text.length,
            duration: text.length * 0.045,
            ease: "none",
            onUpdate: () => {
              const n = Math.round(typing.n);
              setTyped(text.slice(0, n));
              if (n - lastKey >= 2 && text[n - 1] !== " ") {
                lastKey = n;
                key();
              }
            },
          }, 2.6)
          .fromTo(q(`.${s.stampMark}`), { autoAlpha: 0, scale: 2.4, rotate: 8 }, { autoAlpha: 0.92, scale: 1, rotate: -12, duration: 0.2, ease: "power4.in", immediateRender: false }, 3.9)
          .call(() => stamp(), [], 4.08)
          .fromTo(q(`.${s.book}`), { y: 0 }, { y: 5, duration: 0.06, yoyo: true, repeat: 1, immediateRender: false }, 4.1)
          .fromTo(q(`.${s.ink}`), { scale: 0.6, autoAlpha: 0.5 }, { scale: 1.45, autoAlpha: 0, duration: 0.55, immediateRender: false }, 4.1)
          .fromTo(q(`.${s.sign}`), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.7 }, ">0.6")
          // tempo de leitura, com tudo parado
          .addLabel("end", ">2.2");
        tl.eventCallback("onComplete", () =>
          ready.then(() =>
            gsap
              .timeline({ onComplete: finish })
              .to(q(`.${s.stage}`), { scale: 1.08, duration: 1, ease: "power2.in" })
              .to(el, { autoAlpha: 0, duration: 0.8, ease: "power1.in" }, 0.15),
          ),
        );
      }

      /* ---------- gestos ---------- */
      const onTap = (e: PointerEvent) => {
        if ((e.target as Element).closest(`.${s.skip}`)) return;
        unlock();
        if (state === "waiting") open();
        else if (state === "flying") openSoon = true;
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") leave();
        else if (e.key === "Enter" || e.key === " ") {
          unlock();
          if (state === "waiting") open();
        }
      };
      const onSkip = () => {
        unlock();
        leave();
      };
      el.addEventListener("pointerdown", onTap);
      window.addEventListener("keydown", onKey);
      const skipBtn = q(`.${s.skip}`)[0];
      skipBtn?.addEventListener("click", onSkip);

      // as fontes chegam antes, para a carta não trocar de letra no meio
      // primeiro o logo se desenha no creme; depois o creme se abre para o mar e a carta chega
      const logo = gsap
        .timeline({ paused: true, onComplete: () => intro.play() })
        .fromTo(logoPath.current, { drawSVG: "0%", fillOpacity: 0 }, { drawSVG: "100%", duration: 1.8, ease: "power2.inOut" }, 0)
        .fromTo(q(`.${s.logoBar} i`), { scaleX: 0 }, { scaleX: 1, duration: 2.1, ease: "power1.out" }, 0)
        .to(logoPath.current, { fillOpacity: 1, strokeOpacity: 0, duration: 0.5 }, 1.6)
        .to(q(`.${s.logoBar}`), { autoAlpha: 0, duration: 0.3 }, 2.1)
        .to(q(`.${s.logoIntro}`), { autoAlpha: 0, duration: 0.8, ease: "power1.inOut" }, 2.4);
      all.push(logo);
      Promise.race([document.fonts?.ready, new Promise((res) => setTimeout(res, 800))]).then(() => logo.play());

      return () => {
        el.removeEventListener("pointerdown", onTap);
        window.removeEventListener("keydown", onKey);
        skipBtn?.removeEventListener("click", onSkip);
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className={s.root} role="dialog" aria-modal="true" aria-label="FASO">
      {/* céu e mar, bem claros, na hora de quem visita */}
      <div className={s.sky} aria-hidden="true">
        {/* o mar de verdade, na hora de quem visita (fotos do Pexels) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.photo} alt="" decoding="async" />
      </div>

      <Mono className={s.quick} title="FASO" />

      {/* começo: só o logo sendo desenhado, enquanto o site carrega (como na primeira versão) */}
      <div className={s.logoIntro} aria-hidden="true">
        <Mono className={s.logoMono} pathClass={s.logoPath} pathRef={logoPath} />
        <div className={s.logoBar}><i /></div>
      </div>

      {/* ouro: gradiente usado no monograma do selo, nos filetes e no passaporte */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <linearGradient id="faso-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f3e2b3" />
            <stop offset="0.35" stopColor="#c9a45c" />
            <stop offset="0.6" stopColor="#f6e7bd" />
            <stop offset="1" stopColor="#a8823e" />
          </linearGradient>
        </defs>
      </svg>

      <div className={s.stage}>
        {/* envelope e lacre num suporte inclinado: a carta chega de lado, em 3D */}
        <div className={s.tilt}>
        {/* o envelope: costas, a carta dentro, o bolso da frente e a aba */}
        <div className={s.env} aria-hidden="true">
          <svg className={s.envBack} viewBox="0 0 300 200" preserveAspectRatio="none">
            <rect className="envdraw" x="1" y="1" width="298" height="198" rx="4" />
          </svg>
          <span className={s.liner} />
          <div className={s.letter}>
            <i /><i /><i />
          </div>
          <svg className={s.pocket} viewBox="0 0 300 200" preserveAspectRatio="none">
            <path d="M0 2L150 118L300 2V200H0Z" />
            <path className="envdraw" d="M1 199L128 100M299 199L172 100M1 2L150 118L299 2" />
          </svg>
          <div className={s.flap}>
            <svg viewBox="0 0 300 112" preserveAspectRatio="none">
              <path className="envdraw" d="M1 1H299L150 110Z" />
              <path className={s.flapGold} d="M14 6H286L150 99Z" />
            </svg>
          </div>
        </div>

        {/* o lacre: o monograma da FASO sobre a cera */}
        <div className={s.sealBox}>
          <span className={s.wax} aria-hidden="true">
            <WaxSeal />
          </span>
          <Mono className={s.seal} title="FASO" pathClass={s.sealPath} pathRef={path} />
        </div>
        </div>

        {/* a ave, em traço, trazendo a carta */}
        <div className={s.bird} aria-hidden="true">
          {/* a ave como um símbolo: duas asas em arco, corpo mínimo e a carta presa por um fio */}
          <svg viewBox="0 0 130 92">
            <g className={s.wingFar}>
              <path className="birddraw" d="M63 42C54 28 38 19 12 21C30 25 45 33 56 46Z" />
            </g>
            <g className={s.wingNear}>
              <path className="birddraw" d="M67 42C76 28 92 19 118 21C100 25 85 33 74 46Z" />
            </g>
            <path className="birddraw" d="M56 45C58 41 72 41 74 45C72 49 58 49 56 45ZM56 45L50 50M56 45L49 46" />
            <g className={s.tiny}>
              <path className={`birddraw ${s.fine}`} d="M65 49V60" />
              <rect className="birddraw" x="56" y="60" width="18" height="13" rx="1.2" />
              <path className="birddraw" d="M56 60L65 67L74 60" />
            </g>
          </svg>
        </div>

        <p className={s.hint}>{P.tap}</p>

        {/* a carta e o passaporte, juntos */}
        <div className={s.duo}>
        {/* o passaporte aberto, que recebe o carimbo */}
        <div className={s.book} aria-hidden="true">
          <span className={s.ribbon} />
          <div className={s.page}>
            <svg className={s.lines} viewBox="0 0 70 100" preserveAspectRatio="none">
              <rect className="pdraw" x="0.6" y="0.6" width="68.8" height="98.8" rx="2" />
              <path className={`pdraw ${s.fine}`} d="M5 8h60M5 92h60" />
            </svg>
            <div className={s.inner}>
              <span className={s.label}>{P.passport}</span>
              <Mono className={s.pmono} />
              <span className={s.word}>FASO</span>
              <span className={s.mrz}>
                P&lt;BRAFASO&lt;&lt;TRAVEL&lt;DESIGN&lt;&lt;&lt;
                <br />
                GRU&lt;SAO&lt;PAULO&lt;&lt;{date.replace(/\s/g, "<")}
              </span>
            </div>
          </div>
          <div className={s.page}>
            <svg className={s.lines} viewBox="0 0 70 100" preserveAspectRatio="none">
              <rect className="pdraw" x="0.6" y="0.6" width="68.8" height="98.8" rx="2" />
            </svg>
            <span className={`${s.label} ${s.visa}`}>{P.letterLabel}</span>
            <p className={s.pText} aria-live="polite">
              <span className={s.ghost} aria-hidden="true">{P.letter}</span>
              <span className={s.typed}>
                {typed}
                <i className={s.caret} aria-hidden="true" />
              </span>
            </p>
            <p className={s.sign}>{BRAND.signature}</p>
            <div className={s.stampWrap}>
              <span className={s.ink} />
              <svg className={s.stampMark} viewBox="0 0 200 200">
                <defs>
                  <path id="stampRing" d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1-152 0" />
                </defs>
                <circle cx="100" cy="100" r="94" />
                <circle cx="100" cy="100" r="88" className={s.thin} />
                <circle cx="100" cy="100" r="60" className={s.dash} />
                <text className={s.ringText}>
                  <textPath href="#stampRing" textLength="470">{P.seal}</textPath>
                </text>
                <svg x="78" y="58" width="44" height="54" className={s.stampMono}>
                  <Mono />
                </svg>
                <text className={s.stampDate} x="100" y="138" textAnchor="middle">{date}</text>
              </svg>
            </div>
          </div>
        </div>
        </div>
      </div>

      <button className={s.skip} type="button">{P.skip}</button>
    </div>
  );
}

/**
 * O selo de cera: borda derretida e irregular, brilho de cera e o monograma prensado em baixo-relevo.
 * Tudo no verde da FASO; a luz é que desenha o relevo.
 */
/* borda derretida da cera, desenhada como caminho (sem filtro: fica nítida em qualquer navegador) */
const WAX_EDGE = (() => {
  const n = 72;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = 84 + 2.6 * Math.sin(a * 3 + 1) + 1.8 * Math.sin(a * 5 + 2.2) + 1.1 * Math.sin(a * 9 + 0.4) + 0.7 * Math.sin(a * 14 + 1.3);
    return [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
  });
  const mid = (p: number[], q: number[]) => [(p[0]! + q[0]!) / 2, (p[1]! + q[1]!) / 2];
  const f = (v: number[]) => `${v[0]!.toFixed(1)} ${v[1]!.toFixed(1)}`;
  let d = `M${f(mid(pts[n - 1]!, pts[0]!))}`;
  pts.forEach((pt, i) => (d += `Q${f(pt)} ${f(mid(pt, pts[(i + 1) % n]!))}`));
  return d + "Z";
})();

function WaxSeal() {
  return (
    <svg viewBox="0 0 200 200" className={s.waxSvg}>
      <defs>
        <radialGradient id="waxShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0.55" stopColor="#140c08" stopOpacity="0.45" />
          <stop offset="1" stopColor="#140c08" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="waxBody" cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor="#617a45" />
          <stop offset="0.5" stopColor="#3e5229" />
          <stop offset="1" stopColor="#223015" />
        </radialGradient>
        <radialGradient id="waxWell" cx="50%" cy="42%" r="62%">
          <stop offset="0" stopColor="#3a4f26" />
          <stop offset="1" stopColor="#2c3c1b" />
        </radialGradient>
        <linearGradient id="waxRim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14200a" stopOpacity="0.7" />
          <stop offset="1" stopColor="#a9bf86" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      {/* sombra macia sobre o papel */}
      <ellipse cx="104" cy="116" rx="104" ry="100" fill="url(#waxShadow)" />
      {/* o corpo da cera */}
      <path d={WAX_EDGE} fill="#1c2811" transform="translate(0 3)" />
      <path d={WAX_EDGE} fill="url(#waxBody)" />
      {/* reflexo de cera, pequeno, no alto à esquerda */}
      <ellipse cx="70" cy="52" rx="24" ry="8" fill="#e4ecd2" opacity="0.2" transform="rotate(-30 70 52)" />
      {/* o anel onde o sinete afundou: sombra no alto, luz embaixo */}
      <circle cx="100" cy="100" r="63" fill="url(#waxWell)" />
      <circle cx="100" cy="100" r="63" fill="none" stroke="url(#waxRim)" strokeWidth="2.4" />
      {/* o AF em relevo: luz embaixo/direita, sombra em cima/esquerda, e o desenho por cima */}
      <svg x="60" y="52" width="80" height="96" viewBox={MONO.viewBox}>
        <g transform="translate(1.2 1.4)">
          <path d={MONO.d} fillRule="evenodd" fill="#b9cb98" opacity="0.55" />
        </g>
        <g transform="translate(-1 -1.2)">
          <path d={MONO.d} fillRule="evenodd" fill="#0f1708" opacity="0.8" />
        </g>
        <path d={MONO.d} fillRule="evenodd" fill="#566e3a" />
      </svg>
    </svg>
  );
}
