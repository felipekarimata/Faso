"use client";

import { createContext, useContext } from "react";
import type { Destination } from "@/content/destinations";
import type { Locale, Messages } from "@/content/messages";
import type { MediaSet } from "@/lib/media";
import type { SeasonKey } from "@/content/calendar";

export type ExperienceCtx = {
  locale: Locale;
  t: Messages;
  dest: Destination;
  media: MediaSet;
  /** Data "de agora", atualizada a cada 30 s. */
  now: Date;
  season: SeasonKey;
  six: string[];
  openDest: (slug: string, fromHistory?: boolean) => void;
  /** Texto localizado: tr({pt, en}). */
  tr: (v: { pt: string; en: string }) => string;
  entered: boolean;
};

export const Ctx = createContext<ExperienceCtx | null>(null);
export function useExperience() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useExperience fora de <Experience>");
  return c;
}
