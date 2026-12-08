// Conteúdo do site (copiado do protótipo Landing.dc.html).

export const CHANNEL_ID = "UCtoMvMObTAvN228cmQoBSDA";
export const CHANNEL_HANDLE = "@nsfatimasc";
export const CHANNEL_NAME = "Paróquia N. Sra. de Fátima (@nsfatimasc)";
export const LIVE_EMBED = `https://www.youtube-nocookie.com/embed/live_stream?channel=${CHANNEL_ID}`;
export const LIVE_URL = `https://www.youtube.com/${CHANNEL_HANDLE}/live`;

export const PARISH = {
  address: "Rua Dona Maria Jacinta, 40 – Jardim Paraíso, São Carlos/SP",
  phone: "(16) 3364-6013",
  pastor: "Pe. Tadeu Aparecido Germano",
};

/** Recorte de uma ilustração usado como "miniatura": [arquivo, background-size, background-position] */
export type Thumb = { img: string; size: string; pos: string };

const TH_RAW = {
  fachada: ["/ilu/fachada.svg", "cover", "50% 50%"],
  torre: ["/ilu/fachada.svg", "420%", "58% 10%"],
  vitral: ["/ilu/fachada.svg", "230%", "48% 42%"],
  senhora: ["/ilu/entrada.svg", "420%", "86% 26%"],
  portas: ["/ilu/entrada.svg", "170%", "50% 28%"],
  mosaico: ["/ilu/entrada.svg", "190%", "52% 92%"],
  nave: ["/ilu/nave-missa.svg", "cover", "50% 50%"],
  rosacea: ["/ilu/nave-missa.svg", "1000%", "50% 39%"],
  cruz: ["/ilu/nave-missa.svg", "760%", "50% 22%"],
  altar: ["/ilu/nave-missa.svg", "620%", "50% 57%"],
  vitralE: ["/ilu/nave-missa.svg", "420%", "3% 46%"],
  vitralD: ["/ilu/nave-missa.svg", "420%", "97% 46%"],
  fieis: ["/ilu/nave-missa.svg", "240%", "22% 75%"],
  coro: ["/ilu/nave-missa.svg", "900%", "64% 58%"],
  padre: ["/ilu/nave-comunhao.svg", "520%", "50% 60%"],
  hostia: ["/ilu/comunhao.svg", "cover", "50% 50%"],
  piso: ["/ilu/nave-missa.svg", "300%", "50% 88%"],
  teto: ["/ilu/nave-missa.svg", "260%", "50% 4%"],
} as const;

export type ThumbKey = keyof typeof TH_RAW;
/**
 * Miniatura pré-renderizada em WebP (scripts/thumbs.mjs recorta o SVG). O recorte já tem a
 * largura certa, então basta `cover` com a mesma posição do recorte original.
 */
export const thumb = (k: ThumbKey): Thumb => ({ img: `/thumbs/${k}.webp`, size: "cover", pos: TH_RAW[k][2] });

/** Recorte original direto do SVG (usado pelo script de miniaturas e como referência). */
export const thumbSvg = (k: ThumbKey): Thumb => {
  const [img, size, pos] = TH_RAW[k];
  return { img, size, pos };
};

export type Chapter = { n: string; t: string; d?: string };

/** Capítulos aproximados (usados quando a descrição do vídeo não tem marcações). */
export const DEFAULT_CHAPTERS: Chapter[] = [
  { n: "Entrada", t: "00:00", d: "O canto de abertura" },
  { n: "Leituras", t: "06:12", d: "Primeira leitura e salmo" },
  { n: "Evangelho", t: "18:40", d: "A Palavra do dia" },
  { n: "Homilia", t: "22:05", d: "A reflexão do padre" },
  { n: "Consagração", t: "41:30", d: "O centro da missa" },
  { n: "Bênção", t: "58:10", d: "Ide em paz" },
];

export const MOMENT_THUMBS: ThumbKey[] = ["portas", "vitralD", "cruz", "fieis", "hostia", "rosacea"];

