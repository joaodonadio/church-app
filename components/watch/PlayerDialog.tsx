"use client";

// Player da missa em diálogo modal (YouTube sem cookies), com capítulos e modo cinema.
import { useEffect, useRef } from "react";
import { useIsMobile } from "@/components/watch/Card";
import { useCinema } from "@/components/providers/AppProvider";
import { DEFAULT_CHAPTERS, LIVE_EMBED, LIVE_URL, toSeconds } from "@/lib/content";

const FOCUSABLE = 'button:not([disabled]), a[href], iframe, [tabindex]:not([tabindex="-1"])';

export function PlayerDialog() {
  const { cinema, close, setChapter, setCinemaMode } = useCinema();
  const isMobile = useIsMobile();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = cinema !== null;

  // Foco, Esc, Tab preso no diálogo e bloqueio de rolagem enquanto aberto
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    document.documentElement.classList.add("lenis-stopped");
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      const dialog = dialogRef.current;
      if (e.key !== "Tab" || !dialog) return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      document.documentElement.classList.remove("lenis-stopped");
      previous?.focus();
    };
  }, [open, close]);

  if (!cinema) return null;

  const { video, chapter, cinemaMode } = cinema;
  const live = !!video.live;
  const chapters = video.chapters ?? DEFAULT_CHAPTERS;
  const current = chapters[chapter] ?? chapters[0];
  const start = toSeconds(current.t);
  const src = live
    ? `${LIVE_EMBED}&autoplay=1`
    : `https://www.youtube-nocookie.com/embed/${video.yt ?? ""}?autoplay=1&rel=0&start=${start}`;
  const ytUrl = live ? LIVE_URL : `https://www.youtube.com/watch?v=${video.yt ?? ""}&t=${start}s`;
  const showAside = !cinemaMode && !isMobile && !live;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Player da missa"
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-auto p-[clamp(12px,3vw,44px)] transition-colors duration-500"
      style={{ background: cinemaMode ? "rgba(0,0,0,.97)" : "rgba(8,6,4,.92)" }}
    >
      <div
        className="my-auto grid w-full items-start gap-6 transition-[max-width] duration-500"
        style={{
          maxWidth: cinemaMode ? "1600px" : "1240px",
          gridTemplateColumns: showAside ? "minmax(0,1fr) 300px" : "minmax(0,1fr)",
        }}
      >
        <div className="min-w-0">
          <div
            className="relative aspect-video overflow-hidden bg-black shadow-[0_30px_80px_rgba(0,0,0,.6)]"
            style={{ borderRadius: cinemaMode ? "4px" : "14px" }}
          >
            <iframe
              src={src}
              title={`Player do YouTube: ${video.titulo}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 h-full w-full border-0"
            />
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 text-sm text-ink">
            <span className="flex items-center gap-2.5">
              {!live && <span className="font-mono text-tempo-soft">{current.t}</span>}
              {live ? "Transmissão ao vivo" : current.n}
              {!live && video.chaptersReal !== true && <span className="text-xs text-subtle">(marcação aproximada)</span>}
            </span>
            <span className="flex flex-wrap gap-2">
              {!live && (
                <>
                  <button
                    type="button"
                    onClick={() => setChapter(Math.max(0, chapter - 1))}
                    className="min-h-10 cursor-pointer rounded-full border-0 bg-white/12 px-3 py-2 font-sans text-[13px] font-medium text-white"
                  >
                    Capítulo anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => setChapter(Math.min(chapters.length - 1, chapter + 1))}
                    className="min-h-10 cursor-pointer rounded-full border-0 bg-white/12 px-3 py-2 font-sans text-[13px] font-medium text-white"
                  >
                    Próximo capítulo
                  </button>
                </>
              )}
              <a
                href={ytUrl}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-10 items-center rounded-full bg-white/12 px-3 font-sans text-[13px] font-medium text-white"
              >
                Abrir no YouTube ↗
              </a>
              <button
                type="button"
                onClick={() => setCinemaMode(!cinemaMode)}
                aria-pressed={cinemaMode}
                className="min-h-10 cursor-pointer rounded-full border-0 bg-tempo px-3.5 py-2 font-sans text-[13px] font-semibold text-tempo-ink"
              >
                {cinemaMode ? "Sair do modo cinema" : "Modo cinema"}
              </button>
            </span>
          </div>

          <div className="mt-[18px] flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <div>
              <div className="font-serif text-[clamp(30px,3vw,44px)] leading-none">{video.titulo}</div>
              <div className="mt-2 text-[15px] text-muted-2">{video.meta}</div>
            </div>
            <div className="text-sm text-muted-2">
              Vídeo de <span className="font-semibold text-ink">Paróquia N. Sra. de Fátima (@nsfatimasc)</span> no YouTube
            </div>
          </div>
        </div>

        {showAside && (
          <aside
            aria-label="Capítulos"
            className="flex flex-col gap-1 rounded-2xl bg-card p-3.5 shadow-[0_0_0_1px_rgba(255,240,220,.08)]"
          >
            <div className="px-2 pt-1.5 pb-2.5 font-mono text-[11px] tracking-[.14em] text-subtle uppercase">
              Capítulos da missa
            </div>
            {chapters.map((c, i) => {
              const active = i === chapter;
              return (
                <button
                  key={`${c.t}-${i}`}
                  type="button"
                  onClick={() => setChapter(i)}
                  aria-current={active ? "true" : undefined}
                  className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-[10px] border-0 px-2.5 py-3 text-left font-sans text-base font-medium"
                  style={{
                    background: active ? "rgba(255,240,220,.08)" : "transparent",
                    color: active ? "var(--tempo-soft)" : "#F3EDE4",
                  }}
                >
                  <span>{c.n}</span>
                  <span className="font-mono text-xs text-subtle">{c.t}</span>
                </button>
              );
            })}
          </aside>
        )}
      </div>

      <button
        ref={closeRef}
        type="button"
        onClick={close}
        aria-label="Fechar player (Esc)"
        className="fixed top-3.5 right-3.5 min-h-11 cursor-pointer rounded-full border-0 bg-[rgba(255,240,220,.14)] px-4 font-sans text-sm font-semibold text-[#F7F1E8]"
      >
        Fechar · Esc
      </button>
    </div>
  );
}
