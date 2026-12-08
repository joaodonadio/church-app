import "server-only";
import { readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { FRAME_SCENES, type FrameManifest, type FrameSceneId, type FrameSet } from "./frames";

/** Lê public/frames no build e conta os quadros de cada cena/variante. */
export function getFrameManifest(): FrameManifest {
  const root = path.join(process.cwd(), "public", "frames");
  const out: FrameManifest = {};
  for (const scene of Object.keys(FRAME_SCENES) as FrameSceneId[]) {
    const entry: { desktop?: FrameSet; mobile?: FrameSet } = {};
    for (const variant of ["desktop", "mobile"] as const) {
      const dir = path.join(root, scene, variant);
      if (!existsSync(dir)) continue;
      const files = readdirSync(dir).filter((f) => /^\d{4}\.(avif|webp|jpg|png)$/.test(f)).sort();
      if (!files.length) continue;
      entry[variant] = { count: files.length, ext: files[0].split(".")[1] };
    }
    if (entry.desktop || entry.mobile) out[scene] = entry;
  }
  return out;
}
