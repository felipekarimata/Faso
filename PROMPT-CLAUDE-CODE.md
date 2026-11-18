# FASO Travel Design: site imersivo

Prompt de projeto para o Claude Code. Leia este arquivo inteiro antes de escrever código.
Depois de ler, me responda com o seu plano de fases e com as dúvidas que bloqueiam o início. Não comece a codar antes disso.

---

## 1. O que estamos construindo

Um site institucional demonstrativo para a **FASO Travel Design**, agência boutique de viagens de alto padrão, de São Paulo. O site não vende nada nem tem checkout. Ele tem um único trabalho: fazer a pessoa sentir que já começou a viajar e terminar numa conversa no WhatsApp.

O conceito é **"Antes da mala"**. O visitante entra numa casa elegante, desenhada em traço fino. Ao rolar a página, a janela da sala se abre e ele atravessa para dentro do destino. A partir daí, o site inteiro vira aquele lugar: fundo com vídeo em loop, fotos, sugestões do concierge, um imprevisto resolvido, a rota de voo e um cartão de embarque no final.

**O site é dinâmico.** O destino principal muda sozinho conforme a data (20 janelas por ano), e o Brasil e os "seis destinos da estação" mudam a cada estação. Cada visita sorteia fotos e sugestões diferentes.

Público: pessoas de alta renda, famílias de gerações diferentes, casais em celebração. Luxo silencioso.

Nota de qualidade esperada: nível de site premiado (Awwwards, FWA). Nada de cara de template ou de site gerado por IA.

---

## 2. Material de referência nesta pasta

- `brand/FASO_Brandbook_Estrategico_2026.pdf`: o brandbook. **Leia inteiro.** Ele manda em cor, tipografia, tom de voz e uso do logo.
- `brand/logo/`: logos em SVG vetorizados dos PNGs oficiais.
  - `logo.svg`: logotipo horizontal, para cabeçalho grande, rodapé e cartão de embarque.
  - `mono.svg`: monograma redondo AF, para o favicon, a tela de abertura, o botão de início e o selo.
  - Variantes `-beige` para fundo escuro.
- `brand/fonts/`: Lora (variável, normal e itálico, em TTF e WOFF2) e Poppins (300, 400, 500).
- `reference/v3-prototype/`: o protótipo que fiz antes, em HTML, GSAP e WebGL puros. **Use como referência de comportamento e de conteúdo, não como base de código.** Para rodar: `npx serve reference/v3-prototype`.
  - `data.js`: textos já escritos (PT e EN) de 28 destinos: pontos, sugestões do concierge, imprevistos e paleta. Reaproveite tudo o que bater com a lista canônica da seção 6.
  - `app.js`: a lógica de calendário, a hora local, o sorteio de fotos, o shader do fundo, o som gerado e as timelines.
  - `index.html`: o SVG da sala, o mapa pontilhado e o cartão de embarque.
- `media-raw/`: fotos e vídeos originais, enviados pelo Jorge (seção 7).

Referência de mercado: teresaperez.com.br, que é grande e organizado como catálogo. A FASO deve ser o contrário: menos conteúdo, uma experiência só.

---

## 3. Stack

Use as versões estáveis mais recentes de cada pacote.

| Camada | Escolha | Por quê |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript estrito** | O Jorge já usa Next e Vercel; é estático por padrão e ISR resolve o "destino do dia". |
| Estilo | **Tailwind CSS v4** com os tokens em `@theme`, mais CSS Modules nas cenas complexas | Tokens num lugar só; as cenas têm CSS próprio. |
| Animação | **GSAP** (core, ScrollTrigger, SplitText, DrawSVG, MorphSVG; hoje todos gratuitos) + `@gsap/react` (`useGSAP`) | Timelines presas à rolagem, pin, scrub e containerAnimation. |
| Rolagem suave | **Lenis** (`lenis/react`), sincronizado com o ticker do GSAP | |
| Fundo vivo | **OGL** (WebGL leve), com shader próprio e textura de vídeo ou de foto | Uma camada fixa atrás do site. Sem Three.js, para não pesar. |
| Idiomas | **next-intl**, rotas `/pt` (padrão) e `/en` | Seletor PT/EN no topo. |
| Conteúdo | Arquivos TypeScript tipados + **zod** para validar | Sem CMS por enquanto. |
| Imagens | `next/image` (AVIF/WebP) + script de pré-processamento com **sharp** | Placeholder borrado, cor dominante, orientação. |
| Vídeo | Script com **ffmpeg** (seção 7); arquivos no **Vercel Blob** | Vídeo não vai para o git. |
| Testes | **Playwright** (fumaça + capturas de tela de cada cena, no computador e no celular) | |
| Deploy | **Vercel** | |

