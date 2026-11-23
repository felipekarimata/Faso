"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, isReduced } from "@/lib/gsap";
import { setLenis, scrollToY, clearMarks, setMark, SCENES } from "@/lib/scroll";
import { bg } from "@/lib/bg";
import { sound } from "@/lib/audio";
import { DEST_BY_SLUG } from "@/content/destinations";
import { MESSAGES, type Locale } from "@/content/messages";
import { mediaFor, hasMedia } from "@/lib/media";
import { destinationOfDay, monthDay, seasonOf, sixForSeason } from "@/lib/calendar";
import { Ctx, type ExperienceCtx } from "./ExperienceContext";
import LiveBackground from "./bg/LiveBackground";
import Preloader from "./scenes/Preloader";
import Chrome from "./chrome/Chrome";
import Curtain, { type CurtainHandle } from "./chrome/Curtain";
import Room from "./scenes/Room";
import FlightRoute from "./scenes/FlightRoute";
import Experiences from "./scenes/Experiences";
import About from "./scenes/About";
import Differentials from "./scenes/Differentials";
import Care360 from "./scenes/Care360";
import Process from "./scenes/Process";
import World from "./scenes/World";
import BoardingPass from "./scenes/BoardingPass";
import Footer from "./scenes/Footer";
import { keepWhole } from "@/lib/text";
import { clockNow, isDemo } from "@/lib/clock";
import DemoClock from "./ui/DemoClock";

type Props = { locale: Locale; initialSlug: string; pinned: boolean };

export default function Experience({ locale, initialSlug, pinned }: Props) {
  const [slug, setSlug] = useState(initialSlug);
  const [entered, setEntered] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [demo, setDemo] = useState(false);
  const curtain = useRef<CurtainHandle>(null);
  const t = MESSAGES[locale];
  const dest = DEST_BY_SLUG[slug]!;

  // fundo e som acompanham o destino
  useEffect(() => {
    bg.setDest(slug);
    sound.setKind(dest.sound);
  }, [slug, dest.sound]);

  // relógio e virada de janela sem recarregar
  useEffect(() => {
    setNow(clockNow()); // no modo demonstração, o dia simulado entra logo depois da hidratação
    setDemo(isDemo());
    const id = setInterval(() => setNow(clockNow()), 30_000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (pinned || entered) return;
    const s = destinationOfDay(clockNow(), hasMedia).slug;
    if (s !== slug) setSlug(s);
    // só antes de entrar: depois, quem escolhe é o visitante
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  // rolagem suave (desktop e toque nativo), presa ao ticker do GSAP
  useEffect(() => {
    document.body.classList.add("is-loading");
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    if (isReduced()) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false, wheelMultiplier: 0.9 });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    lenis.on("scroll", (l: Lenis) => (bg.velocity = l.velocity));
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // marcas de navegação de cada cena (recalculadas a cada refresh)
  useEffect(() => {
    clearMarks();
    const sts = SCENES.slice(1).map((id) => {
      const st = ScrollTrigger.create({ trigger: `#${id}`, start: "top top" });
      setMark(id, () => st.start);
      return st;
    });
    setMark("casa", () => 0);
    ScrollTrigger.sort();
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(id);
      sts.forEach((s) => s.kill());
    };
  }, [slug, locale]);

  /* fim imaginário: o texto que rola some antes de chegar ao cabeçalho, nunca passa por baixo dele.
     Cada cena com data-fade recebe a posição do topo da tela em relação a ela (--mt), usada na máscara do CSS. */
  useEffect(() => {
    let raf = 0;
    const els = () => [...document.querySelectorAll<HTMLElement>("[data-fade]")];
    let list = els();
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const el of list) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh) continue;
        el.style.setProperty("--mt", `${Math.round(-r.top)}px`);
      }
    };
    const onScroll = () => void (raf ||= requestAnimationFrame(update));
    const mo = new MutationObserver(() => ((list = els()), onScroll()));
    mo.observe(document.getElementById("main") ?? document.body, { childList: true, subtree: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [slug]);

  const enter = useCallback((withSound?: boolean) => {
    // abertura com os botões: "Entrar com som" liga a música já no clique
    if (withSound !== undefined) {
      sound.set(withSound);
      document.body.classList.remove("is-loading");
      setEntered(true);
      setTimeout(() => {
        import("@/lib/scroll").then((m) => m.unlockScroll());
        ScrollTrigger.refresh();
      }, 50);
      return;
    }
    /* sem botões na entrada: a música começa no primeiro toque ou clique, se a pessoa não a desligou antes
       (o navegador só deixa tocar som depois de um gesto) */
    let pref: string | null = null;
    try {
      pref = localStorage.getItem("faso-sound");
    } catch {}
    if (pref !== "0") {
      const start = (e: Event) => {
        ["pointerdown", "keydown", "touchend"].forEach((e) => window.removeEventListener(e, start));
        // tocou no próprio botão de som: a escolha é dela
        if ((e.target as Element | null)?.closest?.("button[aria-pressed]")) return;
        try {
          if (localStorage.getItem("faso-sound") === "0") return;
        } catch {}
        if (!sound.on) sound.set(true);
      };
      ["pointerdown", "keydown", "touchend"].forEach((e) => window.addEventListener(e, start, { passive: true }));
    }
    document.body.classList.remove("is-loading");
    setEntered(true);
    setTimeout(() => {
      import("@/lib/scroll").then((m) => m.unlockScroll());
      ScrollTrigger.refresh();
    }, 50);
  }, []);

  const openDest = useCallback(
    async (next: string, fromHistory = false) => {
      if (!DEST_BY_SLUG[next] || next === slug) return;
      sound.chime(440);
      bg.peek(null);
      await curtain.current?.close(keepWhole(DEST_BY_SLUG[next]!.name[locale]));
      bg.setDest(next);
      setSlug(next);
      // no voltar/avançar do navegador, a URL já é a certa: não empilha outra
      const url = `/${locale}/destinos/${next}`;
      if (!fromHistory && location.pathname !== url) history.pushState({ slug: next }, "", url);
      scrollToY(0, { immediate: true });
      await new Promise((r) => setTimeout(r, 120));
      ScrollTrigger.refresh();
      await Promise.race([bg.ready, new Promise((r) => setTimeout(r, 900))]);
      await curtain.current?.open();
    },
    [slug, locale],
  );

  useEffect(() => {
    const onPop = () => {
      const m = location.pathname.match(/\/destinos\/([a-z-]+)/);
      const s = m?.[1] ?? destinationOfDay(clockNow(), hasMedia).slug;
      if (s !== slug) openDest(s, true);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [slug, openDest]);

  const season = seasonOf(monthDay(now));
  const value: ExperienceCtx = useMemo(
    () => ({
      locale, t, dest, media: mediaFor(slug), now, season,
      six: sixForSeason(season, hasMedia),
      openDest, entered,
      tr: (v) => v[locale],
    }),
    [locale, t, dest, slug, now, season, openDest, entered],
  );

  return (
    <Ctx.Provider value={value}>
      <a className="sr-only-focusable" href="#chegada">{t.a11y.skip}</a>
      <LiveBackground />
      <div className="film-grain" aria-hidden="true" />
      {!entered && <Preloader onEnter={enter} />}
      <Chrome />
      <Curtain ref={curtain} />
      {demo && <DemoClock now={now} locale={locale} />}
      <main key={slug} id="main">
        <Room />
        <FlightRoute />
        <Experiences />
        <Care360 />
        <Process />
        <World />
        <Differentials />
        <About />
        <BoardingPass />
        <Footer />
      </main>
    </Ctx.Provider>
  );
}
