import { getVideos } from "@/lib/youtube";

// Lista de vídeos do canal @nsfatimasc pela YouTube Data API v3, em cache de 1 h.
export const revalidate = 3600;

export async function GET() {
  const data = await getVideos();
  return Response.json(data, {
    headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
  });
}
