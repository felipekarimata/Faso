"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, isFine, isReduced } from "@/lib/gsap";
import { scrollToY, getMark, SCENES } from "@/lib/scroll";
import { sound } from "@/lib/audio";
import { localTime } from "@/lib/time";
import { waLink } from "@/content/brand";
import { useExperience } from "../ExperienceContext";
import { Mono } from "../ui/Mono";
import s from "./Chrome.module.css";

const useSound = () =>
  useSyncExternalStore(
    (fn) => sound.subscribe(fn),
    () => sound.on,
    () => false,
  );

export default function Chrome() {
  const { t, dest, locale, now, entered } = useExperience();
  const pathname = usePathname();
  const soundOn = useSound();
  const [active, setActive] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const [cursor, setCursor] = useState(false);
  // o botão flutuante some no convite final e no rodapé, que já têm o seu próprio botão e textos
  const [waHide, setWaHide] = useState(false);
  useEffect(() => {
    const seen = new Set<Element>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setWaHide(seen.size > 0);
    }, { rootMargin: "0px 0px -15% 0px" });
    const t = setTimeout(() => document.querySelectorAll("#convite, footer").forEach((el) => io.observe(el)), 500);
    return () => (clearTimeout(t), io.disconnect());
  }, [dest.slug]);
  useEffect(() => setCursor(isFine() && !isReduced()), []);
  const root = useRef<HTMLDivElement>(null);
  const lt = localTime(dest.tz, locale, now);
  const name = dest.name[locale];
  const otherLocale = locale === "pt" ? "en" : "pt";
  const otherPath = pathname.replace(/^\/(pt|en)/, `/${otherLocale}`);

  // cor dos controles conforme o fundo da cena sob o cabeçalho
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-ink]"));
    const sts = sections.map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: "top 48px",
        end: "bottom 48px",
        onToggle: (st) => st.isActive && root.current?.setAttribute("data-ink", el.dataset.ink!),
      }),
    );
    root.current?.setAttribute("data-ink", "dark");
    const onInk = (e: Event) => root.current?.setAttribute("data-ink", (e as CustomEvent<string>).detail);
    window.addEventListener("faso:ink", onInk);
    return () => {
      sts.forEach((x) => x.kill());
      window.removeEventListener("faso:ink", onInk);
    };
  }, [dest.slug]);

  // cena ativa
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY + window.innerHeight * 0.4;
      let idx = 0;
      SCENES.forEach((id, i) => {
        const m = getMark(id);
        if (m !== undefined && y >= m) idx = i;
      });
      setActive(idx);
      const last = getMark("convite");
      setAtEnd(last !== undefined && window.scrollY >= last - 10);
    };
    const onScroll = () => (raf ||= requestAnimationFrame(update));
    window.addEventListener("scroll", onScroll, { passive: true });
    ScrollTrigger.addEventListener("refresh", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      ScrollTrigger.removeEventListener("refresh", update);
    };
  }, []);

  // controles entram depois da abertura
  useEffect(() => {
    if (!entered) return;
    gsap.fromTo(root.current!.querySelectorAll("[data-reveal]"), { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.06, ease: "expo.out", delay: 0.6 });
  }, [entered]);

  const goNext = () => {
    const ys = SCENES.map((id) => (id === "casa" ? getMark("janela") ?? 0 : getMark(id)))
      .filter((v): v is number => v !== undefined)
      .sort((a, b) => a - b);
    const n = ys.find((v) => v > window.scrollY + 10);
    if (n !== undefined) scrollToY(n);
  };

  return (
    <div ref={root} className={s.chrome} data-ink="dark">
      <header className={s.header}>
        <button className={s.home} onClick={() => scrollToY(0)} aria-label="FASO" data-reveal data-cursor={t.cursor.open}>
          <Mono className={s.mono} />
        </button>
        <p className={`${s.clock} t-label`} data-reveal aria-live="off">
          <span className={s.dot} aria-hidden="true" />
          <span suppressHydrationWarning>{name}, {lt.text}</span>
        </p>
        <div className={s.right} data-reveal>
          <button className={s.sound} onClick={() => sound.toggle()} aria-pressed={soundOn} aria-label={soundOn ? t.sound.on : t.sound.off}>
            <span className={`${s.bars} ${soundOn ? s.barsOn : ""}`} aria-hidden="true">
              <i /><i /><i /><i />
            </span>
            <span className={s.soundTxt}>{soundOn ? t.sound.on : t.sound.off}</span>
          </button>
          <nav className={s.lang} aria-label={t.a11y.lang}>
            <Link href={locale === "pt" ? pathname : otherPath} aria-current={locale === "pt" ? "true" : undefined} lang="pt-BR" scroll={false}>PT</Link>
            <span aria-hidden="true">/</span>
            <Link href={locale === "en" ? pathname : otherPath} aria-current={locale === "en" ? "true" : undefined} lang="en" scroll={false}>EN</Link>
          </nav>
        </div>
      </header>

      <nav className={s.rail} aria-label={t.a11y.menu} data-reveal>
        {SCENES.map((id, i) => (
          <button key={id} className={i === active ? s.on : undefined} onClick={() => scrollToY(getMark(id) ?? 0)} aria-current={i === active ? "step" : undefined}>
            <span>{t.rail[i]}</span>
            <i aria-hidden="true" />
          </button>
        ))}
      </nav>

      <button className={`${s.next} ${atEnd ? s.nextEnd : ""}`} onClick={goNext} data-magnetic aria-label={t.next} data-reveal tabIndex={atEnd ? -1 : 0}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M6 13l6 6 6-6" />
        </svg>
      </button>

      <a className={`${s.wa} ${waHide ? s.waHide : ""}`} aria-hidden={waHide || undefined} tabIndex={waHide ? -1 : undefined} href={waLink(t.invite.wa(name))} target="_blank" rel="noopener" data-reveal data-magnetic onClick={() => sound.chime(659.25)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 19.5 5.3 15A8 8 0 1 1 9 18.7Z" />
        </svg>
        <span>WhatsApp</span>
      </a>

      {cursor && <Cursor />}
    </div>
  );
}

