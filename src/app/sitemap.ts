import type { MetadataRoute } from "next";
import { SLUGS } from "@/content/destinations";
import { BRAND } from "@/content/brand";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${BRAND.site}${p}`;
  const home = ["pt", "en"].map((l) => ({
    url: u(`/${l}`),
    changeFrequency: "daily" as const,
    priority: 1,
    alternates: { languages: { "pt-BR": u("/pt"), en: u("/en") } },
  }));
  const dests = SLUGS.flatMap((s) =>
    ["pt", "en"].map((l) => ({
      url: u(`/${l}/destinos/${s}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: { languages: { "pt-BR": u(`/pt/destinos/${s}`), en: u(`/en/destinos/${s}`) } },
    })),
  );
  return [...home, ...dests];
}
