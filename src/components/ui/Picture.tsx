import type { Photo } from "@/lib/media";
import { srcSet } from "@/lib/media";

type Props = {
  photo: Photo;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
};

/** <picture> com AVIF e WebP pré-gerados, placeholder borrado e cor dominante. */
export default function Picture({ photo, alt, sizes, className, priority }: Props) {
  const fallback = photo.webp.find((s) => s.w >= 1920) ?? photo.webp[photo.webp.length - 1]!;
  return (
    <picture className={className} style={{ backgroundColor: photo.color, backgroundImage: `url(${photo.blur})`, backgroundSize: "cover", backgroundPosition: "center" }}>
      <source type="image/avif" srcSet={srcSet(photo.avif)} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(photo.webp)} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={fallback.src}
        alt={alt}
        width={photo.width}
        height={photo.height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </picture>
  );
}
