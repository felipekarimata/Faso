import { MONO, LOGO } from "@/content/brand-paths";

type P = { className?: string; title?: string; pathClass?: string; pathRef?: React.Ref<SVGPathElement> };

export function Mono({ className, title, pathClass, pathRef }: P) {
  return (
    <svg viewBox={MONO.viewBox} className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path ref={pathRef} className={pathClass} d={MONO.d} fillRule="evenodd" />
    </svg>
  );
}

/* Só a palavra FASO: o recorte deixa de fora a linha de baixo do logotipo original. */
const WORD = "346.0 571.9 922.9 318";
export function Logo({ className, title = "FASO" }: P) {
  return (
    <svg viewBox={WORD} className={className} role="img" aria-label={title}>
      <path d={LOGO.d} fillRule="evenodd" />
    </svg>
  );
}
