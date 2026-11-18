import { renderOg, OG_SIZE } from "@/og/render";
import { destinationOfDay } from "@/lib/calendar";
import { hasMedia } from "@/lib/media";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "FASO";
export const revalidate = 3600;

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = locale === "en" ? "en" : "pt";
  const slug = destinationOfDay(new Date(), hasMedia).slug;
  return renderOg(slug, l, l === "pt" ? "Toda viagem começa antes da mala ser feita." : "Every journey begins before the suitcase is packed.");
}
