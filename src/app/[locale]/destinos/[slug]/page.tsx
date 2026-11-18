import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Experience from "@/components/Experience";
import { DEST_BY_SLUG, SLUGS } from "@/content/destinations";
import { LOCALES, MESSAGES, isLocale } from "@/content/messages";

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => SLUGS.map((slug) => ({ locale, slug })));
}

type P = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  const d = DEST_BY_SLUG[slug];
  if (!d || !isLocale(locale)) return {};
  const t = MESSAGES[locale];
  const name = d.name[locale];
  return {
    title: t.meta.destTitle(name),
    description: t.meta.destDescription(name, d.why[locale]),
    alternates: { canonical: `/${locale}/destinos/${slug}`, languages: { "pt-BR": `/pt/destinos/${slug}`, en: `/en/destinos/${slug}` } },
    openGraph: { title: t.meta.destTitle(name), description: t.meta.destDescription(name, d.why[locale]) },
  };
}

/* A mesma jornada, presa num destino: para SEO e para a FASO mandar a um cliente. */
export default async function DestinationPage({ params }: P) {
  const { locale, slug } = await params;
  if (!DEST_BY_SLUG[slug] || !isLocale(locale)) notFound();
  return <Experience locale={locale} initialSlug={slug} pinned />;
}
