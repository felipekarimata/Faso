export const BRAND = {
  name: "FASO",
  /** Assinatura oficial: reproduzida sempre igual, também na versão em inglês. */
  signature: "Cuidando de cada cliente como se fosse único",
  whatsapp: "5511970307385",
  whatsappLabel: "+55 (11) 97030-7385",
  phone: "+551131950356",
  phoneLabel: "+55 (11) 3195-0356",
  instagram: "https://www.instagram.com/fasotraveldesign/",
  instagramLabel: "@fasotraveldesign",
  privacy: "https://www.fasotravel.com/pol%C3%ADtica-de-privacidade",
  credit: "https://www.eyesbot.com.br/ai",
  year: 2026,
  site: process.env.NEXT_PUBLIC_SITE_URL ?? "https://faso-site.vercel.app",
  /** Os fundadores, que assinam a carta (FA + SO). Confirmado pela FASO. */
  founders: ["Fabio Antununcio", "Serafim Oliveira"],
  foundersRole: { pt: "Fundadores", en: "Founders" },
  credentials: { years: 15, paxThousands: 500, companies: 4 },
} as const;

export const waLink = (text: string) => `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`;
