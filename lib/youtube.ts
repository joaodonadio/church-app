// Vídeos do canal @nsfatimasc: YouTube Data API v3 (com chave) ou feed público RSS (sem chave).
// Capítulos são lidos da descrição; data e horário da missa vêm do título quando possível.
import { CHANNEL_ID, DEFAULT_CHAPTERS, SEED_VIDEOS, type Chapter, type ThumbKey, type Video } from "./content";

/** Playlists do canal usadas no site (feed público, não gasta cota da API). */
export const HOMILIAS_PLAYLIST = "PLXe6F0mKxK6agEdRdyNgnQLao6FceIicu";

/** Lê linhas como "00:00 Entrada" ou "1:02:05 - Bênção" da descrição. Exige começar em 0:00 e ter ≥ 3 itens (regra do YouTube). */
export function parseChapters(description: string): Chapter[] | null {
  const out: Chapter[] = [];
  for (const raw of description.split(/\r?\n/)) {
    const m = raw.trim().match(/^\(?((?:\d{1,2}:)?\d{1,2}:\d{2})\)?\s*[-–—:|]?\s*(.+)$/);
    if (!m) continue;
    const name = m[2].trim();
    if (!name) continue;
    const parts = m[1].split(":").map(Number);
    const t = parts.length === 3
      ? `${parts[0]}:${String(parts[1]).padStart(2, "0")}:${String(parts[2]).padStart(2, "0")}`
      : `${String(parts[0]).padStart(2, "0")}:${String(parts[1]).padStart(2, "0")}`;
    out.push({ n: name.slice(0, 40), t });
  }
  if (out.length < 3 || !/^0{1,2}:00$/.test(out[0].t)) return null;
  return out;
}

const WD = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MO = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const BRT = 3 * 3600e3; // São Carlos/SP = UTC−3 o ano todo

/** Data/hora da missa escrita no título: "06/12/2026 - 19h30", "08/12/26 - 12h", "05/12/2026 5h30". Devolve ISO (UTC). */
export function dateFromTitle(title: string): string | null {
  const d = title.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (!d) return null;
  const y = d[3].length === 2 ? 2000 + Number(d[3]) : Number(d[3]);
  const h = title.slice(d.index! + d[0].length).match(/(\d{1,2})h(\d{2})?/);
  const hh = h ? Number(h[1]) : 12, mm = h && h[2] ? Number(h[2]) : 0;
  const t = Date.UTC(y, Number(d[2]) - 1, Number(d[1]), hh, mm) + BRT;
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

/** "2025-05-25T22:30:00Z" → "Dom, 25 mai 2025 · 19h30" (horário de Brasília) */
export function formatMeta(iso: string): string {
  const d = new Date(new Date(iso).getTime() - BRT);
  const h = d.getUTCHours(), mi = d.getUTCMinutes();
  return `${WD[d.getUTCDay()]}, ${d.getUTCDate()} ${MO[d.getUTCMonth()]} ${d.getUTCFullYear()} · ${h}h${mi ? String(mi).padStart(2, "0") : ""}`;
}

export function decodeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

/** "Santa Missa - 2º Domingo do Advento - 06/12/2026 - 19h30" → "2º Domingo do Advento" */
export function cleanTitle(t: string): string {
  const decoded = decodeEntities(t).trim();
  const parts = decoded.split(/\s*[|•–]\s*|\s+-\s*|\s*-\s+|\.\s+/).map((s) => s.trim()).filter(Boolean);
  const isNoise = (p: string) =>
    /^(santa missa|missa)$/i.test(p) || /^\d{1,2}\/\d{1,2}(\/\d{2,4})?/.test(p) || /^\d{1,2}h\d{0,2}$/i.test(p) || /^\d{4}$/.test(p);
  const useful = parts.map((p) => p.replace(/\s*-?\s*\d{1,2}\/\d{1,2}\/\d{2,4}.*$/, "").replace(/[-\s]+$/, "").trim()).filter((p) => p && !isNoise(p));
  const pick = [...useful].sort((a, b) => b.length - a.length)[0] ?? decoded;
  return pick === pick.toUpperCase() ? pick.toLowerCase().replace(/(^|\s)(\p{L})(\p{L}{2,})/gu, (_, s, a, b) => s + a.toUpperCase() + b) : pick;
}

/** O que vem antes do nome da celebração: "Santa Missa", "Rosário, Laudes e Missa"… */
export function kindFromTitle(t: string): string {
  const first = decodeEntities(t).split(/\s+-\s+|\.\s+/)[0].trim();
  return first.length <= 40 && /missa|ros[áa]rio|ter[çc]o|v[ée]speras|laudes|novena|homilia/i.test(first) ? first : "Santa Missa";
}

const THUMB_CYCLE: ThumbKey[] = ["rosacea", "senhora", "cruz", "fieis", "altar", "vitralD", "coro", "nave", "portas", "mosaico"];
const TINT_CYCLE = ["#F2E6C2", "#E9D9A6", "#3E9B67", "#6E3FA3", "#7B4FB8", "#3E9B67"];

export type VideosPayload = {
  source: "youtube-api" | "youtube-rss" | "seed";
  domingo: Video[];
  semana: Video[];
  homilias: Video[];
  error?: string;
  updatedAt: string;
};

/** Item bruto, venha da API ou do RSS. */
type RawVideo = { id: string; title: string; description: string; publishedAt: string; thumb?: string };

function toVideo(v: RawVideo, i: number): Video {
  const chapters = parseChapters(v.description);
  const when = dateFromTitle(v.title) ?? v.publishedAt;
  return {
    id: v.id,
    yt: v.id,
    titulo: cleanTitle(v.title),
    kind: kindFromTitle(v.title),
    meta: formatMeta(when),
    thumb: THUMB_CYCLE[i % THUMB_CYCLE.length],
    tint: TINT_CYCLE[i % TINT_CYCLE.length],
    chapters: chapters ?? DEFAULT_CHAPTERS,
    chaptersReal: !!chapters,
    publishedAt: when,
  };
}

/** Domingo = título com "Domingo" (inclui a missa de sábado à noite) ou missa celebrada num domingo. */
export function isSundayMass(v: Video): boolean {
  if (/domingo/i.test(v.titulo)) return true;
  return new Date(new Date(v.publishedAt!).getTime() - BRT).getUTCDay() === 0;
}

function arrange(raw: RawVideo[], homilias: Video[], source: VideosPayload["source"]): VideosPayload {
  const all = raw.map(toVideo).sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  if (!all.length) throw new Error("canal sem vídeos");
  const domingo = all.filter(isSundayMass);
  const semana = all.filter((v) => !isSundayMass(v));
  const dRow = (domingo.length ? domingo : all).slice(0, 8);
  dRow[0] = { ...dRow[0], badge: "Mais recente" };
  const sRow = semana.filter((v) => !dRow.some((d) => d.id === v.id)).slice(0, 9);
  return { source, domingo: dRow, semana: [SEED_VIDEOS.semana[0], ...sRow], homilias, updatedAt: new Date().toISOString() };
}

// ── RSS (feed público, sem chave) ──
const tag = (xml: string, name: string) => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? decodeEntities(m[1].trim()) : "";
};

