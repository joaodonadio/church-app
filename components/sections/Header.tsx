"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useHeroState } from "@/lib/heroStore";
import { tempoName } from "@/lib/liturgical";

const LINKS_SECOES = [
  { href: "#assista", t: "Assista" },
  { href: "#ouca", t: "Ouça" },
  { href: "#aovivo", t: "Ao vivo" },
  { href: "#como", t: "Como funciona" },
];

const LINKS_MENU = [
  { href: "#assista", t: "Assista" },
  { href: "#ouca", t: "Ouça" },
  { href: "#aovivo", t: "Ao vivo" },
  { href: "#como", t: "Como funciona" },
  { href: "#faq", t: "Perguntas" },
];

const semAssinatura = () => () => {};

// Lado do servidor (e primeira hidratação) assume desktop: false.
function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export default function Header() {
  const { pastHero } = useHeroState();
  const estreito = useMediaQuery("(max-width: 959px)");
  const medio = useMediaQuery("(max-width: 1099px)");
  const celular = useMediaQuery("(max-width: 759px)");
  // Calculado só no cliente; no servidor fica vazio.
  const nomeTempo = useSyncExternalStore<string>(semAssinatura, () => tempoName(new Date()), () => "");

  const [menuAberto, setMenuAberto] = useState(false);
  const botaoMenuRef = useRef<HTMLButtonElement>(null);
  const botaoFecharRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuAberto) return;
    botaoFecharRef.current?.focus();
    const aoApertarTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuAberto(false);
        botaoMenuRef.current?.focus();
      }
    };
    window.addEventListener("keydown", aoApertarTecla);
    return () => window.removeEventListener("keydown", aoApertarTecla);
  }, [menuAberto]);

  const fecharMenu = () => {
    setMenuAberto(false);
    botaoMenuRef.current?.focus();
  };

  return (
    <>
      <header className="pointer-events-none fixed top-3 inset-x-0 z-50 flex justify-center px-3">
        <div
          className="pointer-events-auto flex max-w-[1240px] items-center gap-[clamp(12px,2vw,28px)] rounded-full border border-[rgba(255,240,220,.12)] py-2 pr-2 pl-5 backdrop-blur-[16px] backdrop-saturate-[1.2]"
          style={{
            width: pastHero || celular ? "auto" : "100%",
            background: pastHero ? "rgba(14,11,9,.82)" : "rgba(14,11,9,.38)",
            transition: "width .6s cubic-bezier(.2,.8,.2,1), background .4s",
          }}
        >
          <a href="#historia" className="flex items-center gap-2.5 text-ink-warm">
            <span className="font-serif text-[25px] leading-none tracking-[-.01em]">Church App</span>
            <span className="max-w-[90px] text-xs leading-[1.1] text-muted" style={{ display: medio ? "none" : "inline" }}>
              versão N. Sra. de Fátima
            </span>
            <span className="sr-only">, voltar ao início</span>
          </a>

          <nav aria-label="Seções" className="items-center gap-1 text-[15px]" style={{ display: estreito ? "none" : "flex" }}>
            {LINKS_SECOES.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="inline-flex min-h-11 items-center rounded-full px-3 text-[#EDE4D6] hover:bg-[rgba(255,240,220,.08)] hover:text-white"
              >
                {l.t}
              </a>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <span
              title="Cor do tempo litúrgico"
              className="inline-flex items-center gap-2 rounded-full bg-[rgba(255,240,220,.06)] px-3 py-[7px] text-[13px] text-[#F3EDE4]"
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ background: "var(--tempo)", boxShadow: "0 0 10px var(--tempo)" }}
              />
              {nomeTempo}
            </span>
            <a
              href="#assista"
              className="min-h-11 items-center rounded-full bg-tempo px-4 py-[9px] text-sm font-semibold whitespace-nowrap text-tempo-ink"
              style={{ display: celular || pastHero ? "none" : "inline-flex" }}
            >
              Pular a história
            </a>
            <button
              ref={botaoMenuRef}
              type="button"
              aria-label="Abrir menu"
              aria-haspopup="dialog"
              aria-expanded={menuAberto}
              onClick={() => setMenuAberto(true)}
              className="min-h-11 cursor-pointer items-center rounded-full bg-[rgba(255,240,220,.1)] px-4 py-2.5 font-sans text-sm font-semibold text-[#F3EDE4]"
              style={{ display: estreito ? "inline-flex" : "none" }}
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      {menuAberto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[90] flex flex-col bg-[#0C0A08] px-6 pt-5 pb-8"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage: "url(/thumbs/full-nave-missa.webp)",
              backgroundPosition: "50% 40%",
              backgroundSize: "cover",
              filter: "brightness(.35) blur(2px)",
            }}
          />
          <div className="relative flex items-center justify-between">
            <span className="font-serif text-[26px]">Church App</span>
            <button
              ref={botaoFecharRef}
              type="button"
              aria-label="Fechar menu"
              onClick={fecharMenu}
              className="min-h-11 cursor-pointer rounded-full bg-[rgba(255,240,220,.12)] px-4 py-2.5 font-sans text-sm font-semibold text-[#F3EDE4]"
            >
              Fechar
            </button>
          </div>
          <nav aria-label="Menu principal" className="relative mt-auto flex flex-col gap-1.5">
            {LINKS_MENU.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={fecharMenu}
                className="font-serif text-[56px] leading-[1.05] text-[#F7F1E8]"
              >
                {l.t}
              </a>
            ))}
          </nav>
          <p className="relative mt-7 mb-0 text-sm text-[#BDB2A4]">Projeto de demonstração, sem vínculo oficial com a paróquia.</p>
        </div>
      )}
    </>
  );
}
