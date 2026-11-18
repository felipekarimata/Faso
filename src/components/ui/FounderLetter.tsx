"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { gsap, isReduced } from "@/lib/gsap";
import { BRAND, waLink } from "@/content/brand";
import { lockScroll, unlockScroll } from "@/lib/scroll";
import { useExperience } from "../ExperienceContext";
import { Mono } from "./Mono";
import s from "./FounderLetter.module.css";
import { lines } from "./lines";

type Props = { open: boolean; onClose: () => void };

/**
 * A carta dos fundadores: o papel sobe, o lacre carimba, as linhas aparecem uma a uma
 * e as duas assinaturas são escritas à mão, uma depois da outra.
 */
export default function FounderLetter({ open, onClose }: Props) {
  const { t, locale, dest } = useExperience();
  const root = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const L = t.about.letter;

  useEffect(() => {
    if (!open || !root.current) return;
    const el = root.current;
    const back = document.activeElement as HTMLElement | null;
    lockScroll();
    const q = gsap.utils.selector(el);
    const reduced = isReduced();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "power2.out" })
        .fromTo(q(`.${s.paper}`), { y: reduced ? 0 : 120, rotate: reduced ? 0 : -2.5, autoAlpha: 0 }, { y: 0, rotate: -0.6, autoAlpha: 1, duration: reduced ? 0.01 : 1.4 }, 0.1)
        .fromTo(q(`.${s.seal}`), { scale: reduced ? 1 : 1.6, autoAlpha: 0, rotate: -30 }, { scale: 1, autoAlpha: 1, rotate: -8, duration: reduced ? 0.01 : 0.9, ease: "back.out(2)" }, 0.55)
        .fromTo(q(`.${s.line}`), { autoAlpha: 0, y: 14, filter: "blur(6px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: reduced ? 0.01 : 1.1, stagger: reduced ? 0 : 0.16 }, 0.7)
        .fromTo(q(`.${s.sign}`), { clipPath: "inset(-30% 100% -30% 0%)" }, { clipPath: "inset(-30% 0% -30% 0%)", duration: reduced ? 0.01 : 1.5, ease: "power1.inOut", stagger: 0.9 }, reduced ? 0.7 : 1.5)
        .fromTo(q(`.${s.after}`), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1 }, reduced ? 0.7 : 3.3);
    }, el);
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const f = el.querySelectorAll<HTMLElement>("a[href], button");
        if (!f.length) return;
        const first = f[0]!;
        const last = f[f.length - 1]!;
        if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus());
        else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      ctx.revert();
      unlockScroll();
      back?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div ref={root} className={s.overlay} role="dialog" aria-modal="true" aria-labelledby="letter-h" onClick={(e) => e.target === e.currentTarget && onClose()} data-lenis-prevent>
      <article className={s.paper}>
        <button ref={closeRef} className={s.close} onClick={onClose} aria-label={L.closeBtn} data-cursor={L.closeBtn}>
          <span aria-hidden="true" />
        </button>
        <span className={s.seal} aria-hidden="true">
          <Mono className={s.sealMono} />
        </span>
        <p className={`${s.label} ${s.line} t-label`} id="letter-h">{L.label}</p>
        <p className={`${s.greet} ${s.line}`}>{L.greet}</p>
        {L.paras.map((p, i) => (
          <p key={p} className={`${s.p} ${s.line} ${i === 0 ? s.drop : ""}`}>{lines(p)}</p>
        ))}
        <p className={`${s.closing} ${s.line}`}>{L.close}</p>
        <div className={s.signs}>
          {BRAND.founders.map((n) => (
            <p key={n} className={s.signer}>
              <span className={s.sign} aria-label={n}>{n.split(" ")[0]}</span>
              <span className={`${s.who} ${s.after} t-label`}>{n}</span>
            </p>
          ))}
        </div>
        <p className={`${s.role} ${s.after} t-label`}>
          {BRAND.foundersRole[locale]}, {BRAND.name}
        </p>
        <p className={`${s.motto} ${s.after}`}>{BRAND.signature}</p>
        <a className={`${s.cta} ${s.after}`} href={waLink(t.invite.wa(dest.name[locale]))} target="_blank" rel="noopener" data-magnetic>
          {L.cta} <span aria-hidden="true">→</span>
        </a>
      </article>
    </div>,
    document.body,
  );
}
