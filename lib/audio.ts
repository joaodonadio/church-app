// Prévias de 30 s geradas com Web Audio: acordes (seno + triângulo) com reverb de
// convolução e passa-baixa. "Ducking": a música abaixa 88% durante a comunhão.
import { PROGRESSIONS, type Track } from "./content";

const midiHz = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

class AudioEngine {
  private ac: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private volume = 0.7;
  private duck = 0;
  private playing = false;

  private ensure(): boolean {
    if (this.ac) return true;
    if (typeof window === "undefined") return false;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;
    const ac = (this.ac = new AC());
    this.master = ac.createGain();
    this.master.gain.value = 0;
    const comp = ac.createDynamicsCompressor();
    this.master.connect(comp);
    comp.connect(ac.destination);
    // Resposta de impulso sintética (ruído com decaimento) → reverb de igreja
    const len = (ac.sampleRate * 3.4) | 0;
    const buf = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
    }
    const conv = ac.createConvolver();
    conv.buffer = buf;
    const wet = ac.createGain();
    wet.gain.value = 0.7;
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1900;
    this.bus = ac.createGain();
    this.bus.connect(lp);
    lp.connect(this.master);
    lp.connect(conv);
    conv.connect(wet);
    wet.connect(this.master);
    return true;
  }

  private chord(notes: number[]) {
    const ac = this.ac!, t = ac.currentTime, g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.12, t + 1.2);
    g.gain.setTargetAtTime(0, t + 3.4, 1.2);
    g.connect(this.bus!);
    notes.forEach((n, i) =>
      ([["sine", 1, 0.7], ["triangle", 1.004, 0.25]] as const).forEach(([type, detune, level]) => {
        const o = ac.createOscillator(), og = ac.createGain();
        o.type = type;
        o.frequency.value = midiHz(n) * detune;
        og.gain.value = level / (1 + i * 0.4);
        o.connect(og);
        og.connect(g);
        o.start(t);
        o.stop(t + 9);
      }),
    );
    // "sino" agudo
    const o = ac.createOscillator(), bg = ac.createGain();
    o.type = "sine";
    o.frequency.value = midiHz(notes[notes.length - 1] + 12);
    bg.gain.setValueAtTime(0, t + 0.4);
    bg.gain.linearRampToValueAtTime(0.05, t + 0.45);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 3);
    o.connect(bg);
    bg.connect(this.bus!);
    o.start(t + 0.4);
    o.stop(t + 3.2);
  }

  private applyGain() {
    if (!this.ac || !this.master) return;
    const target = this.playing ? this.volume * (1 - 0.88 * this.duck) * 0.9 : 0;
    this.master.gain.setTargetAtTime(target, this.ac.currentTime, 0.25);
  }

  /** Começa a tocar a prévia da faixa. Retorna false se o navegador não tiver Web Audio. */
  play(track: Track): boolean {
    if (!this.ensure()) return false;
    void this.ac!.resume();
    if (this.timer) clearInterval(this.timer);
    const prog = PROGRESSIONS[track.g] ?? PROGRESSIONS[0];
    const base = 55 + track.k;
    let n = 0;
    const step = () => {
      this.chord(prog[n % prog.length].map((x) => x + base));
      n++;
    };
    step();
    this.timer = setInterval(step, 3600);
    this.playing = true;
    this.applyGain();
    return true;
  }

  pause() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.playing = false;
    this.applyGain();
  }

  setVolume(v: number) {
    this.volume = v;
    this.applyGain();
  }

  /** 0 = normal, 1 = abaixa 88% (comunhão). Chamado pelo herói a cada quadro. */
  setDuck(d: number) {
    if (Math.abs(d - this.duck) < 0.005) return;
    this.duck = d;
    this.applyGain();
  }

  dispose() {
    this.pause();
    void this.ac?.close();
    this.ac = null;
  }
}

export const audio = new AudioEngine();
