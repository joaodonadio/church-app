"use client";

// Canvas que desenha a sequência de imagens renderizadas de uma cena, controlada pelo
// progresso p do herói. Sem quadros para a cena → não renderiza nada (fica a ilustração).
import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { frameIndex, frameUrl, preloadAt, type FrameManifest, type FrameSceneId, FRAME_SCENES } from "@/lib/frames";

type Props = {
  scene: FrameSceneId;
  manifest: FrameManifest;
  progressRef: RefObject<number>;
  lite: boolean;
};

type NetInfo = { saveData?: boolean; effectiveType?: string };

/** Conexão lenta ou economia de dados → só o quadro-chave (1 por cena). */
function keyframesOnly(): boolean {
  const c = (navigator as Navigator & { connection?: NetInfo }).connection;
  return !!c && (!!c.saveData || /(^|-)2g|3g/.test(c.effectiveType ?? ""));
}

const CONCURRENCY = 6;

export function FrameLayer({ scene, manifest, progressRef, lite }: Props) {
  const entry = manifest[scene];
  const set = (lite ? entry?.mobile ?? entry?.desktop : entry?.desktop ?? entry?.mobile) ?? null;
  const variant = lite ? (entry?.mobile ? "mobile" : "desktop") : entry?.desktop ? "desktop" : "mobile";
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!set || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const onlyKey = keyframesOnly();
    const total = set.count;
    const wanted = onlyKey ? [0] : Array.from({ length: total }, (_, i) => i);
    const imgs: (HTMLImageElement | null)[] = new Array(total).fill(null);
    let started = false;
    let cancelled = false;
    let lastDrawn = -1;
    let dirty = true;

    const resize = () => {
      const dpr = Math.min(lite ? 1 : 1.5, devicePixelRatio || 1);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      dirty = true;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    const load = () => {
      started = true;
      let next = 0;
      const pump = () => {
        if (cancelled || next >= wanted.length) return;
        const i = wanted[next++];
        const img = new Image();
        img.decoding = "async";
        img.src = frameUrl(scene, variant, i, set.ext);
        img
          .decode()
          .then(() => {
            if (cancelled) return;
            imgs[i] = img;
            dirty = true;
          })
          .catch(() => {})
          .finally(pump);
      };
      for (let k = 0; k < CONCURRENCY; k++) pump();
    };

    /** Desenha a imagem cobrindo o canvas (equivalente a object-fit: cover). */
    const draw = (img: HTMLImageElement) => {
      const cw = cv.width, ch = cv.height, iw = img.naturalWidth, ih = img.naturalHeight;
      const s = Math.max(cw / iw, ch / ih);
      const w = iw * s, h = ih * s;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    };

    const [a, b] = FRAME_SCENES[scene];
    const startAt = preloadAt(scene);
    const tick = () => {
      const p = progressRef.current ?? 0;
      if (!started && p >= startAt) load();
      if (p < a - 0.03 || p > b + 0.03) return; // fora da cena: não desenha
      let idx = onlyKey ? 0 : frameIndex(scene, p, total);
      // Quadro ainda não chegou → usa o carregado mais próximo
      if (!imgs[idx]) {
        let best = -1;
        for (let d = 1; d < total && best < 0; d++) {
          if (imgs[idx - d]) best = idx - d;
          else if (imgs[idx + d]) best = idx + d;
        }
        if (best < 0) return;
        idx = best;
      }
      if (idx === lastDrawn && !dirty) return;
      lastDrawn = idx;
      dirty = false;
      draw(imgs[idx]!);
    };
    gsap.ticker.add(tick);

    return () => {
      cancelled = true;
      gsap.ticker.remove(tick);
      ro.disconnect();
    };
  }, [set, variant, scene, progressRef, lite]);

  if (!set) return null;
  return <canvas ref={canvasRef} aria-hidden="true" data-frames={scene} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />;
}
