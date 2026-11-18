import Experience from "@/components/Experience";
import { destinationOfDay } from "@/lib/calendar";
import { hasMedia } from "@/lib/media";
import { isLocale } from "@/content/messages";

/* O destino do dia é calculado no fuso de São Paulo e revalidado a cada hora.
   No cliente, a data local é conferida de novo e a janela troca sem recarregar. */
export const revalidate = 3600;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const slug = destinationOfDay(new Date(), hasMedia).slug;
  return <Experience locale={isLocale(locale) ? locale : "pt"} initialSlug={slug} pinned={false} />;
}
