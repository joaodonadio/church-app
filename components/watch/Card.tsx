"use client";

// Card da fileira "Assista": expande no hover/foco para mostrar os capítulos (desktop).
import { useSyncExternalStore, useState } from "react";
import { useCinema } from "@/components/providers/AppProvider";
import { CHANNEL_NAME, DEFAULT_CHAPTERS, thumb, type Video } from "@/lib/content";

const MOBILE_QUERY = "(max-width: 759px)";

function subscribeMobile(onChange: () => void) {
  const mql = window.matchMedia(MOBILE_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}
const getMobile = () => window.matchMedia(MOBILE_QUERY).matches;
const getServerMobile = () => false;

/** true quando a tela tem menos de 760px (celular). Compartilhado com o PlayerDialog. */
export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribeMobile, getMobile, getServerMobile);
}

export function Card({ video }: { video: Video }) {
  const { open } = useCinema();
  const isMobile = useIsMobile();
  const [hover, setHover] = useState(false);

  const expanded = hover && !isMobile;
  const chapters = video.chapters ?? DEFAULT_CHAPTERS;
  const t = thumb(video.thumb);
  const bg = video.ytThumb
    ? { backgroundImage: `url(${video.ytThumb})`, backgroundSize: "cover", backgroundPosition: "center" }
    : { backgroundImage: `url(${t.img})`, backgroundSize: t.size, backgroundPosition: t.pos };

  return (
    <div
      role="listitem"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={(e) => {
        // Só fecha se o foco saiu do card inteiro (não ao ir para um capítulo)
        if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setHover(false);
      }}
      className="flex h-[200px] flex-none snap-start overflow-hidden rounded-xl bg-card"
      style={{
        width: expanded ? 560 : 320,
        transition: "width .5s cubic-bezier(.2,.75,.2,1), box-shadow .5s",
        boxShadow: expanded
          ? "0 30px 60px rgba(0,0,0,.55), 0 0 0 1px rgba(255,240,220,.18)"
          : "0 0 0 1px rgba(255,240,220,.06)",
      }}
    >
      <button
        type="button"
        onClick={() => open(video, 0)}
        aria-label={`Assistir: ${video.titulo}`}
        className="relative h-[200px] w-[320px] flex-none cursor-pointer overflow-hidden border-0 bg-black p-0 text-left text-ink-warm"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            ...bg,
            filter: "brightness(.9)",
            transform: `scale(${expanded ? 1.06 : 1})`,
            transition: "transform .9s cubic-bezier(.2,.75,.2,1)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-75"
          style={{ background: video.tint, mixBlendMode: "soft-light" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: "linear-gradient(180deg,rgba(8,6,4,.05) 25%,rgba(8,6,4,.94) 100%)" }}
        />
        {video.badge && (
          <span className="absolute top-3 left-3 rounded-full bg-tempo px-[9px] py-1 text-xs font-semibold text-tempo-ink">
            {video.badge}
          </span>
        )}
        <span className="absolute right-4 bottom-3.5 left-4 flex flex-col gap-1.5">
          <span className="font-serif text-[26px] leading-[1.02] text-[#FBF6EE]">{video.titulo}</span>
          <span className="text-[13px] text-[#D3C9BC]">{video.meta}</span>
        </span>
      </button>

      <div
        className="flex w-60 flex-none flex-col px-4 pt-3.5 pb-3"
        style={{ opacity: expanded ? 1 : 0, transition: "opacity .3s .12s" }}
      >
        <div className="mb-1 font-mono text-[11px] tracking-[.14em] text-subtle uppercase">Capítulos</div>
        <div className="flex min-h-0 flex-1 flex-col gap-px overflow-y-auto">
          {chapters.map((c, i) => (
            <button
              key={`${c.t}-${i}`}
              type="button"
              tabIndex={expanded ? 0 : -1}
              onClick={() => open(video, i)}
              className="-mx-1.5 flex min-h-10 cursor-pointer justify-between gap-2.5 rounded-md border-0 bg-transparent px-1.5 py-1 text-left font-sans text-sm font-medium text-[#EDE4D6] hover:bg-[rgba(255,240,220,.08)]"
            >
              <span>{c.n}</span>
              <span className="font-mono text-xs text-subtle">{c.t}</span>
            </button>
          ))}
        </div>
        <div className="mt-2 text-[11px] text-[#9C9184]">YouTube · {CHANNEL_NAME}</div>
      </div>
    </div>
  );
}
