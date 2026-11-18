import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { DEST_BY_SLUG } from "@/content/destinations";
import { BRAND } from "@/content/brand";
import { LOGO } from "@/content/brand-paths";

export const OG_SIZE = { width: 1200, height: 630 };

const font = (f: string) => readFile(join(process.cwd(), "src/og", f));

export async function renderOg(slug: string | null, locale: "pt" | "en", kicker: string) {
  const d = slug ? DEST_BY_SLUG[slug] : null;
  const bgPath = slug ? join(process.cwd(), "public/media", slug, "og.jpg") : null;
  const bg = bgPath && existsSync(bgPath) ? `data:image/jpeg;base64,${(await readFile(bgPath)).toString("base64")}` : null;
  const [a, b, c] = d?.palette ?? ["#43542c", "#2c3a1c", "#1e2614"];
  const title = d ? d.name[locale] : BRAND.name;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: `linear-gradient(170deg, ${a}, ${b} 58%, ${c})` }}>
        {bg && <img src={bg} width={1200} height={630} style={{ position: "absolute", inset: 0, objectFit: "cover" }} alt="" />}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(50,31,22,.86) 0%, rgba(50,31,22,.4) 45%, rgba(50,31,22,.05) 80%)" }} />
        <div style={{ position: "absolute", left: 72, right: 72, bottom: 64, display: "flex", flexDirection: "column", color: "#eeece3" }}>
          <div style={{ fontFamily: "Lora Italic", fontSize: 30, opacity: 0.9 }}>{kicker}</div>
          <div style={{ fontFamily: "Lora", fontSize: title.length > 22 ? 84 : 104, lineHeight: 1, letterSpacing: -2, marginTop: 10 }}>{title}</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 36, borderTop: "1px solid rgba(238,236,227,.35)", paddingTop: 22 }}>
            <svg width="190" height={190 * (429.3 / 922.9)} viewBox={LOGO.viewBox}>
              <path d={LOGO.d} fill="#eeece3" fillRule="evenodd" />
            </svg>
            <div style={{ fontFamily: "Lora Italic", fontSize: 24, opacity: 0.85 }}>{BRAND.signature}</div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Lora", data: await font("Lora-Medium.ttf"), weight: 500, style: "normal" },
        { name: "Lora Italic", data: await font("Lora-Italic.ttf"), weight: 400, style: "italic" },
      ],
    },
  );
}
