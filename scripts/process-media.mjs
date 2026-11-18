#!/usr/bin/env node
/**
 * Lê media-raw/, gera versões otimizadas em public/media/<slug>/ e escreve
 * src/content/media-manifest.json. Idempotente: só refaz o que mudou.
 *
 *   node scripts/process-media.mjs            (preset rápido)
 *   node scripts/process-media.mjs --final    (preset slow, para o build final)
 *   node scripts/process-media.mjs --only=grecia
 */
import { readdir, stat, mkdir, writeFile, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, extname, basename } from "node:path";
import { spawn } from "node:child_process";
import sharp from "sharp";

const ROOT = new URL("..", import.meta.url).pathname;
const RAW = join(ROOT, "media-raw");
const OUT = join(ROOT, "public", "media");
const MANIFEST = join(ROOT, "src", "content", "media-manifest.json");
const FINAL = process.argv.includes("--final");
const ONLY = process.argv.find((a) => a.startsWith("--only="))?.split("=")[1];

const NUM_TO_SLUG = {
  "01": "grecia", "02": "japao", "03": "italia", "04": "franca", "05": "maldivas",
  "06": "suica", "07": "emirados", "08": "tanzania", "09": "africa-do-sul", "10": "marrocos",
  "11": "polinesia", "12": "seicheles", "13": "islandia", "14": "noruega", "15": "peru",
  "16": "argentina", "17": "eua", "18": "mexico", "19": "indonesia", "20": "portugal",
};
const BR = { noronha: "noronha", trancoso: "trancoso", rio: "rio", foz: "foz", amazonia: "amazonia",
  lencois: "lencois", pantanal: "pantanal", jericoacoara: "jericoacoara" };

const PHOTO_WIDTHS = [960, 1920, 3840];
/* Qualidade alta: 2560 para telas grandes/Retina, 1920 padrão, 1280 para celular.
   Nunca amplia: se a fonte for menor que a variante, a variante aponta para a menor. */
const VIDEO_VARIANTS = [
  { name: "2560", width: 2560, crf: 21, maxrate: "14M", bufsize: "28M" },
  { name: "1920", width: 1920, crf: 21, maxrate: "9M", bufsize: "18M" },
  { name: "1280", width: 1280, crf: 23, maxrate: "4M", bufsize: "8M" },
];
const LOOP_SECONDS = 9;

function parse(file) {
  const ext = extname(file).toLowerCase();
  const name = basename(file, extname(file));
  let m = name.match(/^(\d{2})_.+_foto(\d+)$/);
  if (m && NUM_TO_SLUG[m[1]]) return { kind: "photo", slug: NUM_TO_SLUG[m[1]], id: `foto${m[2]}`, ext };
  m = name.match(/^(\d{2})_.+_video$/);
  if (m && NUM_TO_SLUG[m[1]]) return { kind: "video", slug: NUM_TO_SLUG[m[1]], id: "video", ext };
  m = name.match(/^br_([a-z-]+)_foto(\d+)$/);
  if (m && BR[m[1]]) return { kind: "photo", slug: BR[m[1]], id: `foto${m[2]}`, ext };
  m = name.match(/^br_([a-z-]+)_video$/);
  if (m && BR[m[1]]) return { kind: "video", slug: BR[m[1]], id: "video", ext };
  m = name.match(/^inst_(.+)$/);
  if (m) return { kind: "photo", slug: "institucional", id: m[1].replace(/[^a-z0-9-]/gi, "-"), ext };
  return null;
}

const newer = async (out, src) => existsSync(out) && (await stat(out)).mtimeMs >= (await stat(src)).mtimeMs;

function run(cmd, args) {
  return new Promise((res, rej) => {
    const p = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("close", (code) => (code === 0 ? res(out) : rej(new Error(`${cmd} ${code}\n${err.slice(-2000)}`))));
  });
}

