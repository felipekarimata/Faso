import type { ReactNode } from "react";

/** *palavra* vira destaque (itálico, na cor de acento da cena). */
function marks(text: string, key = 0): ReactNode {
  if (!text.includes("*")) return text;
  return text.split(/\*([^*]+)\*/).map((p, i) => (i % 2 ? <em key={`${key}-${i}`} className="hl">{p}</em> : p));
}

/** Cada frase na sua própria linha: quebra depois de ponto final, exclamação ou interrogação. */
export function lines(text: string): ReactNode {
  const parts = text.split(/(?<=[.!?*])\s+(?=[*A-ZÀ-ÖØ-Þ"“])/);
  if (parts.length < 2) return marks(text);
  return parts.map((p, i) => (
    <span key={i} className="sentence">
      {marks(p, i)}
    </span>
  ));
}
