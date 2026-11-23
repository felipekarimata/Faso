"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, isReduced, isNarrow } from "@/lib/gsap";
import { scrollToY, setMark, getMark } from "@/lib/scroll";
import { sound } from "@/lib/audio";
import { bg, LOOKS } from "@/lib/bg";
import { localTime, dayPhase } from "@/lib/time";
import { useExperience } from "../ExperienceContext";
import s from "./Room.module.css";
import { glue } from "@/lib/text";
import { readMem } from "@/lib/random";
import { lines } from "../ui/lines";
import { coverOf } from "@/lib/media";

const ink = (v: "light" | "dark") => window.dispatchEvent(new CustomEvent("faso:ink", { detail: v }));

export default function Room() {
  const { t, dest, locale, now, entered } = useExperience();
  const cover = coverOf(dest.slug);
  const root = useRef<HTMLElement>(null);
  const lt = localTime(dest.tz, locale, now);
  const phase = dayPhase(lt.hour);
  const name = dest.name[locale];
  // quem volta é recebido de novo; lido depois da abertura, quando a visita já foi contada
  const [returning, setReturning] = useState(false);
  useEffect(() => {
    if (entered) setReturning(readMem().visits > 1);
  }, [entered]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const svg = q(`.${s.room}`)[0] as unknown as SVGSVGElement;
      const reduced = isReduced();
      const narrow = isNarrow();
      const portrait = () => window.innerHeight > window.innerWidth * 1.05;
      const fit = () => svg.setAttribute("viewBox", portrait() ? "620 -330 760 1330" : "0 0 1600 1000");
      fit();
      window.addEventListener("resize", fit);

      /* ---------- cortinas, poeira e parallax (laço próprio) ---------- */
      const curL = q("#curLp")[0]!, curLf = q("#curLf")[0]!, curR = q("#curRp")[0]!, curRf = q("#curRf")[0]!;
      const state = { gust: 0, mx: 0, my: 0, visible: true };
      const curtain = (left: boolean, tm: number) => {
        const x0 = left ? 735 : 1265, x1 = left ? 850 : 1150, top = 150, bot = 828, n = 18;
        const amp = (reduced ? 0 : 4) + state.gust * 18;
        const mx = state.mx * 10;
        const dir = left ? 1 : -1;
        let d = `M${x0} ${top}L${x1} ${top}`;
        let last = x1;
        for (let i = 0; i <= n; i++) {
          const y = top + ((bot - top) * i) / n, k = (y - top) / (bot - top);
          const sw = Math.sin(tm * 0.9 + y * 0.012) * amp * k - mx * k * dir;
          last = x1 - sw * dir;
          d += `L${last.toFixed(1)} ${y.toFixed(1)}`;
        }
        d += `Q${((x0 + last) / 2).toFixed(1)} ${bot + 10} ${x0} ${bot}Z`;
        let f = "";
        for (const r of [0.25, 0.5, 0.75]) {
          const xf = x0 + (x1 - x0) * r;
          f += `M${xf.toFixed(1)} ${top}`;
          for (let i = 1; i <= n; i++) {
            const y = top + ((bot - top) * i) / n, k = (y - top) / (bot - top);
            const sw = Math.sin(tm * 0.9 + y * 0.012 + r * 2) * amp * k * r - mx * k * r * dir;
            f += `L${(xf + sw).toFixed(1)} ${y.toFixed(1)}`;
          }
        }
        return [d, f] as const;
      };
      const dustG = q("#dust")[0]!;
      const dust = Array.from({ length: narrow ? 14 : 30 }, () => {
        const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("r", (Math.random() * 1.6 + 0.6).toFixed(2));
        c.setAttribute("fill", "#fffbe9");
        dustG.appendChild(c);
        return { el: c, x: 820 + Math.random() * 420, y: 300 + Math.random() * 640, s: 0.2 + Math.random() * 0.5, ph: Math.random() * 6.28 };
      });
      const farM = q("#farM")[0]!, nearM = q("#nearM")[0]!, beam = q("#beam")[0]!;
      const onMove = (e: PointerEvent) => {
        state.mx = e.clientX / window.innerWidth - 0.5;
        state.my = e.clientY / window.innerHeight - 0.5;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      const t0 = performance.now();
      const tick = () => {
        if (!state.visible) return;
        const tm = (performance.now() - t0) / 1000;
        const [dl, fl] = curtain(true, tm);
        const [dr, fr] = curtain(false, tm);
        curL.setAttribute("d", dl);
        curLf.setAttribute("d", fl);
        curR.setAttribute("d", dr);
        curRf.setAttribute("d", fr);
        state.gust *= 0.985;
        if (!reduced) {
          for (const p of dust) {
            const y = p.y - ((tm * p.s * 14) % 640);
            p.el.setAttribute("cx", (p.x + Math.sin(tm * 0.6 + p.ph) * 12).toFixed(1));
            p.el.setAttribute("cy", (y < 300 ? y + 640 : y).toFixed(1));
            p.el.setAttribute("opacity", (0.25 + 0.5 * Math.abs(Math.sin(tm * 0.8 + p.ph))).toFixed(2));
          }
          farM.setAttribute("transform", `translate(${(-state.mx * 10).toFixed(2)} ${(-state.my * 6).toFixed(2)})`);
          nearM.setAttribute("transform", `translate(${(-state.mx * 28).toFixed(2)} ${(-state.my * 12).toFixed(2)})`);
          beam.setAttribute("opacity", (0.42 + 0.08 * Math.sin(tm * 0.5)).toFixed(3));
        }
      };
      gsap.ticker.add(tick);

      /* ---------- travessia da janela ---------- */
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: reduced ? "+=60%" : narrow ? "+=240%" : "+=340%",
          pin: true,
          refreshPriority: 10,
          scrub: reduced ? true : 0.6,
          onUpdate: (st) => {
            state.visible = st.progress < 0.985;
            sound.setOpen(Math.pow(Math.max(0, (st.progress - 0.45) / 0.45), 1.5));
            ink(st.progress > 0.78 ? "dark" : "light");
          },
          onToggle: (st) => {
            if (st.isActive) {
              bg.setLook(LOOKS.full);
              bg.setCovered(false);
            }
          },
          onLeaveBack: () => ink("light"),
        },
      });
      setMark("janela", () => (tl.scrollTrigger ? tl.scrollTrigger.end - 2 : 0));
      if (reduced) {
        tl.to(q(`.${s.copy}`), { autoAlpha: 0, duration: 0.5 }).to(svg, { autoAlpha: 0, duration: 0.5 }, 0.3);
      } else {
        // as duas frases ocupam o mesmo lugar. A opacidade de cada uma é uma função direta do tempo
        // da timeline (já suavizado pelo scrub): nunca ficam as duas na tela, venha a rolagem de onde vier.
        const leadEl = q(`.${s.lead}`)[0] as HTMLElement;
        const todayEl = q(`.${s.today}`)[0] as HTMLElement;
        const hintEl = q(`.${s.hint}`)[0] as HTMLElement | undefined;
        const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
        const ease = (v: number) => v * v * (3 - 2 * v);
        const show = (el: HTMLElement | undefined, a: number, y: number) => {
          if (!el) return;
          el.style.opacity = String(a);
          el.style.visibility = a < 0.01 ? "hidden" : "visible";
          el.style.translate = `0 ${y}px`;
        };
        const copy = () => {
          const time = tl.time();
          const lead = 1 - ease(clamp01((time - 0.25) / 0.6));
          const tIn = ease(clamp01((time - 1.3) / 0.8));
          const tOut = ease(clamp01((time - 3.3) / 0.7));
          show(leadEl, lead, -50 * (1 - lead));
          show(todayEl, tIn * (1 - tOut), 50 * (1 - tIn) - 40 * tOut);
          show(hintEl, 1 - clamp01(time / 0.4), 0);
        };
        tl.eventCallback("onUpdate", copy);
        copy();
        tl.to("#lampShade", { opacity: 0.85, duration: 0.5 }, 1.2)
          .to("#lampCone", { opacity: 1, duration: 0.6 }, 1.25)
          .to(q(`.${s.lampGlow}`), { opacity: 1, duration: 0.6 }, 1.25)
          .to("#caseLid", { rotate: 100, transformOrigin: "100% 100%", duration: 0.8, ease: "power2.out" }, 1.4)
          .to("#caseClothes", { opacity: 1, duration: 0.4 }, 1.55)
          .fromTo("#caseClothes", { y: 8 }, { y: 0, duration: 0.6, ease: "back.out(2)" }, 1.55);
        // a cortina já cede desde a primeira rolagem e abre de vez quando a frase de hoje sai
        tl.to("#curL", { x: -36, duration: 2.6, ease: "sine.inOut" }, 0.2)
          .to("#curR", { x: 36, duration: 2.6, ease: "sine.inOut" }, 0.2)
          .to("#curL", { x: -150, duration: 1.3, ease: "power2.inOut", onStart: () => void (state.gust = 1) }, 3.1)
          .to("#curR", { x: 150, duration: 1.3, ease: "power2.inOut" }, 3.1)
          .to("#leafL", { scaleX: 0.1, skewY: -8, svgOrigin: "820 560", duration: 1.2, ease: "power2.inOut" }, 3.6)
          .to("#leafR", { scaleX: 0.1, skewY: 8, svgOrigin: "1180 560", duration: 1.2, ease: "power2.inOut" }, 3.6)
          .to("#dust", { autoAlpha: 0, duration: 0.5 }, 4.4)
          .to(q(`.${s.vig}`), { autoAlpha: 0, duration: 1.2 }, 4.4)
          .to(["#curL", "#curR"], { autoAlpha: 0, duration: 0.9, ease: "power1.in" }, 4.5)
          .to("#far", { scale: 11, svgOrigin: "1000 520", duration: 3, ease: "power2.in" }, 4.5)
          .to("#near", { scale: 16, svgOrigin: "1000 760", duration: 2.4, ease: "power2.in" }, 4.5)
          .to("#near", { autoAlpha: 0, duration: 0.8 }, 5.4)
          .to(svg, { autoAlpha: 0, duration: 0.6 }, 7.1);
      }

      return () => {
        gsap.ticker.remove(tick);
        window.removeEventListener("resize", fit);
        window.removeEventListener("pointermove", onMove);
      };
    },
    { scope: root },
  );

  /* ---------- entrada: os traços se desenham (depois da abertura, ou ao trocar de destino) ---------- */
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const reduced = isReduced();
      if (!entered) {
        gsap.set(q(".draw"), { drawSVG: "0%" });
        gsap.set(q(`.${s.lead} > *, #curL, #curR, .fill-in`), { autoAlpha: 0 });
        return;
      }
      const split = new SplitText(q(`.${s.lead} h1`), { type: "words", wordsClass: "split-word" });
      gsap
        .timeline({ delay: 0.1 })
        .set(q(`.${s.lead} > *`), { autoAlpha: 1 })
        .fromTo(q(".draw"), { drawSVG: "0%" }, { drawSVG: "100%", duration: reduced ? 0.01 : 2.6, ease: "power2.inOut", stagger: 0.12 }, 0)
        .fromTo(["#curL", "#curR"], { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.6 }, 0.3)
        .fromTo(q(".fill-in"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.6 }, 0.9)
        .fromTo(split.words, { yPercent: 110 }, { yPercent: 0, stagger: 0.05, duration: 1.2, ease: "expo.out" }, 0.35)
        .fromTo(q(`.${s.leadCta} > *`), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "expo.out" }, 1.4);
    },
    { scope: root, dependencies: [entered] },
  );

  const openWindow = () => {
    sound.chime(392);
    scrollToY(getMark("janela") ?? window.innerHeight * 4);
  };

  return (
    <section ref={root} id="casa" className={s.casa} data-phase={phase} data-ink="light" aria-label={t.rail[0]}>
      <svg className={s.room} viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f2efe7" />
            <stop offset=".75" stopColor="#ebe7da" />
            <stop offset="1" stopColor="#e4dfd0" />
          </linearGradient>
          <linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e2dccb" />
            <stop offset="1" stopColor="#d6cfba" />
          </linearGradient>
          <linearGradient id="gBeam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--beam)" stopOpacity=".8" />
            <stop offset="1" stopColor="var(--beam)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="gCur" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fbf9f2" />
            <stop offset=".14" stopColor="#e6e0d0" />
            <stop offset=".28" stopColor="#fbf8f0" />
            <stop offset=".44" stopColor="#e3dccb" />
            <stop offset=".6" stopColor="#faf7ee" />
            <stop offset=".78" stopColor="#e5dfcf" />
            <stop offset="1" stopColor="#f6f2e8" />
          </linearGradient>
          <linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".24" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".03" />
            <stop offset="1" stopColor="#fff" stopOpacity=".14" />
          </linearGradient>
          <radialGradient id="gLamp">
            <stop offset="0" stopColor="#ffe3a6" stopOpacity=".9" />
            <stop offset=".4" stopColor="#ffd98a" stopOpacity=".35" />
            <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gCone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffd98a" stopOpacity=".55" />
            <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="gMirror" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#cfd7e3" />
            <stop offset=".6" stopColor="#e9ece9" />
            <stop offset="1" stopColor="#d8dcd6" />
          </linearGradient>
        </defs>
        <g id="farM">
          <g id="far">
            <path d="M-3000 -3000H4600V820H-3000Z M820 820V360A180 180 0 0 1 1180 360V820Z" fill="url(#gWall)" fillRule="evenodd" />
            <rect x="-3000" y="820" width="7600" height="3000" fill="url(#gFloor)" />
            <path className={s.boards} d={BOARDS} />
            {/* boiserie: painéis de moldura fina nas paredes */}
            <path className={`${s.ln} ${s.panel}`} d={PANELS} />
            {/* luz da hora local: tinge parede e chão, nunca a janela */}
            <g className={s.light}>
              <path d="M-3000 -3000H4600V820H-3000Z M820 820V360A180 180 0 0 1 1180 360V820Z" fillRule="evenodd" />
              <rect x="-3000" y="820" width="7600" height="3000" />
            </g>
            <path className={s.ln} d="M-3000 806H812M1188 806H4600M-3000 820H4600" />
            <polygon id="beam" className={s.beam} points="830,820 1170,820 1560,1000 480,1000" fill="url(#gBeam)" opacity=".5" />
            <g id="leafL">
              <path d="M820 820V360A180 180 0 0 1 1000 180V820Z" fill="url(#gGlass)" />
              <path className={s.ln} d="M820 820V360A180 180 0 0 1 1000 180V820ZM820 470H1000M820 640H1000M836 806V362A164 164 0 0 1 984 197V806Z" />
            </g>
            <g id="leafR">
              <path d="M1180 820V360A180 180 0 0 0 1000 180V820Z" fill="url(#gGlass)" />
              <path className={s.ln} d="M1180 820V360A180 180 0 0 0 1000 180V820ZM1000 470H1180M1000 640H1180M1164 806V362A164 164 0 0 0 1016 197V806Z" />
            </g>
            <path className={s.ln} d="M808 822V358A192 192 0 0 1 1192 358V822" style={{ strokeWidth: 2.4 }} />
            <path className={s.ln} d="M780 148H1220" style={{ strokeWidth: 2 }} />
            <circle cx="780" cy="148" r="5" className={s.knob} />
            <circle cx="1220" cy="148" r="5" className={s.knob} />
            <g id="curL">
              <path id="curLp" fill="url(#gCur)" fillOpacity=".97" />
              <path id="curLf" className={s.ln} style={{ strokeOpacity: 0.35 }} />
            </g>
            <g id="curR">
              <path id="curRp" fill="url(#gCur)" fillOpacity=".97" />
              <path id="curRf" className={s.ln} style={{ strokeOpacity: 0.35 }} />
            </g>
            <g id="dust" />
          </g>
        </g>
        <g id="nearM">
          <g id="near">
            {/* luminária de chão, entre a janela e a poltrona: acende à noite */}
            <ellipse cx="1260" cy="436" rx="210" ry="210" fill="url(#gLamp)" className={s.lampGlow} />
            <g transform="translate(-100 0)">
              {/* quando a sugestão aparece, o abajur acende: a ideia da viagem */}
              <polygon id="lampCone" points="1320,472 1400,472 1470,815 1250,815" fill="url(#gCone)" opacity="0" />
              <path id="lampShade" d="M1316 472H1404L1388 400H1332Z" fill="#f6d27a" opacity="0" />
              <path className={`${s.ln} draw`} d="M1326 815A34 6 0 1 0 1394 815A34 6 0 1 0 1326 815M1360 815V472M1316 472H1404L1388 400H1332Z" />
            </g>
            {/* a mala, de lado: abre cheia de roupa quando a sugestão aparece (estamos preparando a viagem) */}
            <g id="case" transform="translate(-330 0)">
              <g id="caseClothes" opacity="0">
                <path d="M664 752Q672 728 700 734Q712 722 734 730Q750 718 772 728Q792 722 808 738Q820 744 818 752Z" style={{ fill: "#efe6d2" }} className={s.ln} />
                <path d="M676 746Q690 732 712 740Q730 734 744 744" fill="none" className={`${s.ln} ${s.fine}`} />
                <path d="M742 742Q760 726 786 734Q800 738 806 748Z" style={{ fill: "#d7dcc6" }} className={s.ln} />
                <path d="M690 750Q700 740 722 744L728 752Z" style={{ fill: "#b9c098" }} className={s.ln} />
                <path d="M672 748Q652 752 648 780Q647 792 654 798" fill="none" className={s.ln} />
              </g>
              <path className={`${s.ln} draw`} d="M656 752H828Q834 752 834 758V806Q834 812 828 812H656Q650 812 650 806V758Q650 752 656 752ZM650 776H834M700 752V812M784 752V812M732 776V790H752V776M662 812V818M822 812V818" />
              <g id="caseLid">
                <path className={`${s.ln} draw`} d="M656 734H828Q834 734 834 740V752H650V740Q650 734 656 734ZM724 734V726Q724 722 728 722H756Q760 722 760 726V734" style={{ fill: "#f1ead9" }} />
              </g>
            </g>
            {/* mesa com vaso, ao lado da mala */}
            <g transform="translate(-40 0)">
              <path className={`${s.ln} draw`} d="M594 700A46 8 0 1 0 686 700A46 8 0 1 0 594 700M640 708V808M610 812A30 5 0 1 0 670 812A30 5 0 1 0 610 812" />
              <path className={`${s.ln} draw`} d="M626 698Q616 668 630 648Q635 640 633 628H647Q645 640 650 648Q664 668 654 698ZM640 628Q636 588 606 556M640 628Q652 582 684 548M640 624Q642 590 648 558M606 556Q596 548 600 538M684 548Q694 540 692 530" />
            </g>
            {/* espelho em arco e poltrona, à direita */}
            <g transform="translate(1010 -14)">
              {/* o espelho reflete o destino do dia (imagem espelhada) com um brilho de vidro por cima */}
              <clipPath id="mirrorClip">
                <path d="M398 446V354A46 46 0 0 1 490 354V446Z" />
              </clipPath>
              <g clipPath="url(#mirrorClip)" className="fill-in">
                {cover && <image href={cover.src} x={398} y={308} width={92} height={138} preserveAspectRatio="xMidYMid slice" transform="translate(888 0) scale(-1 1)" opacity=".92" />}
                <path d="M398 446V354A46 46 0 0 1 490 354V446Z" fill="url(#gMirror)" opacity={cover ? 0.35 : 0.7} />
              </g>
              <path className={`${s.ln} draw`} d="M392 452V352A52 52 0 0 1 496 352V452Z" />
              <path className={`${s.ln} draw`} d="M330 735V700Q330 680 352 678H518Q540 680 540 700V735ZM345 678Q330 560 362 522Q440 500 518 522Q550 560 534 678M322 742Q300 642 340 630Q358 640 350 700M548 742Q570 642 530 630Q512 640 520 700M318 742H552M350 742L338 812M520 742L532 812" />
            </g>
            {/* tapete */}
            <g transform="translate(240 0)">
              <path className={`${s.ln} ${s.fine} draw`} d="M340 905A420 52 0 1 0 1180 905A420 52 0 1 0 340 905M372 905A388 44 0 1 0 1148 905A388 44 0 1 0 372 905" style={{ strokeOpacity: 0.45 }} />
            </g>
          </g>
        </g>
      </svg>
      <div className={s.vig} aria-hidden="true" />

      <div className={`${s.copy} ${s.lead}`}>
        <h1 className="t-display">{lines(t.casa.h)}</h1>
        <div className={s.leadCta}>
          <button className={s.open} onClick={() => scrollToY(getMark("mundo") ?? 0)} data-magnetic>
            {t.casa.more}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
          <button className={s.open} onClick={() => scrollToY(getMark("diferenciais") ?? 0)} data-magnetic>
            {t.casa.how}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        </div>
      </div>

      <div className={`${s.copy} ${s.today}`}>
        <p className={s.lede}>{t.casa.today}</p>
        <h2 className={`${s.name} t-display`}>{glue(name)}</h2>
        <p className={s.where}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.8-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></svg>
          {dest.region[locale]}
        </p>
        <button className={s.open} onClick={openWindow} data-magnetic>
          {t.casa.open}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>

      <button className={s.hint} onClick={openWindow} aria-label={t.casa.open}>
        <span>{t.casa.scroll}</span>
        <i aria-hidden="true" />
      </button>

      {/* a janela também abre com clique e teclado */}
      <button className={s.windowHit} onClick={openWindow} aria-label={`${t.casa.open}: ${name}`} data-cursor={t.cursor.open} />
    </section>
  );
}

/* boiserie: painel alto e painel baixo, com moldura interna, dos dois lados da janela */
const PANELS = (() => {
  const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
  let d = "M-3000 600H770M1230 600H4600"; // rodameio
  const cols = [-420, -150, 120, 390, 1270, 1540, 1810, 2080];
  for (const x of cols) {
    const w = 230;
    d += rect(x, 190, w, 380) + rect(x + 14, 204, w - 28, 352);
    d += rect(x, 630, w, 150) + rect(x + 14, 644, w - 28, 122);
  }
  return d;
})();

/* assoalho em perspectiva */
const BOARDS = (() => {
  let b = "";
  for (let x = -2400; x <= 4400; x += 150) {
    const x2 = x + (1000 - x) * 0.409;
    b += `M${x} 1000L${x2.toFixed(1)} 820`;
  }
  return b;
})();
