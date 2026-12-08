import type { CSSProperties } from "react";
import { FILL, PLATE, ilu } from "./plate";

const door = (side: "left" | "right"): CSSProperties => ({
  position: "absolute",
  top: 0,
  bottom: 0,
  [side]: 0,
  width: "50.4%",
  transform: `translateX(calc(var(--doorOpen,0) * ${side === "left" ? "-100%" : "100%"}))`,
  background: `linear-gradient(180deg,rgba(255,255,255,.06),transparent 35%),linear-gradient(${side === "left" ? 103 : 257}deg,#0a1012 0%,#15232a 40%,#2c4148 47%,#122026 55%,#0b1214 100%)`,
  [side === "left" ? "borderRight" : "borderLeft"]: "14px solid #1f1c1a",
  boxShadow: `inset ${side === "left" ? -2 : 2}px 0 0 rgba(255,220,170,.3)`,
});

const handle = (side: "left" | "right"): CSSProperties => ({
  position: "absolute",
  [side === "left" ? "right" : "left"]: 30,
  top: "38%",
  width: 9,
  height: "26%",
  borderRadius: 4,
  background: "linear-gradient(90deg,#8a6a34,#e6c47e,#8a6a34)",
});

/** Cena 02 — A porta: entrada, pessoa subindo os degraus, portas abrindo → clarão. */
export function Scene2Porta({ frames }: { frames?: React.ReactNode }) {
  return (
    <>
      <div aria-hidden="true" data-layer="s2" style={{ ...FILL, opacity: "var(--s2,0)" }}>
        <div
          style={{
            ...PLATE,
            transform: "translate(-50%,-50%) translateY(calc(var(--bob,0) * 1%)) scale(calc(1.05 + var(--s2push,0) * 1.9))",
            transformOrigin: "50% 32%",
            willChange: "transform",
          }}
        >
          <div style={ilu("entrada")} />
          <div style={{ ...FILL, background: "linear-gradient(180deg,rgba(24,18,46,.5) 0%,rgba(24,18,46,.15) 40%,rgba(10,8,6,.45) 100%)" }} />
          <div
            style={{
              position: "absolute",
              left: "26%",
              top: "6%",
              width: "48%",
              height: "56%",
              opacity: "calc(.3 + var(--s2push,0) * .7)",
              background: "radial-gradient(closest-side,rgba(255,214,150,.75),rgba(255,170,90,.2) 60%,transparent)",
              mixBlendMode: "screen",
            }}
          />
        </div>
        {frames}
      </div>

      <div aria-hidden="true" data-layer="doorIn" style={{ ...FILL, opacity: "var(--doorIn,0)" }}>
        <div style={{ ...FILL, background: "radial-gradient(ellipse 42% 62% at 50% 50%,#FFF8EA 0%,#F7DDB0 34%,#B9824E 74%,#3A2414 100%)" }} />
        <div style={door("left")}>
          <div style={handle("left")} />
        </div>
        <div style={door("right")}>
          <div style={handle("right")} />
        </div>
      </div>

      <div
        aria-hidden="true"
        data-layer="s2her"
        style={{
          position: "absolute",
          left: "50%",
          bottom: "calc(-34vh + var(--climb,0) * 20vh)",
          height: "calc(88vh - var(--climb,0) * 30vh)",
          aspectRatio: "220/560",
          transform: "translateX(-50%) translateY(calc(var(--bob,0) * 2%))",
          opacity: "var(--s2her,0)",
          filter: "brightness(calc(1 - var(--doorIn,0) * .85))",
          background: "url(/ilu/pessoa.svg) center/100% 100%",
        }}
      />
    </>
  );
}
