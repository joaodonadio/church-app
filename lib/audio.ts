// Player de música: toca a gravação completa pelo player oficial do YouTube (IFrame Player API).
// O player fica visível no mini-player (as regras do YouTube pedem pelo menos 200×200 px e proíbem
// tocar só o áudio escondido). Nada é baixado: o vídeo vem direto do YouTube.

type YTPlayer = {
  loadVideoById(id: string): void;
  playVideo(): void;
  pauseVideo(): void;
  stopVideo(): void;
  setVolume(v: number): void;
  getCurrentTime(): number;
  getDuration(): number;
  destroy(): void;
};
type YTNamespace = { Player: new (el: HTMLElement, opts: object) => YTPlayer };
type YTWindow = Window & { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void };

/** Estados do player do YouTube */
export const YT_STATE = { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 } as const;

type Listener = { onState?: (state: number) => void; onError?: (code: number) => void };

class MusicEngine {
  private player: YTPlayer | null = null;
  private ready = false;
  private loading: Promise<void> | null = null;
  private host: HTMLElement | null = null;
  private current: string | null = null;
  private pending: string | null = null;
  private vol = 0.7;
  private duck = 0;
  private sent = -1;
  listener: Listener = {};

  /** Onde o player fica na página (o mini-player chama isto ao montar). */
  mount(el: HTMLElement | null) {
    this.host = el;
  }

  /** Carrega a API do YouTube e cria o player (sem tocar nada). Pode ser chamado várias vezes. */
  init(): Promise<void> {
    if (this.loading) return this.loading;
    if (typeof window === "undefined" || !this.host) return Promise.resolve();
    const w = window as YTWindow;
    this.loading = new Promise<void>((resolve) => {
      const create = () => {
        const slot = document.createElement("div");
        this.host!.replaceChildren(slot);
        this.player = new w.YT!.Player(slot, {
          width: "100%",
          height: "100%",
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1, origin: location.origin },
          events: {
            onReady: () => {
              this.ready = true;
              this.applyVolume(true);
              if (this.pending) {
                const id = this.pending;
                this.pending = null;
                this.load(id);
              }
              resolve();
            },
            onStateChange: (e: { data: number }) => this.listener.onState?.(e.data),
            onError: (e: { data: number }) => this.listener.onError?.(e.data),
          },
        });
      };
      if (w.YT?.Player) return create();
      const prev = w.onYouTubeIframeAPIReady;
      w.onYouTubeIframeAPIReady = () => {
        prev?.();
        create();
      };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      document.head.appendChild(s);
    });
    return this.loading;
  }

  private load(id: string) {
    this.current = id;
    this.player!.loadVideoById(id); // começa a tocar sozinho
  }

  /** Toca o vídeo (do começo, se for outro; continua de onde parou, se for o mesmo). */
  play(id: string): boolean {
    if (typeof window === "undefined" || !this.host) return false;
    if (!this.ready) {
      this.pending = id;
      void this.init();
      return true;
    }
    if (this.current === id) this.player!.playVideo();
    else this.load(id);
    return true;
  }

  pause() {
    this.pending = null;
    if (this.ready) this.player!.pauseVideo();
  }

  stop() {
    this.pending = null;
    this.current = null;
    if (this.ready) this.player!.stopVideo();
  }

  /** 0..1 */
  setVolume(v: number) {
    this.vol = v;
    this.applyVolume();
  }

  /** Abaixa o som na comunhão (0 = normal, 1 = quase mudo). Chamado a cada quadro da história. */
  setDuck(d: number) {
    this.duck = d;
    this.applyVolume();
  }

  private applyVolume(force = false) {
    if (!this.ready) return;
    const v = Math.round(100 * this.vol * (1 - 0.88 * this.duck));
    if (!force && v === this.sent) return;
    this.sent = v;
    this.player!.setVolume(v);
  }

  /** Posição e duração em segundos */
  time(): { t: number; d: number } {
    if (!this.ready) return { t: 0, d: 0 };
    return { t: this.player!.getCurrentTime() || 0, d: this.player!.getDuration() || 0 };
  }

  dispose() {
    this.player?.destroy();
    this.player = null;
    this.ready = false;
    this.loading = null;
    this.current = null;
  }
}

export const audio = new MusicEngine();
