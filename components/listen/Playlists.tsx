"use client";

// Playlists da seção Ouça: destaque "Música para rezar" + grade de playlists (estilo Spotify).
import { PLAYLISTS, thumb, trackKey, type Playlist } from "@/lib/content";
import { useMusic } from "@/components/providers/AppProvider";

const PLAY = "M7 4.5v15l13-7.5z";
const PAUSE = "M6 4h4v16H6zM14 4h4v16h-4z";

const REZAR: Playlist = PLAYLISTS.find((p) => p.id === "rezar") ?? PLAYLISTS[0];
const REZAR_IMG = thumb(REZAR.thumb);

export function Playlists() {
  const { track, playing, playlist, toggle, pause, setPlaylist } = useMusic();

  const rezarOn = playing && !!track?.startsWith("rezar:");
  const rezarKey = track?.startsWith("rezar:") ? track : trackKey(REZAR.id, 0);

  return (
    <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,400px),1fr))" }}>
      {/* Card de destaque */}
      <div
        className="relative flex min-h-[440px] items-end overflow-hidden rounded-[20px]"
        style={{ boxShadow: "0 0 0 1px rgba(255,240,220,.08)" }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${REZAR_IMG.img})`,
            backgroundSize: REZAR_IMG.size,
            backgroundPosition: REZAR_IMG.pos,
            filter: "brightness(.95)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: "linear-gradient(160deg,var(--tempo) 0%,transparent 60%)", mixBlendMode: "multiply", opacity: 0.9 }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: "linear-gradient(0deg,rgba(8,6,4,.95) 0%,rgba(8,6,4,.4) 55%,transparent)" }}
        />
        <div className="relative flex w-full flex-col gap-3.5 p-[clamp(22px,3vw,36px)]">
          <div className="font-mono text-xs tracking-[.16em] text-[#E6DDD0] uppercase">Playlist em destaque</div>
          <h3 className="m-0 font-serif text-[clamp(44px,4.6vw,64px)] leading-[.95] font-normal">Música para rezar</h3>
          <p className="m-0 max-w-[420px] text-base leading-[1.5] text-[#E2D9CC]">
            Instrumental, sem pressa. Para o terço, a leitura e o silêncio.
          </p>
          <div className="mt-1 flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => (rezarOn ? pause() : toggle(rezarKey))}
              aria-label={rezarOn ? "Pausar Música para rezar" : "Tocar Música para rezar"}
              className="grid h-[60px] w-[60px] cursor-pointer place-items-center rounded-full border-0 bg-tempo text-tempo-ink shadow-[0_10px_30px_rgba(0,0,0,.4)]"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <path d={rezarOn ? PAUSE : PLAY} fill="currentColor" />
              </svg>
            </button>
            <span className="text-sm text-[#DCD2C5]">
              {REZAR.tracks.length} músicas · Thiago Brado, Pe. Marcelo Rossi e mais
            </span>
          </div>
        </div>
      </div>

      {/* Grade de playlists */}
      <div className="grid grid-cols-3 content-start gap-3.5">
        {PLAYLISTS.map((p) => {
          const active = p.id === playlist;
          const img = thumb(p.thumb);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlaylist(p.id)}
              aria-pressed={active}
              aria-label={`Abrir playlist ${p.nome}`}
              className="relative aspect-square cursor-pointer overflow-hidden rounded-[14px] border-0 bg-black p-0 text-left transition-shadow duration-300"
              style={{ boxShadow: active ? "0 0 0 2px var(--tempo-soft)" : "0 0 0 1px rgba(255,240,220,.08)" }}
            >
              <span
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  backgroundImage: `url(${img.img})`,
                  backgroundSize: img.size,
                  backgroundPosition: img.pos,
                  filter: "brightness(.85)",
                }}
              />
              <span
                aria-hidden="true"
                className="absolute inset-0"
                style={{ background: `linear-gradient(160deg,${p.tint} 0%,transparent 70%)`, mixBlendMode: "multiply" }}
              />
              <span
                aria-hidden="true"
                className="absolute inset-0"
                style={{ background: "linear-gradient(0deg,rgba(8,6,4,.92),transparent 60%)" }}
              />
              <span className="absolute right-3.5 bottom-3 left-3.5 flex flex-col gap-1">
                <span className="font-serif text-2xl leading-none text-[#FBF6EE]">{p.nome}</span>
                <span className="text-xs text-[#D3C9BC]">{p.tracks.length} músicas</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
