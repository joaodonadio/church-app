"use client";

import { useCinema, useMusic } from "@/components/providers/AppProvider";
import type { Video } from "@/lib/content";

export default function Cta({ featured }: { featured: Video }) {
  const { open } = useCinema();
  const { track, playing, toggle, pause } = useMusic();
  const rezarTocando = playing && !!track?.startsWith("rezar:");

  return (
    <section
      aria-labelledby="t-cta"
      className="relative flex min-h-[min(86vh,760px)] items-center justify-center overflow-hidden px-[clamp(20px,5vw,72px)] py-[120px] text-center"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ backgroundImage: "url(/thumbs/full-nave-missa.webp)", backgroundPosition: "50% 45%", backgroundSize: "cover", filter: "brightness(.6)", transform: "scale(1.15)" }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 55% at 50% 50%,rgba(12,10,8,.55),rgba(12,10,8,.95) 100%),linear-gradient(180deg,#0C0A08 0%,transparent 25%,transparent 75%,#0C0A08 100%)",
        }}
      />

      <div className="relative flex max-w-[900px] flex-col items-center gap-6">
        <div className="eyebrow">A porta está aberta</div>
        <h2
          id="t-cta"
          className="m-0 font-serif text-[clamp(48px,7.4vw,120px)] leading-[.92] font-normal tracking-[-.015em] text-balance"
        >
          Entre quando <em className="text-cream">puder.</em>
        </h2>
        <p className="m-0 max-w-[520px] text-[18px] leading-[1.55] text-[#E2D9CC]">
          Comece pela missa de hoje ou deixe a Música para rezar tocando enquanto você descansa.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => open(featured, 0)}
            className="min-h-[54px] cursor-pointer rounded-full border-0 bg-tempo px-[26px] font-sans text-base font-semibold text-tempo-ink"
          >
            Assistir a missa de hoje
          </button>
          <button
            type="button"
            onClick={() => (rezarTocando ? pause() : toggle("rezar:0"))}
            className="min-h-[54px] cursor-pointer rounded-full border border-[rgba(255,240,220,.4)] bg-[rgba(12,10,8,.4)] px-[26px] font-sans text-base font-semibold text-ink-warm"
          >
            {rezarTocando ? "Pausar Música para rezar" : "Tocar Música para rezar"}
          </button>
        </div>
      </div>
    </section>
  );
}
