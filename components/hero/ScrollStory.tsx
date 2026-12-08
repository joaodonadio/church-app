"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { audio } from "@/lib/audio";
import { HERO_CARDS } from "@/lib/content";
import { setHeroState } from "@/lib/heroStore";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { FrameLayer } from "./FrameSequence";
import { FILL } from "./plate";
import { Scene1Chegada } from "./Scene1Chegada";
import { Scene2Porta } from "./Scene2Porta";
import { HeroineNave, LightShafts, Scene3Nave } from "./Scene3Nave";
import { Scene5Comunhao } from "./Scene5Comunhao";
import { Scene6Grade } from "./Scene6Grade";
import { HERO_CARD_LAYOUT, SongCard } from "./SongCard";
import { StaticStory } from "./StaticStory";
import { CINEMA, LITE, SCENES, computeVars, sceneAt, subtitleAt, type MotionMode } from "./story";
import type { FrameManifest } from "@/lib/frames";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    /** Depuração/comparação: força o progresso p do herói (0–1). */
    __forceP?: number | null;
  }
}

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

type Props = { filaSvg: string; comunhaoSvg: string; frames: FrameManifest };

/** Variáveis de opacidade das camadas grandes (ver data-layer nas cenas). */
const LAYER_KEYS = ["s1", "s2", "doorIn", "s2her", "s3", "shafts", "her3", "comm", "grid"] as const;
/** Em p = 0 só a cena 1 aparece. */
const INITIAL_HIDE = "s2 doorIn s2her s3 shafts her3 comm grid";

type Particle = { x: number; y: number; r: number; s: number; o: number };

export function ScrollStory(props: Props) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)", false);
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  if (hydrated && reduced) return <StaticStory {...props} />;
  return <AnimatedStory {...props} />;
}

