"use client";

import { useEffect, useRef, useState } from "react";
import { Renderer, Program, Mesh, Triangle, Texture } from "ogl";
import { gsap } from "gsap";
import { bg } from "@/lib/bg";
import { mediaFor, coverOf, videoSrcFor } from "@/lib/media";
import { DEST_BY_SLUG } from "@/content/destinations";
import { VERTEX, FRAGMENT } from "./shaders";
import styles from "./LiveBackground.module.css";

type Layer = {
  key: string;
  tex: Texture;
  w: number;
  h: number;
  video?: HTMLVideoElement;
  photos?: string[];
};

const isMobile = () => typeof window !== "undefined" && (window.matchMedia("(max-width: 820px)").matches || window.matchMedia("(pointer: coarse)").matches);
const reduced = () => false;

function paletteCanvas(slug: string) {
  const p = DEST_BY_SLUG[slug]?.palette ?? ["#b9c098", "#eeece3", "#43542c"];
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, p[0]);
  g.addColorStop(0.58, p[1]);
  g.addColorStop(1, p[2]);
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 128);
  return c;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image();
    im.decoding = "async";
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });
}

function photoUrlsFor(slug: string) {
  const ms = mediaFor(slug);
  const w = isMobile() ? 960 : 1920;
  const pool = ms.photos.filter((p) => p.role !== "detail" || ms.photos.length < 3);
  return (pool.length ? pool : ms.photos).map((p) => (p.webp.find((s) => s.w === w) ?? p.webp[0]!).src);
}

