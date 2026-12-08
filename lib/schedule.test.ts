import { describe, expect, it } from "vitest";
import { massLabel, nextMass, timesLabel } from "./schedule";

const at = (y: number, m: number, d: number, h: number, mi: number) => new Date(y, m - 1, d, h, mi).getTime();

describe("nextMass", () => {
  it("terça 8h → 12h, não ao vivo (7h15 já passou da janela? não: 45 min)", () => {
    // 2026-12-08 é terça. 8h00 está dentro da 1h depois das 7h15 → ao vivo
    const r = nextMass(at(2026, 12, 8, 8, 0));
    expect(r.live).toBe(true);
    expect(r.date.getHours()).toBe(7);
  });
  it("terça 8h30 → 12h", () => {
    const r = nextMass(at(2026, 12, 8, 8, 30));
    expect(r.live).toBe(false);
    expect([r.date.getHours(), r.date.getMinutes()]).toEqual([12, 0]);
  });
  it("sábado 23h → domingo 5h30", () => {
    const r = nextMass(at(2026, 12, 12, 23, 0));
    expect(r.date.getDay()).toBe(0);
    expect([r.date.getHours(), r.date.getMinutes()]).toEqual([5, 30]);
  });
  it("domingo 9h → 8h30 ao vivo", () => {
    const r = nextMass(at(2026, 12, 13, 9, 0));
    expect(r.live).toBe(true);
    expect([r.date.getHours(), r.date.getMinutes()]).toEqual([8, 30]);
  });
});

describe("rótulos", () => {
  it("formata horários", () => {
    expect(timesLabel(0)).toBe("5h30 · 7h15 · 8h30 · 10h30 · 12h15 · 15h · 17h · 19h30 · 21h15");
    expect(timesLabel(3)).toBe("5h30 · 7h15 · 12h · 15h · 17h · 19h30 · 21h15");
    expect(massLabel(new Date(2026, 11, 8, 19, 30))).toBe("Terça, 8 de dezembro · 19h30");
  });
});
