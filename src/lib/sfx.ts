/**
 * Pequenos sons da abertura, sintetizados (sem arquivos): asas, selo, papel, máquina de escrever e carimbo.
 * Só tocam depois de um gesto da pessoa (regra dos navegadores) e nunca se ela desligou o som antes.
 */

let ac: AudioContext | null = null;
let out: GainNode | null = null;
let noise: AudioBuffer | null = null;

function muted() {
  try {
    return localStorage.getItem("faso-sound") === "0";
  } catch {
    return false;
  }
}

/** Chamar dentro de um toque/clique: cria o contexto de áudio. */
export function unlockSfx(): boolean {
  if (muted()) return false;
  try {
    if (!ac) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ac = new AC();
      out = ac.createGain();
      out.gain.value = 0.55;
      out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    ac.resume().catch(() => {});
    return true;
  } catch {
    return false;
  }
}
const ready = () => !!ac && ac.state === "running" && !!out && !!noise;

/** Um sopro de ruído filtrado, a base de quase todos os efeitos. */
function burst(t: number, dur: number, type: BiquadFilterType, freq: number, peak: number, q = 1, freqEnd?: number) {
  const src = ac!.createBufferSource();
  src.buffer = noise!;
  src.playbackRate.value = 0.8 + Math.random() * 0.4;
  const f = ac!.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t);
  if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
  f.Q.value = q;
  const g = ac!.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.02, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out!);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.05);
}

/** Bater de asas: sopros suaves e ritmados. */
export function wings(beats = 6, every = 0.13) {
  if (!ready()) return;
  const t = ac!.currentTime;
  for (let i = 0; i < beats; i++) burst(t + i * every, 0.11, "bandpass", 700 + Math.random() * 200, 0.16 * (1 - i / (beats * 1.6)), 0.9);
}

/** O lacre de cera estalando. */
export function crack() {
  if (!ready()) return;
  const t = ac!.currentTime;
  burst(t, 0.05, "highpass", 2500, 0.35, 0.7);
  burst(t + 0.045, 0.04, "highpass", 3200, 0.22, 0.7);
}

/** Papel abrindo: um "fsss" que sobe. */
export function paper(dur = 0.5) {
  if (!ready()) return;
  const t = ac!.currentTime;
  burst(t, dur, "bandpass", 1800, 0.22, 0.6, 4200);
  burst(t + dur * 0.4, dur * 0.6, "highpass", 3500, 0.08, 0.5);
}

/** Uma tecla de máquina de escrever, discreta. */
export function key() {
  if (!ready()) return;
  const t = ac!.currentTime;
  burst(t, 0.035, "bandpass", 2600 + Math.random() * 900, 0.18, 2.5);
  burst(t + 0.008, 0.02, "lowpass", 600, 0.12, 1);
}

/** O carimbo batendo no papel. */
export function stamp() {
  if (!ready()) return;
  const t = ac!.currentTime;
  const o = ac!.createOscillator();
  const g = ac!.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(55, t + 0.18);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.6, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
  o.connect(g).connect(out!);
  o.start(t);
  o.stop(t + 0.3);
  burst(t, 0.09, "lowpass", 900, 0.4, 0.8);
}
