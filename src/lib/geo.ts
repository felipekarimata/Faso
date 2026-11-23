export type LatLon = { lat: number; lon: number };

/** Distância em km (haversine), arredondada para dezenas. */
export function distanceKm(a: LatLon, b: LatLon): number {
  const R = 6371;
  const r = (x: number) => (x * Math.PI) / 180;
  const dLat = r(b.lat - a.lat);
  const dLon = r(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLon / 2) ** 2;
  return Math.round((2 * R * Math.asin(Math.sqrt(h))) / 10) * 10;
}

export function formatCoord({ lat, lon }: LatLon, locale: "pt" | "en"): string {
  const f = (v: number, pos: string, neg: string) => {
    const a = Math.abs(v);
    const d = Math.floor(a);
    const m = Math.round((a - d) * 60);
    return `${d}°${String(m).padStart(2, "0")}′${v >= 0 ? pos : neg}`;
  };
  return `${f(lat, "N", "S")} ${f(lon, "E", locale === "pt" ? "O" : "W")}`;
}

/** Projeção equiretangular para o mapa pontilhado (1000 × 500). */
export function project({ lat, lon }: LatLon): [number, number] {
  return [((lon + 180) / 360) * 1000, ((90 - lat) / 180) * 500];
}

/** Arco quadrático entre dois pontos projetados e a caixa que o enquadra. */
export function routeArc(a: LatLon, b: LatLon, aspect: number) {
  const A = project(a);
  const B = project(b);
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const mx = (A[0] + B[0]) / 2;
  const cy = (A[1] + B[1]) / 2 - len * 0.32;
  const d = `M${A[0].toFixed(1)} ${A[1].toFixed(1)}Q${mx.toFixed(1)} ${cy.toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}`;
  const x0 = Math.min(A[0], B[0]);
  const x1 = Math.max(A[0], B[0]);
  const y0 = Math.min(A[1], B[1], cy);
  const y1 = Math.max(A[1], B[1]);
  let w = Math.max(x1 - x0 + 180, 320);
  const h = Math.max(y1 - y0 + 120, w / aspect);
  w = Math.max(w, h * aspect);
  const cx = (x0 + x1) / 2;
  const cyy = (y0 + y1) / 2;
  return { d, A, B, viewBox: [cx - w / 2, cyy - h / 2, w, h] as const, scale: w / 1000 };
}

/** Caminho com escalas: um arco por trecho, e a caixa que enquadra tudo. */
export function routePath(points: LatLon[], aspect: number, tight = false) {
  const P = points.map(project);
  let d = `M${P[0]![0].toFixed(1)} ${P[0]![1].toFixed(1)}`;
  const ys: number[] = [];
  for (let i = 1; i < P.length; i++) {
    const [ax, ay] = P[i - 1]!;
    const [bx, by] = P[i]!;
    const len = Math.hypot(bx - ax, by - ay);
    const cy = (ay + by) / 2 - len * 0.3;
    ys.push(cy);
    d += `Q${((ax + bx) / 2).toFixed(1)} ${cy.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
  }
  const xs = P.map((p) => p[0]);
  const yy = P.map((p) => p[1]).concat(ys);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...yy), y1 = Math.max(...yy);
  // tight (celular): a rota ocupa o quadro de canto a canto, com folga só para os rótulos
  let w = tight ? Math.max((x1 - x0) * 1.45 + 100, 170) : Math.max(x1 - x0 + 380, 420);
  const h = Math.max(y1 - y0 + (tight ? 60 : 150), w / aspect);
  w = Math.max(w, h * aspect);
  // no modo tight, o quadro anda um pouco para a direita: o nome do destino fica à direita do ponto
  const cx = (x0 + x1) / 2 + (tight ? w * 0.09 : 0), cyy = (y0 + y1) / 2;
  return { d, P, viewBox: [cx - w / 2, cyy - h / 2, w, h] as const, scale: w / 1000 };
}
