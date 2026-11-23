"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin, useGSAP);
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.defaults({ ease: "power3.out" });
}

export const EASE = {
  outExpo: "expo.out",
  inOut: "power3.inOut",
};

/* As cenas são conduzidas pela rolagem do próprio visitante: andam só quando ele rola, na velocidade dele.
   Por isso a coreografia roda sempre, mesmo com "Reduzir movimento" ligado no sistema (que deixava
   textos empilhados e a janela sem travessia). O que se move sozinho (grão, Ken Burns) segue a preferência no CSS. */
export const isReduced = () => false;
export const isFine = () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;
export const isNarrow = () => typeof window !== "undefined" && window.innerWidth <= 820;

export { gsap, ScrollTrigger, SplitText, DrawSVGPlugin, useGSAP };
