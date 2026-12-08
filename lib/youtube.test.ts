import { describe, expect, it } from "vitest";
import { cleanTitle, dateFromTitle, formatMeta, kindFromTitle, parseChapters, parseFeed } from "./youtube";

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

// Títulos reais do canal @nsfatimasc
describe("títulos do canal", () => {
  it.each([
    ["Santa Missa - 2º Domingo do Advento - 06/12/2026 - 19h30", "2º Domingo do Advento", "Santa Missa", "Dom, 6 dez 2026 · 19h30"],
    ["Santa Missa - Imaculada Conceição da Bem-aventurada Virgem Maria, Solenidade - 08/12/26 - 12h", "Imaculada Conceição da Bem-aventurada Virgem Maria, Solenidade", "Santa Missa", "Ter, 8 dez 2026 · 12h"],
    ["Missa e Rosário - Sábado 1ª Semana do Advento -  05/12/2026 5h30", "Sábado 1ª Semana do Advento", "Missa e Rosário", "Sáb, 5 dez 2026 · 5h30"],
    ["Terço, Vésperas e Missa São Francisco Xavier, Presbítero, Memória- Quinta-feira 03/12/2026 - 17h30", "Terço, Vésperas e Missa São Francisco Xavier, Presbítero, Memória", "Santa Missa", "Qui, 3 dez 2026 · 17h30"],
  ])("%s", (raw, titulo, kind, meta) => {
    expect(cleanTitle(raw)).toBe(titulo);
    expect(kindFromTitle(raw)).toBe(kind);
    expect(formatMeta(dateFromTitle(raw)!)).toBe(meta);
  });
});

describe("parseFeed", () => {
  it("lê o feed RSS do YouTube", () => {
    const xml = `<feed><entry><yt:videoId>abc123</yt:videoId><title>Santa Missa - Teste &amp; Paz - 06/12/2026 - 19h30</title>
      <published>2026-12-07T01:00:00+00:00</published><media:group><media:thumbnail url="https://i.ytimg.com/vi/abc123/hqdefault.jpg" width="480" height="360"/>
      <media:description>00:00 Entrada
10:00 Leituras
20:00 Evangelho</media:description></media:group></entry></feed>`;
    const [v] = parseFeed(xml);
    expect(v.id).toBe("abc123");
    expect(v.title).toBe("Santa Missa - Teste & Paz - 06/12/2026 - 19h30");
    expect(parseChapters(v.description)?.length).toBe(3);
  });
});