Não use jQuery, Bootstrap, kits de componentes prontos (shadcn e similares) nem bibliotecas de "scroll animations" genéricas (AOS e similares).

---

## 4. Arquitetura

```
faso-site/
  brand/                     # brandbook, logos, fontes (fonte da verdade)
  media-raw/                 # originais; fora do git (.gitignore)
  reference/v3-prototype/    # protótipo antigo; só leitura
  scripts/
    process-media.mjs        # lê media-raw, gera public/media e o manifesto
    check-contrast.mjs       # valida o contraste AA dos pares de cor usados
  src/
    app/
      [locale]/
        layout.tsx           # fontes, Lenis, camada de fundo, controles fixos
        page.tsx             # a jornada (destino do dia)
        destinos/[slug]/page.tsx   # a mesma jornada, presa num destino (SEO e link para cliente)
        design-system/page.tsx     # documentação viva dos tokens e componentes
      sitemap.ts, robots.ts, opengraph-image.tsx (por destino)
    components/
      chrome/   Header, LangSwitch, SoundToggle, LocalClock, SceneRail, NextButton, WhatsAppFloat, Cursor
      bg/       LiveBackground.tsx (OGL), shaders/*.glsl
      scenes/   Preloader, Room, Arrival, FlightRoute, ConciergeCard, Experiences, Lightbox,
                About, Process, Care, BrazilSeason, SixSeason, CalendarRing, BoardingPass, Footer
      ui/       Button, Arch, SplitHeading, Fact, DestinationCard, ChatBubble
    content/
      destinations.ts        # 20 internacionais + 8 Brasil (schema na seção 6)
      calendar.ts            # janelas de datas
      seasons.ts             # estações, Brasil e seis destinos de cada uma
      brand.ts               # contatos, credenciais, assinatura
      media-manifest.json    # GERADO pelo script; não editar à mão
      media-tags.json        # escrito por você depois de olhar cada foto (seção 7)
    lib/
      calendar.ts            # destino do dia, próxima janela, estação (hemisfério sul)
      time.ts                # hora local do destino (Intl, fuso IANA)
      geo.ts                 # distância e arco da rota
      random.ts              # sorteio sem repetir a última foto vista (localStorage)
      audio.ts               # som ambiente gerado (Web Audio)
    styles/tokens.css
  messages/pt.json, messages/en.json   # textos de interface (o conteúdo de destino fica em destinations.ts)
```

**Destino do dia, no servidor e no cliente:**
1. A home usa `revalidate = 3600` e calcula o destino da data no fuso `America/Sao_Paulo`.
2. No cliente, `lib/calendar.ts` confere a data local; se mudou de janela, troca sem recarregar.
3. Se o destino do período ainda não tiver fotos, o site usa o mais próximo que tenha (lógica que já existe em `app.js`, função `defaultDest`).
4. `/pt/destinos/santorini` abre qualquer destino em qualquer data, para a FASO mandar para um cliente.

---

## 5. Design system

Construa primeiro a página `/design-system`, com todos os tokens e componentes renderizados, e me mostre uma captura de tela antes de montar as cenas.

### 5.1 Cor

Primitivas, a partir do brandbook:

