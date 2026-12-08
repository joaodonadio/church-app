import { afterEach, describe, expect, it, vi } from "vitest";
import { adventStart, easter, tempoName, TEMPO_INLINE_SCRIPT, TEMPOS } from "./liturgical";

describe("easter", () => {
  it.each([
    [2024, 2, 31],
    [2025, 3, 20],
    [2026, 3, 5],
    [2027, 2, 28],
    [2030, 3, 21],
  ])("Páscoa de %i", (y, m, d) => {
    const e = easter(y);
    expect([e.getMonth(), e.getDate()]).toEqual([m, d]);
  });
});

describe("adventStart", () => {
  it.each([
    [2024, 1],
    [2025, 30, 10],
    [2026, 29, 10],
  ])("Advento %i", (y, d, m = 11) => {
    const a = adventStart(y);
    expect(a.getDay()).toBe(0);
    expect([a.getMonth(), a.getDate()]).toEqual([m, d]);
  });
});

describe("tempoName", () => {
  it.each<[string, string]>([
    ["2026-12-08", "Advento"],
    ["2026-12-25", "Natal"],
    ["2027-01-05", "Natal"],
    ["2026-03-01", "Quaresma"],
    ["2026-04-05", "Páscoa"],
    ["2026-05-24", "Pentecostes"],
    ["2026-07-15", "Tempo Comum"],
  ])("%s → %s", (iso, nome) => {
    const [y, m, d] = iso.split("-").map(Number);
    expect(tempoName(new Date(y, m - 1, d))).toBe(nome);
  });
});

describe("TEMPO_INLINE_SCRIPT", () => {
  afterEach(() => vi.useRealTimers());

  it("concorda com tempoName ao longo de dois anos", () => {
    const props: Record<string, string> = {};
    let attr = "";
    const fakeDoc = {
      documentElement: {
        style: { setProperty: (k: string, v: string) => (props[k] = v) },
        setAttribute: (_: string, v: string) => (attr = v),
      },
    };
    const run = new Function("document", TEMPO_INLINE_SCRIPT);
    vi.useFakeTimers();
    for (let t = new Date(2026, 0, 1).getTime(); t < new Date(2028, 0, 1).getTime(); t += 864e5) {
      const d = new Date(t);
      vi.setSystemTime(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12));
      run(fakeDoc);
      const expected = tempoName(d);
      expect(attr).toBe(expected);
      expect(props["--tempo"]).toBe(TEMPOS[expected][0]);
    }
  });
});
