"use client";

// Mini-player fixo no rodapé: acompanha as prévias da seção Ouça.
import { useSyncExternalStore } from "react";
import { PREVIEW_SECONDS, useMusic } from "@/components/providers/AppProvider";
import { thumb, trackOf } from "@/lib/content";
import { useHeroState } from "@/lib/heroStore";

const MOBILE_QUERY = "(max-width: 759px)";
const subscribeMobile = (onChange: () => void) => {
  const mq = window.matchMedia(MOBILE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const getMobile = () => window.matchMedia(MOBILE_QUERY).matches;
const getServerMobile = () => false;

const PLAY = "M7 4.5v15l13-7.5z";
const PAUSE = "M6 4h4v16H6zM14 4h4v16h-4z";
const PREV = "M6 5h2v14H6zM20 5v14L9 12z";
const NEXT = "M16 5h2v14h-2zM4 5v14l11-7z";

const DEFAULT_COVER = thumb("rosacea");
const p2 = (n: number) => String(n).padStart(2, "0");

export function MiniPlayer() {
  const { track, playing, elapsed, volume, toggle, pause, skip, setVolume } = useMusic();
  const { pastHero } = useHeroState();
  const isMobile = useSyncExternalStore(subscribeMobile, getMobile, getServerMobile);

  const visible = !!track || pastHero;
  const info = track ? trackOf(track) : null;
  const cover = info ? thumb(info.pl.thumb) : DEFAULT_COVER;
  const title = info ? info.tr.t : "Escolha uma música";
  const sub = info ? `${info.pl.nome} · ${info.tr.a}` : "Toque uma prévia na seção Ouça";

  const shown = Math.min(elapsed, PREVIEW_SECONDS);
  const prog = `${(shown / PREVIEW_SECONDS) * 100}%`;
  const t0 = `0:${p2(Math.floor(elapsed))}`;

  return (
    <div
      role="region"
      aria-label="Mini-player"
      aria-hidden={!visible}
      inert={!visible}
      className="fixed bottom-3.5 left-1/2 z-[60] grid items-center gap-4 rounded-[18px] bg-[rgba(22,17,13,.88)] py-2.5 pr-3.5 pl-2.5 backdrop-blur-[18px]"
      style={{
        width: "min(1000px, calc(100vw - 20px))",
        transform: `translate(-50%, ${visible ? "0" : "140%"})`,
        transition: "transform .6s cubic-bezier(.2,.8,.2,1)",
        gridTemplateColumns: isMobile ? "minmax(0,1fr) auto" : "minmax(0,1fr) minmax(0,1.3fr) minmax(0,1fr)",
        boxShadow: "0 0 0 1px rgba(255,240,220,.12),0 20px 50px rgba(0,0,0,.5)",
      }}
    >
      {/* Capa + título */}
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className="h-12 w-12 flex-none rounded-[10px] bg-cover"
          style={{
            backgroundImage: `url(${cover.img})`,
            backgroundSize: cover.size,
            backgroundPosition: cover.pos,
            filter: "brightness(.8) sepia(.2)",
          }}
        />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[15px] font-semibold">{title}</span>
          <span className="truncate text-[13px] text-subtle">{sub}</span>
        </span>
      </div>

      {/* Controles + progresso */}
      <div className="flex min-w-0 flex-col items-center gap-1.5">
        <div className="flex items-center gap-2">
          {!isMobile && (
            <button
              type="button"
              onClick={() => skip(-1)}
              aria-label="Música anterior"
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-label"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d={PREV} fill="currentColor" />
              </svg>
            </button>
          )}
          <button
            type="button"
            onClick={() => (playing ? pause() : toggle(track ?? "rezar:0"))}
            aria-label={playing ? "Pausar" : "Tocar"}
            className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border-0 bg-[#F7F1E8] text-[#14100C]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path d={playing ? PAUSE : PLAY} fill="currentColor" />
            </svg>
          </button>
          {!isMobile && (
            <button
              type="button"
              onClick={() => skip(1)}
              aria-label="Próxima música"
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-label"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d={NEXT} fill="currentColor" />
              </svg>
            </button>
          )}
        </div>
        {!isMobile && (
          <div className="flex w-full items-center gap-2.5 font-mono text-[11px] text-subtle">
            <span>{t0}</span>
            <span className="h-[3px] flex-1 overflow-hidden rounded-[3px] bg-[rgba(255,240,220,.14)]">
              <span className="block h-full bg-tempo-soft transition-[width] duration-500 ease-linear" style={{ width: prog }} />
            </span>
            <span>Prévia 0:30</span>
          </div>
        )}
      </div>

      {/* Volume */}
      {!isMobile && (
        <div className="flex items-center justify-end gap-2.5 text-[13px] text-subtle">
          <label htmlFor="vol" className="whitespace-nowrap">
            Volume
          </label>
          <input
            id="vol"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-[110px]"
            style={{ accentColor: "var(--tempo)" }}
          />
        </div>
      )}
    </div>
  );
}