export type Video = {
  id: string;
  /** ID do vídeo no YouTube; ausente quando é a transmissão ao vivo */
  yt?: string;
  live?: boolean;
  titulo: string;
  /** "Santa Missa", "Rosário, Laudes e Missa", "Homilia"… (do título do vídeo) */
  kind?: string;
  meta: string;
  thumb: ThumbKey;
  tint: string;
  badge?: string;
  /** URL da miniatura real do YouTube (quando vier da API) */
  ytThumb?: string;
  chapters?: Chapter[];
  /** true quando os capítulos vieram da descrição do vídeo */
  chaptersReal?: boolean;
  publishedAt?: string;
};

/** Vídeos reais do canal (fallback estático caso a API falhe). */
export const SEED_VIDEOS: { domingo: Video[]; semana: Video[] } = {
  domingo: [
    { id: "d1", yt: "Yt9CdFdcR30", titulo: "6º Domingo da Páscoa", meta: "Dom, 25 mai 2025 · 19h30", thumb: "rosacea", tint: "#F2E6C2", badge: "Do canal" },
    { id: "d2", yt: "nRBiQ_pX5xg", titulo: "Vigília de Natal", meta: "Sáb, 24 dez 2022 · 19h", thumb: "senhora", tint: "#E9D9A6" },
    { id: "d3", yt: "1rOUEQO5fiA", titulo: "Apresentação do Senhor", meta: "Qui, 2 fev 2023 · Terço e missa", thumb: "cruz", tint: "#F2E6C2" },
    { id: "d4", yt: "W1lsGM9tybM", titulo: "Santo Rosário e Santa Missa", meta: "Ter, 9 ago 2022 · 6h", thumb: "fieis", tint: "#3E9B67" },
  ],
  semana: [
    { id: "s1", live: true, titulo: "Ao vivo agora", meta: "Transmissão do canal @nsfatimasc", thumb: "fachada", tint: "#7B4FB8", badge: "Ao vivo" },
    { id: "s2", yt: "ph4WD3xNYLc", titulo: "Missa das Bênçãos", meta: "Qua, 19 jul 2023 · 15h", thumb: "altar", tint: "#3E9B67" },
    { id: "s3", yt: "4vNwLixyxp4", titulo: "Divina Misericórdia e Missa das Bênçãos", meta: "Qua, 6 mar 2024 · 14h", thumb: "vitralD", tint: "#6E3FA3" },
    { id: "s4", yt: "b43UXyKD08U", titulo: "Grupo de Oração", meta: "Ter, 4 ago 2020 · pregação", thumb: "coro", tint: "#3E9B67" },
  ],
};

export const LIVE_VIDEO: Video = SEED_VIDEOS.semana[0];

/** Mosaico da cena 6 (grade de missas em rotateX). */
export const GRID_TILES: { thumb: ThumbKey; label: string }[] = [
  ["portas", "Entrada"], ["mosaico", "Para rezar"], ["rosacea", "Advento"], ["fieis", "Domingo"], ["altar", "Consagração"],
  ["hostia", "Comunhão"], ["fachada", "Ao vivo"], ["cruz", "Evangelho"], ["senhora", "Imaculada"], ["nave", "Missa inteira"],
  ["vitralE", "Leituras"], ["coro", "Coro"], ["torre", "Bênção"], ["piso", "Homilia"], ["teto", "Todos os Santos"],
].map(([thumb, label]) => ({ thumb: thumb as ThumbKey, label }));

export type Track = { t: string; a: string; d: string; /** id do vídeo oficial no YouTube */ yt: string };
export type Playlist = { id: string; nome: string; desc: string; thumb: ThumbKey; tint: string; tracks: Track[] };

