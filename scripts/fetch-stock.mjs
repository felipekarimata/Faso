#!/usr/bin/env node
/**
 * Busca no Pexels (licença livre) fotos e vídeos para os destinos que ainda
 * não têm mídia, e salva em media-raw/ com a convenção de nomes do projeto.
 *
 *   PEXELS_API_KEY=xxxx node scripts/fetch-stock.mjs            (todos os que faltam)
 *   PEXELS_API_KEY=xxxx node scripts/fetch-stock.mjs islandia   (um destino)
 *
 * Depois: node scripts/process-media.mjs, e revisar cada foto em media-tags.json
 * (a legenda nunca pode mentir: o Pexels às vezes devolve outro lugar).
 * Créditos ficam em src/content/stock-credits.json.
 */
import { readdir, writeFile, readFile } from "node:fs/promises";
import { createWriteStream, existsSync } from "node:fs";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const KEY = process.env.PEXELS_API_KEY;
if (!KEY) {
  console.error("Defina PEXELS_API_KEY (gratuita em https://www.pexels.com/api/).");
  process.exit(1);
}
const ROOT = new URL("..", import.meta.url).pathname;
const RAW = join(ROOT, "media-raw");
const CREDITS = join(ROOT, "src/content/stock-credits.json");
const ONLY = process.argv[2];

/* nome do arquivo (prefixo) e buscas, da mais específica à mais ampla */
const PLAN = {
  "africa-do-sul": { prefix: "09_AfricaDoSul_CidadeDoCabo-Savana", photos: 0, video: ["Cape Town Table Mountain aerial", "Cape Town aerial"] },
  marrocos: { prefix: "10_Marrocos_Marrakech-Atlas", photos: ["Marrakech medina", "Majorelle garden", "Atlas mountains Morocco", "Marrakech riad"], video: ["Marrakech", "Morocco desert"] },
  polinesia: { prefix: "11_Polinesia_BoraBora", photos: ["Bora Bora overwater bungalow", "Bora Bora lagoon", "Mount Otemanu", "Bora Bora aerial"], video: ["Bora Bora", "French Polynesia lagoon"] },
  seicheles: { prefix: "12_Seicheles_Mahe-LaDigue", photos: ["Anse Source d'Argent", "La Digue Seychelles", "Seychelles beach granite", "Mahe Seychelles"], video: ["Seychelles beach", "Seychelles"] },
  islandia: { prefix: "13_Islandia_Aurora-Jokulsarlon", photos: ["aurora borealis Iceland", "Jokulsarlon icebergs", "Skogafoss", "Reynisfjara black sand beach"], video: ["northern lights Iceland", "Iceland glacier lagoon"] },
  noruega: { prefix: "14_Noruega_Fiordes-Lofoten", photos: ["Lofoten Reine", "Geirangerfjord", "Norway fjord", "Lofoten fishing village"], video: ["Lofoten", "Norway fjord aerial"] },
  peru: { prefix: "15_Peru_Cusco-MachuPicchu", photos: ["Machu Picchu", "Sacred Valley Peru", "Cusco Peru plaza", "Peru andes terraces"], video: ["Machu Picchu", "Peru andes"] },
  argentina: { prefix: "16_Argentina_Patagonia-Mendoza", photos: ["Perito Moreno glacier", "Fitz Roy El Chalten", "Mendoza vineyard Andes", "Patagonia Argentina"], video: ["Perito Moreno glacier", "Patagonia mountains"] },
  trancoso: { prefix: "br_trancoso", photos: ["Trancoso Bahia", "Bahia beach Brazil", "Caraiva Bahia"], video: ["Bahia beach Brazil"] },
  rio: { prefix: "br_rio", photos: ["Sugarloaf mountain Rio", "Christ the Redeemer", "Ipanema beach"], video: ["Rio de Janeiro aerial"] },
  foz: { prefix: "br_foz", photos: ["Iguazu falls", "Devil's Throat Iguazu", "Iguacu falls Brazil"], video: ["Iguazu falls"] },
  amazonia: { prefix: "br_amazonia", photos: ["Amazon river rainforest", "Amazon rainforest aerial", "Rio Negro Amazon"], video: ["Amazon rainforest aerial"] },
  lencois: { prefix: "br_lencois", photos: ["Lencois Maranhenses", "Lencois Maranhenses lagoon", "white dunes lagoons Brazil"], video: ["Lencois Maranhenses"] },
  pantanal: { prefix: "br_pantanal", photos: ["Pantanal jaguar", "Pantanal wetlands", "Pantanal Brazil"], video: ["Pantanal"] },
  noronha: { prefix: "br_noronha", photos: ["Fernando de Noronha", "Baia do Sancho", "Morro Dois Irmaos"], video: ["Fernando de Noronha"] },
  jericoacoara: { prefix: "br_jericoacoara", photos: ["Jericoacoara", "Pedra Furada Jericoacoara", "Jericoacoara dunes sunset"], video: ["Jericoacoara", "Ceara beach dunes"] },
};

const api = async (url) => {
  const r = await fetch(url, { headers: { Authorization: KEY } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
};
const download = async (url, file) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  await pipeline(Readable.fromWeb(r.body), createWriteStream(file));
};

const existing = await readdir(RAW);
const credits = existsSync(CREDITS) ? JSON.parse(await readFile(CREDITS, "utf8")) : {};

for (const [slug, plan] of Object.entries(PLAN)) {
  if (ONLY && slug !== ONLY) continue;
  const has = (kind) => existing.some((f) => f.startsWith(plan.prefix + "_") && f.includes(kind));
  credits[slug] ??= [];
  const used = new Set(credits[slug].map((c) => c.id));

  if (plan.photos && !has("foto")) {
    let n = 1;
    for (const q of plan.photos) {
      if (n > 5) break;
      const res = await api(`https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&orientation=landscape&size=large&per_page=6`);
      const pick = res.photos.find((p) => !used.has(p.id) && p.width >= 3840);
      if (!pick) continue;
      used.add(pick.id);
      const file = join(RAW, `${plan.prefix}_foto${n}.jpeg`);
      await download(pick.src.original, file);
      credits[slug].push({ id: pick.id, kind: "foto", file: `${plan.prefix}_foto${n}.jpeg`, query: q, by: pick.photographer, url: pick.url, alt: pick.alt });
      console.log(`${slug} foto${n}: ${pick.alt || q} (${pick.photographer})`);
      n++;
    }
  }
  if (plan.video && !has("video")) {
    for (const q of plan.video) {
      const res = await api(`https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&orientation=landscape&size=large&per_page=10`);
      const v = res.videos.find((x) => x.duration >= 8 && x.duration <= 40 && !used.has(x.id));
      if (!v) continue;
      const f = v.video_files.filter((x) => x.file_type === "video/mp4" && x.width >= 1920).sort((a, b) => a.width - b.width)[0];
      if (!f) continue;
      const file = join(RAW, `${plan.prefix}_video.mp4`);
      await download(f.link, file);
      credits[slug].push({ id: v.id, kind: "video", file: `${plan.prefix}_video.mp4`, query: q, by: v.user?.name, url: v.url });
      console.log(`${slug} vídeo: ${q} ${f.width}x${f.height} ${v.duration}s (${v.user?.name})`);
      break;
    }
  }
}
await writeFile(CREDITS, JSON.stringify(credits, null, 2));
console.log("Pronto. Agora: node scripts/process-media.mjs");
