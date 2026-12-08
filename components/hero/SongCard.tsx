"use client";

import type { CSSProperties } from "react";
import { useMusic } from "@/components/providers/AppProvider";
import { PLAYLISTS, trackKey } from "@/lib/content";

const PLAY = "M7 4.5v15l13-7.5z";
const PAUSE = "M6 4h4v16H6zM14 4h4v16h-4z";

type Props = {
  playlistId: string;
  index: number;
  /** variável CSS de opacidade (c1..c4) */
  v: string;
  /** deslocamento horizontal na passagem pelos bancos da frente */
  pass: string;
  align: "left" | "right";
  style: CSSProperties;
  /** desabilita o próprio fade (versão estática) */
  static?: boolean;
};

/** Cartão de música clicável que aparece "flutuando" na nave (cena 03). */
export function SongCard({ playlistId, index, v, pass, align, style, static: isStatic }: Props) {
  const music = useMusic();
  const pl = PLAYLISTS.find((x) => x.id === playlistId)!;
  const tr = pl.tracks[index];
  const key = trackKey(playlistId, index);
  const on = music.track === key && music.playing;
  const side = align === "left" ? { marginLeft: 30 } : { marginRight: 30 };
  const dotSide = align === "left" ? { marginLeft: 27 } : { marginRight: 27 };

  return (
    <div
      style={{
        position: isStatic ? "relative" : "absolute",
        display: "flex",
        flexDirection: "column",
        alignItems: align === "left" ? "flex-start" : "flex-end",
        opacity: isStatic ? 1 : `var(--${v},0)`,
        transform: isStatic ? undefined : `translateX(calc(var(--fgpass,0) * ${pass})) translateY(calc((1 - var(--${v},0)) * 16px))`,
        pointerEvents: "auto",
        ...style,
      }}
    >
      <button
        type="button"
        onClick={() => music.toggle(key)}
        aria-pressed={on}
        className="song-card"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 18px 10px 10px",
          borderRadius: 16,
          border: "1px solid rgba(255,240,220,.22)",
          color: "#F7F1E8",
          cursor: "pointer",
          textAlign: "left",
          font: "inherit",
          maxWidth: "min(320px,76vw)",
          boxShadow: "0 18px 40px rgba(0,0,0,.35)",
        }}
      >
        <span style={{ flex: "none", width: 42, height: 42, borderRadius: "50%", background: "var(--tempo)", color: "var(--tempo-ink)", display: "grid", placeItems: "center" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path d={on ? PAUSE : PLAY} fill="currentColor" />
          </svg>
        </span>
        <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
          <span className="sr-only">{on ? "Pausar " : "Ouvir "}</span>
          <span className="font-mono" style={{ fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", color: "#DCD2C5" }}>
            Prévia · {pl.nome}
          </span>
          <span style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.2 }}>{tr.t}</span>
        </span>
      </button>
      {!isStatic && (
        <>
          <div aria-hidden="true" style={{ width: 1, height: 64, ...side, background: "linear-gradient(rgba(255,240,220,.55),transparent)" }} />
          <div aria-hidden="true" style={{ width: 7, height: 7, borderRadius: "50%", ...dotSide, background: "var(--tempo-soft)", boxShadow: "0 0 14px var(--tempo-soft)" }} />
        </>
      )}
    </div>
  );
}

/** Posições exatas do protótipo para os 4 cartões. */
export const HERO_CARD_LAYOUT: Omit<Props, "playlistId" | "index">[] = [
  { v: "c1", pass: "-10vw", align: "left", style: { left: "clamp(14px,7vw,120px)", top: "28%" } },
  { v: "c2", pass: "10vw", align: "right", style: { right: "clamp(64px,15vw,260px)", top: "42%" } },
  { v: "c3", pass: "-8vw", align: "left", style: { left: "clamp(14px,15vw,260px)", top: "50%" } },
  { v: "c4", pass: "8vw", align: "right", style: { right: "clamp(64px,20vw,340px)", top: "22%" } },
];
