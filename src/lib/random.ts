/** Embaralha sem tocar no original. */
export function shuffle<T>(arr: readonly T[], rnd = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

const KEY = "faso-mem";
type Mem = { visits: number; last: Record<string, string> };

export function readMem(): Mem {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Mem;
  } catch {}
  return { visits: 0, last: {} };
}
export function writeMem(m: Mem) {
  try {
    localStorage.setItem(KEY, JSON.stringify(m));
  } catch {}
}

/** Ordena para que a primeira opção não seja a última vista neste destino. */
export function pickFresh<T extends { id: string }>(slug: string, items: readonly T[]): T[] {
  if (items.length < 2) return [...items];
  const mem = readMem();
  const list = shuffle(items);
  if (list[0]!.id === mem.last[slug]) list.push(list.shift()!);
  mem.last[slug] = list[0]!.id;
  writeMem(mem);
  return list;
}