| Token | Hex | Papel |
|---|---|---|
| `sand-50` | `#eeece3` | Fundo claro principal (o "papel" da marca) |
| `sand-100` | `#e6e3d6` | Superfície secundária |
| `sand-200` | `#d9d4c3` | Linhas sobre o fundo claro |
| `sage-300` | `#b9c098` | Verde claro: apoio, números de destaque sobre fundo escuro |
| `olive-700` | `#43542c` | Verde escuro: títulos, botões, controles |
| `olive-900` | `#2c3a1c` | Fundo escuro profundo |
| `olive-950` | `#1e2614` | Fundo base atrás da camada de vídeo |
| `earth-800` | `#321f16` | Marrom: texto corrido, cenas de noite, cartão |
| `earth-950` | `#24140d` | Marrom mais profundo para gradientes de noite |
| `sky-400` | `#849cc1` | Azul: **uso pontual** (marca de "hoje" no calendário, céu, rota). Nunca em blocos grandes. |

Papéis semânticos: `surface`, `surface-inverse`, `ink`, `ink-muted` (earth a 72%), `line` (olive a 22%), `on-photo` (sand-50 com scrim marrom por baixo).

Regras:
- Texto sobre foto sempre com scrim em gradiente marrom (`earth` a 70–85% na base). Nunca preto puro.
- Verde claro sobre verde escuro só em texto grande (24px ou mais).
- Rode `scripts/check-contrast.mjs` e garanta WCAG AA em todos os pares usados.

### 5.2 Tipografia

- **Lora** (500 e 600; itálico 400) para display, títulos, citações e a assinatura.
- **Poppins** (300 e 400) para texto corrido e interface. Ela substitui a **Garet**, que o brandbook pede e para a qual ainda não temos arquivo. Deixe a troca preparada numa única variável `--font-sans`.

Escala fluida:

| Token | Tamanho | Altura de linha | Uso |
|---|---|---|---|
| `display-xl` | `clamp(3.5rem, 10vw, 10rem)` | .92, tracking -0.02em | Nome do destino na chegada |
| `display` | `clamp(2.75rem, 6vw, 6rem)` | .98 | Títulos de cena |
| `h1` | `clamp(2rem, 4vw, 3.5rem)` | 1.1 | Títulos de seção |
| `h2` | `clamp(1.5rem, 2.5vw, 2.25rem)` | 1.2 | Subtítulos |
| `lead` | `clamp(1.125rem, 1.5vw, 1.375rem)` | 1.5, Lora itálico | Frase de apoio |
| `body` | `1rem` | 1.7, Poppins 300 | Texto corrido, no máximo 64 caracteres por linha |
| `small` | `.875rem` | 1.55 | Legendas |
| `label` | `.6875rem` caixa-alta, tracking .24em | | **Só** para dados: hora local, coordenadas, campos do cartão de embarque |

Não use rótulo em caixa-alta acima de todo título. Não destaque uma palavra só do título com outra cor ou itálico.

### 5.3 Espaço, grade e forma

- Base 4px: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192.
- Padding de seção: `clamp(96px, 16vh, 200px)`. Margem lateral: `clamp(20px, 7vw, 112px)`.
- Grade de 12 colunas, gutter `clamp(16px, 2vw, 32px)`.
- **O arco é a forma-assinatura** (`border-radius: 999px 999px 0 0`): vem da janela e do monograma. Use em molduras de foto, cartões de destino e na luz do convite. O resto é reto. Botões são pílulas.
- Sombra só em dois objetos físicos: a carta do concierge e o cartão de embarque.
- Textura: grão sutil (3–5%) e vinheta sobre as fotos.

### 5.4 Movimento

- Easings: `out-expo` = `cubic-bezier(.16,1,.3,1)`; `in-out` = `cubic-bezier(.65,0,.35,1)`.
- Durações: 200, 400, 800, 1200 e 2400 ms. Stagger de 40–80 ms entre palavras.
- Um momento ousado por cena; o resto, quieto. Nada de "fade e sobe" em toda seção.
- Movimento que responde a clique e arraste é bem-vindo; movimento automático, só com propósito.
- `prefers-reduced-motion`: sem pin longo, sem zoom, sem parallax; vídeo vira o pôster; transições viram corte com fade curto.

### 5.5 Componentes

