// Gera miniaturas WebP a partir dos recortes das ilustrações SVG (public/ilu → public/thumbs).
// Motivo: recortar um SVG de 200 KB ampliado 10× com background-size custa ~800 ms de
// rasterização no navegador. Aqui o recorte é feito trocando o viewBox e renderizando só a área.
// Uso: npm run thumbs
import sharp from "sharp";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const ilu = (f) => readFileSync(path.join(root, "public", "ilu", f), "utf8");
const outDir = path.join(root, "public", "thumbs");
mkdirSync(outDir, { recursive: true });

// Mesma tabela de lib/content.ts: [arquivo, background-size, background-position]
const TH = {
  fachada: ["fachada.svg", "cover", "50% 50%"],
  torre: ["fachada.svg", "420%", "58% 10%"],
  vitral: ["fachada.svg", "230%", "48% 42%"],
  senhora: ["entrada.svg", "420%", "86% 26%"],
  portas: ["entrada.svg", "170%", "50% 28%"],
  mosaico: ["entrada.svg", "190%", "52% 92%"],
  nave: ["nave-missa.svg", "cover", "50% 50%"],
  rosacea: ["nave-missa.svg", "1000%", "50% 39%"],
  cruz: ["nave-missa.svg", "760%", "50% 22%"],
  altar: ["nave-missa.svg", "620%", "50% 57%"],
  vitralE: ["nave-missa.svg", "420%", "3% 46%"],
  vitralD: ["nave-missa.svg", "420%", "97% 46%"],
  fieis: ["nave-missa.svg", "240%", "22% 75%"],
  coro: ["nave-missa.svg", "900%", "64% 58%"],
  padre: ["nave-comunhao.svg", "520%", "50% 60%"],
  hostia: ["comunhao.svg", "cover", "50% 50%"],
  piso: ["nave-missa.svg", "300%", "50% 88%"],
  teto: ["nave-missa.svg", "260%", "50% 4%"],
};

// Fundos grandes de seção (renderizados uma vez em 1920 px)
const FULL = { "full-nave-missa": "nave-missa.svg", "full-nave-comunhao": "nave-comunhao.svg", "full-fachada": "fachada.svg" };

const VW = 1600, VH = 1000;
/** Menor proporção (largura/altura) de contêiner que usa as miniaturas (cartões "Momentos": 210×300). */
const MIN_ASPECT = 0.7;

async function render(svg, vb, outW, file, quality = 72) {
  const [x, y, w, h] = vb;
  const outH = Math.round((outW * h) / w);
  const src = svg
    .replace(/viewBox="[^"]*"/, `viewBox="${x} ${y} ${w} ${h}"`)
    .replace(/\swidth="\d+"\s+height="\d+"/, ` width="${outW}" height="${outH}"`);
  const buf = await sharp(Buffer.from(src), { density: 72 }).resize(outW, outH, { fit: "fill" }).webp({ quality }).toBuffer();
  writeFileSync(path.join(outDir, file), buf);
  return { file, outW, outH, kb: Math.round(buf.length / 1024) };
}

const manifest = {};
for (const [key, [file, size, pos]] of Object.entries(TH)) {
  const svg = ilu(file);
  const [px, py] = pos.split(" ").map((v) => parseFloat(v) / 100);
  let vb;
  if (size === "cover") vb = [0, 0, VW, VH];
  else {
    const s = parseFloat(size) / 100;
    // Faixa horizontal exata (1/s da largura) e altura suficiente para o contêiner mais alto
    const wf = 1 / s;
    const hf = Math.min(1, 1.6 / (s * MIN_ASPECT));
    const x0 = (1 - wf) * px; // = (s-1)·px/s
    const y0 = (1 - hf) * py;
    vb = [x0 * VW, y0 * VH, wf * VW, hf * VH];
  }
  const r = await render(svg, vb, size === "cover" ? 1280 : 720, `${key}.webp`);
  manifest[key] = { pos: `${pos}` };
  console.log(key.padEnd(10), `${r.outW}×${r.outH}`, `${r.kb} KB`);
}
for (const [name, file] of Object.entries(FULL)) {
  const r = await render(ilu(file), [0, 0, VW, VH], 1920, `${name}.webp`, 70);
  console.log(name.padEnd(20), `${r.outW}×${r.outH}`, `${r.kb} KB`);
}

// Camadas da cena 1 do herói (primeira tela): WebP com transparência em 2880 px.
// Rasterizar estes SVGs (com desfoques) na carga custa caro em GPUs fracas.
for (const name of ["ceu", "igreja", "rua"]) {
  const r = await render(ilu(`${name}.svg`), [0, 0, VW, VH], 2880, `hero-${name}.webp`, 78);
  console.log(`hero-${name}`.padEnd(20), `${r.outW}×${r.outH}`, `${r.kb} KB`);
}
