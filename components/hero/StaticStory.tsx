"use client";

// Versão estática do herói (prefers-reduced-motion: reduce): sem pin e sem scrub.
// 6 seções empilhadas, cada uma com o quadro-chave da cena e a legenda.
import type { CSSProperties } from "react";
import { GRID_TILES, HERO_CARDS, thumb } from "@/lib/content";
import { frameUrl, type FrameManifest, type FrameSceneId } from "@/lib/frames";
import { SongCard } from "./SongCard";
import { FILL } from "./plate";

type Props = { filaSvg: string; comunhaoSvg: string; frames: FrameManifest };

const KEY: { id: FrameSceneId; n: string; t: string; caption: string; bg: string[] }[] = [
  { id: "01-chegada", n: "01", t: "Chegada", caption: "17h48. Ela estaciona em frente à igreja e atravessa a rua.", bg: ["ceu", "igreja", "rua"] },
  { id: "02-porta", n: "02", t: "A porta", caption: "Sobe os degraus. As portas se abrem.", bg: ["entrada"] },
  { id: "03-nave", n: "03", t: "A nave e as músicas", caption: "Lá dentro, todos de pé. Cantam. Toque num cartão para ouvir uma prévia.", bg: ["nave-missa"] },
  { id: "04-altar", n: "04", t: "O altar", caption: "A luz dos vitrais. O coro, ao fundo. Ela entra na fila e chega ao padre.", bg: ["nave-comunhao"] },
  { id: "05-comunhao", n: "05", t: "A comunhão", caption: "O Corpo de Cristo. Amém.", bg: [] },
  { id: "06-olhar", n: "06", t: "O olhar para baixo", caption: "Ela olha para baixo. Cada missa, inteira ou por partes.", bg: [] },
];

const frame: CSSProperties = { position: "relative", aspectRatio: "16/10", width: "100%", borderRadius: 16, overflow: "hidden", background: "#000", boxShadow: "0 0 0 1px rgba(255,240,220,.08)" };

export function StaticStory({ comunhaoSvg, frames }: Props) {
  return (
    <div id="historia" className="bg-bg" style={{ padding: "clamp(96px,12vw,140px) clamp(20px,5vw,72px) 40px" }}>
      <div className="font-mono" style={{ fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", color: "#E6DDD0" }}>
        Versão Nossa Senhora de Fátima · São Carlos (SP)
      </div>
      <h1 className="font-serif" style={{ margin: "18px 0 0", fontWeight: 400, fontSize: "clamp(52px,9vw,148px)", lineHeight: 0.92, letterSpacing: "-.015em", color: "#FBF6EE", textWrap: "balance" }}>
        A missa, <em style={{ color: "#F6E5C4" }}>onde você estiver.</em>
      </h1>
      <p style={{ margin: "22px 0 0", maxWidth: 560, fontSize: 19, lineHeight: 1.5, color: "#EDE4D6" }}>
        Missas gravadas, divididas por capítulos, e músicas para rezar. Para quem não pode ir à igreja hoje.
      </p>
      <div style={{ marginTop: 24, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <a href="#assista" style={{ display: "inline-flex", alignItems: "center", minHeight: 48, padding: "0 22px", borderRadius: 999, background: "var(--tempo)", color: "var(--tempo-ink)", fontWeight: 600 }}>
          Assistir uma missa
        </a>
        <a href="#ouca" style={{ display: "inline-flex", alignItems: "center", minHeight: 48, padding: "0 22px", borderRadius: 999, border: "1px solid rgba(255,240,220,.4)", color: "#F7F1E8", fontWeight: 600 }}>
          Ouvir as músicas
        </a>
      </div>

      <ol style={{ listStyle: "none", margin: "64px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 56 }}>
        {KEY.map((k) => {
          const set = frames[k.id]?.desktop;
          return (
            <li key={k.id} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "20px 48px", alignItems: "center" }}>
              <div style={frame} aria-hidden="true">
                {set ? (
                  <div style={{ ...FILL, background: `url(${frameUrl(k.id, "desktop", 0, set.ext)}) center/cover` }} />
                ) : k.id === "05-comunhao" ? (
                  <div style={FILL} dangerouslySetInnerHTML={{ __html: comunhaoSvg }} />
                ) : k.id === "06-olhar" ? (
                  <div style={{ ...FILL, padding: "6%", display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 6, alignContent: "center", background: "#0C0A08" }}>
                    {GRID_TILES.map((g) => {
                      const th = thumb(g.thumb);
                      return <div key={g.label} style={{ aspectRatio: "16/10", borderRadius: 4, backgroundImage: `url(${th.img})`, backgroundSize: th.size, backgroundPosition: th.pos }} />;
                    })}
                  </div>
                ) : (
                  k.bg.map((b) => <div key={b} style={{ ...FILL, background: `url(/ilu/${b}.svg) center/cover` }} />)
                )}
              </div>
              <div>
                <div className="eyebrow">
                  Cena {k.n} — {k.t}
                </div>
                <p className="font-serif" style={{ margin: "12px 0 0", fontSize: "clamp(28px,3vw,42px)", lineHeight: 1.1, color: "#F7F1E8" }}>
                  {k.caption}
                </p>
                {k.id === "03-nave" && (
                  <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 12 }}>
                    {HERO_CARDS.map(([pid, i]) => (
                      <SongCard key={pid} playlistId={pid} index={i} v="c1" pass="0" align="left" style={{}} static />
                    ))}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
