"use client";

// Estado compartilhado: player de música (gravações completas pelo YouTube) e player de vídeo (diálogo).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { audio, YT_STATE } from "@/lib/audio";
import { PLAYLISTS, toSeconds, trackOf, type Video } from "@/lib/content";

type MusicState = {
  track: string | null;
  playing: boolean;
  elapsed: number;
  duration: number;
  volume: number;
  playlist: string;
  /** o dono do vídeo não deixa tocar fora do YouTube */
  blocked: boolean;
};

type MusicApi = MusicState & {
  /** Toca a faixa; se já for a atual e estiver tocando, pausa. */
  toggle: (key: string) => void;
  pause: () => void;
  /** Para a música e fecha o player */
  stop: () => void;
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
  const [m, setM] = useState<MusicState>({
    track: null, playing: false, elapsed: 0, duration: 0, volume: 0.7, playlist: PLAYLISTS[0].id, blocked: false,
  });
  const mRef = useRef(m);
  useEffect(() => {
    mRef.current = m;
  }, [m]);

  const start = useCallback((key: string) => {
    const { tr } = trackOf(key);
    if (!audio.play(tr.yt)) return;
    setM((s) => ({
      ...s, track: key, playing: true, blocked: false,
      ...(s.track === key ? {} : { elapsed: 0, duration: toSeconds(tr.d) }),
    }));
  }, []);

  const pause = useCallback(() => {
    audio.pause();
    setM((s) => ({ ...s, playing: false }));
  }, []);

  const stop = useCallback(() => {
    audio.stop();
    setM((s) => ({ ...s, track: null, playing: false, elapsed: 0, blocked: false }));
  }, []);

  const toggle = useCallback(
    (key: string) => {
      const s = mRef.current;
      if (s.track === key && s.playing) pause();
      else start(key);
    },
    [pause, start],
  );

  const skip = useCallback(
    (dir: 1 | -1) => {
      const { pl, i } = trackOf(mRef.current.track ?? `${PLAYLISTS[0].id}:0`);
      const j = (i + dir + pl.tracks.length) % pl.tracks.length;
      start(`${pl.id}:${j}`);
    },
    [start],
  );

  const setVolume = useCallback((v: number) => {
    audio.setVolume(v);
    setM((s) => ({ ...s, volume: v }));
  }, []);

  const setPlaylist = useCallback((id: string) => setM((s) => ({ ...s, playlist: id })), []);

  // Eventos do player do YouTube (inclusive quando a pessoa usa os controles do próprio vídeo)
  useEffect(() => {
    audio.listener = {
      onState: (st) => {
        if (st === YT_STATE.PLAYING) setM((s) => (s.track ? { ...s, playing: true, blocked: false } : s));
        else if (st === YT_STATE.PAUSED) setM((s) => ({ ...s, playing: false }));
        else if (st === YT_STATE.ENDED) skip(1);
      },
      onError: () => setM((s) => ({ ...s, playing: false, blocked: true })),
    };
    // Prepara o player no primeiro toque/clique, para o play responder na hora (no iPhone o
    // navegador só deixa tocar som logo depois de um toque).
    const warm = () => void audio.init();
    const opts = { once: true, passive: true } as const;
    window.addEventListener("pointerdown", warm, opts);
    window.addEventListener("keydown", warm, opts);
    return () => {
      audio.listener = {};
      window.removeEventListener("pointerdown", warm);
      window.removeEventListener("keydown", warm);
    };
  }, [skip]);

  // Posição da música, enquanto toca
  useEffect(() => {
    if (!m.playing) return;
    const id = setInterval(() => {
      const { t, d } = audio.time();
      setM((x) => ({ ...x, elapsed: t, duration: d || x.duration }));
    }, 500);
    return () => clearInterval(id);
  }, [m.playing]);

  useEffect(() => () => audio.dispose(), []);

  const music = useMemo<MusicApi>(() => ({ ...m, toggle, pause, stop, skip, setVolume, setPlaylist }), [m, toggle, pause, stop, skip, setVolume, setPlaylist]);

  // ── Cinema ──
  const [cinema, setCinema] = useState<CinemaState>(null);
  const open = useCallback(
    (video: Video, chapter = 0, cinemaMode = false) => {
      if (mRef.current.playing) pause(); // dois sons ao mesmo tempo não dá
      setCinema({ video, chapter, cinemaMode });
    },
    [pause],
  );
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
