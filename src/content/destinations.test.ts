import { describe, expect, it } from "vitest";
import { DESTINATIONS } from "./destinations";
import { WINDOWS, SEASONS } from "./calendar";

describe("destinos", () => {
  it("28 destinos válidos (o zod valida ao importar)", () => {
    expect(DESTINATIONS).toHaveLength(28);
  });
  it("todo destino do calendário e das estações existe", () => {
    const slugs = new Set(DESTINATIONS.map((d) => d.slug));
    for (const [, s] of WINDOWS) expect(slugs.has(s)).toBe(true);
    for (const se of SEASONS) for (const s of se.brasil) expect(slugs.has(s)).toBe(true);
  });
  it("sem travessão nem 'viagem dos sonhos' nos textos (voz do brandbook)", () => {
    const all = JSON.stringify(DESTINATIONS);
    expect(all).not.toMatch(/—|–/);
    expect(all.toLowerCase()).not.toContain("viagem dos sonhos");
  });
});
