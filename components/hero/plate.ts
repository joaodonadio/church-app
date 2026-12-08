import type { CSSProperties } from "react";

/** "Prancha" 16:10 que cobre a tela inteira (mesma proporção das ilustrações 1600×1000). */
export const PLATE: CSSProperties = {
  position: "absolute",
  left: "50%",
  top: "50%",
  width: "max(100vw, 160vh)",
  height: "max(100vh, 62.5vw)",
};

export const FILL: CSSProperties = { position: "absolute", inset: 0 };

export const ilu = (name: string): CSSProperties => ({
  ...FILL,
  background: `url(/ilu/${name}.svg) center/100% 100%`,
});

/** Brilho de luz: gradiente radial em modo screen. */
export const glow = (left: string, top: string, width: string, height: string, gradient: string, opacity: string): CSSProperties => ({
  position: "absolute",
  left,
  top,
  width,
  height,
  opacity,
  background: `radial-gradient(closest-side,${gradient})`,
  mixBlendMode: "screen",
});
