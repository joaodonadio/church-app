"use client";

// Painel da playlist atual: lista de faixas (gravação completa pelo player do YouTube).
import { PLAYLISTS, trackKey, ytUrl } from "@/lib/content";
import { useMusic } from "@/components/providers/AppProvider";

const PLAY = "M7 4.5v15l13-7.5z";

// Equalizador de 3 barras: animação só em CSS (sem estado por quadro). Desligada com reduced-motion.
const EQ_CSS = `
@keyframes ouca-eq { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }
.ouca-eq-bar { display: block; width: 3px; height: 16px; border-radius: 1px; background: var(--tempo-soft); transform-origin: bottom; animation: ouca-eq 0.9s ease-in-out infinite; }
.ouca-eq-bar:nth-child(2) { animation-duration: 0.7s; animation-delay: -0.3s; }
.ouca-eq-bar:nth-child(3) { animation-duration: 1.1s; animation-delay: -0.6s; }
@media (prefers-reduced-motion: reduce) { .ouca-eq-bar { animation: none; } }
`;

export function TrackList() {
  const { track, playing, playlist, toggle } = useMusic();
  const cur = PLAYLISTS.find((p) => p.id === playlist) ?? PLAYLISTS[0];

  return (
    <div
      className="rounded-[20px] bg-card p-[clamp(18px,2.6vw,32px)]"
      style={{ boxShadow: "0 0 0 1px rgba(255,240,220,.06)" }}
    >
      <style>{EQ_CSS}</style>

      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div>
          <div className="font-serif text-4xl leading-none">{cur.nome}</div>
          <div className="mt-1.5 text-[15px] text-muted-2">{cur.desc}</div>
        </div>
        <button
          type="button"
          onClick={() => toggle(trackKey(cur.id, 0))}
          className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full border-0 bg-tempo px-[22px] font-sans text-[15px] font-semibold text-tempo-ink"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
            <path d={PLAY} fill="currentColor" />
          </svg>
          Tocar tudo
        </button>
      </div>

      <div role="list" className="mt-[18px] flex flex-col">
        {cur.tracks.map((tr, i) => {
          const key = trackKey(cur.id, i);
          const current = track === key;
          const on = current && playing;
          const color = current ? "text-tempo-soft" : "text-[#F3EDE4]";

          return (
            <div
              key={key}
              role="listitem"
              className="flex items-center gap-2 border-t border-[rgba(255,240,220,.06)]"
            >
              <button
                type="button"
                onClick={() => toggle(key)}
                aria-label={on ? `Pausar ${tr.t}` : `Tocar ${tr.t}`}
                className={`grid min-h-[60px] min-w-0 flex-1 cursor-pointer grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3.5 rounded-lg border-0 px-2.5 py-3 text-left font-sans ${color} ${
                  current ? "bg-[rgba(255,240,220,.05)]" : "bg-transparent hover:bg-[rgba(255,240,220,.05)]"
                }`}
              >
                <span className={`flex h-4 items-end gap-0.5 font-mono text-[13px] ${color}`}>
                  {on ? (
                    <>
                      <span className="ouca-eq-bar" aria-hidden="true" />
                      <span className="ouca-eq-bar" aria-hidden="true" />
                      <span className="ouca-eq-bar" aria-hidden="true" />
                    </>
                  ) : (
                    i + 1
                  )}
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className={`text-[17px] font-semibold ${color}`}>{tr.t}</span>
                  <span className="text-sm text-subtle">{tr.a}</span>
                </span>
                <span className="font-mono text-[13px] text-subtle">{tr.d}</span>
              </button>
              <a
                href={ytUrl(tr)}
                target="_blank"
                rel="noopener"
                aria-label={`Abrir ${tr.t} no YouTube`}
                title={`Abrir ${tr.t} no YouTube`}
                className="inline-flex min-h-10 flex-none items-center rounded-full border border-[rgba(255,240,220,.2)] px-3 text-[13px] hover:border-[rgba(255,240,220,.5)]"
                style={{ color: "#EDE4D6" }}
              >
                YouTube ↗
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}
