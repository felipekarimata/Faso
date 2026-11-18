import { hasMedia } from "./media";

/**
 * Controlador do fundo vivo. As cenas falam com ele (setLook, peek, setCovered);
 * o componente LiveBackground lê o estado e desenha. Não é estado do React:
 * muda a cada rolagem e não deve causar re-render.
 */
export type Look = {
  dim: number;
  tint: [number, number, number];
  tintAmt: number;
  water: number;
  zoom: number;
};

export const LOOKS = {
  full: { dim: 1, tintAmt: 0, water: 1, zoom: 1.06 },
  arrival: { dim: 0.92, tintAmt: 0, water: 1, zoom: 1.04 },
  route: { dim: 0.32, tintAmt: 0.4, tint: [0.2, 0.12, 0.08], water: 0.5, zoom: 1.12 },
  card: { dim: 0.5, tintAmt: 0.08, tint: [0.2, 0.12, 0.08], water: 0.8, zoom: 1.08 },
  exp: { dim: 0.85, tintAmt: 0.1, tint: [0.93, 0.92, 0.89], water: 0.6, zoom: 1.05 },
  about: { dim: 0.95, tintAmt: 0.86, tint: [0.17, 0.23, 0.11], water: 0.4, zoom: 1.1 },
  care360: { dim: 0.95, tintAmt: 0.9, tint: [0.12, 0.15, 0.08], water: 0.3, zoom: 1.14 },
  care: { dim: 0.9, tintAmt: 0.9, tint: [0.2, 0.12, 0.08], water: 0.3, zoom: 1.1 },
  brasil: { dim: 0.55, tintAmt: 0.12, tint: [0.2, 0.12, 0.08], water: 0.8, zoom: 1.05 },
  six: { dim: 0.62, tintAmt: 0.06, tint: [0.12, 0.15, 0.08], water: 0.8, zoom: 1.04 },
  invite: { dim: 0.55, tintAmt: 0.14, tint: [0.2, 0.12, 0.08], water: 1, zoom: 1.06 },
} satisfies Record<string, Partial<Look>>;


type Listener = () => void;

class BgController {
  slug: string | null = null;
  peekSlug: string | null = null;
  covered = false;
  waterScale = 1;
  /** Velocidade da rolagem (px por quadro), alimentada pelo Lenis. */
  velocity = 0;
  target: Look = { dim: 1, tint: [0.26, 0.33, 0.17], tintAmt: 0, water: 1, zoom: 1.06 };
  private listeners = new Set<Listener>();
  private readyResolve: (() => void) | null = null;
  ready: Promise<void> = new Promise((r) => (this.readyResolve = r));

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private emit() {
    this.listeners.forEach((fn) => fn());
  }
  get active() {
    return this.peekSlug ?? this.slug;
  }
  setDest(slug: string) {
    if (this.slug === slug && !this.peekSlug) return;
    this.slug = slug;
    this.peekSlug = null;
    this.emit();
  }
  peek(slug: string | null) {
    // sem foto nem vídeo, espiar não troca o fundo: o vídeo atual continua
    if (slug && !hasMedia(slug)) slug = null;
    if (this.peekSlug === slug) return;
    this.peekSlug = slug;
    this.emit();
  }
  setLook(look: Partial<Look>) {
    Object.assign(this.target, look);
  }
  setCovered(v: boolean) {
    if (this.covered === v) return;
    this.covered = v;
    this.emit();
  }
  markReady() {
    this.readyResolve?.();
    this.readyResolve = null;
  }
}

export const bg = new BgController();
