"use client";

// Seção "Assista": destaque da missa, fileiras de vídeos e momentos da missa.
import { useCinema } from "@/components/providers/AppProvider";
import { Row } from "@/components/watch/Row";
import { CHANNEL_HANDLE, DEFAULT_CHAPTERS, MOMENT_THUMBS, thumb } from "@/lib/content";
import type { VideosPayload } from "@/lib/youtube";

export function Assista({ data }: { data: VideosPayload }) {
  const { open } = useCinema();
  const destaque = data.domingo[0];
  if (!destaque) return null;

  const chapters = destaque.chapters ?? DEFAULT_CHAPTERS;

  return (
    <section id="assista" aria-labelledby="t-assista" className="relative bg-[#0C0A08] pt-[clamp(72px,10vw,128px)] pb-8">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-end gap-x-16 gap-y-5 px-[clamp(20px,5vw,72px)]">
        <div>
          <div className="eyebrow">Assista</div>
          <h2
            id="t-assista"
            className="mt-3.5 mb-0 font-serif text-[clamp(40px,5.4vw,80px)] leading-[.98] font-normal tracking-[-.01em] text-balance"
          >
            Missas inteiras. Ou só a parte que você precisa.
          </h2>
        </div>
        <p className="m-0 max-w-[520px] text-lg leading-[1.6] text-pretty text-muted">
          Vídeos publicados no YouTube pelo canal da paróquia ({CHANNEL_HANDLE}), exibidos no player oficial e com o crédito do
          canal. Pule direto para o Evangelho, a homilia ou a bênção.
        </p>
      </div>

      <div
        className="relative mx-[clamp(20px,5vw,72px)] mt-12 flex min-h-[clamp(420px,46vw,560px)] items-end overflow-hidden rounded-[20px] shadow-[0_0_0_1px_rgba(255,240,220,.08)]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: "url(/thumbs/full-nave-comunhao.webp) 50% 50%/cover",
            filter: "brightness(.85)",
            transform: "scale(1.7)",
            transformOrigin: "50% 50%",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg,rgba(8,6,4,.94) 0%,rgba(8,6,4,.72) 42%,rgba(8,6,4,.1) 80%),linear-gradient(0deg,rgba(8,6,4,.8),transparent 50%)",
          }}
        />
        <div className="relative flex max-w-[720px] flex-col gap-[18px] p-[clamp(24px,4vw,56px)]">
          <span className="inline-flex items-center gap-2 self-start rounded-full bg-tempo px-3 py-1.5 text-[13px] font-semibold text-tempo-ink">
            Vídeo real do canal da paróquia
          </span>
          <h3 className="m-0 font-serif text-[clamp(40px,5vw,72px)] leading-[.98] font-normal">
            {destaque.kind ?? "Santa Missa"} · {destaque.titulo}
          </h3>
          <p className="m-0 text-base leading-normal text-[#DCD2C5]">
            {destaque.meta} · canal {CHANNEL_HANDLE} no YouTube
          </p>
          <div className="flex flex-wrap gap-2">
            {chapters.map((c, i) => (
              <button
                key={`${c.t}-${i}`}
                type="button"
                onClick={() => open(destaque, i)}
                className="min-h-10 cursor-pointer rounded-full border border-[rgba(255,240,220,.2)] bg-[rgba(12,10,8,.5)] px-3 py-2 font-sans text-sm font-medium text-[#F3EDE4] hover:border-[rgba(255,240,220,.5)]"
              >
                {c.n} <span className="font-mono text-xs text-[#B6AB9D]">{c.t}</span>
              </button>
            ))}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => open(destaque, 0)}
              className="inline-flex min-h-[52px] cursor-pointer items-center gap-2.5 rounded-full border-0 bg-[#F7F1E8] px-6 font-sans text-base font-semibold text-[#14100C]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 4.5v15l13-7.5z" fill="currentColor" />
              </svg>
              Assistir
            </button>
            <button
              type="button"
              onClick={() => open(destaque, 0, true)}
              className="inline-flex min-h-[52px] cursor-pointer items-center gap-2.5 rounded-full border border-[rgba(255,240,220,.35)] bg-[rgba(12,10,8,.4)] px-6 font-sans text-base font-semibold text-[#F7F1E8]"
            >
              Modo cinema
            </button>
          </div>
        </div>
      </div>

      <Row
        title="Celebrações do canal"
        hint={`Vídeos reais do ${CHANNEL_HANDLE} · passe o mouse ou use Tab para ver os capítulos`}
        videos={data.domingo}
      />
      <Row title="Ao vivo e durante a semana" hint="A transmissão ao vivo abre direto no player" videos={data.semana} />
      {data.homilias.length > 0 && (
        <Row title="Homilias dominicais" hint={`Playlist do canal ${CHANNEL_HANDLE}`} videos={data.homilias} />
      )}

      <div className="mt-[52px]">
        <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2 px-[clamp(20px,5vw,72px)]">
          <h3 className="m-0 text-[22px] font-semibold tracking-[-.01em]">Momentos da missa</h3>
          <span className="text-sm text-subtle">Vá direto para a parte que você quer rezar</span>
        </div>
        <div role="list" className="row-scroll flex gap-3.5 overflow-x-auto px-[clamp(20px,5vw,72px)] pt-1.5 pb-6">
          {chapters.map((c, i) => {
            const t = thumb(MOMENT_THUMBS[i % MOMENT_THUMBS.length]);
            return (
              <button
                key={`${c.t}-${i}`}
                type="button"
                role="listitem"
                onClick={() => open(destaque, i)}
                aria-label={`Ver ${c.n}`}
                className="relative h-[300px] w-[210px] flex-none cursor-pointer overflow-hidden rounded-xl border-0 bg-black p-0 text-left text-ink-warm shadow-[0_0_0_1px_rgba(255,240,220,.08)] hover:shadow-[0_0_0_2px_var(--tempo-soft)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    backgroundImage: `url(${t.img})`,
                    backgroundSize: t.size,
                    backgroundPosition: t.pos,
                    filter: "brightness(.75)",
                  }}
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(180deg,transparent 30%,rgba(8,6,4,.92))" }}
                />
                <span className="absolute top-3.5 left-4 font-mono text-xs text-[#E6DDD0]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="absolute right-4 bottom-4 left-4 flex flex-col gap-1.5">
                  <span className="font-serif text-[34px] leading-none text-[#FBF6EE]">{c.n}</span>
                  <span className="text-sm text-[#D3C9BC]">{c.d}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
