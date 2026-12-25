import { sound } from './audio';
import { chapterOfStage } from './data';
import { settings } from './settings';
import type { StageDef } from './types';

/** Música gerada na hora, sem arquivos: acordes, baixo, arpejo e percussão leve em laço. */
export type MusicTheme = 'lobby' | 'meadow' | 'crystal' | 'altar' | 'storm' | 'echo' | 'sea' | 'stars' | 'boss';

interface Score {
  bpm: number;
  /** Nota mais grave do tom, em MIDI. */
  root: number;
  /** Um acorde por compasso, em semitons a partir de `root`. */
  chords: number[][];
  /** Colcheias do compasso; o número é o índice da nota do acorde, -1 é pausa. */
  arp: number[];
  /** Melodia em colcheias, em semitons acima de `root`; null é pausa. */
  lead: (number | null)[];
  wave: OscillatorType;
  drums: 0 | 1 | 2;
}

const _ = null;
const SCORES: Record<MusicTheme, Score> = {
  lobby: {
    bpm: 84, root: 48, wave: 'sine', drums: 0,
    chords: [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]],
    arp: [0, 2, 1, 3, 2, 1, 3, 2],
    lead: [28, _, _, 31, _, _, 26, _, 24, _, _, 28, _, _, _, _, 21, _, _, 24, _, 28, _, _, 26, _, _, 23, _, _, _, _],
  },
  meadow: {
    bpm: 116, root: 50, wave: 'triangle', drums: 1,
    chords: [[0, 4, 7, 12], [7, 11, 14, 19], [9, 12, 16, 21], [5, 9, 12, 17]],
    arp: [0, 1, 2, 3, 2, 1, 2, 1],
    lead: [24, _, 28, 31, _, 28, _, 26, 23, _, 26, _, 31, _, _, _, 28, _, 24, 21, _, 24, 28, _, 29, _, 28, _, 24, _, _, _],
  },
  crystal: {
    bpm: 104, root: 45, wave: 'sine', drums: 1,
    chords: [[0, 3, 7, 10], [8, 12, 15, 19], [3, 7, 10, 14], [10, 14, 17, 21]],
    arp: [3, 2, 1, 2, 3, 1, 2, 0],
    lead: [31, _, _, 34, _, 31, _, _, 32, _, 27, _, _, _, _, _, 31, _, _, 26, _, 27, _, _, 29, _, _, _, 26, _, _, _],
  },
  altar: {
    bpm: 126, root: 45, wave: 'triangle', drums: 2,
    chords: [[0, 3, 7, 12], [1, 5, 8, 13], [0, 3, 7, 12], [10, 14, 17, 22]],
    arp: [0, 0, 2, 0, 3, 0, 2, 1],
    lead: [24, _, 25, 24, _, 19, _, _, 25, _, 29, 25, _, 24, _, _, 24, _, 27, _, 31, _, 27, _, 22, _, 26, _, 22, _, _, _],
  },
  storm: {
    bpm: 132, root: 43, wave: 'triangle', drums: 2,
    chords: [[0, 3, 7, 10], [5, 8, 12, 15], [8, 12, 15, 20], [7, 11, 14, 17]],
    arp: [0, 2, 3, 2, 0, 3, 2, 3],
    lead: [27, _, _, 24, 27, _, 31, _, 29, _, _, 27, _, 24, _, _, 32, _, 31, _, 27, _, 24, _, 26, _, _, 23, _, _, _, _],
  },
  echo: {
    bpm: 96, root: 47, wave: 'sine', drums: 1,
    chords: [[0, 3, 7, 14], [8, 12, 15, 19], [5, 8, 12, 19], [7, 10, 14, 17]],
    arp: [0, 3, 1, 2, 3, 2, 1, 3],
    lead: [26, _, _, _, 31, _, _, 27, 24, _, _, _, 27, _, _, _, 29, _, _, 31, _, _, 24, _, 26, _, _, _, 22, _, _, _],
  },
  // A cantiga de Náuria: a frase sobe e para no meio, sem ninguém para completar
  sea: {
    bpm: 108, root: 48, wave: 'sine', drums: 1,
    chords: [[0, 4, 7, 12], [9, 12, 16, 21], [5, 9, 12, 17], [7, 12, 14, 19]],
    arp: [0, 1, 2, 3, 2, 3, 2, 1],
    lead: [24, _, 28, _, 31, _, _, 33, 31, _, 28, _, 24, _, _, _, 24, _, 29, _, 33, _, _, 31, 26, _, _, _, _, _, _, _],
  },
  // A mesma cantiga no capítulo 5: agora alguém responde e a frase chega em casa
  stars: {
    bpm: 108, root: 48, wave: 'triangle', drums: 1,
    chords: [[0, 4, 7, 12], [9, 12, 16, 21], [5, 9, 12, 17], [7, 11, 14, 19]],
    arp: [0, 2, 1, 3, 2, 3, 1, 2],
    lead: [24, _, 28, _, 31, _, _, 33, 31, _, 28, _, 24, _, _, _, 24, _, 29, _, 33, _, _, 31, 26, _, 31, _, 35, _, 36, _],
  },
  boss: {
    bpm: 144, root: 40, wave: 'sawtooth', drums: 2,
    chords: [[0, 3, 7, 12], [8, 12, 15, 20], [5, 8, 12, 17], [7, 11, 14, 19]],
    arp: [0, 0, 3, 0, 2, 0, 3, 1],
    lead: [36, _, 35, 36, _, 31, _, _, 32, _, 31, 32, _, 27, _, _, 29, _, 32, _, 36, _, 32, _, 31, _, 35, _, 38, _, _, _],
  },
};

