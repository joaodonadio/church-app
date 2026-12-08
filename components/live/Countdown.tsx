"use client";

import { useSyncExternalStore } from "react";
import { massLabel, nextMass } from "@/lib/schedule";

// Relógio compartilhado: um único setInterval de 1 s enquanto houver assinantes.
// null = ainda não montou no cliente (servidor e primeiro render de hidratação).
let agora: number | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
const ouvintes = new Set<() => void>();

function assinarRelogio(ouvinte: () => void) {
  if (timer === null) {
    agora = Date.now();
    timer = setInterval(() => {
      agora = Date.now();
      ouvintes.forEach((o) => o());
    }, 1000);
  }
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
    if (ouvintes.size === 0 && timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

type Cd = { heading: string; h: string; m: string; s: string; label: string; sr: string };

const PLACEHOLDER: Cd = { heading: "Próxima missa em", h: "--", m: "--", s: "--", label: " ", sr: "" };

function calcular(now: number): Cd {
  const nm = nextMass(now);
  const sec = Math.max(0, Math.floor((nm.date.getTime() - now) / 1000));
  const horas = Math.floor(sec / 3600);
  const minutos = Math.floor((sec % 3600) / 60);
  return {
    heading: nm.live ? "A missa está acontecendo agora" : "Próxima missa em",
    h: pad(horas),
    m: pad(minutos),
    s: pad(sec % 60),
    label: massLabel(nm.date),
    // Só muda a cada minuto, para o leitor de tela não narrar a cada segundo.
    sr: nm.live ? "A missa está acontecendo agora." : `Faltam ${horas} h e ${minutos} min.`,
  };
}

function Unidade({ valor, rotulo, cor = "" }: { valor: string; rotulo: string; cor?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className={`font-serif text-[clamp(72px,10vw,150px)] leading-[.85] tabular-nums ${cor}`}>{valor}</span>
      <span className="font-mono text-xs tracking-[.14em] uppercase text-muted-2">{rotulo}</span>
    </div>
  );
}

export default function Countdown({ headingId = "t-aovivo" }: { headingId?: string }) {
  const now = useSyncExternalStore(assinarRelogio, () => agora, () => null);
  const cd = now === null ? PLACEHOLDER : calcular(now);

  return (
    <div>
      <h2 id={headingId} className="m-0 mt-3.5 font-serif text-[clamp(36px,4vw,56px)] leading-none font-normal">
        {cd.heading}
      </h2>
      <div aria-live="off" className="mt-[18px] flex items-start gap-[clamp(14px,2.4vw,32px)]">
        <Unidade valor={cd.h} rotulo="horas" />
        <span aria-hidden="true" className="font-serif text-[clamp(56px,8vw,120px)] leading-[.85] text-[#6F645A]">:</span>
        <Unidade valor={cd.m} rotulo="minutos" />
        <span aria-hidden="true" className="font-serif text-[clamp(56px,8vw,120px)] leading-[.85] text-[#6F645A]">:</span>
        <Unidade valor={cd.s} rotulo="segundos" cor="text-cream" />
      </div>
      <span className="sr-only" aria-live="polite">{cd.sr}</span>
      <p className="mt-[22px] text-[19px] text-[#EDE4D6]">{cd.label}</p>
    </div>
  );
}
