import type { CSSProperties } from "react";
import { FILL, PLATE, glow, ilu } from "./plate";

const layer = (k: number): CSSProperties => ({
  ...FILL,
  transform: k === 1 ? "scale(var(--z,1))" : `scale(calc(1 + (var(--z,1) - 1) * ${k}))`,
  transformOrigin: "50% calc(var(--oy,54) * 1%)",
  willChange: "transform",
});

const STAINED = "rgba(96,130,255,.45),rgba(192,64,122,.2) 60%,transparent";
const FLAME = "#fff3d0,rgba(255,180,90,.4) 50%,transparent";

/**
 * Cenas 03–04 — A nave e o altar. Paralaxe por escala: nave-fundo 1, bancos-fundo e fila 1,06,
 * bancos-frente 1,16. A fila é SVG inline (casula do padre usa var(--tempo)).
 */
export function Scene3Nave({ filaSvg, frames }: { filaSvg: string; frames?: React.ReactNode }) {
  return (
    <div aria-hidden="true" data-layer="s3" style={{ ...FILL, opacity: "var(--s3,0)" }}>
      <div style={{ ...PLATE, transform: "translate(-50%,-50%)" }}>
        <div style={layer(1)}>
          <div style={ilu("nave-fundo")} />
          <div style={{ ...FILL, background: "linear-gradient(180deg,rgba(60,40,28,.35) 0%,rgba(255,200,140,.08) 45%,rgba(30,18,10,.3) 100%)", mixBlendMode: "multiply" }} />
          <div style={glow("43%", "32%", "14%", "16%", "rgba(109,204,216,.8),transparent", "var(--glass,0)")} />
          <div style={glow("0", "30%", "18%", "40%", STAINED, "var(--glass,0)")} />
          <div style={glow("82%", "30%", "18%", "40%", STAINED, "var(--glass,0)")} />
          <div style={glow("40%", "46%", "20%", "18%", "rgba(255,190,110,.65),transparent", "var(--candle,0)")} />
          <div style={glow("47%", "52.6%", "1.3%", "3%", FLAME, "var(--candle,0)")} />
          <div style={glow("51.7%", "52.6%", "1.3%", "3%", FLAME, "var(--candle,0)")} />
          <div style={glow("42%", "75%", "16%", "15%", "rgba(109,204,216,.85),transparent", "var(--floor,0)")} />
        </div>
        <div style={layer(1.06)}>
          <div style={ilu("bancos-fundo")} />
        </div>
        <div style={{ ...layer(1.06), opacity: "var(--fila,0)" }} dangerouslySetInnerHTML={{ __html: filaSvg }} />
        <div style={layer(1.16)}>
          <div style={ilu("bancos-frente")} />
        </div>
      </div>
      {frames}
      <div style={{ ...FILL, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", opacity: "var(--nblur,0)" }} data-blur />
      <div style={{ ...FILL, background: "#0A0705", opacity: "var(--ndark,0)" }} />
    </div>
  );
}

/** Fachos de luz (vitrais) — acima da nave, em modo screen. */
export function LightShafts() {
  const beam = (left: string, w: string, rot: number, drift: string, color: string, blur: number): CSSProperties => ({
    position: "absolute",
    top: "-40vh",
    left,
    width: w,
    height: "180vh",
    transform: `rotate(${rot}deg) translateX(calc(var(--drift,0) * ${drift}))`,
    background: `linear-gradient(90deg,transparent,${color},transparent)`,
    filter: `blur(${blur}px)`,
  });
  return (
    <div aria-hidden="true" data-layer="shafts" style={{ ...FILL, opacity: "var(--shafts,0)", mixBlendMode: "screen", pointerEvents: "none" }}>
      <div style={beam("10vw", "11vw", 22, "1vw", "rgba(255,226,178,.2)", 16)} />
      <div style={beam("30vw", "6vw", 22, "-.6vw", "rgba(255,232,190,.16)", 12)} />
      <div style={beam("62vw", "14vw", -18, ".8vw", "rgba(180,200,255,.12)", 20)} />
    </div>
  );
}

/** A pessoa caminhando pela nave até a fila (cenas 03–04). */
export function HeroineNave() {
  return (
    <div
      aria-hidden="true"
      data-layer="her3"
      style={{
        position: "absolute",
        left: "calc(50% + max(100vw,160vh) * var(--hx,.06))",
        top: "calc(50% + max(100vh,62.5vw) * (var(--hy,.52) - .5))",
        height: "calc(max(100vh,62.5vw) * var(--hh,.63))",
        aspectRatio: "220/560",
        transform: "translateX(-50%) translateY(calc(var(--hbob,0) * 1%))",
        opacity: "var(--her3,0)",
        background: "url(/ilu/pessoa.svg) center/100% 100%",
      }}
    />
  );
}