const VOLUME = 0.55;
const LOOKAHEAD = 0.28;
const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

export function themeForStage(stage: StageDef): MusicTheme {
  if (!stage.isTower && stage.id === 6) return 'storm';
  const chapter = chapterOfStage(stage.id);
  if (chapter === 3) return 'echo';
  if (chapter === 4) return 'sea';
  if (chapter === 5) return 'stars';
  if (chapter === 6) return stage.id === 29 ? 'sea' : 'storm';
  return stage.theme;
}

class MusicPlayer {
  private theme: MusicTheme | null = null;
  private bus: GainNode | null = null;
  private step = 0;
  private nextAt = 0;
  private timer = 0;
  private battleBeatMs = -1e9;
  private held = false;

  /** O som só destrava dentro de um toque. Continua ouvindo, porque uma ligação ou troca de app trava de novo. */
  public arm(): void {
    if (typeof window === 'undefined' || this.timer) return;
    const unlock = () => {
      sound.unlock();
      if (!this.timer) this.timer = window.setInterval(() => this.tick(), 90);
    };
    for (const type of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(type, unlock, { passive: true });
  }

  /** A batalha chama a cada quadro. Quando ela para de chamar, o menu volta a tocar. */
  public battle(theme: MusicTheme): void {
    this.battleBeatMs = performance.now();
    if (this.theme !== theme) this.setTheme(theme);
  }

  /** A luta acabou: o menu volta já, sem esperar o silêncio da batalha. */
  public endBattle(): void {
    this.battleBeatMs = -1e9;
  }

  /** Cala a trilha enquanto outra coisa toca, como a abertura. */
  public hold(held: boolean): void {
    this.held = held;
  }

  private setTheme(theme: MusicTheme): void {
    this.theme = theme;
    this.step = 0;
    this.nextAt = 0;
    if (this.bus) {
      // A trilha antiga some em vez de cortar.
      const old = this.bus;
      const t = old.context.currentTime;
      old.gain.cancelScheduledValues(t);
      old.gain.setTargetAtTime(0, t, 0.12);
      window.setTimeout(() => old.disconnect(), 900);
      this.bus = null;
    }
  }

  /** Baixa a trilha enquanto alguém fala. */
  duck(seconds: number): void {
    if (!this.bus) return;
    const t = this.bus.context.currentTime;
    this.bus.gain.cancelScheduledValues(t);
    this.bus.gain.setTargetAtTime(VOLUME * 0.4, t, 0.05);
    this.bus.gain.setTargetAtTime(VOLUME, t + seconds, 0.25);
  }

  private tick(): void {
    const hidden = document.hidden;
    // Com o jogo em segundo plano a batalha não avisa; ao voltar, o tema é o mesmo.
    if (hidden && this.theme !== 'lobby') this.battleBeatMs = performance.now();
    if (performance.now() - this.battleBeatMs > 2500 && this.theme !== 'lobby') this.setTheme('lobby');
    if (sound.muted || !settings.music || hidden || this.held || !this.theme) {
      if (this.bus) this.setTheme(this.theme ?? 'lobby');
      return;
    }
    const out = sound.output();
    if (!out || out.ctx.state !== 'running') return;
    const { ctx, node } = out;
    if (!this.bus) {
      this.bus = ctx.createGain();
      this.bus.gain.setValueAtTime(0, ctx.currentTime);
      this.bus.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + 0.8);
      this.bus.connect(node);
    }
    if (this.nextAt < ctx.currentTime) this.nextAt = ctx.currentTime + 0.06;
    const score = SCORES[this.theme];
    const eighth = 30 / score.bpm;
    while (this.nextAt < ctx.currentTime + LOOKAHEAD) {
      this.playStep(ctx, this.bus, score, this.step, this.nextAt, eighth);
      this.step = (this.step + 1) % 64;
      this.nextAt += eighth;
    }
  }

