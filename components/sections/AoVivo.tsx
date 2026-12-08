"use client";

import { useEffect, useSyncExternalStore } from "react";
import Countdown from "@/components/live/Countdown";
import { useCinema } from "@/components/providers/AppProvider";
import { LIVE_VIDEO, PARISH } from "@/lib/content";
import { LIVE_WINDOW_MS, massLabel, nextMass, timesLabel } from "@/lib/schedule";

const CHAVE_LEMBRETE = "lembrete-missa";
const ANTECEDENCIA_MS = 10 * 60 * 1000;

// Último horário de missa já avisado (uma notificação por missa).
let avisadoPara = 0;
// Estado do lembrete quando o localStorage não está disponível (modo privado).
let ativoEmMemoria = false;
const ouvintesLembrete = new Set<() => void>();

function assinarLembrete(ouvinte: () => void) {
  ouvintesLembrete.add(ouvinte);
  window.addEventListener("storage", ouvinte);
  return () => {
    ouvintesLembrete.delete(ouvinte);
    window.removeEventListener("storage", ouvinte);
  };
}

function lerLembrete(): boolean {
  try {
    return window.localStorage.getItem(CHAVE_LEMBRETE) === "1";
  } catch {
    return ativoEmMemoria;
  }
}

function gravarLembrete(ativo: boolean) {
  ativoEmMemoria = ativo;
  try {
    if (ativo) window.localStorage.setItem(CHAVE_LEMBRETE, "1");
    else window.localStorage.removeItem(CHAVE_LEMBRETE);
  } catch {
    // Armazenamento indisponível: fica só o estado em memória.
  }
  ouvintesLembrete.forEach((o) => o());
}

function avisar(missa: Date) {
  avisadoPara = missa.getTime();
  if (Notification.permission === "granted") {
    new Notification("A missa começa em 10 minutos", { body: massLabel(missa) });
  }
}

const linhasHorario = [
  { rotulo: "Domingo", valor: timesLabel(0) },
  { rotulo: "Segunda a sábado", valor: timesLabel(1) },
  { rotulo: "Pároco", valor: PARISH.pastor },
];

export default function AoVivo() {
  const { open } = useCinema();
  // No servidor e na hidratação o lembrete começa desligado; o localStorage é lido depois de montar.
  const lembrete = useSyncExternalStore(assinarLembrete, lerLembrete, () => false);

  useEffect(() => {
    if (!lembrete || typeof Notification === "undefined") return;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const agendar = () => {
      const agora = Date.now();
      const { date, live } = nextMass(agora);
      const missa = date.getTime();
      if (!live && avisadoPara !== missa) {
        const falta = missa - ANTECEDENCIA_MS - agora;
        if (falta > 0) {
          timer = setTimeout(() => {
            avisar(date);
            agendar();
          }, falta);
          return;
        }
        avisar(date);
      }
      // Já avisado (ou missa em andamento): recalcula depois da janela "ao vivo".
      timer = setTimeout(agendar, missa + LIVE_WINDOW_MS - agora + 1000);
    };

    agendar();
    return () => clearTimeout(timer);
  }, [lembrete]);

  function alternarLembrete() {
    if (lembrete) {
      gravarLembrete(false);
      return;
    }
    gravarLembrete(true);
    if (typeof Notification !== "undefined") void Notification.requestPermission();
  }

  return (
    <section id="aovivo" aria-labelledby="t-aovivo" className="relative overflow-hidden bg-bg px-[clamp(20px,5vw,72px)] py-[clamp(88px,12vw,170px)]">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ backgroundImage: "url(/thumbs/full-fachada.webp)", backgroundPosition: "50% 45%", backgroundSize: "cover", filter: "brightness(.75)" }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 mix-blend-multiply"
        style={{ background: "linear-gradient(180deg,#1b1640 0%,#563858 30%,#c48862 60%,#fff 80%)" }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg,rgba(8,6,4,.94) 0%,rgba(8,6,4,.78) 50%,rgba(8,6,4,.45) 100%),linear-gradient(180deg,#0C0A08 0%,transparent 18%,transparent 82%,#0C0A08 100%)",
        }}
      />

      <div className="relative grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-center gap-x-16 gap-y-10">
        <div>
          <div className="eyebrow flex items-center gap-2.5">
            <span aria-hidden="true" className="size-2 rounded-full bg-live shadow-[0_0_12px_#E5534B]" />
            Ao vivo
          </div>
          <Countdown headingId="t-aovivo" />
        </div>

        <div className="w-full max-w-[440px] justify-self-end rounded-[20px] bg-[rgba(18,13,10,.7)] p-7 shadow-[0_0_0_1px_rgba(255,240,220,.1)] backdrop-blur-[14px]">
          <div className="font-mono text-xs tracking-[.14em] uppercase text-muted-2">
            Horários de missa · Diocese de São Carlos
          </div>
          <div className="mt-1.5 text-[13px] text-[#A89C8E]">Confirme na paróquia: {PARISH.phone}</div>

          <div className="mt-4 flex flex-col">
            {linhasHorario.map((linha, i) => (
              <div
                key={linha.rotulo}
                className={`flex justify-between gap-4 py-3 text-[17px] ${i < linhasHorario.length - 1 ? "border-b border-[rgba(255,240,220,.08)]" : ""}`}
              >
                <span className="shrink-0">{linha.rotulo}</span>
                <span className="text-right text-[#DCD2C5]">{linha.valor}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => open(LIVE_VIDEO)}
            className="mt-[18px] min-h-[52px] w-full cursor-pointer rounded-full border border-[rgba(255,240,220,.3)] bg-[rgba(12,10,8,.4)] font-sans text-base font-semibold text-ink-warm"
          >
            Assistir a transmissão ao vivo
          </button>
          <button
            type="button"
            aria-pressed={lembrete}
            onClick={alternarLembrete}
            className="mt-[18px] min-h-[52px] w-full cursor-pointer rounded-full border-0 font-sans text-base font-semibold transition-colors duration-300"
            style={{
              background: lembrete ? "rgba(255,240,220,.12)" : "var(--tempo)",
              color: lembrete ? "#F3EDE4" : "var(--tempo-ink)",
            }}
          >
            {lembrete ? "Lembrete ativado: avisamos 10 min antes" : "Me avise 10 minutos antes"}
          </button>
        </div>
      </div>
    </section>
  );
}
