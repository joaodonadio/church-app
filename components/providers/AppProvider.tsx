"use client";

// Estado compartilhado: player de música (prévias) e player de vídeo (diálogo).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { audio } from "@/lib/audio";
import { PLAYLISTS, trackOf, type Video } from "@/lib/content";

export const PREVIEW_SECONDS = 30;

type MusicState = {
  track: string | null;
  playing: boolean;
  elapsed: number;
  volume: number;
  playlist: string;
};

type MusicApi = MusicState & {
  /** Toca a faixa; se já for a atual e estiver tocando, pausa. */
  toggle: (key: string) => void;
  pause: () => void;
  skip: (dir: 1 | -1) => void;
  setVolume: (v: number) => void;
  setPlaylist: (id: string) => void;
};

type CinemaState = { video: Video; chapter: number; cinemaMode: boolean } | null;
type CinemaApi = {
  cinema: CinemaState;
  open: (video: Video, chapter?: number, cinemaMode?: boolean) => void;
  close: () => void;
  setChapter: (i: number) => void;
  setCinemaMode: (on: boolean) => void;
};

const MusicCtx = createContext<MusicApi | null>(null);
const CinemaCtx = createContext<CinemaApi | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [m, setM] = useState<MusicState>({ track: null, playing: false, elapsed: 0, volume: 0.7, playlist: PLAYLISTS[0].id });
  const mRef = useRef(m);
  useEffect(() => {
    mRef.current = m;
  }, [m]);

  const start = useCallback((key: string, keepElapsed: boolean) => {
    const { tr } = trackOf(key);
    if (!audio.play(tr)) return;
    setM((s) => ({ ...s, track: key, playing: true, elapsed: keepElapsed ? s.elapsed : 0 }));
  }, []);

  const pause = useCallback(() => {
    audio.pause();
    setM((s) => ({ ...s, playing: false }));
  }, []);

  const toggle = useCallback(
    (key: string) => {
      const s = mRef.current;
      if (s.track === key && s.playing) pause();
      else start(key, s.track === key);
    },
    [pause, start],
  );

  const skip = useCallback(
    (dir: 1 | -1) => {
      const { pl, i } = trackOf(mRef.current.track ?? `${PLAYLISTS[0].id}:0`);
      const j = (i + dir + pl.tracks.length) % pl.tracks.length;
      start(`${pl.id}:${j}`, false);
    },
    [start],
  );

  const setVolume = useCallback((v: number) => {
    audio.setVolume(v);
    setM((s) => ({ ...s, volume: v }));
  }, []);

  const setPlaylist = useCallback((id: string) => setM((s) => ({ ...s, playlist: id })), []);

  // Relógio da prévia: 30 s e passa para a próxima faixa
  useEffect(() => {
    if (!m.playing) return;
    const id = setInterval(() => {
      const s = mRef.current;
      if (s.elapsed + 0.5 >= PREVIEW_SECONDS) skip(1);
      else setM((x) => ({ ...x, elapsed: x.elapsed + 0.5 }));
    }, 500);
    return () => clearInterval(id);
  }, [m.playing, skip]);

  useEffect(() => () => audio.dispose(), []);

  const music = useMemo<MusicApi>(() => ({ ...m, toggle, pause, skip, setVolume, setPlaylist }), [m, toggle, pause, skip, setVolume, setPlaylist]);

  // ── Cinema ──
  const [cinema, setCinema] = useState<CinemaState>(null);
  const open = useCallback((video: Video, chapter = 0, cinemaMode = false) => setCinema({ video, chapter, cinemaMode }), []);
  const close = useCallback(() => setCinema(null), []);
  const setChapter = useCallback((i: number) => setCinema((c) => (c ? { ...c, chapter: i } : c)), []);
  const setCinemaMode = useCallback((on: boolean) => setCinema((c) => (c ? { ...c, cinemaMode: on } : c)), []);
  const cinemaApi = useMemo<CinemaApi>(() => ({ cinema, open, close, setChapter, setCinemaMode }), [cinema, open, close, setChapter, setCinemaMode]);

  return (
    <MusicCtx.Provider value={music}>
      <CinemaCtx.Provider value={cinemaApi}>{children}</CinemaCtx.Provider>
    </MusicCtx.Provider>
  );
}

export function useMusic(): MusicApi {
  const c = useContext(MusicCtx);
  if (!c) throw new Error("useMusic fora do AppProvider");
  return c;
}

export function useCinema(): CinemaApi {
  const c = useContext(CinemaCtx);
  if (!c) throw new Error("useCinema fora do AppProvider");
  return c;
}