Button (cheio, contorno, sobre escuro; magnético no desktop), Arch, SplitHeading, Fact (rótulo + valor), DestinationCard, ConciergeCard, ChatBubble (com "digitando"), BoardingPass, CalendarRing, Header (monograma, hora local do destino, som, PT/EN), SceneRail, NextButton, WhatsAppFloat, Cursor próprio (desktop: anel com mix-blend e rótulo contextual, como "Abrir", "Ver" e "Virar").

---

## 6. Conteúdo

### 6.1 Voz (regras do brandbook)

1. Luxo silencioso: a marca não grita.
2. Um protagonista por tela, com muito respiro.
3. Toda viagem começa numa conversa, nunca num destino.
4. Frases curtas, voz ativa, linguagem simples.
5. **Proibido:** travessão no texto do site, "viagem dos sonhos", superlativos vazios, falar de preço, emoji, cara de IA.
6. A assinatura **"Cuidando de cada cliente como se fosse único"** é reproduzida sempre igual, sem variações. Fica em português também na versão em inglês.
7. Em inglês, a mesma voz, sem traduzir ao pé da letra.

### 6.2 Institucional

- Propósito: "Existir para que viajar volte a ser, sobretudo, uma experiência humana."
- Missão: "Desenhar experiências de viagem profundamente pessoais, cuidando de cada detalhe para que o cliente viva o mundo com leveza, segurança e significado."
- Visão: "Ser a referência mais completa em travel design e concierge no Brasil."
- As quatro etapas: Escuta → Desenho do roteiro → Execução silenciosa → Acompanhamento contínuo.
- Credenciais, do site atual da FASO: faz parte do **Grupo Stabia** (quatro empresas trabalhando juntas), **mais de 500 mil passageiros**, **15 anos de experiência**.
- O que entrega: hotéis, resorts e residências de alto padrão; roteiro gastronômico feito para o gosto do cliente; passeios e experiências escolhidos a dedo.
- Confira essas frases no brandbook e use a versão de lá se houver diferença.

### 6.3 Contatos (rodapé e botões)

- Instagram: https://www.instagram.com/fasotraveldesign/
- Telefone: +55 (11) 3195-0356
- WhatsApp: +55 (11) 97030-7385 → `https://wa.me/5511970307385`, com mensagem pré-preenchida que cita o destino aberto.
  - **A confirmar com a FASO:** o site atual deles aponta o botão para outro número (+55 41 3095-0686).
- Política de privacidade: https://www.fasotravel.com/pol%C3%ADtica-de-privacidade
- `© 2026 FASO Travel Design`
- Crédito discreto: "Site por Eyesbot" → https://eyesbot.com.br (letra pequena, na base do rodapé).

### 6.4 Os 20 destinos internacionais (lista canônica)

A lista e os nomes seguem os arquivos de mídia do Jorge. O número do arquivo é a chave.

| Nº | slug | Destino (como no arquivo) | Janela no site | Por que nessa data |
|---|---|---|---|---|
| 05 | `maldivas` | Maldivas, Atol de Baa | 01/01–18/01 | Estação seca |
| 16 | `argentina` | Argentina (Patagônia e Mendoza) ¹ | 19/01–05/02 | Verão na Patagônia |
| 06 | `suica` | Suíça, St. Moritz e Zermatt | 06/02–23/02 | Auge do esqui; White Turf em St. Moritz de 6 a 21/02/2027 |
| 18 | `mexico` | México, Los Cabos e Riviera Maia | 24/02–13/03 | Seca, mar calmo |
| 13 | `islandia` | Islândia ¹ | 14/03–31/03 | Aurora boreal |
| 02 | `japao` | Japão, Kyoto e Naoshima | 01/04–18/04 | Cerejeiras |
| 10 | `marrocos` | Marrocos ¹ | 19/04–06/05 | Primavera amena |
| 19 | `indonesia` | Indonésia, Bali e Sumba | 07/05–24/05 | Início da seca |
| 20 | `portugal` | Portugal, Douro e Comporta | 25/05–11/06 | Início do verão |
| 14 | `noruega` | Noruega ¹ | 12/06–29/06 | Sol da meia-noite |
| 04 | `franca` | França, Provence e Paris | 30/06–17/07 | Lavanda em flor |
| 01 | `grecia` | Grécia, Santorini e Míconos | 18/07–04/08 | Alto verão |
| 08 | `tanzania` | Tanzânia, Serengeti e Zanzibar | 05/08–22/08 | Grande Migração |
| 15 | `peru` | Peru ¹ | 23/08–09/09 | Seca nos Andes |
| 03 | `italia` | Itália, Amalfi e Toscana | 10/09–27/09 | Fim do verão, menos cheio |
| 11 | `polinesia` | Polinésia Francesa ¹ | 28/09–15/10 | Estação seca |
| 17 | `eua` | Estados Unidos, Aspen e Nova York | 16/10–02/11 | Outono |
| 12 | `seicheles` | Seicheles ¹ | 03/11–20/11 | Mar calmo entre monções |
| 07 | `emirados` | Emirados Árabes, Dubai e deserto | 21/11–08/12 | Inverno ameno |
| 09 | `africa-do-sul` | África do Sul, Cidade do Cabo e savana | 09/12–31/12 | Verão no Cabo |

