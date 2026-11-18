import { renderOg, OG_SIZE } from "@/og/render";
import { DEST_BY_SLUG, SLUGS } from "@/content/destinations";
import { LOCALES } from "@/content/messages";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "FASO";

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => SLUGS.map((slug) => ({ locale, slug })));
}

export default async function Image({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const l = locale === "en" ? "en" : "pt";
  const d = DEST_BY_SLUG[slug];
  return renderOg(slug, l, d ? `${d.region[l]} · ${d.why[l]}` : "");
}
