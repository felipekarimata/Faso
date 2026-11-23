/**
 * Trilha: violino e cordas, leves e calmos (domínio público), que alternam faixa a faixa,
 * com ondas do mar por baixo (gravação CC0). Dentro de casa tudo soa abafado
 * (passa-baixa); ao atravessar a janela o filtro abre e as ondas chegam perto.
 * Sinos suaves acompanham as ações.
 */
type Kind = "mar" | "neve" | "cidade" | "campo" | "deserto" | "savana";

/** Quanto de onda cada tipo de lugar pede (cidade e deserto quase nada). */
const KIND: Record<Kind, { waves: number }> = {
  mar: { waves: 1 },
  neve: { waves: 0.35 },
  cidade: { waves: 0.12 },
  campo: { waves: 0.3 },
  deserto: { waves: 0.15 },
  savana: { waves: 0.3 },
};

// violino, leve e calmo: Canon (Pachelbel) e Air (Bach), cordas da banda da Força Aérea dos EUA.
// Gravações do governo americano: domínio público, sem crédito obrigatório (Wikimedia Commons).
export const TRACKS = ["/audio/violino-canon.mp3", "/audio/violino-air.mp3"];
/** Um pouco mais devagar que o original, sem mudar o tom. */
const RATE = 0.95;
const WAVES = "/audio/ondas.mp3";

export const SCENE_LEVEL: Record<string, number> = {
  chegada: 0.95, rota: 0.35, carta: 0.6, experiencias: 0.75, quem: 0.45, tudo: 0.4,
  como: 0.3, cuidado: 0.15, brasil: 0.6, estacao: 0.6, calendario: 0.35, convite: 0.25,
};

class Ambient {
  private ac: AudioContext | null = null;
  private master!: GainNode;
  private lp!: BiquadFilterNode;
  private music!: GainNode;
  private waves!: GainNode;
  private player: HTMLAudioElement | null = null;
  private surf: HTMLAudioElement | null = null;
  private track = 0;
  on = false;
  private open = 0;
  private kind: Kind = "mar";
  private listeners = new Set<(on: boolean) => void>();

  subscribe(fn: (on: boolean) => void) {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }

  private init() {
    if (this.ac) return true;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;
    const ac = (this.ac = new AC());
    this.master = ac.createGain();
    this.master.gain.value = 0;
    this.master.connect(ac.destination);

    // tudo passa pelo mesmo filtro: abafado dentro de casa, aberto lá fora
    this.lp = ac.createBiquadFilter();
    this.lp.type = "lowpass";
    this.lp.frequency.value = 900;
    this.lp.Q.value = 0.4;
    this.lp.connect(this.master);

    this.music = ac.createGain();
    this.music.gain.value = 0.8;
    this.music.connect(this.lp);
    this.waves = ac.createGain();
    this.waves.gain.value = 0.25;
    this.waves.connect(this.lp);

    // trilha: começa numa faixa ao acaso e segue alternando
    this.track = 0;
    const player = (this.player = new Audio());
    player.preload = "auto";
    player.src = TRACKS[this.track]!;
    player.preservesPitch = true;
    player.playbackRate = RATE;
    player.addEventListener("ended", () => this.next());
    ac.createMediaElementSource(player).connect(this.music);

    // ondas em laço contínuo
    const surf = (this.surf = new Audio(WAVES));
    surf.loop = true;
    surf.preload = "auto";
    ac.createMediaElementSource(surf).connect(this.waves);
    return true;
  }

  /** Próxima faixa, com uma pequena respiração entre uma e outra. */
  next() {
    if (!this.player) return;
    this.track = (this.track + 1) % TRACKS.length;
    this.player.src = TRACKS[this.track]!;
    this.player.playbackRate = RATE;
    if (this.on) setTimeout(() => this.on && this.player?.play().catch(() => {}), 1200);
  }

  /** Passar a música (botão no topo): a atual some devagar e entra a próxima. */
  skip() {
    if (!this.ac || !this.player) return;
    const t = this.ac.currentTime;
    this.music.gain.cancelScheduledValues(t);
    this.music.gain.setTargetAtTime(0, t, 0.25);
    setTimeout(() => {
      this.next();
      const t2 = this.ac!.currentTime;
      this.music.gain.setTargetAtTime(0.8, t2 + 1.2, 0.6);
    }, 700);
  }

  set(on: boolean) {
    if (on && !this.init()) on = false;
    this.on = on;
    if (this.ac) {
      const t = this.ac.currentTime;
      if (on) {
        this.ac.resume().catch(() => {});
        this.player?.play().catch(() => {});
        this.surf?.play().catch(() => {});
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setTargetAtTime(0.9, t, 0.8);
        this.follow();
      } else {
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setTargetAtTime(0, t, 0.3);
        // pausa depois do fade, para não cortar seco
        setTimeout(() => {
          if (this.on) return;
          this.player?.pause();
          this.surf?.pause();
        }, 1400);
      }
    }
    try {
      localStorage.setItem("faso-sound", on ? "1" : "0");
    } catch {}
    this.listeners.forEach((fn) => fn(on));
  }
  toggle() {
    this.set(!this.on);
  }
  setKind(k: Kind) {
    this.kind = k;
    this.follow();
  }
  /** 0 = dentro de casa (abafado), 1 = do lado de fora (aberto). */
  setOpen(v: number) {
    const c = Math.max(0, Math.min(1, v));
    if (Math.abs(c - this.open) < 0.004) return;
    this.open = c;
    this.follow();
  }
  private follow() {
    if (!this.ac || !this.on) return;
    const t = this.ac.currentTime;
    const o = this.open;
    const w = KIND[this.kind].waves;
    this.lp.frequency.setTargetAtTime(900 + o * o * 17000, t, 0.4);
    // lá fora as ondas chegam perto e a trilha recua um pouco
    this.waves.gain.setTargetAtTime((0.18 + 0.5 * o) * w, t, 0.6);
    this.music.gain.setTargetAtTime(0.85 - 0.2 * o * w, t, 0.6);
  }
  chime(f = 440) {
    if (!this.ac || !this.on) return;
    const t = this.ac.currentTime;
    [f, f * 1.5].forEach((fr, i) => {
      const o = this.ac!.createOscillator();
      const g = this.ac!.createGain();
      o.type = "sine";
      o.frequency.value = fr;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(i ? 0.03 : 0.07, t + 0.03 + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + 2.5);
    });
  }
}

export const sound = new Ambient();