async function processPhoto(src, { slug, id }) {
  const dir = join(OUT, slug);
  await mkdir(dir, { recursive: true });
  const base = sharp(src, { failOn: "none" }).rotate();
  const meta = await base.clone().metadata();
  // .rotate() aplica EXIF; width/height do metadata são pré-rotação.
  const swap = (meta.orientation ?? 1) >= 5;
  const w = swap ? meta.height : meta.width;
  const h = swap ? meta.width : meta.height;
  const srcs = {};
  for (const width of PHOTO_WIDTHS) {
    const tw = Math.min(width, w);
    // 4K só em AVIF (todo navegador atual lê); WebP fica como reserva até 1920
    for (const fmt of width > 1920 ? ["avif"] : ["avif", "webp"]) {
      const file = `${id}-${width}.${fmt}`;
      const out = join(dir, file);
      if (!(await newer(out, src))) {
        const pipe = base.clone().resize({ width: tw, withoutEnlargement: true });
        if (fmt === "avif") await pipe.avif({ quality: 52, effort: FINAL ? 6 : 3 }).toFile(out);
        else await pipe.webp({ quality: 74, effort: FINAL ? 6 : 4 }).toFile(out);
      }
      (srcs[fmt] ??= []).push({ w: tw, src: `/media/${slug}/${file}` });
    }
  }
  const tiny = await base.clone().resize(16).webp({ quality: 40 }).toBuffer();
  const { dominant } = await base.clone().resize(64).stats();
  const hex = "#" + [dominant.r, dominant.g, dominant.b].map((n) => n.toString(16).padStart(2, "0")).join("");
  return {
    id, width: w, height: h, orient: w >= h ? "h" : "v", color: hex,
    blur: `data:image/webp;base64,${tiny.toString("base64")}`, srcs,
  };
}

async function probeDuration(src) {
  const out = await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src]);
  return parseFloat(out.trim());
}
async function probeWidth(src) {
  const out = await run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width", "-of", "csv=p=0", src]);
  return parseInt(out.trim(), 10);
}

async function processVideo(src, { slug }) {
  const dir = join(OUT, slug);
  await mkdir(dir, { recursive: true });
  const dur = await probeDuration(src);
  // Segmento de L+1 s; o último segundo funde com o primeiro (loop sem emenda).
  const L = Math.max(4, Math.min(LOOP_SECONDS, dur - 1.2));
  const start = Math.max(0, Math.min(dur - L - 1.05, dur * 0.18));
  const srcW = await probeWidth(src);
  const result = { duration: +L.toFixed(2), sources: {} };
  for (const v of [...VIDEO_VARIANTS].reverse()) {
    // fonte menor que a variante: reaproveita a maior variante já gerada (não amplia)
    if (srcW < v.width * 0.95) {
      const prev = Object.keys(result.sources).sort((a, b) => b - a)[0];
      result.sources[v.name] = result.sources[prev];
      result[`size${v.name}`] = result[`size${prev}`];
      continue;
    }
    const out = join(dir, `loop-${v.name}.mp4`);
    if (!(await newer(out, src))) {
      const fc =
        `[0:v]fps=30,scale=${v.width}:-2:flags=lanczos,format=yuv420p,split[a][b];` +
        `[a]trim=1:${(L + 1).toFixed(3)},setpts=PTS-STARTPTS[main];` +
        `[b]trim=0:1,setpts=PTS-STARTPTS[head];` +
        `[main][head]xfade=transition=fade:duration=1:offset=${(L - 1).toFixed(3)},format=yuv420p[v]`;
      await run("ffmpeg", [
        "-y", "-ss", start.toFixed(3), "-t", (L + 1.05).toFixed(3), "-i", src,
        "-filter_complex", fc, "-map", "[v]", "-an",
        "-c:v", "libx264", "-preset", FINAL ? "slow" : "medium", "-crf", String(v.crf),
        "-maxrate", v.maxrate, "-bufsize", v.bufsize, "-profile:v", "high",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", out,
      ]);
    }
    result.sources[v.name] = `/media/${slug}/loop-${v.name}.mp4`;
    result[`size${v.name}`] = (await stat(out)).size;
  }
  const posterJpg = join(dir, "poster.jpg");
  const posterAvif = join(dir, "poster.avif");
  if (!(await newer(posterAvif, src))) {
    await run("ffmpeg", ["-y", "-i", join(ROOT, "public", result.sources["2560"]), "-frames:v", "1", "-q:v", "2", "-strict", "unofficial", posterJpg]);
    await sharp(posterJpg).avif({ quality: 50 }).toFile(posterAvif);
    await sharp(posterJpg).webp({ quality: 70 }).toFile(join(dir, "poster.webp"));
    const tiny = await sharp(posterJpg).resize(16).webp({ quality: 40 }).toBuffer();
    await writeFile(join(dir, "poster.blur.txt"), `data:image/webp;base64,${tiny.toString("base64")}`);
  }
  result.poster = { avif: `/media/${slug}/poster.avif`, webp: `/media/${slug}/poster.webp` };
  result.posterBlur = (await readFile(join(dir, "poster.blur.txt"), "utf8")).trim();
  return result;
}

