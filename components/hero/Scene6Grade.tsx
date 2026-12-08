import { GRID_TILES, thumb } from "@/lib/content";
import { FILL } from "./plate";

/** Cena 06 — O olhar para baixo: o piso vira uma grade de missas em rotateX que se endireita. */
export function Scene6Grade({ frames }: { frames?: React.ReactNode }) {
  return (
    <div data-layer="grid" style={{ ...FILL, opacity: "var(--grid,0)", pointerEvents: "none", perspective: 1100 }}>
      <div style={{ ...FILL, background: "#0C0A08", opacity: "var(--gdark,0)" }} />
      {frames}
      <div
        aria-hidden="true"
        className="hero-grid"
        style={{
          position: "absolute",
          left: "50%",
          top: "60%",
          width: "min(1040px,80vw)",
          transform: "translate(-50%,-50%) rotateX(calc((1 - var(--gflat,0)) * 62deg)) scale(calc(1.3 - var(--gflat,0) * .3))",
          transformOrigin: "50% 60%",
          display: "grid",
          gap: "clamp(6px,1vw,14px)",
        }}
      >
        {GRID_TILES.map((g, i) => {
          const th = thumb(g.thumb);
          return (
            <div
              key={i}
              style={{
                position: "relative",
                aspectRatio: "16/10",
                borderRadius: 8,
                overflow: "hidden",
                backgroundImage: `url(${th.img})`,
                backgroundSize: th.size,
                backgroundPosition: th.pos,
                boxShadow: "0 0 0 1px rgba(255,240,220,.14)",
              }}
            >
              <div style={{ ...FILL, background: "linear-gradient(180deg,transparent 40%,rgba(8,6,4,.85))" }} />
              <div className="font-serif" style={{ position: "absolute", left: "8%", bottom: "8%", fontSize: "clamp(12px,1.4vw,20px)", lineHeight: 1, color: "#FBF6EE" }}>
                {g.label}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: "clamp(84px,12vh,130px)", textAlign: "center", opacity: "var(--gtext,0)", padding: "0 20px" }}>
        <div className="eyebrow">Assista</div>
        <div className="font-serif" style={{ marginTop: 10, fontSize: "clamp(36px,5vw,72px)", lineHeight: 1, color: "#F7F1E8", textWrap: "balance" }}>
          Cada missa, inteira ou por partes.
        </div>
      </div>
    </div>
  );
}
