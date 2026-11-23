import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { lora, poppins, script, script2, hand } from "../fonts";
import { LOCALES, MESSAGES, isLocale } from "@/content/messages";
import { BRAND } from "@/content/brand";
import "@/styles/globals.css";

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = MESSAGES[isLocale(locale) ? locale : "pt"];
  return {
    metadataBase: new URL(BRAND.site),
    title: { default: t.meta.title, template: "%s" },
    description: t.meta.description,
    applicationName: BRAND.name,
    alternates: { canonical: `/${locale}`, languages: { "pt-BR": "/pt", en: "/en", "x-default": "/pt" } },
    openGraph: { type: "website", siteName: BRAND.name, locale: locale === "pt" ? "pt_BR" : "en_US", title: t.meta.title, description: t.meta.description },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: "#1e2614",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale === "pt" ? "pt-BR" : "en"} className={`${lora.variable} ${poppins.variable} ${script.variable} ${script2.variable} ${hand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