function AnimatedStory({ filaSvg, comunhaoSvg, frames }: Props) {
  const mobile = useMediaQuery("(max-width: 759px)", false);
  const mode: MotionMode = mobile ? LITE : CINEMA;

  const heroRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const grainRef = useRef<HTMLDivElement>(null);
  const pRef = useRef<HTMLSpanElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  /** progresso atual — lido pelo FrameSequence sem re-render */
  const progressRef = useRef(0);

  const [scene, setScene] = useState(0);
  const [sub, setSub] = useState("");
  const [titleOn, setTitleOn] = useState(false);
  const [cardsOn, setCardsOn] = useState(false);

  useEffect(() => {
    const hero = heroRef.current, stage = stageRef.current;
    if (!hero || !stage) return;

    // ── Lenis (suavização) dirigido pelo ticker do GSAP ──
    const lenis = new Lenis({ lerp: mode.lerp, anchors: true, autoRaf: false });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Diálogos abertos colocam a classe lenis-stopped no <html>
    const mo = new MutationObserver(() => {
      if (document.documentElement.classList.contains("lenis-stopped")) lenis.stop();
      else lenis.start();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // ── Um único ScrollTrigger com scrub que move p de 0 a 1 ──
    const state = { p: 0 };
    const tween = gsap.to(state, {
      p: 1,
      ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom bottom", scrub: true },
    });

    // ── Poeira ──
    const cv = dustRef.current;
    const ctx = cv?.getContext("2d") ?? null;
    let dpr = 1;
    const parts: Particle[] = Array.from({ length: 120 }, () => ({ x: Math.random(), y: Math.random(), r: 0.4 + Math.random() * 1.6, s: 0.2 + Math.random() * 0.8, o: Math.random() * 6.28 }));
    let dustOn = false;
    const resize = () => {
      if (!cv) return;
      dpr = Math.min(1.5, devicePixelRatio || 1);
      cv.width = innerWidth * dpr;
      cv.height = innerHeight * dpr;
    };
    resize();
    addEventListener("resize", resize);
    const drawDust = (a: number, t: number) => {
      if (!cv || !ctx) return;
      if (a < 0.01) {
        if (dustOn) {
          ctx.clearRect(0, 0, cv.width, cv.height);
          dustOn = false;
        }
        return;
      }
      dustOn = true;
      const w = cv.width, h = cv.height;
      ctx.clearRect(0, 0, w, h);
      for (const q of parts) {
        q.y -= 0.00016 * q.s;
        q.x += Math.sin(t * 0.4 + q.o) * 0.00012;
        if (q.y < 0) {
          q.y = 1;
          q.x = Math.random();
        }
        const tw = 0.5 + 0.5 * Math.sin(t * 1.3 + q.o * 3);
        const beam = Math.exp(-Math.pow((q.x - 0.3 - (1 - q.y) * 0.25) / 0.16, 2));
        ctx.fillStyle = `rgba(255,226,180,${(a * (0.12 + 0.5 * tw) * (0.35 + 0.65 * beam)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(q.x * w, q.y * h, q.r * dpr, 0, 6.283);
        ctx.fill();
      }
    };

    // ── Quadro: escreve variáveis CSS no palco (sem re-render do React) ──
    const cache: Record<string, number> = {};
    const t0 = performance.now();
    let lastGrain = 0;
    let lastHide = INITIAL_HIDE;
    let last = { scene: -1, sub: "\u0000", titleOn: false, cardsOn: false };
    const tick = () => {
      const now = performance.now();
      const p = window.__forceP != null ? window.__forceP : state.p;
      progressRef.current = p;
      const t = (now - t0) / 1000;
      const v = computeVars(p, t, mode);
      for (const k in v) {
        if (k === "duck") continue;
        const val = Math.round(v[k] * 1e4) / 1e4;
        if (cache[k] !== val) {
          cache[k] = val;
          stage.style.setProperty("--" + k, String(val));
        }
      }
      const gr = grainRef.current;
      if (gr && !mode.lite && now - lastGrain > 70) {
        lastGrain = now;
        gr.style.backgroundPosition = `${(Math.random() * 200) | 0}px ${(Math.random() * 200) | 0}px`;
      }
      // Camadas com opacidade ~0 ficam visibility:hidden (o navegador não as rasteriza)
      let hide = "";
      for (const k of LAYER_KEYS) if (v[k] < 0.001) hide += k + " ";
      if (hide !== lastHide) {
        lastHide = hide;
        stage.dataset.hide = hide.trim();
      }
      if (pRef.current) pRef.current.textContent = p.toFixed(3);
      audio.setDuck(v.duck);
      drawDust(v.dust, t);

      // Estado "lento" do React — só quando muda
      const s = sceneAt(p), su = subtitleAt(p), ti = p > 0.08 && p < 0.15, ca = p > 0.36 && p < 0.58;
      if (s !== last.scene) setScene(s);
      if (su !== last.sub) setSub(su);
      if (ti !== last.titleOn) setTitleOn(ti);
      if (ca !== last.cardsOn) setCardsOn(ca);
      last = { scene: s, sub: su, titleOn: ti, cardsOn: ca };
      setHeroState({ pastHero: p >= 0.985 });
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.remove(raf);
      tween.scrollTrigger?.kill();
      tween.kill();
      mo.disconnect();
      removeEventListener("resize", resize);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [mode]);

  const goScene = (i: number) => {
    const h = heroRef.current;
    if (!h) return;
    const top = h.getBoundingClientRect().top + scrollY;
    const H = h.offsetHeight - innerHeight;
    const y = top + (SCENES[i].a + 0.012) * H;
    if (lenisRef.current) lenisRef.current.scrollTo(y);
    else scrollTo(0, y);
  };

  return (
    <div ref={heroRef} id="historia" className="hero-track" style={{ position: "relative", background: "#000" }}>
      <div ref={stageRef} data-hide={INITIAL_HIDE} className={mode.lite ? "hero-stage hero-lite" : "hero-stage"} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden", background: "#000", isolation: "isolate" }}>
        <Scene1Chegada frames={<FrameLayer scene="01-chegada" manifest={frames} progressRef={progressRef} lite={mode.lite} />} />
        <Scene2Porta frames={<FrameLayer scene="02-porta" manifest={frames} progressRef={progressRef} lite={mode.lite} />} />
        <Scene3Nave
          filaSvg={filaSvg}
          frames={
            <>
              <FrameLayer scene="03-nave" manifest={frames} progressRef={progressRef} lite={mode.lite} />
              <FrameLayer scene="04-altar" manifest={frames} progressRef={progressRef} lite={mode.lite} />
            </>
          }
        />
        <LightShafts />
        <HeroineNave />
        <Scene5Comunhao comunhaoSvg={comunhaoSvg} frames={<FrameLayer scene="05-comunhao" manifest={frames} progressRef={progressRef} lite={mode.lite} />} />
        <Scene6Grade frames={<FrameLayer scene="06-olhar" manifest={frames} progressRef={progressRef} lite={mode.lite} />} />

        {/* Efeitos de câmera */}
        <div aria-hidden="true" style={{ ...FILL, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%,transparent 52%,rgba(0,0,0,.68) 100%)" }} />
        <canvas ref={dustRef} aria-hidden="true" style={{ ...FILL, width: "100%", height: "100%", opacity: "var(--dust,0)", mixBlendMode: "screen", pointerEvents: "none" }} />
        <div aria-hidden="true" style={{ ...FILL, pointerEvents: "none", opacity: "var(--flash,0)", background: "radial-gradient(circle at 50% 50%,#FFFDF6 0%,#F8E6C2 60%,#E9C893 100%)" }} />
        <div ref={grainRef} aria-hidden="true" style={{ ...FILL, pointerEvents: "none", opacity: 0.11, mixBlendMode: "overlay", backgroundSize: "200px 200px", backgroundImage: GRAIN }} />
        <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: 0, height: "calc(var(--lb,1) * 11vh)", background: "#000", pointerEvents: "none" }} />
        <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "calc(var(--lb,1) * 11vh)", background: "#000", pointerEvents: "none" }} />

        <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: "44%", textAlign: "center", opacity: "var(--credit,0)", pointerEvents: "none" }}>
          <div className="font-mono" style={{ fontSize: 13, letterSpacing: ".32em", textTransform: "uppercase", color: "#E6DDD0" }}>
            Church App apresenta
          </div>
        </div>

        {/* Título */}
        <div
          inert={!titleOn}
          style={{
            ...FILL,
            display: "flex",
            alignItems: "flex-end",
            padding: "0 clamp(20px,6vw,96px) clamp(120px,19vh,200px)",
            opacity: "var(--title,0)",
            transform: "translateY(calc((1 - var(--title,0)) * 24px))",
            pointerEvents: titleOn ? "auto" : "none",
          }}
        >
          <div style={{ ...FILL, background: "linear-gradient(0deg,rgba(6,4,3,.86) 0%,rgba(6,4,3,.5) 36%,transparent 66%)", pointerEvents: "none" }} />
          <div style={{ position: "relative", maxWidth: 920, display: "flex", flexDirection: "column", gap: 22 }}>
            <div className="font-mono" style={{ fontSize: 12, letterSpacing: ".18em", textTransform: "uppercase", color: "#E6DDD0" }}>
              Versão Nossa Senhora de Fátima · São Carlos (SP)
            </div>
            <h1 className="font-serif" style={{ margin: 0, fontWeight: 400, fontSize: "clamp(52px,9vw,148px)", lineHeight: 0.92, letterSpacing: "-.015em", color: "#FBF6EE", textWrap: "balance" }}>
              A missa, <em style={{ fontStyle: "italic", color: "#F6E5C4" }}>onde você estiver.</em>
            </h1>
            <p style={{ margin: 0, maxWidth: 560, fontSize: "clamp(17px,1.4vw,20px)", lineHeight: 1.5, color: "#EDE4D6", textWrap: "pretty" }}>
              Missas gravadas, divididas por capítulos, e músicas para rezar. Para quem não pode ir à igreja hoje.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <a href="#assista" style={{ display: "inline-flex", alignItems: "center", gap: 10, minHeight: 48, padding: "0 22px", borderRadius: 999, background: "var(--tempo)", color: "var(--tempo-ink)", fontWeight: 600, fontSize: 16 }}>
                Assistir uma missa
              </a>
              <a href="#ouca" style={{ display: "inline-flex", alignItems: "center", gap: 10, minHeight: 48, padding: "0 22px", borderRadius: 999, border: "1px solid rgba(255,240,220,.4)", color: "#F7F1E8", fontWeight: 600, fontSize: 16, background: "rgba(12,10,8,.3)" }}>
                Ouvir as músicas
              </a>
            </div>
          </div>
        </div>

        {/* Cartões de música na nave */}
        <div style={{ ...FILL, pointerEvents: "none", visibility: cardsOn ? "visible" : "hidden" }}>
          {HERO_CARDS.map(([pid, i], k) => (
            <SongCard key={pid} playlistId={pid} index={i} {...HERO_CARD_LAYOUT[k]} />
          ))}
        </div>

        {/* Legendas */}
        <div aria-live="polite" style={{ position: "absolute", left: 0, right: 0, bottom: "calc(var(--lb,1) * 11vh + clamp(60px,9vh,96px))", display: "flex", justifyContent: "center", padding: "0 20px", pointerEvents: "none" }}>
          <p style={{ margin: 0, maxWidth: 760, textAlign: "center", fontSize: "clamp(18px,1.6vw,24px)", lineHeight: 1.4, fontWeight: 500, color: "#FFFFFF", textShadow: "0 2px 14px rgba(0,0,0,.9),0 0 2px rgba(0,0,0,.9)", opacity: sub ? 1 : 0, transition: "opacity .5s" }}>
            {sub || " "}
          </p>
        </div>

        <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: "calc(var(--lb,1) * 11vh + 18px)", display: "flex", justifyContent: "center", opacity: "var(--cue,1)", pointerEvents: "none" }}>
          <div className="font-mono" style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 12, letterSpacing: ".16em", textTransform: "uppercase", color: "#E6DDD0" }}>
            <span style={{ display: "block", width: 36, height: 1, background: "rgba(255,240,220,.6)" }} />
            Role devagar para entrar
            <span style={{ display: "block", width: 36, height: 1, background: "rgba(255,240,220,.6)" }} />
          </div>
        </div>

        {/* Navegação por cenas */}
        <nav aria-label="Cenas da história" className="scene-nav" style={{ position: "absolute", right: "clamp(10px,2vw,28px)", top: "50%", transform: "translateY(-50%)", display: "flex", flexDirection: "column", gap: 4, zIndex: 3 }}>
          {SCENES.map((sc, i) => {
            const cur = i === scene;
            const color = cur ? "var(--tempo-soft)" : "rgba(243,237,228,.55)";
            return (
              <button
                key={sc.n}
                type="button"
                onClick={() => goScene(i)}
                aria-label={`Ir para a cena ${sc.n}: ${sc.t}`}
                aria-current={cur ? "step" : undefined}
                style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10, border: 0, background: "transparent", cursor: "pointer", padding: "6px 4px", minHeight: 32, color: "#F3EDE4", font: "inherit" }}
              >
                <span className="max-[759px]:hidden" style={{ fontSize: 13, opacity: cur ? 1 : 0, transition: "opacity .4s", textShadow: "0 1px 8px rgba(0,0,0,.8)" }}>
                  {sc.t}
                </span>
                <span className="font-mono" style={{ fontSize: 11, color, textShadow: "0 1px 8px rgba(0,0,0,.8)" }}>
                  {sc.n}
                </span>
                <span style={{ width: cur ? 28 : 12, height: 2, borderRadius: 2, background: color, transition: "width .4s" }} />
              </button>
            );
          })}
        </nav>

        <div aria-hidden="true" className="font-mono" style={{ position: "absolute", left: "clamp(14px,2.4vw,32px)", bottom: 14, display: "flex", gap: 14, alignItems: "baseline", fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase", color: "#CFC5B8", pointerEvents: "none", zIndex: 3 }}>
          <span>
            Cena {SCENES[scene].n} — {SCENES[scene].t}
          </span>
          <span style={{ color: "#9C9184" }}>
            p <span ref={pRef}>0.000</span>
          </span>
        </div>
        <div aria-hidden="true" style={{ position: "absolute", left: 0, bottom: 0, height: 2, width: "calc(var(--p,0) * 100%)", background: "var(--tempo-soft)", zIndex: 3 }} />
      </div>
    </div>
  );
}
