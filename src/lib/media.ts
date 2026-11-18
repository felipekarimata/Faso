import manifest from "@/content/media-manifest.json";
import tags from "@/content/media-tags.json";
import type { Localized } from "@/content/destinations";

type Src = { w: number; src: string };
export type Photo = {
  id: string;
  width: number;
  height: number;
  orient: "h" | "v";
  color: string;
  blur: string;
  avif: Src[];
  webp: Src[];
  spot: number | null;
  time: "dia" | "fim-de-tarde" | "noite";
  role: "hero" | "arch" | "detail";
  alt: Localized;
};
export type Video = {
  duration: number;
  src2560: string;
  src1920: string;
  src1280: string;
  posterAvif: string;
  posterWebp: string;
  posterBlur: string;
};
export type MediaSet = { photos: Photo[]; video: Video | null; videoSpot: number | null };

type ManifestPhoto = {
  id: string; width: number; height: number; orient: "h" | "v"; color: string; blur: string;
  srcs: { avif: Src[]; webp: Src[] };
};
type ManifestEntry = {
  photos: ManifestPhoto[];
  video?: { duration: number; sources: Record<string, string>; poster: { avif: string; webp: string }; posterBlur: string };
};
type TagEntry = { spot: number | null; time: Photo["time"]; role: Photo["role"]; alt: Localized; exclude?: boolean };

const M = manifest as unknown as Record<string, ManifestEntry>;
const T = tags as unknown as Record<string, Record<string, TagEntry | number | string>>;

const cache = new Map<string, MediaSet>();

export function mediaFor(slug: string): MediaSet {
  const hit = cache.get(slug);
  if (hit) return hit;
  const m = M[slug];
  const t = T[slug] ?? {};
  const photos: Photo[] = (m?.photos ?? [])
    .map((p) => {
      const tag = t[p.id] as TagEntry | undefined;
      if (tag?.exclude) return null;
      return {
        id: p.id, width: p.width, height: p.height, orient: p.orient, color: p.color, blur: p.blur,
        avif: p.srcs.avif, webp: p.srcs.webp,
        spot: tag?.spot ?? null, time: tag?.time ?? "dia", role: tag?.role ?? "detail",
        alt: tag?.alt ?? { pt: "", en: "" },
      } satisfies Photo;
    })
    .filter((p): p is Photo => p !== null);
  const v = m?.video;
  const video: Video | null = v
    ? {
        duration: v.duration, src2560: v.sources["2560"] ?? v.sources["1920"]!, src1920: v.sources["1920"]!, src1280: v.sources["1280"]!,
        posterAvif: v.poster.avif, posterWebp: v.poster.webp, posterBlur: v.posterBlur,
      }
    : null;
  const set = { photos, video, videoSpot: typeof t.videoSpot === "number" ? t.videoSpot : null };
  cache.set(slug, set);
  return set;
}

export const hasMedia = (slug: string) => mediaFor(slug).photos.length > 0 || mediaFor(slug).video !== null;

export function srcSet(list: Src[]) {
  return list.map((s) => `${s.src} ${s.w}w`).join(", ");
}

/** A melhor imagem para usar como pôster/fundo de um destino. */
export function coverOf(slug: string): { src: string; blur: string; color: string } | null {
  const ms = mediaFor(slug);
  if (ms.video) return { src: ms.video.posterWebp, blur: ms.video.posterBlur, color: "#1e2614" };
  const hero = ms.photos.find((p) => p.role === "hero") ?? ms.photos[0];
  if (!hero) return null;
  return { src: hero.webp.find((s) => s.w >= 1920)?.src ?? hero.webp[0]!.src, blur: hero.blur, color: hero.color };
}

/** Vídeo certo para esta tela: pela resolução física (tamanho × densidade), não pela largura da janela. */
export function videoSrcFor(v: Video): string {
  if (typeof window === "undefined") return v.src1920;
  const px = Math.max(window.screen.width, window.screen.height) * Math.min(window.devicePixelRatio || 1, 2);
  const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (save || px < 1500) return v.src1280;
  if (px < 2600) return v.src1920;
  return v.src2560;
}
