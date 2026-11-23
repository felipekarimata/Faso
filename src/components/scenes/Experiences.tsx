"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, isReduced, isNarrow } from "@/lib/gsap";
import { bg, LOOKS } from "@/lib/bg";
import { getLenis, lockScroll, unlockScroll } from "@/lib/scroll";
import { sound } from "@/lib/audio";
import { shuffle } from "@/lib/random";
import type { Photo } from "@/lib/media";
import { useExperience } from "../ExperienceContext";
import ArchMedia from "../ui/ArchMedia";
import s from "./Experiences.module.css";
import { lines } from "../ui/lines";

function pickSpots(photos: Photo[], randomize: boolean): (Photo | null)[] {
  const used = new Set<string>();
  const pool = randomize ? shuffle(photos) : photos;
  return [0, 1, 2].map((i) => {
    const cands = pool.filter((p) => p.spot === i && !used.has(p.id));
    const p = cands.find((c) => c.role !== "detail") ?? cands[0] ?? null;
    if (p) used.add(p.id);
    return p;
  });
}

export default function Experiences() {
  const { t, dest, media, locale } = useExperience();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [spots, setSpots] = useState(() => pickSpots(media.photos, false));
  const [open, setOpen] = useState<number | null>(null);
  const from = useRef<HTMLElement | null>(null);
  // galeria: abre na foto do arco tocado e segue pelas outras fotos do destino
  const [gi, setGi] = useState(0);
  const gallery = open === null ? [] : [spots[open] ?? null, ...media.photos.filter((p) => p.id !== spots[open]?.id)];
  const count = gallery.length;
  const go = (d: number) => {
    if (count < 2) return;
    setGi((g) => (g + d + count) % count);
    sound.chime(d > 0 ? 587.33 : 523.25);
  };
  const swipe = useRef<{ x: number; moved: boolean } | null>(null);
  useEffect(() => setSpots(pickSpots(media.photos, true)), [media.photos]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      ScrollTrigger.create({ trigger: root.current, start: "top 55%", end: "bottom 45%", onToggle: (st) => st.isActive && bg.setLook(LOOKS.exp) });
      gsap.from(q(`.${s.head} > *`), { autoAlpha: 0, y: 30, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 65%" } });
      const el = track.current!;
      if (isReduced()) {
        ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", onToggle: (st) => bg.setCovered(st.isActive) });
        return;
      }
      // a primeira janela começa no centro; o trilho corre até a última parar no centro
      const dx = () => Math.max(0, el.scrollWidth - window.innerWidth);
      const xt = gsap.to(el, {
        x: () => -dx(),
        ease: "none",
        scrollTrigger: {
          trigger: root.current, start: "top top", end: () => `+=${dx() * (isNarrow() ? 1.1 : 1.25)}`, pin: true, scrub: 0.6, invalidateOnRefresh: true,
          onToggle: (st) => bg.setCovered(st.isActive), // fundo creme cobre o vídeo: pausa o WebGL
        },
      });
      // no celular, arrastar para o lado também avança (e volta) o trilho, como rolar para baixo
      const sec = root.current!;
      let g: { x: number; y: number; dir: "h" | "v" | null } | null = null;
      const onStart = (e: TouchEvent) => {
        const t = e.touches[0]!;
        g = { x: t.clientX, y: t.clientY, dir: null };
      };
      const onMove = (e: TouchEvent) => {
        if (!g || !xt.scrollTrigger?.isActive) return;
        const t = e.touches[0]!;
        const ddx = t.clientX - g.x;
        const ddy = t.clientY - g.y;
        if (!g.dir) {
          if (Math.abs(ddx) < 8 && Math.abs(ddy) < 8) return;
          g.dir = Math.abs(ddx) > Math.abs(ddy) ? "h" : "v";
        }
        if (g.dir !== "h") return;
        e.preventDefault();
        const by = -ddx * (isNarrow() ? 1.1 : 1.25);
        const l = getLenis();
        if (l) l.scrollTo(l.scroll + by, { immediate: true, force: true });
        else window.scrollBy(0, by);
        g.x = t.clientX;
        g.y = t.clientY;
      };
      const onEnd = () => (g = null);
      sec.addEventListener("touchstart", onStart, { passive: true });
      sec.addEventListener("touchmove", onMove, { passive: false });
      sec.addEventListener("touchend", onEnd);
      sec.addEventListener("touchcancel", onEnd);
      q(`.${s.item}`).forEach((it) => {
        // a janela que passa pelo centro cresce e acende; as outras recuam
        // janelas de um avião só: a do centro acende, as outras ficam um pouco apagadas (sem mudar de tamanho)
        const win = it.querySelector(`.${s.arch}`);
        gsap
          .timeline({ scrollTrigger: { trigger: it, containerAnimation: xt, start: "left right", end: "right left", scrub: true } })
          .fromTo(win, { opacity: 0.55 }, { opacity: 1, ease: "power1.out" })
          .to(win, { opacity: 0.55, ease: "power1.in" });
        const media = it.querySelector(`.${s.parallax}`);
        if (media) gsap.fromTo(media, { xPercent: -8 }, { xPercent: 8, ease: "none", scrollTrigger: { trigger: it, containerAnimation: xt, start: "left right", end: "right left", scrub: true } });
      });
      gsap.fromTo(q(`.${s.arch}`), { clipPath: "inset(100% 0 0 0 round 46% / 34%)" }, { clipPath: "inset(0% 0 0 0 round 46% / 34%)", clearProps: "clipPath", duration: 1.6, stagger: 0.12, ease: "expo.inOut", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      return () => {
        sec.removeEventListener("touchstart", onStart);
        sec.removeEventListener("touchmove", onMove);
        sec.removeEventListener("touchend", onEnd);
        sec.removeEventListener("touchcancel", onEnd);
      };
    },
    { scope: root },
  );

  /* ---------- lightbox FLIP: do arco até a tela ---------- */
  const openLB = (i: number, el: HTMLElement) => {
    from.current = el;
    setGi(0);
    setOpen(i);
    sound.chime(493.88);
  };
  useEffect(() => {
    if (open === null) return;
    const box = document.querySelector<HTMLElement>(`.${s.lbMedia}`)!;
    const r = from.current!.getBoundingClientRect();
    lockScroll();
    document.documentElement.setAttribute("data-lb", "");
    const d = isReduced() ? 0.01 : 1.15;
    gsap
      .timeline()
      .fromTo(box, { left: r.left, top: r.top, width: r.width, height: r.height, borderRadius: `${r.width / 2}px ${r.width / 2}px 0 0` }, { left: 0, top: 0, width: "100vw", height: "100vh", borderRadius: 0, duration: d, ease: "expo.inOut" })
      .fromTo(`.${s.lbCap} > *, .${s.lbClose}, .${s.lbNav}`, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, stagger: 0.07, duration: 0.7, ease: "expo.out" }, "-=0.35");
    document.querySelector<HTMLButtonElement>(`.${s.lbClose}`)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLB();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const closeLB = () => {
    const box = document.querySelector<HTMLElement>(`.${s.lbMedia}`);
    const el = from.current;
    if (!box || !el) return setOpen(null);
    const r = el.getBoundingClientRect();
    gsap
      .timeline({
        onComplete: () => {
          setOpen(null);
          unlockScroll();
          document.documentElement.removeAttribute("data-lb");
          el.focus();
        },
      })
      .to(`.${s.lbCap} > *, .${s.lbClose}, .${s.lbNav}`, { autoAlpha: 0, duration: 0.25 })
      .to(box, { left: r.left, top: r.top, width: r.width, height: r.height, borderRadius: `${r.width / 2}px ${r.width / 2}px 0 0`, duration: isReduced() ? 0.01 : 0.95, ease: "expo.inOut" });
  };

  const name = dest.name[locale];
  return (
    <section ref={root} id="experiencias" className={s.scene} data-ink="light" aria-labelledby="exp-h">

      <div className={s.head} data-fade>
        <p className="t-label">{name}</p>
        <h2 id="exp-h" className="t-h1">{lines(t.exp.h)}</h2>
        <p className="t-lead">{lines(t.exp.p)}</p>
      </div>
      <div className={s.rail} data-fade>
      <div ref={track} className={s.track}>
        {dest.spots.map((sp, i) => {
          const photo = spots[i] ?? null;
          const alt = photo ? photo.alt[locale] : `${sp.name[locale]}, ${name}`;
          return (
            <article key={i} className={`${s.item} ${photo?.orient === "h" ? s.wide : ""}`}>

              <button className={`${s.arch} sheen`} onClick={(e) => openLB(i, e.currentTarget)} data-cursor={t.cursor.view} aria-label={`${sp.name[locale]}: ${sp.line[locale]}`}>
                <div className={s.parallax}>
                  <ArchMedia dest={dest} media={media} photo={photo} video={media.videoSpot === i} alt={alt} sizes="(max-width: 820px) 80vw, 40vw" />
                </div>
              </button>
              <div className={s.cap}>
                <p className={`${s.n} t-label`}>{String(i + 1).padStart(2, "0")}</p>
                <h3 className="t-h2">{sp.name[locale]}</h3>
                <p className="t-small">{lines(sp.line[locale])}</p>
              </div>
            </article>
          );
        })}
      </div>
      </div>

      {open !== null && (
        <div
          className={s.lb}
          role="dialog"
          aria-modal="true"
          aria-label={dest.spots[open]!.name[locale]}
          onClick={() => !swipe.current?.moved && closeLB()}
          onPointerDown={(e) => (swipe.current = { x: e.clientX, moved: false })}
          onPointerUp={(e) => {
            const sw = swipe.current;
            if (!sw) return;
            const dx = e.clientX - sw.x;
            if (Math.abs(dx) > 50) {
              sw.moved = true;
              go(dx < 0 ? 1 : -1);
            }
          }}
        >
          <div className={s.lbMedia}>
            {gi === 0 ? (
              <ArchMedia dest={dest} media={media} photo={spots[open] ?? null} video={media.videoSpot === open} alt={spots[open]?.alt[locale] ?? dest.spots[open]!.name[locale]} sizes="100vw" />
            ) : (
              <div key={gallery[gi]!.id} className={s.lbPhoto}>
                <ArchMedia dest={dest} media={media} photo={gallery[gi]!} video={false} alt={gallery[gi]!.alt[locale]} sizes="100vw" />
              </div>
            )}
            <div className={s.lbScrim} />
          </div>
          <div className={s.lbCap} aria-live="polite">
            <p className="t-label">
              {name}
              {count > 1 && <span className={s.lbCount}> · {String(gi + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>}
            </p>
            {gi === 0 ? (
              <>
                <h3 className="t-display">{dest.spots[open]!.name[locale]}</h3>
                <p className="t-lead">{dest.spots[open]!.line[locale]}</p>
              </>
            ) : (
              <p key={gi} className={`${s.lbAlt} t-h2`}>{gallery[gi]!.alt[locale]}</p>
            )}
          </div>
          {count > 1 && (
            <>
              <button className={`${s.lbNav} ${s.lbPrev}`} onClick={(e) => (e.stopPropagation(), go(-1))} aria-label={t.exp.prev} data-cursor={t.exp.prev}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
              </button>
              <button className={`${s.lbNav} ${s.lbNext}`} onClick={(e) => (e.stopPropagation(), go(1))} aria-label={t.exp.next} data-cursor={t.exp.next}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            </>
          )}
          <button className={s.lbClose} onClick={closeLB} aria-label={t.a11y.close} data-cursor={t.a11y.close}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            <span>{t.a11y.close}</span>
          </button>
        </div>
      )}
    </section>
  );
}
