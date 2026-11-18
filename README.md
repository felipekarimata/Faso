# FASO Travel Design: site imersivo

"Antes da mala." O visitante entra numa sala desenhada em traço fino, a janela se abre e ele atravessa para dentro do destino do dia. O site termina numa conversa no WhatsApp.

## Rodar

```bash
npm install
npm run dev          # http://localhost:3000/pt
npm run build && npm start
```

Rotas: `/pt` e `/en` (destino do dia), `/pt/destinos/<slug>` (um destino em qualquer data, para mandar a um cliente), `/pt/design-system` (tokens e componentes).

## Como o site escolhe o destino

- `src/content/calendar.ts`: 20 janelas por ano e as 4 estações do hemisfério sul (com os 2 do Brasil de cada uma).
- `src/lib/calendar.ts`: destino do dia no fuso de São Paulo, próxima janela, os seis da estação e o fallback: se o destino da janela ainda não tem mídia, entra o mais próximo que tenha.
- A home é revalidada a cada hora (ISR) e o cliente confere a data de novo.
- Testes: `npm test` (virada de janela, virada de ano, fuso, estações, fallback).

## Mídia

1. Coloque os originais em `media-raw/` com a convenção `NN_Pais_Lugar_fotoN.jpeg`, `NN_Pais_Lugar_video.mp4`, `br_<slug>_fotoN.jpeg`.
2. `npm run media` gera AVIF/WebP (960, 1920 e 4K em AVIF), vídeos em loop sem emenda (1920 e 1280, sem áudio), pôsteres, fundo de Open Graph e `src/content/media-manifest.json`. É idempotente.
3. Abra cada foto nova e descreva em `src/content/media-tags.json` (ponto, hora do dia, papel, texto alternativo). A legenda nunca pode mentir.

Destinos sem mídia ainda (usam o fallback): Marrocos, Polinésia, Seicheles, Islândia, Noruega, Peru, Argentina, os 8 do Brasil e o vídeo da África do Sul. Para buscar no Pexels:

```bash
PEXELS_API_KEY=xxxx node scripts/fetch-stock.mjs
npm run media
```

## Verificações

```bash
npm test                         # calendário
npm run contrast                 # WCAG AA dos pares de cor
node tests/flow.mjs              # troca de destino, voltar, inglês, OG, hreflang (servidor em :3100)
node tests/shots.mjs http://localhost:3100/pt shots both   # capturas de cada cena, desktop e celular
```

## Publicar (Vercel)

```bash
vercel login
vercel --prod
```

Defina `NEXT_PUBLIC_SITE_URL` com o domínio final (usado em canonical, sitemap e Open Graph).

## Stack

Next.js 16 (App Router, TypeScript estrito), Tailwind v4 com tokens em `src/styles/globals.css`, CSS Modules por cena, GSAP (ScrollTrigger, SplitText, DrawSVG), Lenis, OGL (fundo em WebGL com vídeo como textura), Web Audio (som gerado), zod, sharp e ffmpeg.

Idiomas com dicionário tipado em `src/content/messages.ts` (sem next-intl: menos uma dependência para o mesmo resultado). Vídeos servidos do próprio projeto (cada loop tem de 1 a 5 MB), sem Vercel Blob.
