"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { gsap, isReduced } from "@/lib/gsap";
import { lockScroll, unlockScroll } from "@/lib/scroll";
import { Mono } from "../ui/Mono";
import s from "./Curtain.module.css";

export type CurtainHandle = { close: (label: string) => Promise<void>; open: () => Promise<void> };

/** Cortina creme com topo em arco: sobe, desenha o monograma, mostra o próximo destino e sai por cima. */
const Curtain = forwardRef<CurtainHandle>(function Curtain(_, ref) {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const label = useRef<HTMLParagraphElement>(null);

  useImperativeHandle(ref, () => ({
    close: (text) =>
      new Promise<void>((done) => {
        lockScroll();
        label.current!.textContent = text;
        const r = isReduced();
        gsap.set(root.current, { visibility: "visible" });
        gsap
          .timeline({ onComplete: () => done() })
          .fromTo(panel.current, { yPercent: 100, borderRadius: "50% 50% 0 0 / 22vh 22vh 0 0" }, { yPercent: 0, borderRadius: "0% 0% 0 0 / 0vh 0vh 0 0", duration: r ? 0.2 : 0.95, ease: "expo.inOut" })
          .fromTo(path.current, { drawSVG: "0%", fillOpacity: 0 }, { drawSVG: "100%", duration: r ? 0.01 : 0.9, ease: "power2.inOut" }, r ? 0 : 0.45)
          .to(path.current, { fillOpacity: 1, duration: 0.35 }, ">-0.2")
          .fromTo(label.current, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5 }, "<");
      }),
    open: () =>
      new Promise<void>((done) => {
        const r = isReduced();
        gsap
          .timeline({
            onComplete: () => {
              gsap.set(root.current, { visibility: "hidden" });
              unlockScroll();
              done();
            },
          })
          .to([label.current, path.current], { autoAlpha: 0, y: -12, duration: 0.35, ease: "power2.in" })
          .to(panel.current, { yPercent: -100, borderRadius: "0 0 50% 50% / 0 0 22vh 22vh", duration: r ? 0.2 : 1.05, ease: "expo.inOut" }, "-=0.1")
          .set([label.current, path.current], { clearProps: "all" });
      }),
  }));

  return (
    <div ref={root} className={s.root} aria-hidden="true">
      <div ref={panel} className={s.panel}>
        <Mono className={s.mono} pathClass={s.path} pathRef={path} />
        <p ref={label} className={`${s.label} t-lead`} />
      </div>
    </div>
  );
});
export default Curtain;
