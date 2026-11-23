"use client";

import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => (lenis = l);
export const getLenis = () => lenis;

export function scrollToY(y: number, opts: { immediate?: boolean } = {}) {
  if (lenis) {
    const dist = Math.abs(y - window.scrollY) / window.innerHeight;
    lenis.scrollTo(y, {
      immediate: opts.immediate,
      duration: Math.min(4.2, 1.1 + dist * 0.3),
      easing: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
      force: true,
    });
  } else window.scrollTo({ top: y, behavior: opts.immediate ? "instant" : "smooth" });
}
export const lockScroll = () => (lenis ? lenis.stop() : (document.documentElement.style.overflow = "hidden"));
export const unlockScroll = () => (lenis ? lenis.start() : (document.documentElement.style.overflow = ""));

/** Posições de cada cena para o "Avançar" e a trilha lateral. */
export const SCENES = ["casa", "chegada", "experiencias", "tudo", "como", "mundo", "diferenciais", "quem", "convite"] as const;
export type SceneId = (typeof SCENES)[number];
const marks = new Map<string, () => number>();
export const setMark = (id: string, fn: () => number) => marks.set(id, fn);
export const clearMarks = () => marks.clear();
export const getMark = (id: string) => marks.get(id)?.();
