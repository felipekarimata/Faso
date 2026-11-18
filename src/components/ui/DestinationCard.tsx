"use client";

import { DEST_BY_SLUG } from "@/content/destinations";
import { mediaFor } from "@/lib/media";
import { bg } from "@/lib/bg";
import { useExperience } from "../ExperienceContext";
import Picture from "./Picture";
import ArchMedia from "./ArchMedia";
import s from "./DestinationCard.module.css";
import { glue } from "@/lib/text";
import { lines } from "./lines";

type Props = { slug: string; size?: "lg" | "md"; active?: boolean; progress?: boolean; onPeek?: (slug: string | null) => void };

export default function DestinationCard({ slug, size = "md", active, progress, onPeek }: Props) {
  const { locale, t, openDest } = useExperience();
  const d = DEST_BY_SLUG[slug]!;
  const ms = mediaFor(slug);
  const photo = ms.photos.find((p) => p.role === "arch") ?? ms.photos.find((p) => p.role === "hero") ?? ms.photos[0] ?? null;
  const peek = (v: string | null) => (onPeek ? onPeek(v) : bg.peek(v));
  const name = d.name[locale];

  return (
    <button
      className={`${s.card} ${s[size]} ${active ? s.active : ""}`}
      onClick={() => openDest(slug)}
      onPointerEnter={(e) => e.pointerType === "mouse" && peek(slug)}
      onPointerLeave={(e) => e.pointerType === "mouse" && peek(null)}
      onFocus={() => peek(slug)}
      onBlur={() => peek(null)}
      data-cursor={t.cursor.open}
      aria-label={`${name}, ${d.region[locale]}. ${d.why[locale]}. ${t.six.open}`}
    >
      <span className={`${s.arch} sheen`}>
        {photo ? (
          <Picture photo={photo} alt="" sizes={size === "lg" ? "(max-width: 820px) 80vw, 34vw" : "(max-width: 820px) 44vw, 16vw"} className={s.media} />
        ) : ms.video ? (
          <picture className={s.media}>
            <source type="image/avif" srcSet={ms.video.posterAvif} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ms.video.posterWebp} alt="" loading="lazy" decoding="async" />
          </picture>
        ) : (
          <ArchMedia dest={d} media={ms} photo={null} alt="" sizes="20vw" className={s.media} />
        )}
        {progress && <span className={s.progress} aria-hidden="true" />}
      </span>
      <span className={s.meta}>
        <span className={`${s.region} t-label`}>{d.region[locale]}</span>
        <span className={`${s.name} ${size === "lg" ? "t-h1" : "t-h2"}`}>{glue(name)}</span>
        <span className={`${s.why} t-small`}>{lines(d.why[locale])}</span>
      </span>
    </button>
  );
}
