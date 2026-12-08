// Seção Ouça: playlists e lista de faixas. O MiniPlayer é renderizado na página, não aqui.
import { Playlists } from "@/components/listen/Playlists";
import { TrackList } from "@/components/listen/TrackList";

export function Ouca() {
  return (
    <section
      id="ouca"
      aria-labelledby="t-ouca"
      className="px-[clamp(20px,5vw,72px)] pt-[clamp(72px,10vw,128px)] pb-[clamp(80px,10vw,140px)]"
      style={{ background: "linear-gradient(180deg,#0C0A08 0%,#120E0B 100%)" }}
    >
      <div
        className="grid items-end gap-x-16 gap-y-5"
        style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))" }}
      >
        <div>
          <div className="eyebrow">Ouça</div>
          <h2
            id="t-ouca"
            className="mt-3.5 font-serif text-[clamp(40px,5.4vw,80px)] leading-[.98] font-normal tracking-[-.01em] text-balance"
          >
            Música para rezar, em casa ou no caminho.
          </h2>
        </div>
        <p className="m-0 max-w-[520px] text-[18px] leading-[1.6] text-pretty text-muted">
          Os cantos de cada parte da missa e músicas calmas para o terço. As músicas tocam completas, no player oficial
          do YouTube, a partir dos canais dos próprios artistas (como Pe. Marcelo Rossi e Thiago Brado). O mini-player
          acompanha você pela página.
        </p>
      </div>

      <div className="mt-11">
        <Playlists />
      </div>

      <div className="mt-5">
        <TrackList />
      </div>
    </section>
  );
}
