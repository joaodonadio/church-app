import { FILL, PLATE } from "./plate";

/** Cena 05 — A comunhão. Imagem estática + brilho que "respira" (pouco movimento, por reverência). */
export function Scene5Comunhao({ comunhaoSvg, frames }: { comunhaoSvg: string; frames?: React.ReactNode }) {
  return (
    <>
      <div aria-hidden="true" data-layer="comm" style={{ ...FILL, opacity: "var(--comm,0)", pointerEvents: "none" }}>
        <div style={{ ...FILL, background: "#0b0806" }} />
        <div
          style={{ ...PLATE, transform: "translate(-50%,-50%) scale(calc(1.02 + var(--breath,0) * .025))" }}
          dangerouslySetInnerHTML={{ __html: comunhaoSvg }}
        />
        {frames}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: "min(60vw,620px)",
            aspectRatio: "1",
            transform: "translate(-50%,-50%) scale(calc(.94 + var(--breath,0) * .08))",
            background: "radial-gradient(circle,rgba(255,250,236,.5) 0%,rgba(250,230,190,.18) 20%,transparent 55%)",
            mixBlendMode: "screen",
          }}
        />
      </div>
      <div
        className="font-serif italic"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "14%",
          display: "grid",
          justifyItems: "center",
          fontSize: "clamp(30px,3.4vw,48px)",
          color: "#F6EEDF",
          pointerEvents: "none",
          textShadow: "0 2px 20px rgba(0,0,0,.8)",
        }}
      >
        <div style={{ gridArea: "1/1", opacity: "var(--ct1,0)" }}>O Corpo de Cristo.</div>
        <div style={{ gridArea: "1/1", opacity: "var(--ct2,0)" }}>Amém.</div>
      </div>
    </>
  );
}
