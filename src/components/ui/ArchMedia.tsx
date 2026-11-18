"use client";

import type { Destination } from "@/content/destinations";
import type { MediaSet, Photo } from "@/lib/media";
import Picture from "./Picture";
import s from "./ArchMedia.module.css";

type Props = {
  dest: Destination;
  media: MediaSet;
  photo: Photo | null;
  /** Usa o vídeo do destino quando não há foto daquele ponto. */
  video?: boolean;
  alt: string;
  sizes: string;
  className?: string;
};

/** O conteúdo de uma moldura: foto, vídeo em loop ou, sem mídia, a paleta do destino com o nome. */
export default function ArchMedia({ dest, media, photo, video, alt, sizes, className }: Props) {
  if (photo) return <Picture photo={photo} alt={alt} sizes={sizes} className={`${s.fill} ${className ?? ""}`} />;
  if (video && media.video)
    return (
      <video
        className={`${s.fill} ${className ?? ""}`}
        src={media.video.src1280}
        poster={media.video.posterWebp}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        aria-label={alt}
      />
    );
  const [a, b, c] = dest.palette;
  return (
    <div className={`${s.fill} ${s.palette} ${className ?? ""}`} style={{ background: `linear-gradient(170deg, ${a}, ${b} 58%, ${c})` }} role="img" aria-label={alt}>
      <span>{dest.name.pt}</span>
    </div>
  );
}
