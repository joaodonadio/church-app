// Sequências de imagens renderizadas (Blender) por cena.
// Arquivos em public/frames/{cena}/{desktop|mobile}/0001.avif|webp …

export const FRAME_SCENES = {
  "01-chegada": [0, 0.16],
  "02-porta": [0.16, 0.33],
  "03-nave": [0.33, 0.58],
  "04-altar": [0.58, 0.74],
  "05-comunhao": [0.74, 0.86],
  "06-olhar": [0.86, 1],
} as const satisfies Record<string, readonly [number, number]>;

export type FrameSceneId = keyof typeof FRAME_SCENES;

export type FrameSet = { count: number; ext: string };
export type FrameManifest = Partial<Record<FrameSceneId, { desktop?: FrameSet; mobile?: FrameSet }>>;

export const frameUrl = (scene: FrameSceneId, variant: "desktop" | "mobile", i: number, ext: string) =>
  `/frames/${scene}/${variant}/${String(i + 1).padStart(4, "0")}.${ext}`;

/** Índice do quadro para o progresso p dentro da janela da cena. */
export function frameIndex(scene: FrameSceneId, p: number, count: number): number {
  const [a, b] = FRAME_SCENES[scene];
  const local = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return Math.round(local * (count - 1));
}

/**
 * Quando começar a baixar a cena: a cena N+1 começa quando a N atinge 50%.
 * A primeira cena baixa logo de início.
 */
export function preloadAt(scene: FrameSceneId): number {
  const ids = Object.keys(FRAME_SCENES) as FrameSceneId[];
  const i = ids.indexOf(scene);
  if (i <= 0) return -1;
  const [a, b] = FRAME_SCENES[ids[i - 1]];
  return a + (b - a) * 0.5;
}