¹ Os arquivos 10 a 16 ainda não chegaram. Pela numeração, devem ser Marrocos, Polinésia Francesa, Seicheles, Islândia, Noruega, Peru e Argentina; confirme os nomes pelos arquivos quando chegarem. Se o destino do período não tiver mídia, aplique a regra de fallback da seção 4.

As datas climáticas vieram de conhecimento geral, não de pesquisa. Os eventos com data (White Turf) foram conferidos para 2027.

**Decisões em aberto, para perguntar ao Jorge:**
- Itália: o Jorge perguntou de Roma (Coliseu) e de Milão (Semana de Moda em fevereiro). Os arquivos são de Amalfi e Toscana. Mantenha os arquivos e pergunte se Roma ou Milão entram como experiência dentro da Itália.
- EUA: Aspen brilha no inverno e Nova York no outono. A janela atual é de outono.

### 6.5 Brasil (8 destinos, 2 por estação)

| Estação (hemisfério sul) | Início | Destinos |
|---|---|---|
| Verão | 21/12 | Trancoso, Rio de Janeiro |
| Outono | 21/03 | Foz do Iguaçu, Amazônia |
| Inverno | 21/06 | Lençóis Maranhenses, Pantanal |
| Primavera | 23/09 | Fernando de Noronha, Jericoacoara |

Os textos dos oito já estão escritos em `reference/v3-prototype/data.js`. A mídia ainda não chegou.

### 6.6 "Seis destinos para esta estação"

Monte a lista a partir do calendário: os quatro internacionais cuja janela cai na estação + os dois do Brasil.

### 6.7 Schema de destino (`content/destinations.ts`)

```ts
type L = { pt: string; en: string };
type Destination = {
  slug: string; num?: number; brasil?: boolean;
  name: L; region: L;            // "Santorini e Míconos" / "Grécia"
  tz: string;                    // fuso IANA, ex.: "Europe/Athens"
  geo: { lat: number; lon: number; airport: string };   // rota e cartão de embarque
  why: L;                        // por que nessa época
  spots: [Spot, Spot, Spot];     // 3 pontos: { name: L; line: L }
  tips: L[];                     // 4 a 6 sugestões do concierge (sorteadas)
  incident: { problem: L; fix: L };   // o imprevisto resolvido
  sound: 'mar' | 'neve' | 'cidade' | 'campo' | 'deserto' | 'savana';
  palette: [string, string, string];  // tons para o fallback sem foto
};
```

Os dados de `geo`, `tz` e `airport` de quase todos estão em `data.js` (`FASO_GEO`). Escreva os que faltarem e, para os destinos novos (México, Indonésia, Islândia, Noruega, Peru, Seicheles, Argentina), escreva os textos seguindo as regras da seção 6.1.

---

## 7. Mídia

### 7.1 Convenção dos arquivos em `media-raw/`

