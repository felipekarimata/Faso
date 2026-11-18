import type { Localized } from "./destinations";

/* Como se chega a cada destino saindo de São Paulo (GRU): o caminho mais comum, com escalas reais.
   Tempos em horas, já somando a conexão; arredondados a meia hora. Conferido em nov/2026:
   GRU–CDG, GRU–ZRH, GRU–DXB, GRU–JFK, GRU–OPO (TAP) e GRU–CPT (SAA, LATAM) são voos diretos;
   não há voo direto para Atenas. Revisar com a FASO quando as malhas mudarem. */

type Hub = { code: string; lat: number; lon: number };
export type Flight = {
  hours: number;
  /** escalas desenhadas no mapa, na ordem do caminho */
  stops: Hub[];
  /** como a escala aparece no texto (pode citar alternativas) */
  via?: Localized;
  /** observação curta depois do voo (trem, estrada) */
  then?: Localized;
};

const l = (pt: string, en: string) => ({ pt, en });
const H = {
  ATH: { code: "ATH", lat: 37.94, lon: 23.94 },
  DOH: { code: "DOH", lat: 25.27, lon: 51.61 },
  DXB: { code: "DXB", lat: 25.25, lon: 55.36 },
  ADD: { code: "ADD", lat: 8.98, lon: 38.8 },
  FCO: { code: "FCO", lat: 41.8, lon: 12.25 },
  CMN: { code: "CMN", lat: 33.37, lon: -7.59 },
  SCL: { code: "SCL", lat: -33.39, lon: -70.79 },
  PPT: { code: "PPT", lat: -17.55, lon: -149.61 },
  OSL: { code: "OSL", lat: 60.19, lon: 11.1 },
  LIM: { code: "LIM", lat: -12.02, lon: -77.11 },
  AEP: { code: "AEP", lat: -34.56, lon: -58.42 },
  MEX: { code: "MEX", lat: 19.44, lon: -99.07 },
  REC: { code: "REC", lat: -8.13, lon: -34.92 },
} satisfies Record<string, Hub>;

export const FLIGHTS: Record<string, Flight> = {
  grecia: { hours: 19, stops: [H.ATH], via: l("na Europa e em Atenas", "in Europe and Athens") },
  japao: { hours: 27, stops: [H.DOH], via: l("em Doha ou Dubai", "in Doha or Dubai") },
  italia: { hours: 14, stops: [H.FCO], via: l("em Roma", "in Rome") },
  franca: { hours: 11.5, stops: [] },
  maldivas: { hours: 22, stops: [H.DXB], via: l("em Dubai ou Doha", "in Dubai or Doha") },
  suica: { hours: 12, stops: [], then: l("e trem até St. Moritz", "then the train to St. Moritz") },
  emirados: { hours: 14.5, stops: [] },
  tanzania: { hours: 17, stops: [H.ADD], via: l("em Adis Abeba", "in Addis Ababa") },
  "africa-do-sul": { hours: 8, stops: [] },
  marrocos: { hours: 12.5, stops: [H.CMN], via: l("em Casablanca", "in Casablanca") },
  polinesia: { hours: 24, stops: [H.SCL, H.PPT], via: l("em Santiago e Papeete", "in Santiago and Papeete") },
  seicheles: { hours: 21, stops: [H.DXB], via: l("em Dubai, Doha ou Adis Abeba", "in Dubai, Doha or Addis Ababa") },
  islandia: { hours: 18, stops: [], via: l("na Europa ou na América do Norte", "in Europe or North America") },
  noruega: { hours: 22, stops: [H.OSL], via: l("na Europa e em Oslo", "in Europe and Oslo") },
  peru: { hours: 7.5, stops: [H.LIM], via: l("em Lima", "in Lima") },
  argentina: { hours: 7, stops: [H.AEP], via: l("em Buenos Aires", "in Buenos Aires") },
  eua: { hours: 10, stops: [] },
  mexico: { hours: 13, stops: [H.MEX], via: l("na Cidade do México", "in Mexico City") },
  indonesia: { hours: 28, stops: [H.DOH], via: l("em Doha ou Dubai", "in Doha or Dubai") },
  portugal: { hours: 10.5, stops: [] },
  trancoso: { hours: 2, stops: [] },
  rio: { hours: 1, stops: [] },
  foz: { hours: 1.5, stops: [] },
  amazonia: { hours: 4, stops: [] },
  lencois: { hours: 3.5, stops: [], then: l("e 4h de estrada até Barreirinhas", "then 4h by road to Barreirinhas") },
  pantanal: { hours: 2, stops: [] },
  noronha: { hours: 5.5, stops: [H.REC], via: l("em Recife", "in Recife") },
  jericoacoara: { hours: 3.5, stops: [] },
};

/** Diferença de fuso em horas entre o destino e São Paulo, agora. */
export function tzDiff(tz: string, at: Date): number {
  const off = (zone: string) => {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(at);
    const g = (t: string) => Number(p.find((x) => x.type === t)!.value);
    return Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"));
  };
  return Math.round(((off(tz) - off("America/Sao_Paulo")) / 3_600_000) * 2) / 2;
}
