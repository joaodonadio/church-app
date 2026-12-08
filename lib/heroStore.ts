"use client";

// Estado mínimo do herói que outras partes da página precisam (nav, mini-player).
// Atualizado só quando muda, para não re-renderizar a cada quadro.
import { useSyncExternalStore } from "react";

type HeroState = { pastHero: boolean };

let state: HeroState = { pastHero: false };
const listeners = new Set<() => void>();

export function setHeroState(patch: Partial<HeroState>) {
  const next = { ...state, ...patch };
  if (next.pastHero === state.pastHero) return;
  state = next;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useHeroState(): HeroState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}