// Gravações completas, de canais oficiais dos artistas ou gravadoras (todas permitem tocar fora do YouTube).
export const PLAYLISTS: Playlist[] = [
  { id: "rezar", nome: "Música para rezar", desc: "Calma, sem pressa. Para o terço, a leitura e o silêncio.", thumb: "rosacea", tint: "var(--tempo)", tracks: [
    { t: "Minha Essência", a: "Thiago Brado", d: "6:22", yt: "bklas0_vUg4" },
    { t: "Noites Traiçoeiras", a: "Pe. Marcelo Rossi", d: "4:11", yt: "49META_quRw" },
    { t: "Segura na Mão de Deus", a: "Pe. Marcelo Rossi", d: "4:44", yt: "tUXDn9lvxpM" },
    { t: "Ressuscita-me", a: "Aline Barros", d: "4:53", yt: "dc6oADkbQSw" },
  ] },
  { id: "domingo", nome: "Missa de domingo", desc: "Os cantos de cada parte da missa.", thumb: "nave", tint: "#8E2A2A", tracks: [
    { t: "Senhor, tende piedade", a: "Ato penitencial · Fr. José Luiz", d: "1:35", yt: "e0fq1CDoAMY" },
    { t: "Glória a Deus nas alturas", a: "Santa Missa Jovem", d: "2:29", yt: "iDGywihPsKw" },
    { t: "Aleluia", a: "Aclamação ao Evangelho · Capella", d: "1:28", yt: "tSj_3HFw6R4" },
    { t: "Santo", a: "Pe. Marcelo Rossi", d: "2:38", yt: "0Qbb1GkuV3g" },
    { t: "Cordeiro de Deus", a: "Capella", d: "1:06", yt: "bhIvPGbSUgA" },
  ] },
  { id: "advento", nome: "Advento", desc: "Esperar com o coração aceso.", thumb: "fachada", tint: "#7B4FB8", tracks: [
    { t: "Rorate Caeli", a: "Canto gregoriano · Harpa Dei", d: "4:07", yt: "6VdF6xsMxhk" },
    { t: "Ó Vem, Emanuel", a: "Coro Edipaul · Paulinas", d: "3:47", yt: "FZ1Z_0I7kxE" },
    { t: "Magnificat", a: "Ir. Kelly Patrícia", d: "3:33", yt: "PoOva8bPesg" },
  ] },
  { id: "marianas", nome: "Com Nossa Senhora", desc: "Cantos marianos, a Salve Rainha e a Ave-Maria.", thumb: "mosaico", tint: "#1F4E8C", tracks: [
    { t: "A Treze de Maio", a: "Ir. Kelly Patrícia", d: "8:42", yt: "az01PpnBaaI" },
    { t: "Salve Rainha", a: "Ana Lúcia e Eugênio Jorge · Canção Nova", d: "3:20", yt: "WyLyd96xDAE" },
    { t: "Ave Maria", a: "Schubert · Luciano Pavarotti", d: "3:34", yt: "XpYGgtrMTYs" },
  ] },
  { id: "adoracao", nome: "Adoração", desc: "Para ficar um tempo diante do altar.", thumb: "hostia", tint: "#B8862E", tracks: [
    { t: "Adoro Te Devote", a: "Canto gregoriano · Juliano Ravanello", d: "6:13", yt: "BzTaoPzStNI" },
    { t: "Tantum Ergo", a: "Canto gregoriano · Verbum Gloriae", d: "2:20", yt: "jaZ6qWeErnk" },
    { t: "Ave Verum Corpus", a: "Mozart · King's College Choir", d: "3:08", yt: "pscsAvGjQI0" },
  ] },
  { id: "noite", nome: "Para dormir em paz", desc: "Órgão suave e coral baixinho.", thumb: "piso", tint: "#0E2E5B", tracks: [
    { t: "Salve Regina", a: "Canto gregoriano · Juliano Ravanello", d: "2:34", yt: "XqL3GxSkuDg" },
    { t: "Nada te Turbe", a: "Taizé", d: "4:48", yt: "CfFm72k-6DE" },
  ] },
];

/** Cartões de música na nave (cena 3): [playlist, faixa] */
export const HERO_CARDS: [string, number][] = [["domingo", 1], ["advento", 0], ["marianas", 0], ["adoracao", 0]];

export const trackKey = (pid: string, i: number) => `${pid}:${i}`;
export function trackOf(key: string) {
  const [pid, si] = key.split(":");
  const pl = PLAYLISTS.find((x) => x.id === pid) ?? PLAYLISTS[0];
  const i = Math.min(Number(si) || 0, pl.tracks.length - 1);
  return { pl, tr: pl.tracks[i], i };
}
/** Abre a gravação no YouTube. */
export const ytUrl = (tr: Track) => `https://www.youtube.com/watch?v=${tr.yt}`;

/** "18:40" ou "1:02:05" → segundos */
export function toSeconds(t: string): number {
  return t.split(":").map(Number).reduce((acc, n) => acc * 60 + n, 0);
}