  private playStep(ctx: AudioContext, bus: GainNode, s: Score, step: number, at: number, eighth: number): void {
    const beat = step % 8;
    const chord = s.chords[Math.floor(step / 8) % 4];
    if (beat === 0) for (const n of chord.slice(0, 3)) this.note(ctx, bus, s.root + 12 + n, at, eighth * 7.6, 'sine', 0.07, 0.25);
    if (beat === 0 || beat === 3 || beat === 6) {
      this.note(ctx, bus, s.root - 12 + (chord[0] % 12), at, eighth * (beat === 3 ? 1.4 : 1.8), 'triangle', 0.24, 0.01);
    }
    const a = s.arp[beat];
    if (a >= 0) this.note(ctx, bus, s.root + 24 + chord[a % chord.length], at, eighth * 0.9, s.wave, s.wave === 'sawtooth' ? 0.035 : 0.075, 0.008);
    // A melodia entra na segunda volta, para o laço respirar.
    const lead = step >= 32 ? s.lead[step - 32] : null;
    if (lead !== null) this.note(ctx, bus, s.root + 12 + lead, at, eighth * 2.4, 'triangle', 0.12, 0.02);
    if (s.drums > 0 && (beat === 0 || beat === 4)) this.kick(ctx, bus, at);
    if (s.drums > 1 && beat % 2 === 1) this.note(ctx, bus, 112, at, 0.03, 'square', 0.02, 0.002);
    if (s.drums > 1 && beat === 6) this.kick(ctx, bus, at);
  }

  private note(ctx: AudioContext, bus: GainNode, midi: number, at: number, len: number, type: OscillatorType, peak: number, attack: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = hz(midi);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(peak, at + Math.min(attack, len * 0.4));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + len);
    osc.connect(gain).connect(bus);
    osc.start(at);
    osc.stop(at + len + 0.02);
  }

  private kick(ctx: AudioContext, bus: GainNode, at: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(130, at);
    osc.frequency.exponentialRampToValueAtTime(42, at + 0.12);
    gain.gain.setValueAtTime(0.34, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
    osc.connect(gain).connect(bus);
    osc.start(at);
    osc.stop(at + 0.18);
  }
}

export const music = new MusicPlayer();
music.arm();
