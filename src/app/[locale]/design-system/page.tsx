import type { Metadata } from "next";
import { BRAND } from "@/content/brand";
import { MONO, LOGO } from "@/content/brand-paths";
import { mediaFor } from "@/lib/media";
import Picture from "@/components/ui/Picture";
import s from "./ds.module.css";

export const metadata: Metadata = { title: "Design system | FASO", robots: { index: false } };

const COLORS = [
  ["sand-50", "#eeece3", "Fundo claro principal, o papel da marca"],
  ["sand-100", "#e6e3d6", "Superfície secundária"],
  ["sand-200", "#d9d4c3", "Linhas sobre o fundo claro"],
  ["sage-300", "#b9c098", "Verde claro: apoio e números sobre escuro"],
  ["olive-700", "#43542c", "Verde escuro: títulos, botões, controles"],
  ["olive-900", "#2c3a1c", "Fundo escuro profundo"],
  ["olive-950", "#1e2614", "Base atrás do vídeo"],
  ["earth-800", "#321f16", "Marrom: texto corrido, noite, cartão"],
  ["earth-950", "#24140d", "Marrom profundo, gradientes de noite"],
  ["sky-400", "#849cc1", "Azul: uso pontual (hoje, céu, rota)"],
] as const;

const TYPE = [
  ["display-xl", "t-display-xl", "Santorini"],
  ["display", "t-display", "Toda viagem começa"],
  ["h1", "t-h1", "Do primeiro desejo ao último detalhe."],
  ["h2", "t-h2", "Cada roteiro nasce de uma escuta."],
  ["lead", "t-lead", "Começa numa conversa, na escuta atenta do que se busca."],
  ["body", "t-body", "A complexidade que normalmente cabe ao viajante passa a ser nossa: pesquisar, comparar, confirmar, resolver. Ao cliente fica a melhor parte, a viagem em si."],
  ["small", "t-small", "Legenda: Oia ao fim da tarde, Santorini."],
  ["label", "t-label", "Hora local · 14h32 · 36°23′N 25°28′E"],
] as const;

const SPACE = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192];

/* contraste WCAG (calculado no servidor) */
function lum(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
}
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m) as [number, number];
  return (x + 0.05) / (y + 0.05);
};

export default function DesignSystem() {
  const photo = mediaFor("grecia").photos.find((p) => p.role === "arch") ?? mediaFor("grecia").photos[0];
  return (
    <main className={s.page}>
      <header className={s.header}>
        <svg viewBox={MONO.viewBox} className={s.mono} aria-hidden="true"><path d={MONO.d} fillRule="evenodd" /></svg>
        <div>
          <p className="t-label">FASO · 2026</p>
          <h1 className="t-display">Design system</h1>
          <p className="t-lead">Luxo silencioso, expresso em cor, tipografia e respiro.</p>
        </div>
      </header>

      <section className={s.block}>
        <h2 className="t-h1">Cor</h2>
        <div className={s.swatches}>
          {COLORS.map(([name, hex, role]) => {
            const onLight = ratio(hex, "#321f16");
            const onDark = ratio(hex, "#eeece3");
            const ink = onLight > onDark ? "#321f16" : "#eeece3";
            return (
              <div key={name} className={s.swatch}>
                <div className={s.chip} style={{ background: hex, color: ink }}>
                  <span className="t-label">{name}</span>
                  <span>Aa {Math.max(onLight, onDark).toFixed(1)}:1</span>
                </div>
                <p className="t-small"><b>{hex}</b> · {role}</p>
              </div>
            );
          })}
        </div>
        <p className="t-small">Texto sobre foto sempre com scrim marrom (earth a 70 a 85% na base), nunca preto. Verde claro sobre verde escuro só em texto de 24 px ou mais.</p>
      </section>

      <section className={s.block}>
        <h2 className="t-h1">Tipografia</h2>
        <p className="t-small">Lora (500 e 600, itálico 400) para display, títulos e citações. Poppins (300 e 400) no lugar da Garet, trocável em <code>--font-sans</code>.</p>
        <div className={s.types}>
          {TYPE.map(([name, cls, sample]) => (
            <div key={name} className={s.typeRow}>
              <span className="t-label">{name}</span>
              <p className={cls}>{sample}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={s.block}>
        <h2 className="t-h1">Espaço e forma</h2>
        <div className={s.space}>
          {SPACE.map((n) => (
            <div key={n} className={s.spaceItem}>
              <i style={{ width: n, height: n }} />
              <span className="t-label">{n}</span>
            </div>
          ))}
        </div>
        <div className={s.shapes}>
          <div className={s.archDemo}>{photo && <Picture photo={photo} alt={photo.alt.pt} sizes="300px" />}</div>
          <div className={s.shapeText}>
            <h3 className="t-h2">O arco é a forma-assinatura</h3>
            <p className="t-body">Vem da janela e do monograma: <code>border-radius: 999px 999px 0 0</code>. Molduras de foto, cartões de destino e a luz do convite. O resto é reto. Botões são pílulas. Sombra só na carta do concierge e no cartão de embarque.</p>
          </div>
        </div>
      </section>

      <section className={s.block}>
        <h2 className="t-h1">Componentes</h2>
        <div className={s.components}>
          <button className={s.btnFill}>Comece por uma conversa</button>
          <button className={s.btnLine}>Outra sugestão</button>
          <div className={s.dark}>
            <button className={s.btnOnDark}>Abrir a janela</button>
          </div>
          <div className={s.fact}>
            <span className="t-label">Hora local</span>
            <b>14h32</b>
          </div>
          <div className={s.bubbles}>
            <span className={s.in}>O vento meltemi fechou o porto.</span>
            <span className={s.fix}>O passeio de barco virou um jantar em Oia, com mesa de frente para a caldeira.</span>
          </div>
          <div className={s.paper}>
            <span className="t-label">Uma sugestão para hoje</span>
            <p className="t-h2">Chegue a Oia cedo, antes dos grupos de cruzeiro.</p>
          </div>
        </div>
      </section>

      <section className={s.block}>
        <h2 className="t-h1">Movimento</h2>
        <div className={s.motion}>
          {[["out-expo", "cubic-bezier(.16,1,.3,1)"], ["in-out", "cubic-bezier(.65,0,.35,1)"]].map(([n, v]) => (
            <div key={n} className={s.easeRow}>
              <span className="t-label">{n}</span>
              <div className={s.easeTrack}><i style={{ animationTimingFunction: v }} /></div>
              <code>{v}</code>
            </div>
          ))}
          <p className="t-small">Durações 200, 400, 800, 1200 e 2400 ms. Stagger de 40 a 80 ms entre palavras. Um momento ousado por cena; o resto, quieto.</p>
        </div>
      </section>

      <footer className={s.foot}>
        <svg viewBox={LOGO.viewBox} className={s.logo} aria-label="FASO"><path d={LOGO.d} fillRule="evenodd" /></svg>
        <p className="t-lead">{BRAND.signature}</p>
      </footer>
    </main>
  );
}