async function pool(items, n, fn) {
  const results = [];
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) { const k = i++; results[k] = await fn(items[k]); }
  }));
  return results;
}

const files = (await readdir(RAW)).filter((f) => !f.startsWith(".")).sort();
const jobs = files.map((f) => ({ f, info: parse(f) })).filter((j) => j.info && (!ONLY || j.info.slug === ONLY));
const skipped = files.filter((f) => !parse(f) && f !== "LEIA-ME.txt");
if (skipped.length) console.warn("Ignorados (nome fora do padrão):", skipped.join(", "));

let manifest = {};
if (existsSync(MANIFEST)) manifest = JSON.parse(await readFile(MANIFEST, "utf8"));

const photos = jobs.filter((j) => j.info.kind === "photo");
const videos = jobs.filter((j) => j.info.kind === "video");
console.log(`${photos.length} fotos, ${videos.length} vídeos${FINAL ? " (final)" : ""}`);

const photoRes = await pool(photos, 6, async ({ f, info }) => {
  const r = await processPhoto(join(RAW, f), info);
  process.stdout.write(".");
  return { slug: info.slug, r };
});
console.log("");
const bySlug = {};
for (const { slug, r } of photoRes) (bySlug[slug] ??= { photos: [] }).photos.push(r);
for (const { f, info } of videos) {
  const t = Date.now();
  const r = await processVideo(join(RAW, f), info);
  (bySlug[info.slug] ??= { photos: [] }).video = r;
  console.log(`vídeo ${info.slug}: ${["2560", "1920", "1280"].map((k) => (r[`size${k}`] / 1e6).toFixed(1)).join(" / ")} MB  ${((Date.now() - t) / 1000).toFixed(0)}s`);
}
for (const [slug, v] of Object.entries(bySlug)) {
  v.photos.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  manifest[slug] = { ...(ONLY ? manifest[slug] : {}), ...v };
}
/* fundo das imagens de compartilhamento (Open Graph), 1200x630 em JPEG */
const TAGS = existsSync(join(ROOT, "src", "content", "media-tags.json"))
  ? JSON.parse(await readFile(join(ROOT, "src", "content", "media-tags.json"), "utf8"))
  : {};
for (const [slug, v] of Object.entries({ ...manifest, ...bySlug })) {
  const out = join(OUT, slug, "og.jpg");
  const tags = TAGS[slug] ?? {};
  const hero = v.photos?.find((p) => tags[p.id]?.role === "hero") ?? v.photos?.[0];
  const srcFile = hero
    ? join(ROOT, "public", hero.srcs.webp.find((s) => s.w === 1920)?.src ?? hero.srcs.webp[0].src)
    : v.video ? join(OUT, slug, "poster.jpg") : null;
  if (!srcFile || !existsSync(srcFile) || (await newer(out, srcFile))) continue;
  await sharp(srcFile).resize(1200, 630, { fit: "cover", position: "attention" }).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
}

await mkdir(join(ROOT, "src", "content"), { recursive: true });
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2));
console.log("manifesto:", Object.keys(manifest).length, "destinos");