```
NN_Pais_Lugar1-Lugar2_fotoN.jpeg     ex.: 02_Japao_Kyoto-Naoshima_foto3.jpeg
NN_Pais_Lugar1-Lugar2_video.mp4      ex.: 08_Tanzania_Serengeti-Zanzibar_video.mp4
inst_*.jpeg                           fotos institucionais da FASO (se houver)
br_<slug>_fotoN.jpeg                  Brasil, ex.: br_noronha_foto1.jpeg
```

O número `NN` liga o arquivo ao destino da tabela 6.4. Pode vir `.png` (a foto 2 da França é PNG).

Vídeos recebidos até agora:

| Arquivo | Resolução | Duração | Tamanho |
|---|---|---|---|
| 01_Grecia_Santorini-Miconos | 1920x1080 | 38 s | 24 MB |
| 02_Japao_Kyoto-Naoshima | 1920x1080 | 26 s | 18 MB |
| 03_Italia_Amalfi-Toscana | 3840x2160 | 27 s | 139 MB |
| 04_Franca_Provence-Paris | 1920x1080 | 11 s | 24 MB |
| 05_Maldivas_Atol-de-Baa | 1920x1080 | 23 s | 15 MB |
| 06_Suica_StMoritz-Zermatt | 3840x2160 | 10 s | 36 MB |
| 07_EAU_Dubai-Deserto | 2560x1440 | 18 s | 27 MB |
| 08_Tanzania_Serengeti-Zanzibar | 3840x2160 | 12 s | 36 MB |
| 17_EUA_Aspen-NovaYork | 3840x2160 | 8 s | 13 MB |
| 18_Mexico_LosCabos-RivieraMaia | 3840x2160 | 28 s | 82 MB |
| 19_Indonesia_Bali-Sumba | 1920x1080 | 7 s | 14 MB |
| 20_Portugal_Douro-Comporta | 3840x2160 | 9 s | 66 MB |

Faltam os vídeos de 09 (África do Sul) e de 10 a 16.

### 7.2 `scripts/process-media.mjs`

Para cada arquivo de `media-raw/`:

**Fotos (sharp):**
- Corrigir rotação EXIF; gerar larguras 640, 1080, 1600 e 2400 em AVIF e WebP.
- Gerar placeholder borrado de 16px em base64, a cor dominante e a orientação (`h` ou `v`).

**Vídeos (ffmpeg):**
- Cortar um trecho de 8 a 12 s que funcione em loop (fade de 0,5 s no fim, ou laço em ping-pong se o corte não fechar bem).
- Tirar o áudio. Gerar 1920w e 1280w em H.264 (`-crf 24`, `-pix_fmt yuv420p`, `-movflags +faststart`); opcionalmente uma versão WebM (VP9 ou AV1).
- Meta: no máximo 6 MB no 1920w e 3 MB no 1280w.
- Use `-preset veryfast` enquanto estiver testando e `-preset slow` só no build final.
- Gerar pôster do primeiro quadro em AVIF.

**Saída:**
- Arquivos em `public/media/<slug>/` (fotos) e no Vercel Blob (vídeos).
- `src/content/media-manifest.json` com tudo o que foi gerado.
- O script é idempotente: só reprocessa o que mudou.

### 7.3 Olhar cada foto (`media-tags.json`)

Depois de processar, **abra e olhe cada foto** e escreva em `media-tags.json`:
- `spot`: qual dos 3 pontos do destino a foto mostra (0, 1, 2), ou nenhum.
- `time`: `dia`, `fim-de-tarde` ou `noite`.
- `role`: `hero` (serve de abertura em tela cheia), `arch` (fica bem em moldura vertical) ou `detail`.

**A legenda nunca pode mentir.** Se uma foto não for do lugar que o arquivo diz, marque `exclude: true` e me avise. Exemplo: numa leva anterior, duas fotos de "Míconos" eram de Naxos.

Os vídeos e fotos de pessoas reais: não use rostos identificáveis em destaque.

---

## 8. A jornada, cena por cena

Cada cena ocupa a tela inteira. A navegação acontece pela rolagem, pelo botão "Avançar" (círculo com seta, no centro da base) ou pela trilha de cenas à direita (traços que viram nomes ao passar o mouse).

