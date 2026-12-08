// Converte os PNG renderizados pelo Blender para o formato servido pelo site.
// desktop → AVIF q50 · mobile → WebP q60 (meta da Nota técnica: ≤ 60 KB por quadro).
// Uso: node scripts/encode-frames.mjs <pasta-dos-png>   (ex.: C:/tmp/frames)
//      A pasta deve ter {cena}/{desktop|mobile}/0001.png …
import sharp from "sharp";
import { readdirSync, mkdirSync, existsSync, statSync } from "node:fs";
import path from "node:path";

const src = process.argv[2];
if (!src || !existsSync(src)) {
  console.error("Informe a pasta com os PNG: node scripts/encode-frames.mjs C:/tmp/frames");
  process.exit(1);
}
const dest = path.resolve(import.meta.dirname, "..", "public", "frames");
let total = 0, bytes = 0;
for (const scene of readdirSync(src)) {
  for (const variant of ["desktop", "mobile"]) {
    const dir = path.join(src, scene, variant);
    if (!existsSync(dir)) continue;
    const out = path.join(dest, scene, variant);
    mkdirSync(out, { recursive: true });
    for (const f of readdirSync(dir).filter((x) => /^\d{4}\.png$/.test(x)).sort()) {
      const base = f.replace(".png", "");
      const img = sharp(path.join(dir, f));
      const file = variant === "desktop" ? path.join(out, base + ".avif") : path.join(out, base + ".webp");
      if (variant === "desktop") await img.avif({ quality: 50, effort: 4 }).toFile(file);
      else await img.resize(720, 1280, { fit: "cover" }).webp({ quality: 60 }).toFile(file);
      total++;
      bytes += statSync(file).size;
    }
    console.log(`${scene}/${variant} ok`);
  }
}
console.log(`${total} quadros, média ${Math.round(bytes / Math.max(1, total) / 1024)} KB`);
