// YouTube Data API v3 → lista de vídeos do canal com capítulos lidos da descrição.
import { CHANNEL_ID, DEFAULT_CHAPTERS, SEED_VIDEOS, type Chapter, type ThumbKey, type Video } from "./content";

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

/** "2025-05-25T22:30:00Z" → "Dom, 25 mai 2025 · 19h30" (horário de Brasília) */
export function formatMeta(iso: string): string {
  // São Carlos/SP = UTC−3 o ano todo (sem horário de verão desde 2019)
  const d = new Date(new Date(iso).getTime() - 3 * 3600e3);
  const h = d.getUTCHours(), mi = d.getUTCMinutes();
  return `${WD[d.getUTCDay()]}, ${d.getUTCDate()} ${MO[d.getUTCMonth()]} ${d.getUTCFullYear()} · ${h}h${mi ? String(mi).padStart(2, "0") : ""}`;
}

/** Limpa títulos como "SANTA MISSA | 6º Domingo da Páscoa | 25/05/2025 - 19h30" */
export function cleanTitle(t: string): string {
  const decoded = t.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const parts = decoded.split(/\s[|•–-]\s/).map((s) => s.trim()).filter(Boolean);
  const useful = parts.filter((p) => !/^santa missa$/i.test(p) && !/^\d{1,2}\/\d{1,2}(\/\d{2,4})?/.test(p) && !/^\d{1,2}h\d{0,2}$/i.test(p));
  const pick = useful.sort((a, b) => b.length - a.length)[0] ?? decoded;
  // Caixa alta → só primeira letra maiúscula em cada palavra longa
  return pick === pick.toUpperCase() ? pick.toLowerCase().replace(/(^|\s)(\p{L})(\p{L}{2,})/gu, (_, s, a, b) => s + a.toUpperCase() + b) : pick;
}

const THUMB_CYCLE: ThumbKey[] = ["rosacea", "senhora", "cruz", "fieis", "altar", "vitralD", "coro", "nave", "portas", "mosaico"];
const TINT_CYCLE = ["#F2E6C2", "#E9D9A6", "#3E9B67", "#6E3FA3", "#7B4FB8", "#3E9B67"];

export type VideosPayload = {
  source: "youtube-api" | "seed";
  domingo: Video[];
  semana: Video[];
  error?: string;
  updatedAt: string;
};

type SearchItem = { id: { videoId?: string }; snippet: { title: string; publishedAt: string; liveBroadcastContent?: string } };
type VideoItem = {
  id: string;
  snippet: { title: string; description: string; publishedAt: string; thumbnails?: Record<string, { url: string }> };
  liveStreamingDetails?: { actualStartTime?: string; scheduledStartTime?: string };
};

const API = "https://www.googleapis.com/youtube/v3";

export async function fetchChannelVideos(apiKey: string): Promise<VideosPayload> {
  const search = new URL(`${API}/search`);
  search.search = new URLSearchParams({ part: "snippet", channelId: CHANNEL_ID, order: "date", type: "video", maxResults: "16", key: apiKey }).toString();
  const sr = await fetch(search, { next: { revalidate: 3600 } });
  if (!sr.ok) throw new Error(`search.list ${sr.status}: ${(await sr.text()).slice(0, 200)}`);
  const sj = (await sr.json()) as { items: SearchItem[] };
  const ids = sj.items.map((i) => i.id.videoId).filter((x): x is string => !!x && sj.items.find((i) => i.id.videoId === x)?.snippet.liveBroadcastContent !== "upcoming");
  if (!ids.length) throw new Error("search.list sem vídeos");

  const vids = new URL(`${API}/videos`);
  vids.search = new URLSearchParams({ part: "snippet,liveStreamingDetails", id: ids.join(","), key: apiKey }).toString();
  const vr = await fetch(vids, { next: { revalidate: 3600 } });
  if (!vr.ok) throw new Error(`videos.list ${vr.status}`);
  const vj = (await vr.json()) as { items: VideoItem[] };

  const all: Video[] = vj.items.map((v, i) => {
    const chapters = parseChapters(v.snippet.description);
    const when = v.liveStreamingDetails?.actualStartTime ?? v.snippet.publishedAt;
    const th = v.snippet.thumbnails ?? {};
    return {
      id: v.id,
      yt: v.id,
      titulo: cleanTitle(v.snippet.title),
      meta: formatMeta(when),
      thumb: THUMB_CYCLE[i % THUMB_CYCLE.length],
      tint: TINT_CYCLE[i % TINT_CYCLE.length],
      ytThumb: (th.maxres ?? th.standard ?? th.high ?? th.medium)?.url,
      chapters: chapters ?? DEFAULT_CHAPTERS,
      chaptersReal: !!chapters,
      publishedAt: when,
    };
  });
  all.sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));

  // Domingo (horário de Brasília) → fileira "Celebrações"; o resto → "Durante a semana"
  const isSunday = (v: Video) => new Date(new Date(v.publishedAt!).getTime() - 3 * 3600e3).getUTCDay() === 0;
  const domingo = all.filter(isSunday);
  const semana = all.filter((v) => !isSunday(v));
  // Garante fileiras cheias mesmo se o canal postar só num tipo de dia
  const fill = (row: Video[], pool: Video[]) => (row.length >= 4 ? row : [...row, ...pool.filter((v) => !row.includes(v))].slice(0, 8));
  const dRow = fill(domingo, all).slice(0, 8);
  if (dRow[0]) dRow[0] = { ...dRow[0], badge: "Mais recente" };
  const sRow = fill(semana, all.filter((v) => !dRow.includes(v))).slice(0, 7);

  return { source: "youtube-api", domingo: dRow, semana: [SEED_VIDEOS.semana[0], ...sRow], updatedAt: new Date().toISOString() };
}

export function seedPayload(error?: string): VideosPayload {
  const withCh = (v: Video): Video => (v.live ? v : { ...v, chapters: DEFAULT_CHAPTERS, chaptersReal: false });
  return { source: "seed", domingo: SEED_VIDEOS.domingo.map(withCh), semana: SEED_VIDEOS.semana.map(withCh), error, updatedAt: new Date().toISOString() };
}

/** Usado pela página (servidor) e pela rota /api/videos. */
export async function getVideos(): Promise<VideosPayload> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) {
    console.error("[videos] YOUTUBE_API_KEY não definida. Crie a chave (veja README) e coloque em .env.local e nas variáveis da Vercel.");
    return seedPayload("YOUTUBE_API_KEY ausente");
  }
  try {
    return await fetchChannelVideos(key);
  } catch (e) {
    console.error("[videos] Falha na YouTube Data API:", e);
    return seedPayload(e instanceof Error ? e.message : String(e));
  }
}
