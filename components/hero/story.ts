// Janelas de progresso do herói — portadas 1:1 de frame() em Landing.dc.html.
// p ∈ [0,1] é o progresso da rolagem no trilho; t é o tempo em segundos desde a montagem.

export const SCENES = [
  { n: "01", t: "Chegada", a: 0 },
  { n: "02", t: "A porta", a: 0.16 },
  { n: "03", t: "A nave e as músicas", a: 0.32 },
  { n: "04", t: "O altar", a: 0.58 },
  { n: "05", t: "A comunhão", a: 0.74 },
  { n: "06", t: "O olhar para baixo", a: 0.86 },
] as const;

export const SUBTITLES: [number, number, string][] = [
  [0, 0.026, "17h48. Ela estaciona em frente à igreja."],
  [0.026, 0.045, "Desliga o carro. Fecha a porta."],
  [0.045, 0.07, "Atravessa a rua e olha para a igreja."],
  [0.17, 0.245, "Sobe os degraus."],
  [0.255, 0.31, "As portas se abrem."],
  [0.345, 0.43, "Lá dentro, todos de pé. Cantam."],
  [0.43, 0.565, "Toque num cartão para ouvir uma prévia."],
  [0.59, 0.66, "A luz dos vitrais. O coro, ao fundo."],
  [0.66, 0.735, "Ela entra na fila e chega ao padre."],
  [0.87, 0.935, "Ela olha para baixo."],
];

export type MotionMode = {
  /** multiplicador de movimento de câmera (0 = parado) */
  m: number;
  /** intensidade da poeira em canvas */
  dust: number;
  /** lerp da suavização (Lenis) */
  lerp: number;
  /** usa backdrop-filter (desfoque) */
  blur: number;
  /** versão leve (celular) */
  lite: boolean;
};

export const CINEMA: MotionMode = { m: 1, dust: 1, lerp: 0.085, blur: 1, lite: false };
// Nota técnica: no celular, sem poeira em canvas, sem backdrop-filter, grão estático.
export const LITE: MotionMode = { m: 0.85, dust: 0, lerp: 0.16, blur: 0, lite: true };
// "Reduzir movimento" (igual ao modo "Reduzido" do protótipo): a história continua presa na tela e
// avança com a rolagem, mas sem movimento de câmera, sem poeira, sem suavização e com grão parado.
export const REDUCED: MotionMode = { m: 0, dust: 0, lerp: 1, blur: 0, lite: false };

const C = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eo = (x: number) => 1 - Math.pow(1 - x, 3);

export function computeVars(p: number, t: number, md: MotionMode): Record<string, number> {
  const S = (a: number, b: number) => C((p - a) / (b - a));
  const W = (a: number, b: number, c: number, d: number) => S(a, b) * (1 - S(c, d));
  const m = md.m;
  const intro = m ? eo(C(t / 2.8)) : 1;
  const fl = 0.84 + 0.09 * Math.sin(t * 7.1) + 0.07 * Math.sin(t * 12.7 + 1.3);
  const walk = S(0.62, 0.73);
  return {
    p,
    introx: (1 - intro) * 2 * m,
    carx: (1 - intro) * 160,
    pin: S(0.026, 0.04),
    walk: io(S(0.04, 0.105)),
    step: Math.abs(Math.sin(S(0.04, 0.105) * Math.PI * 6)) * (1 - S(0.1, 0.105)) * m,
    s2her: W(0.155, 0.19, 0.315, 0.34),
    climb: io(S(0.17, 0.29)) * m,
    fila: S(0.585, 0.63),
    her3: W(0.335, 0.37, 0.735, 0.76),
    hx: 0.06 - 0.06 * io(walk),
    hy: 0.52 + 0.2 * io(walk),
    hh: 0.63 - 0.39 * io(walk),
    hbob: Math.sin(S(0.34, 0.73) * Math.PI * 22) * 0.5 * m,
    credit: (m ? C((t - 0.5) / 1.4) : 1) * (1 - S(0.004, 0.022)),
    s1: 1 - S(0.15, 0.19),
    s1cam: io(S(0.02, 0.16)) * m,
    hl: 1 - S(0.02, 0.045),
    title: W(0.07, 0.1, 0.135, 0.16),
    cue: 1 - S(0.004, 0.03),
    s2: W(0.15, 0.19, 0.33, 0.36),
    s2push: io(S(0.17, 0.3)) * m,
    bob: Math.sin(S(0.17, 0.27) * Math.PI * 8) * (1 - S(0.24, 0.28)) * 0.6 * m,
    doorIn: S(0.255, 0.28),
    doorOpen: io(S(0.285, 0.32)),
    flash: W(0.3, 0.335, 0.345, 0.39),
    s3: S(0.33, 0.36) * (1 - 0.9 * S(0.945, 0.99)),
    z: 1 + (io(S(0.34, 0.58)) * 0.5 + io(S(0.58, 0.74)) * 1.15 - io(S(0.86, 0.95)) * 0.3) * m,
    oy: 54 - io(S(0.58, 0.74)) * 2 + io(S(0.86, 0.94)) * 32,
    nblur: (W(0.72, 0.78, 0.84, 0.885) + S(0.93, 0.99) * 0.6) * md.blur,
    // Sem backdrop-filter (versão leve): o escurecimento compensa o desfoque
    ndark: W(0.72, 0.77, 0.85, 0.89) * 0.6 + (md.blur ? 0 : (W(0.72, 0.78, 0.84, 0.885) + S(0.93, 0.99) * 0.6) * 0.25),
    fg: W(0.33, 0.37, 0.545, 0.6),
    fgpass: io(S(0.33, 0.6)) * m,
    c1: W(0.365, 0.385, 0.45, 0.47),
    c2: W(0.4, 0.42, 0.485, 0.505),
    c3: W(0.445, 0.465, 0.525, 0.545),
    c4: W(0.485, 0.505, 0.56, 0.58),
    glass: W(0.36, 0.45, 0.8, 0.88),
    shafts: W(0.5, 0.6, 0.78, 0.86),
    candle: W(0.55, 0.62, 0.8, 0.86) * fl,
    lb: Math.max(1 - intro, W(0.6, 0.68, 0.86, 0.93)) * (m ? 1 : 0.6),
    comm: W(0.74, 0.775, 0.845, 0.875),
    breath: (Math.sin(t * 1.2) * 0.5 + 0.5) * m,
    ct1: W(0.755, 0.77, 0.795, 0.805),
    ct2: W(0.805, 0.815, 0.84, 0.85),
    floor: W(0.875, 0.91, 0.95, 0.99),
    grid: S(0.9, 0.94),
    gflat: m ? io(S(0.915, 0.99)) : 1,
    gtext: S(0.955, 0.99),
    gdark: S(0.92, 0.99),
    dust: W(0.34, 0.42, 0.74, 0.8) * md.dust,
    drift: Math.sin(t * 0.25) * 3 * m,
    /** ducking da música na comunhão (não vira variável CSS) */
    duck: W(0.72, 0.77, 0.86, 0.9),
  };
}

export function sceneAt(p: number): number {
  let s = 0;
  SCENES.forEach((x, i) => {
    if (p >= x.a) s = i;
  });
  return s;
}

export function subtitleAt(p: number): string {
  for (const [a, b, text] of SUBTITLES) if (p >= a && p < b) return text;
  return "";
}