**0. Abertura (preloader).**
- Fundo `sand-50`. O monograma AF se desenha em traço (DrawSVG) e ganha preenchimento.
- Enquanto isso, carrega o pôster do destino. Aparece a frase "Hoje, a janela abre em Santorini e Míconos." (ou "Que bom ver você de novo…" para quem volta; use localStorage).
- Dois botões: **Entrar com som** e **Entrar em silêncio**. A tela sobe como uma cortina.

**1. A casa.**
- Sala desenhada em SVG de traço fino `olive-700` sobre parede creme: janela em arco ao centro, cortinas, espelho em arco, poltrona, mesa com vaso, luminária, mala de couro ao lado da janela, tapete, assoalho em perspectiva.
- **Os traços se desenham na entrada.** As cortinas balançam e respondem ao mouse; há poeira na faixa de luz e parallax em duas camadas.
- A luz da sala segue a hora local do destino: manhã, tarde dourada ou noite, com a luminária acesa.
- Texto 1: "Toda viagem começa antes da mala ser feita." Texto 2: "Hoje, a janela abre em [destino]", com a hora local e o botão **Abrir a janela**.
- **O momento ousado:** com a rolagem presa, as cortinas abrem, as folhas da janela giram em 3D, a câmera atravessa o arco e a parede vira máscara recortada. Atrás está o vídeo do destino, já tocando na camada de fundo. A janela também abre com clique.

**2. Chegada.**
- O vídeo em tela cheia. O nome do destino em `display-xl`, letra por letra.
- Abaixo, três fatos: hora local ao vivo, distância de São Paulo e coordenadas.

**3. Rota.**
- Mapa-múndi pontilhado (o path está em `reference`, `map-d.txt`) com zoom para enquadrar a rota.
- Um avião percorre o arco GRU → aeroporto do destino conforme a rolagem; o ponto de chegada pulsa.
- Frase: "Voo, traslado e chegada. Cada trecho, cuidado por nós."

**4. Sugestão do concierge.**
- Uma carta com selo de cera (monograma) sobre o vídeo escurecido. Ao clicar, ela vira e mostra uma sugestão sorteada.
- O botão **Outra sugestão** faz a carta sair para um lado e uma nova entrar pelo outro.

**5. Experiências.**
- Trilho horizontal preso à rolagem: os três pontos do destino, cada um numa janela em arco com parallax interno, e o nome do destino gigante em contorno passando ao fundo.
- Clicar numa janela abre a foto em tela cheia (animação FLIP do arco até a tela).
- No celular, o trilho pode ser arrastado com o dedo.

**6. Quem somos.**
- Frase grande ("Travel design não é montar pacote…") cujas palavras acendem conforme a rolagem.
- Propósito, missão e visão; credenciais com números que contam (15 anos, mais de 500 mil passageiros, Grupo Stabia); o que entregamos.
- O vídeo segue ao fundo, com tinta verde escura por cima.

**7. Como trabalhamos.**
- Fundo `sand-50`. As quatro etapas em zigue-zague, cada uma com foto em arco que se revela de baixo para cima.
- Uma linha pontilhada liga os arcos e se desenha com a rolagem.

**8. Cuidado.**
- Fundo marrom. À esquerda: "O cuidado que você nem vê acontecer." À direita, uma conversa de WhatsApp com o concierge: chega a mensagem do imprevisto do destino, aparecem os três pontinhos de "digitando" e chega a solução em balão verde claro.
- Abaixo, três garantias.

**9. Brasil desta estação.**
- Dois cartões em arco. Passar o mouse troca o vídeo ou a foto do fundo para aquele lugar (uma espiada); clicar abre a janela dele.

**10. Seis destinos para esta estação.**
- Seis arcos com o mesmo comportamento de espiar e abrir.

**11. Calendário.**
- Anel do ano com os 20 destinos como pontos. O de agora pulsa; "hoje" fica marcado em `sky-400`.
- Passar o mouse mostra o período e o motivo; clicar abre a janela. No centro: "Próxima janela: Cidade do Cabo, em 7 dias".

