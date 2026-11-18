import type { ReactNode } from "react";

/** Cada frase na sua própria linha: quebra depois de ponto final, exclamação ou interrogação. */
export function lines(text: string): ReactNode {
  const parts = text.split(/(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Þ"“])/);
  if (parts.length < 2) return text;
  return parts.map((p, i) => (
    <span key={i} className="sentence">
      {p}
    </span>
  ));
}