export default function LiveBackground() {
  const wrap = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const [fbSlug, setFbSlug] = useState<string | null>(bg.active);

  useEffect(() => {
    const host = wrap.current!;
    const mobile = isMobile();
    const still = reduced();
    let renderer: Renderer;
    try {
      renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5), alpha: false, antialias: false, powerPreference: "high-performance" });
    } catch {
      setFallback(true);
      const un = bg.subscribe(() => setFbSlug(bg.active));
      bg.markReady();
      return () => void un();
    }
    const gl = renderer.gl;
    if (!gl) {
      setFallback(true);
      bg.markReady();
      return;
    }
    gl.canvas.setAttribute("aria-hidden", "true");
    host.appendChild(gl.canvas);

    const blank = new Texture(gl, { image: paletteCanvas("x"), generateMipmaps: false });
    const program = new Program(gl, {
      vertex: VERTEX,
      fragment: FRAGMENT,
      uniforms: {
        tA: { value: blank }, tB: { value: blank },
        rA: { value: [64, 128] }, rB: { value: [64, 128] },
        view: { value: [1, 1] }, mouse: { value: [0.5, 0.5] },
        time: { value: 0 }, mixv: { value: 0 },
        dim: { value: 1 }, tint: { value: [0.26, 0.33, 0.17] }, tintAmt: { value: 0 },
        water: { value: 1 }, zoom: { value: 1.06 }, seed: { value: 0 }, vel: { value: 0 },
      },
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
    const U = program.uniforms as Record<string, { value: any }>;

    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      U.view!.value = [gl.canvas.width, gl.canvas.height];
    };
    resize();
    window.addEventListener("resize", resize);

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / window.innerWidth;
      mouse.ty = e.clientY / window.innerHeight;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    /* ---------- camadas ---------- */
    const layers = new Map<string, Promise<Layer>>();
    const texFrom = (src: TexImageSource, w: number, h: number) =>
      new Texture(gl, { image: src as any, width: w, height: h, generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR, wrapS: gl.CLAMP_TO_EDGE, wrapT: gl.CLAMP_TO_EDGE });

    const makeLayer = (slug: string): Promise<Layer> => {
      const hit = layers.get(slug);
      if (hit) return hit;
      const p = (async (): Promise<Layer> => {
        const ms = mediaFor(slug);
        if (ms.video) {
          const cover = coverOf(slug)!;
          const im = await loadImage(cover.src).catch(() => null);
          const layer: Layer = im
            ? { key: slug, tex: texFrom(im, im.naturalWidth, im.naturalHeight), w: im.naturalWidth, h: im.naturalHeight }
            : { key: slug, tex: texFrom(paletteCanvas(slug), 64, 128), w: 9, h: 16 };
          if (!still) {
            const v = document.createElement("video");
            v.muted = true;
            v.loop = true;
            v.playsInline = true;
            v.setAttribute("playsinline", "");
            v.setAttribute("webkit-playsinline", "");
            v.preload = "auto";
            v.crossOrigin = "anonymous";
            v.src = videoSrcFor(ms.video);
            layer.video = v;
            // envia o quadro à placa de vídeo só quando o vídeo tem quadro novo (30 fps), não a cada repaint
            const rvfc = (v as HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number }).requestVideoFrameCallback?.bind(v);
            if (rvfc) {
              (layer as Layer & { rvfc?: boolean }).rvfc = true;
              const onFrame = () => {
                if (layer.tex.image === (v as unknown)) layer.tex.needsUpdate = true;
                rvfc(onFrame);
              };
              rvfc(onFrame);
            }
            v.addEventListener(
              "playing",
              () => {
                layer.tex.image = v as any;
                layer.w = v.videoWidth;
                layer.h = v.videoHeight;
                layer.tex.needsUpdate = true;
              },
              { once: true },
            );
          }
          return layer;
        }
        const urls = photoUrlsFor(slug);
        if (urls.length) {
          const im = await loadImage(urls[0]!).catch(() => null);
          if (im) return { key: slug, tex: texFrom(im, im.naturalWidth, im.naturalHeight), w: im.naturalWidth, h: im.naturalHeight, photos: urls };
        }
        return { key: slug, tex: texFrom(paletteCanvas(slug), 64, 128), w: 9, h: 16 };
      })();
      layers.set(slug, p);
      return p;
    };

    let A: Layer | null = null;
    let B: Layer | null = null;
    let transitioning = false;
    let pending: string | null = null;
    let wantKey: string | null = null;

    const playOnly = (layer: Layer | null) => {
      for (const lp of layers.values())
        lp.then((l) => {
          if (!l.video) return;
          if (l === layer && !document.hidden && !bg.covered) l.video.play().catch(() => {});
          else l.video.pause();
        });
    };

    const setUniformsFor = (slot: "A" | "B", l: Layer) => {
      U[slot === "A" ? "tA" : "tB"]!.value = l.tex;
      U[slot === "A" ? "rA" : "rB"]!.value = [l.w, l.h];
    };

    const goTo = async (slug: string, fast = false) => {
      wantKey = slug;
      if (transitioning) {
        pending = slug;
        return;
      }
      const next = await makeLayer(slug);
      if (wantKey !== slug) return;
      bg.waterScale = DEST_BY_SLUG[slug]?.sound === "mar" ? 1 : 0.15;
      if (!A) {
        A = next;
        setUniformsFor("A", A);
        setUniformsFor("B", A);
        playOnly(A);
        bg.markReady();
        return;
      }
      if (next === A) return playOnly(A);
      transitioning = true;
      B = next;
      setUniformsFor("B", B);
      playOnly(B);
      U.seed!.value = Math.random() * 10;
      U.mixv!.value = 0;
      await new Promise<void>((r) => gsap.to(U.mixv!, { value: 1, duration: still ? 0.3 : fast ? 1.1 : 1.9, ease: "power2.inOut", onComplete: r }));
      A = B;
      setUniformsFor("A", A);
      U.mixv!.value = 0;
      transitioning = false;
      if (pending && pending !== A.key) {
        const p = pending;
        pending = null;
        goTo(p, true);
      } else pending = null;
    };

    /* fotos sem vídeo: troca suave a cada 8 s */
    let photoTimer = 0;
    const photoTick = async () => {
      if (!A?.photos || A.photos.length < 2 || transitioning || document.hidden || bg.covered || bg.peekSlug) return;
      const idx = (A.photos.indexOf((A as any)._cur ?? A.photos[0]) + 1) % A.photos.length;
      const im = await loadImage(A.photos[idx]!).catch(() => null);
      if (!im || !A) return;
      const nl: Layer = { key: A.key, tex: texFrom(im, im.naturalWidth, im.naturalHeight), w: im.naturalWidth, h: im.naturalHeight, photos: A.photos };
      (nl as any)._cur = A.photos[idx];
      transitioning = true;
      setUniformsFor("B", nl);
      U.seed!.value = Math.random() * 10;
      await new Promise<void>((r) => gsap.to(U.mixv!, { value: 1, duration: 2.2, ease: "power2.inOut", onComplete: r }));
      A.tex.image && A.tex !== nl.tex && gl.deleteTexture((A.tex as any).texture);
      A = nl;
      layers.set(A.key, Promise.resolve(A));
      setUniformsFor("A", A);
      U.mixv!.value = 0;
      transitioning = false;
    };
    if (!still) photoTimer = window.setInterval(photoTick, 8000);

    const unsub = bg.subscribe(() => {
      const s = bg.active;
      if (s) goTo(s, !!bg.peekSlug);
      playOnly(transitioning ? B : A);
    });
    if (bg.active) goTo(bg.active);

    const onVis = () => playOnly(transitioning ? B : A);
    document.addEventListener("visibilitychange", onVis);

    /* ---------- laço ---------- */
    const t0 = performance.now();
    const L = { dim: 1, tintAmt: 0, water: 1, zoom: 1.06, tint: [0.26, 0.33, 0.17] };
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (document.hidden || bg.covered) return;
      const G = bg.target;
      const k = 0.06;
      L.dim += (G.dim - L.dim) * k;
      L.tintAmt += (G.tintAmt - L.tintAmt) * k;
      L.water += (G.water * bg.waterScale - L.water) * k;
      L.zoom += (G.zoom - L.zoom) * k * 0.6;
      for (let i = 0; i < 3; i++) L.tint[i]! += (G.tint[i]! - L.tint[i]!) * k;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      for (const l of [A, B]) if (l?.video && !(l as Layer & { rvfc?: boolean }).rvfc && l.tex.image === (l.video as any) && l.video.readyState >= 2) l.tex.needsUpdate = true;
      U.time!.value = still ? 0 : (performance.now() - t0) / 1000;
      U.mouse!.value = [mouse.x, mouse.y];
      U.dim!.value = L.dim;
      U.tintAmt!.value = L.tintAmt;
      U.water!.value = still ? 0 : L.water;
      U.zoom!.value = still ? 1.04 : L.zoom;
      U.tint!.value = L.tint;
      // velocidade suavizada, limitada; parado, volta a zero
      const v = still ? 0 : Math.max(-1, Math.min(1, bg.velocity / 60));
      U.vel!.value += (v - U.vel!.value) * 0.12;
      bg.velocity *= 0.9;
      renderer.render({ scene: mesh });
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(photoTimer);
      unsub();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      for (const lp of layers.values()) lp.then((l) => l.video && (l.video.pause(), l.video.removeAttribute("src"), l.video.load()));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      gl.canvas.remove();
    };
  }, []);

  return (
    <div ref={wrap} className={styles.bg} aria-hidden="true">
      {fallback && fbSlug && <FallbackLayer slug={fbSlug} />}
    </div>
  );
}

/** Sem WebGL: vídeo puro com object-fit, ou foto com Ken Burns em CSS. */
function FallbackLayer({ slug }: { slug: string }) {
  const ms = mediaFor(slug);
  const cover = coverOf(slug);
  const p = DEST_BY_SLUG[slug]?.palette ?? ["#b9c098", "#eeece3", "#43542c"];
  return (
    <div key={slug} className={styles.fallback}>
      {ms.video && !reduced() ? (
        <video autoPlay muted loop playsInline poster={cover?.src} src={videoSrcFor(ms.video)} />
      ) : cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cover.src} alt="" className={styles.kb} />
      ) : (
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${p[0]}, ${p[1]} 58%, ${p[2]})` }} />
      )}
    </div>
  );
}