**12. Convite.**
- Frase final. Cartão de embarque: GRU → código do aeroporto, "Passageiro: Você", o período da janela, assento 1A e "Embarque: uma conversa".
- O cartão inclina com o mouse e tem código de barras. O botão **Comece por uma conversa** abre o WhatsApp com a mensagem pronta, e o canhoto do cartão "rasga" de leve ao clicar.

**13. Rodapé.** Logo, contatos e crédito (seção 6.3).

**Trocar de destino** (pelo calendário, pelo Brasil, pelos seis ou por `/destinos/[slug]`):
- Cortina creme com o monograma, depois o site inteiro troca: vídeo, fotos, textos, cor do fallback, som, rota e cartão.
- A URL muda para `/destinos/<slug>`.

### 8.1 Fundo vivo (`LiveBackground`)

- Canvas OGL fixo atrás do conteúdo, numa página só.
- Textura do vídeo (`<video muted loop playsinline>`), com a foto como fallback enquanto o vídeo carrega ou sem WebGL.
- Shader (base no `FS` de `app.js`): leve ondulação na metade de baixo (água), brilho especular, zoom lento, parallax pelo mouse, e transição entre mídias por máscara de ruído. Por seção: escurecer, tingir de verde ou marrom, e intensidade da água.
- Pausar o vídeo quando a aba sai de foco ou quando o canvas está coberto (seções Como trabalhamos e Calendário).
- No celular: 1280w, DPR no máximo 1,25.
- Sem WebGL: `<video>` puro com `object-fit: cover`, ou foto com Ken Burns em CSS.

### 8.2 Som

- Desligado por padrão. É gerado no navegador (Web Audio), sem arquivo; o código-base está em `app.js` (`sound`).
- **Dentro de casa:** abafado (filtro passa-baixa em 220 Hz). **Ao atravessar a janela:** o filtro abre e o som cresce.
- Cada tipo de lugar tem um timbre (mar, neve, cidade, campo, deserto, savana). Sinos suaves acompanham as ações (abrir a janela, virar a carta, enviar).
- O botão do cabeçalho mostra barrinhas animadas quando o som está ligado.
- Se o Jorge mandar áudios reais de ambiente, eles substituem o ruído gerado.

---

## 9. Requisitos de qualidade

- Celular primeiro, de verdade: a casa enquadra a janela na vertical, o trilho horizontal funciona com o dedo, e nenhum pin fica longo demais no celular.
- Lighthouse no celular: Performance ≥ 85, Acessibilidade ≥ 95, SEO 100. LCP abaixo de 2,5 s; CLS abaixo de 0,05.
- WCAG AA: foco visível, tudo operável por teclado (a janela e os pontos do calendário também), `alt` em todas as fotos, `prefers-reduced-motion` respeitado.
- Metadados: Open Graph por destino (imagem gerada com o nome do destino sobre a foto), `sitemap`, `hreflang` PT/EN.
- Fontes locais (`next/font/local`), sem Google Fonts em tempo de execução.
- Sem erros nem avisos no console.

---

## 10. Plano de execução

Me mostre capturas de tela (computador 1440x900 e celular 390x844) ao fim de cada fase e espere meu ok nas fases 2 e 5.

1. Ler este arquivo, o brandbook e o protótipo; listar dúvidas.
2. Criar o projeto, os tokens e a página `/design-system`. **Parar para aprovação.**
3. Escrever `process-media.mjs`, processar `media-raw/` e escrever `media-tags.json` olhando cada foto.
4. Montar o conteúdo e o calendário, com testes de `lib/calendar.ts` (virada de janela, virada de ano, estação, fallback sem mídia).
5. Montar a abertura, a casa e a travessia da janela, com o fundo vivo. **Parar para aprovação.**
6. Montar as outras cenas, uma por vez, com captura de cada uma.
7. Som, PT/EN, troca de destino e rotas `/destinos/[slug]`.
8. Performance, acessibilidade, Open Graph e testes Playwright.
9. Deploy na Vercel e envio do link.

Comece pela fase 1.
