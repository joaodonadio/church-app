import { FILL, PLATE } from "./plate";

/** Cena 01 — Chegada: céu, igreja, rua, carro, pessoa. */
export function Scene1Chegada({ frames }: { frames?: React.ReactNode }) {
  return (
    <div aria-hidden="true" data-layer="s1" style={{ ...FILL, opacity: "var(--s1,1)" }}>
      <div
        style={{
          ...PLATE,
          transform:
            "translate(-50%,-50%) translateX(calc(var(--introx,0) * -1%)) translateY(calc(var(--s1cam,0) * 6%)) scale(calc(1.06 + var(--s1cam,0) * .2))",
          transformOrigin: "56% 30%",
          willChange: "transform",
        }}
      >
        {/* Primeira tela: WebP pré-renderizado (scripts/thumbs.mjs) — rasterizar os SVGs com desfoque é caro */}
        <div style={{ ...FILL, background: "url(/thumbs/hero-ceu.webp) center/100% 100%", transform: "translateY(calc(var(--s1cam,0) * -3%)) scale(1.04)" }} />
        <div style={{ ...FILL, background: "url(/thumbs/hero-igreja.webp) center/100% 100%" }} />
        <div style={{ ...FILL, background: "url(/thumbs/hero-rua.webp) center/100% 100%" }} />
        <div
          style={{
            position: "absolute",
            left: "35%",
            top: "65%",
            width: "30%",
            height: "16%",
            background: "radial-gradient(closest-side,rgba(255,200,130,.5),transparent)",
            mixBlendMode: "screen",
          }}
        />
        <div style={{ position: "absolute", left: "6%", top: "72%", width: "34%", aspectRatio: "640/260", transform: "translateX(calc(var(--carx,0) * -1%))" }}>
          <div
            style={{
              position: "absolute",
              left: "86%",
              top: "58%",
              width: "110%",
              height: "90%",
              transform: "translateY(-50%)",
              opacity: "var(--hl,1)",
              background: "radial-gradient(closest-side,rgba(255,240,200,.6),transparent)",
              mixBlendMode: "screen",
              filter: "blur(8px)",
            }}
          />
          <div style={{ ...FILL, background: "url(/ilu/carro.svg) center/100% 100%" }} />
        </div>
        <div
          style={{
            position: "absolute",
            left: "calc(40% + var(--walk,0) * 8%)",
            bottom: "calc(3% + var(--walk,0) * 17%)",
            height: "calc(30% - var(--walk,0) * 14%)",
            aspectRatio: "220/560",
            opacity: "var(--pin,0)",
            transform: "translateY(calc(var(--step,0) * -2%))",
          }}
        >
          <div style={{ ...FILL, background: "url(/ilu/pessoa.svg) center/100% 100%" }} />
        </div>
        <div style={{ ...FILL, background: "linear-gradient(180deg,rgba(20,14,40,.25) 0%,transparent 40%,transparent 80%,rgba(10,6,4,.55) 100%)" }} />
      </div>
      {frames}
    </div>
  );
}