function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ring.current!;
    const xs = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
    const ys = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
    const move = (e: PointerEvent) => {
      xs(e.clientX);
      ys(e.clientY);
    };
    const over = (e: PointerEvent) => {
      const target = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor]");
      if (target?.dataset.cursor) {
        label.current!.textContent = target.dataset.cursor;
        el.classList.add(s.cursorBig!);
      } else {
        el.classList.remove(s.cursorBig!);
        const link = (e.target as HTMLElement).closest("a,button");
        el.classList.toggle(s.cursorLink!, !!link);
      }
    };
    /* botões magnéticos: puxados de leve pelo cursor, voltam com mola */
    let mag: HTMLElement | null = null;
    const magnet = (e: PointerEvent) => {
      const m = (e.target as HTMLElement).closest<HTMLElement>("[data-magnetic]");
      if (mag && mag !== m) {
        gsap.to(mag, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.45)" });
        mag = null;
      }
      if (!m) return;
      const r = m.getBoundingClientRect();
      gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * 0.26, y: (e.clientY - r.top - r.height / 2) * 0.34, duration: 0.5, ease: "power3.out" });
      mag = m;
    };
    window.addEventListener("pointermove", magnet, { passive: true });
    const leave = () => el.classList.add(s.cursorHide!);
    const enter = () => el.classList.remove(s.cursorHide!);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over);
    document.documentElement.addEventListener("pointerleave", leave);
    document.documentElement.addEventListener("pointerenter", enter);
    document.documentElement.classList.add("has-cursor");
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointermove", magnet);
      document.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.documentElement.removeEventListener("pointerenter", enter);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);
  return (
    <div ref={ring} className={s.cursor} aria-hidden="true">
      <span ref={label} />
    </div>
  );
}
