import { describe, expect, it } from "vitest";
import { cleanTitle, formatMeta, parseChapters } from "./youtube";

describe("parseChapters", () => {
  it("lê capítulos da descrição", () => {
    const d = "Santa Missa\n\n00:00 Entrada\n06:12 - Leituras\n18:40 Evangelho\n1:02:05 Bênção final\nObrigado!";
    expect(parseChapters(d)).toEqual([
      { n: "Entrada", t: "00:00" },
      { n: "Leituras", t: "06:12" },
      { n: "Evangelho", t: "18:40" },
      { n: "Bênção final", t: "1:02:05" },
    ]);
  });
  it("recusa quando não começa em 0:00 ou tem poucos itens", () => {
    expect(parseChapters("05:00 A\n10:00 B\n15:00 C")).toBeNull();
    expect(parseChapters("0:00 A\n10:00 B")).toBeNull();
    expect(parseChapters("sem capítulos")).toBeNull();
  });
});

describe("formatMeta", () => {
  it("converte para horário de Brasília", () => {
    expect(formatMeta("2025-05-25T22:30:00Z")).toBe("Dom, 25 mai 2025 · 19h30");
    expect(formatMeta("2025-05-26T01:00:00Z")).toBe("Dom, 25 mai 2025 · 22h");
  });
});

describe("cleanTitle", () => {
  it("tira prefixos e datas", () => {
    expect(cleanTitle("SANTA MISSA | 6º Domingo da Páscoa | 25/05/2025 - 19h30")).toBe("6º Domingo da Páscoa");
    expect(cleanTitle("Missa das Bênçãos")).toBe("Missa das Bênçãos");
  });
});
