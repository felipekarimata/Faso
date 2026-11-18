/** Janelas internacionais: data de início (MM-DD). Cada uma vai até o dia anterior à próxima. Repete todo ano. */
export const WINDOWS: ReadonlyArray<readonly [start: string, slug: string]> = [
  ["01-01", "maldivas"],
  ["01-19", "argentina"],
  ["02-06", "suica"],
  ["02-24", "mexico"],
  ["03-14", "islandia"],
  ["04-01", "japao"],
  ["04-19", "marrocos"],
  ["05-07", "indonesia"],
  ["05-25", "portugal"],
  ["06-12", "noruega"],
  ["06-30", "franca"],
  ["07-18", "grecia"],
  ["08-05", "tanzania"],
  ["08-23", "peru"],
  ["09-10", "italia"],
  ["09-28", "polinesia"],
  ["10-16", "eua"],
  ["11-03", "seicheles"],
  ["11-21", "emirados"],
  ["12-09", "africa-do-sul"],
];

export type SeasonKey = "verao" | "outono" | "inverno" | "primavera";

/** Estações do hemisfério sul, com os dois destinos do Brasil de cada uma. */
export const SEASONS: ReadonlyArray<{ key: SeasonKey; from: string; brasil: readonly [string, string] }> = [
  { key: "verao", from: "12-21", brasil: ["trancoso", "rio"] },
  { key: "outono", from: "03-21", brasil: ["foz", "amazonia"] },
  { key: "inverno", from: "06-21", brasil: ["lencois", "pantanal"] },
  { key: "primavera", from: "09-23", brasil: ["noronha", "jericoacoara"] },
];
