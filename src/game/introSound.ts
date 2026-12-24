import { sound } from './audio';
import { music } from './music';
import { settings } from './settings';

/** Trilha da abertura de 12 s, gerada na hora e presa aos tempos de art/abertura/ROTEIRO.md. */
export const INTRO_SECONDS = 12;

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

/**
 * Agenda tudo em `out` a partir de `t0`. Separada de quem toca, para também poder ser gravada em arquivo.
 */
export function scoreIntro(ctx: BaseAudioContext, out: AudioNode, t0: number): void {
  /** Quem entra com o vídeo já andando não pode agendar antes do zero. */
  const T = (at: number) => Math.max(0, t0 + at);
  const length = ctx.sampleRate * 4;
  const hiss = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = hiss.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

  /** Volume que sobe em `rise` segundos e some até o fim. */
  const swell = (at: number, len: number, peak: number, rise: number, pan = 0, panEnd = pan) => {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, T(at));
    gain.gain.linearRampToValueAtTime(peak, T(at + rise));
    // Golpe morre rápido; vento, água e respiro descem por igual
    if (rise < 0.1) gain.gain.exponentialRampToValueAtTime(0.0001, T(at + len));
    else gain.gain.linearRampToValueAtTime(0, T(at + len));
    if (pan === 0 && panEnd === 0) gain.connect(out);
    else {
      const side = ctx.createStereoPanner();
      side.pan.setValueAtTime(pan, T(at));
      side.pan.linearRampToValueAtTime(panEnd, T(at + len));
      gain.connect(side).connect(out);
    }
    return gain;
  };
  const tone = (at: number, len: number, from: number, to: number, type: OscillatorType, peak: number, rise = 0.01, pan = 0) => {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from, T(at));
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, T(at + len));
    osc.connect(swell(at, len, peak, rise, pan));
    osc.start(T(at));
    osc.stop(T(at + len + 0.05));
  };
  const air = (at: number, len: number, type: BiquadFilterType, from: number, to: number, peak: number, rise: number, pan = 0, panEnd = pan) => {
    const src = ctx.createBufferSource();
    src.buffer = hiss;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(from, T(at));
    filter.frequency.exponentialRampToValueAtTime(to, T(at + len));
    src.connect(filter).connect(swell(at, len, peak, rise, pan, panEnd));
    src.start(T(at));
    src.stop(T(at + len + 0.05));
  };
  const bell = (at: number, midi: number, peak: number, pan = 0) => {
    tone(at, 1.6, hz(midi), hz(midi), 'sine', peak, 0.006, pan);
    tone(at, 0.7, hz(midi + 12), hz(midi + 12), 'triangle', peak * 0.3, 0.004, pan);
  };

  // 1 · Vidro sob tensão, até estalar
  tone(0, 1.5, hz(36), hz(36), 'sine', 0.16, 0.6);
  for (const [i, detune] of [0, 7, 15].entries()) tone(0.1 + i * 0.12, 1.15 - i * 0.12, 1760 + detune, 2093 + detune, 'sine', 0.022, 0.8);
  air(1.22, 0.16, 'highpass', 5200, 3200, 0.2, 0.004);
  for (const [i, f] of [3136, 2637, 3951].entries()) tone(1.24 + i * 0.05, 0.5, f, f * 0.98, 'sine', 0.05, 0.004, i - 1 ? 0.4 : -0.4);

  // 2 · Respiração surpresa e o tecido do cachecol
  air(1.55, 0.6, 'bandpass', 900, 2400, 0.13, 0.34);
  air(2.3, 0.35, 'bandpass', 700, 1500, 0.1, 0.14, -0.4, 0.1);
  air(2.7, 0.5, 'bandpass', 500, 1800, 0.13, 0.36, -0.2, 0.5);

  // 3 · Um trovão abafado, de cauda curta
  air(3.2, 1.7, 'lowpass', 900, 90, 0.5, 0.03);
  tone(3.2, 1.2, 88, 32, 'sine', 0.42, 0.01);
  air(3.35, 1.75, 'lowpass', 320, 140, 0.42, 0.25, 0.2, -0.3);

  // 4 · A água corre da esquerda para a direita
  air(4.9, 2.3, 'bandpass', 480, 1900, 0.24, 0.9, -0.85, 0.85);
  air(5, 2.1, 'bandpass', 1400, 3200, 0.09, 0.8, -0.85, 0.85);

  // 5 e 6 · Vento na grama com água ao longe; o vento diminui até o silêncio
  air(6.8, 5, 'bandpass', 420, 300, 0.24, 1.6, -0.4, 0.4);
  air(7, 2.9, 'bandpass', 1700, 2300, 0.05, 1.1, 0.5, 0.2);

  // Música escolhida pelo dono: tambores do Raijin, harpa com a água e a cantiga no amanhecer
  bell(1.75, 76, 0.1, -0.2);
  bell(2.35, 79, 0.1, 0.2);
  for (let i = 0; i < 6; i++) {
    const at = 3.5 + i * 0.22;
    tone(at, 0.3, 150 + i * 9, 58, 'sine', 0.26 + i * 0.03, 0.005, -0.5 + i * 0.2);
    air(at, 0.09, 'bandpass', 1500, 700, 0.09, 0.003, -0.5 + i * 0.2);
  }
  for (const [i, midi] of [60, 64, 67, 72, 76, 79, 84].entries()) bell(5.05 + i * 0.24, midi, 0.075, -0.6 + i * 0.2);
  for (const [midi, pan] of [[48, 0], [55, -0.3], [60, 0.3], [64, -0.2], [67, 0.2]]) tone(6.9, 3.6, hz(midi), hz(midi), 'triangle', 0.062, 1.4, pan);
  for (const [at, midi] of [[7.2, 72], [7.65, 76], [8.1, 79], [8.75, 81], [9.2, 79]]) bell(at, midi, 0.12);
  tone(9.8, 0.7, 98, 41, 'sine', 0.3, 0.01);
  for (const [midi, pan] of [[36, 0], [55, -0.35], [64, 0.35], [67, -0.15], [72, 0.15]]) tone(9.8, 2.15, hz(midi), hz(midi), 'triangle', 0.085, 0.03, pan);
  bell(9.8, 84, 0.12);
  bell(9.98, 91, 0.07, 0.3);
}

/**
 * Toca a partir de `from` segundos do vídeo, só se o som já estiver liberado por um toque. Devolve a função que cala na hora.
 * A música do menu espera a abertura acabar.
 */
export function playIntroSound(from = 0): () => void {
  const out = settings.effects ? sound.output() : null;
  if (!out || out.ctx.state !== 'running' || from > 1) return () => {};
  const bus = out.ctx.createGain();
  bus.connect(out.node);
  music.hold(true);
  scoreIntro(out.ctx, bus, out.ctx.currentTime + 0.03 - from);
  let timer = 0;
  const stop = () => {
    if (!timer) return;
    window.clearTimeout(timer);
    timer = 0;
    music.hold(false);
    bus.gain.setTargetAtTime(0, out.ctx.currentTime, 0.06);
    window.setTimeout(() => bus.disconnect(), 400);
  };
  timer = window.setTimeout(stop, (INTRO_SECONDS - from) * 1000);
  return stop;
}
