// Fileira horizontal de vídeos (título, dica e cards com scroll-snap).
import { Card } from "@/components/watch/Card";
import type { Video } from "@/lib/content";

type RowProps = { title: string; hint: string; videos: Video[] };

export function Row({ title, hint, videos }: RowProps) {
  return (
    <div className="mt-[52px]">
      <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2 px-[clamp(20px,5vw,72px)]">
        <h3 className="m-0 text-[22px] font-semibold tracking-[-.01em]">{title}</h3>
        <span className="text-sm text-subtle">{hint}</span>
      </div>
      <div
        role="list"
        className="row-scroll flex gap-3.5 overflow-x-auto px-[clamp(20px,5vw,72px)] pt-1.5 pb-[18px]"
        style={{ scrollSnapType: "x proximity" }}
      >
        {videos.map((v) => (
          <Card key={v.id} video={v} />
        ))}
      </div>
    </div>
  );
}
