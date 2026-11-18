/**
 * Relógio do site. Normalmente é a hora real; no modo demonstração, o site "vive" em outro dia do ano
 * para mostrar como a janela muda com as estações.
 *
 *   /pt?data=2026-09-15   finge que hoje é 15 de setembro (mantém a hora do relógio)
 *   /pt?data=15-09        o mesmo, no formato dia-mês
 *   /pt?demo              só abre o seletor de meses, ainda no dia de hoje
 *   /pt?data=hoje         sai da demonstração
 *
 * A escolha fica guardada na aba (sessionStorage) enquanto se navega pelo site.
 */

const KEY = "faso:data";
let offset = 0;
let demo = false;
let ready = false;

function parse(v: string): Date | null {
  const now = new Date();
  let y = now.getFullYear(), m: number, d: number;
  let r = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (r) [y, m, d] = [+r[1]!, +r[2]!, +r[3]!];
  else if ((r = v.match(/^(\d{1,2})[-/](\d{1,2})$/))) [d, m] = [+r[1]!, +r[2]!];
  else return null;
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const t = new Date(now);
  t.setFullYear(y, m - 1, d);
  return t;
}

function init() {
  ready = true;
  if (typeof window === "undefined") return;
  const q = new URLSearchParams(location.search);
  let v = q.get("data");
  try {
    if (v === "hoje" || v === "today") {
      sessionStorage.removeItem(KEY);
      v = null;
    } else if (v) sessionStorage.setItem(KEY, v);
    else v = sessionStorage.getItem(KEY);
  } catch {
    /* sem armazenamento: vale só para esta página */
  }
  const t = v ? parse(v) : null;
  if (t) offset = t.getTime() - Date.now();
  demo = !!t || q.has("demo");
}

/** "Agora" do site: a hora real ou o dia simulado. */
export function clockNow(): Date {
  if (!ready && typeof window !== "undefined") init();
  return new Date(Date.now() + offset);
}

/** Se o seletor de meses da demonstração deve aparecer. */
export function isDemo(): boolean {
  if (!ready && typeof window !== "undefined") init();
  return demo;
}
