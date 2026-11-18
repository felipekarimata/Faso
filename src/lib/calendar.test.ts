import { describe, expect, it } from "vitest";
import {
  dayBefore, daysUntil, destinationOfDay, monthDay, nextWindow, seasonOf, sixForSeason, windowIndex, windowOf,
} from "./calendar";
import { WINDOWS } from "@/content/calendar";

const at = (iso: string) => new Date(iso);
const all = () => true;

describe("janelas", () => {
  it("cobre o ano todo, em ordem, com 20 destinos únicos", () => {
    expect(WINDOWS).toHaveLength(20);
    expect(new Set(WINDOWS.map((w) => w[1])).size).toBe(20);
    const starts = WINDOWS.map((w) => w[0]);
    expect([...starts].sort()).toEqual(starts);
    expect(starts[0]).toBe("01-01");
  });
  it("vira de janela no dia de início", () => {
    expect(WINDOWS[windowIndex("02-05")]![1]).toBe("argentina");
    expect(WINDOWS[windowIndex("02-06")]![1]).toBe("suica");
  });
  it("vira o ano: 31/12 é África do Sul, 01/01 é Maldivas", () => {
    expect(destinationOfDay(at("2026-12-31T15:00:00Z"), all).slug).toBe("africa-do-sul");
    expect(destinationOfDay(at("2027-01-01T15:00:00Z"), all).slug).toBe("maldivas");
  });
  it("usa o fuso de São Paulo, não o UTC", () => {
    // 01/01 às 01h UTC ainda é 31/12 em São Paulo
    expect(monthDay(at("2027-01-01T01:00:00Z"))).toBe("12-31");
  });
  it("calcula o fim da janela", () => {
    expect(windowOf("suica")).toMatchObject({ start: "02-06", end: "02-23" });
    expect(windowOf("africa-do-sul")).toMatchObject({ start: "12-09", end: "12-31" });
    expect(dayBefore("03-01")).toBe("02-28");
  });
});

describe("fallback sem mídia", () => {
  it("usa o seguinte mais próximo com mídia", () => {
    const has = (s: string) => s === "emirados" || s === "grecia";
    const r = destinationOfDay(at("2026-11-10T15:00:00Z"), has); // janela: Seicheles
    expect(r).toEqual({ slug: "emirados", planned: "seicheles", fallback: true });
  });
  it("olha para trás quando o anterior está mais perto", () => {
    const has = (s: string) => s === "eua";
    expect(destinationOfDay(at("2026-11-10T15:00:00Z"), has).slug).toBe("eua");
  });
});

describe("estações (hemisfério sul)", () => {
  it.each([
    ["12-20", "primavera"], ["12-21", "verao"], ["03-20", "verao"], ["03-21", "outono"],
    ["06-21", "inverno"], ["09-22", "inverno"], ["09-23", "primavera"],
  ])("%s é %s", (md, s) => expect(seasonOf(md)).toBe(s));
  it("monta seis destinos: quatro de fora e dois do Brasil", () => {
    const six = sixForSeason("primavera", all);
    expect(six).toHaveLength(6);
    expect(six.slice(-2)).toEqual(["noronha", "jericoacoara"]);
  });
  it("prefere destinos com mídia", () => {
    const has = (s: string) => ["eua", "emirados", "africa-do-sul"].includes(s);
    expect(sixForSeason("primavera", has).slice(0, 4)).toEqual(expect.arrayContaining(["eua", "emirados", "africa-do-sul"]));
  });
});

describe("próxima janela", () => {
  it("conta os dias até a próxima", () => {
    expect(nextWindow(at("2026-11-17T15:00:00Z"))).toMatchObject({ slug: "emirados", days: 4 });
    expect(daysUntil("01-01", at("2026-12-31T15:00:00Z"))).toBe(1);
  });
});