export function parseFeed(xml: string): RawVideo[] {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    id: tag(e, "yt:videoId"),
    title: tag(e, "title"),
    description: tag(e, "media:description"),
    publishedAt: tag(e, "published"),
    thumb: e.match(/<media:thumbnail url="([^"]+)"/)?.[1],
  })).filter((v) => v.id);
}

async function fetchFeed(query: string): Promise<RawVideo[]> {
  const r = await fetch(`https://www.youtube.com/feeds/videos.xml?${query}`, { next: { revalidate: 3600 } });
  if (!r.ok) throw new Error(`RSS ${r.status}`);
  return parseFeed(await r.text());
}

async function fetchHomilias(): Promise<Video[]> {
  try {
    const raw = await fetchFeed(`playlist_id=${HOMILIAS_PLAYLIST}`);
    return raw.map((v, i) => ({ ...toVideo(v, i + 3), kind: "Homilia", meta: formatMeta(v.publishedAt) }));
  } catch (e) {
    console.error("[videos] Falha ao ler a playlist de homilias:", e);
    return [];
  }
}

// ── YouTube Data API v3 (com chave) ──
const API = "https://www.googleapis.com/youtube/v3";
type SearchItem = { id: { videoId?: string }; snippet: { liveBroadcastContent?: string } };
type VideoItem = {
  id: string;
  snippet: { title: string; description: string; publishedAt: string; thumbnails?: Record<string, { url: string }> };
  liveStreamingDetails?: { actualStartTime?: string };
};

async function fetchApi(apiKey: string): Promise<RawVideo[]> {
  const search = new URL(`${API}/search`);
  search.search = new URLSearchParams({ part: "snippet", channelId: CHANNEL_ID, order: "date", type: "video", maxResults: "25", key: apiKey }).toString();
  const sr = await fetch(search, { next: { revalidate: 3600 } });
  if (!sr.ok) throw new Error(`search.list ${sr.status}: ${(await sr.text()).slice(0, 200)}`);
  const sj = (await sr.json()) as { items: SearchItem[] };
  const ids = sj.items.filter((i) => i.id.videoId && i.snippet.liveBroadcastContent !== "upcoming").map((i) => i.id.videoId!);
  if (!ids.length) throw new Error("search.list sem vídeos");
  const vids = new URL(`${API}/videos`);
  vids.search = new URLSearchParams({ part: "snippet,liveStreamingDetails", id: ids.join(","), key: apiKey }).toString();
  const vr = await fetch(vids, { next: { revalidate: 3600 } });
  if (!vr.ok) throw new Error(`videos.list ${vr.status}`);
  const vj = (await vr.json()) as { items: VideoItem[] };
  return vj.items.map((v) => {
    const th = v.snippet.thumbnails ?? {};
    return {
      id: v.id,
      title: v.snippet.title,
      description: v.snippet.description,
      publishedAt: v.liveStreamingDetails?.actualStartTime ?? v.snippet.publishedAt,
      thumb: (th.maxres ?? th.standard ?? th.high ?? th.medium)?.url,
    };
  });
}

export function seedPayload(error?: string): VideosPayload {
  const withCh = (v: Video): Video => (v.live ? v : { ...v, chapters: DEFAULT_CHAPTERS, chaptersReal: false });
  return { source: "seed", domingo: SEED_VIDEOS.domingo.map(withCh), semana: SEED_VIDEOS.semana.map(withCh), homilias: [], error, updatedAt: new Date().toISOString() };
}

/**
 * Usado pela página (servidor) e pela rota /api/videos.
 * Ordem: Data API (se houver YOUTUBE_API_KEY) → feed público do canal → lista fixa.
 */
export async function getVideos(): Promise<VideosPayload> {
  const homilias = fetchHomilias();
  const key = process.env.YOUTUBE_API_KEY;
  if (key) {
    try {
      return arrange(await fetchApi(key), await homilias, "youtube-api");
    } catch (e) {
      console.error("[videos] Falha na YouTube Data API, usando o feed público:", e);
    }
  }
  try {
    return arrange(await fetchFeed(`channel_id=${CHANNEL_ID}`), await homilias, "youtube-rss");
  } catch (e) {
    console.error("[videos] Falha no feed público do canal:", e);
    return seedPayload(e instanceof Error ? e.message : String(e));
  }
}
