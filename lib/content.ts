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

export type Track = { t: string; a: string; d: string; /** transposição em semitons */ k: number; /** índice da progressão de acordes */ g: number };
export type Playlist = { id: string; nome: string; desc: string; thumb: ThumbKey; tint: string; tracks: Track[] };

export const PLAYLISTS: Playlist[] = [
  { id: "rezar", nome: "Música para rezar", desc: "Calma, sem pressa. Para o terço, a leitura e o silêncio.", thumb: "rosacea", tint: "var(--tempo)", tracks: [
    { t: "Minha Essência", a: "Thiago Brado", d: "4:43", k: 0, g: 0 },
    { t: "Noites Traiçoeiras", a: "Pe. Marcelo Rossi", d: "4:05", k: -3, g: 1 },
    { t: "Segura na Mão de Deus", a: "Canto tradicional", d: "3:30", k: 2, g: 2 },
    { t: "Ressuscita-me", a: "Aline Barros", d: "5:10", k: -5, g: 3 },
  ] },
  { id: "domingo", nome: "Missa de domingo", desc: "Os cantos de cada parte da missa.", thumb: "nave", tint: "#8E2A2A", tracks: [
    { t: "Senhor, tende piedade", a: "Ordinário da missa", d: "2:41", k: 0, g: 2 },
    { t: "Glória a Deus nas alturas", a: "Ordinário da missa", d: "3:36", k: 2, g: 0 },
    { t: "Aleluia", a: "Aclamação ao Evangelho", d: "1:58", k: 5, g: 3 },
    { t: "Santo", a: "Ordinário da missa", d: "2:12", k: -2, g: 0 },
    { t: "Cordeiro de Deus", a: "Ordinário da missa", d: "2:50", k: -4, g: 1 },
  ] },
  { id: "advento", nome: "Advento", desc: "Esperar com o coração aceso.", thumb: "fachada", tint: "#7B4FB8", tracks: [
    { t: "Rorate Caeli", a: "Canto gregoriano", d: "3:20", k: -3, g: 1 },
    { t: "Ó Vem, Emanuel", a: "Hino tradicional", d: "3:55", k: -1, g: 2 },
    { t: "Magnificat", a: "Cântico de Maria", d: "4:30", k: 3, g: 0 },
  ] },
  { id: "marianas", nome: "Com Nossa Senhora", desc: "Cantos marianos, a Salve Rainha e a Ave-Maria.", thumb: "mosaico", tint: "#1F4E8C", tracks: [
    { t: "A Treze de Maio", a: "Hino de Fátima", d: "3:10", k: 0, g: 3 },
    { t: "Salve Rainha", a: "Canto tradicional", d: "2:46", k: -2, g: 1 },
    { t: "Ave Maria", a: "Franz Schubert", d: "5:12", k: -5, g: 0 },
  ] },
  { id: "adoracao", nome: "Adoração", desc: "Para ficar um tempo diante do altar.", thumb: "hostia", tint: "#B8862E", tracks: [
    { t: "Adoro Te Devote", a: "Canto gregoriano", d: "3:42", k: -3, g: 1 },
    { t: "Tantum Ergo", a: "Canto gregoriano", d: "2:58", k: 0, g: 2 },
    { t: "Ave Verum Corpus", a: "W. A. Mozart", d: "3:05", k: 2, g: 0 },
  ] },
  { id: "noite", nome: "Para dormir em paz", desc: "Órgão suave e coral baixinho.", thumb: "piso", tint: "#0E2E5B", tracks: [
    { t: "Salve Regina", a: "Canto gregoriano (Completas)", d: "7:10", k: -7, g: 1 },
    { t: "Nada te Turbe", a: "Taizé", d: "8:02", k: -5, g: 3 },
  ] },
];

/** Progressões de acordes (semitons relativos) para as prévias de 30 s. */
export const PROGRESSIONS: number[][][] = [
  [[0, 7, 16, 19], [-3, 4, 12, 16], [-7, 0, 9, 12], [-5, 2, 11, 14]],
  [[-3, 4, 12, 15], [-7, 0, 9, 12], [-12, -5, 7, 12], [-5, 2, 10, 14]],
  [[0, 7, 12, 16], [-7, 0, 9, 16], [-5, 2, 11, 17], [0, 7, 12, 19]],
  [[-7, 0, 9, 16], [0, 7, 12, 16], [-5, 2, 7, 14], [-3, 4, 12, 16]],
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
/** Busca a música dentro do canal da paróquia (os cantos estão nas missas transmitidas). */
export const ytSearch = (tr: Track) => `https://www.youtube.com/${CHANNEL_HANDLE}/search?query=` + encodeURIComponent(tr.t);

/** "18:40" ou "1:02:05" → segundos */
export function toSeconds(t: string): number {
  return t.split(":").map(Number).reduce((acc, n) => acc * 60 + n, 0);
}
