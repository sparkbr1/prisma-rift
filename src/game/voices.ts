import { sound } from './audio';
import { music } from './music';
import { VOICES_ON } from './release';
import { settings } from './settings';
import type { CreatureVisualId } from './types';

/** chegada = summonQuote, tecnica = skillName, elo = battleShout: a fala é sempre o texto que está na tela. */
export type VoiceMoment = 'chegada' | 'tecnica' | 'elo';

const files = import.meta.glob<string>('../assets/vozes/*.mp3', { eager: true, query: '?url', import: 'default' });
const urlOf = (id: CreatureVisualId, moment: VoiceMoment): string | undefined => files[`../assets/vozes/${id}_${moment}.mp3`];

/** Na luta, golpes e Elos saem o tempo todo: no máximo uma fala neste intervalo, somando o time inteiro. */
const BATTLE_REST_MS = 25000;
/** E a mesma frase só volta depois disto. */
const REPEAT_REST_MS = 75000;
/** Fala que demora mais que isto para baixar perdeu a hora. */
const LATEST_START_MS = 900;

const loaded = new Map<string, Promise<AudioBuffer | null>>();
const saidAt = new Map<string, number>();
let lastInBattle = -Infinity;
let playing: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
let request = 0;

function load(ctx: AudioContext, url: string): Promise<AudioBuffer | null> {
  let buffer = loaded.get(url);
  if (!buffer) {
    buffer = fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((data) => ctx.decodeAudioData(data))
      .catch(() => {
        loaded.delete(url);
        return null;
      });
    loaded.set(url, buffer);
  }
  return buffer;
}

const audible = (): boolean => VOICES_ON && settings.voices && !sound.muted;

export const hasVoice = (id: CreatureVisualId): boolean => VOICES_ON && Boolean(urlOf(id, 'chegada'));

/** Baixa antes da hora as falas de quem vai aparecer. */
export function prepareVoices(ids: readonly CreatureVisualId[], moments: readonly VoiceMoment[]): void {
  const out = audible() ? sound.output() : null;
  if (!out) return;
  for (const id of ids) for (const moment of moments) {
    const url = urlOf(id, moment);
    if (url) void load(out.ctx, url);
  }
}

export function hushVoice(): void {
  request++;
  if (!playing) return;
  const { src, gain } = playing;
  playing = null;
  gain.gain.setTargetAtTime(0, gain.context.currentTime, 0.03);
  src.stop(gain.context.currentTime + 0.15);
}

/**
 * Uma voz por vez. Fora da luta (`onDemand`: invocação e ficha do herói) ela corta a anterior e sempre sai.
 * Na luta ela espera o descanso acima, para não virar falatório.
 */
export async function speak(id: CreatureVisualId, moment: VoiceMoment, onDemand = false): Promise<void> {
  const url = urlOf(id, moment);
  const out = url && audible() ? sound.output() : null;
  if (!url || !out) return;
  const asked = performance.now();
  if (onDemand) hushVoice();
  else {
    if (playing || asked - lastInBattle < BATTLE_REST_MS || asked - (saidAt.get(url) ?? -Infinity) < REPEAT_REST_MS) return;
    lastInBattle = asked;
    saidAt.set(url, asked);
  }
  const mine = ++request;
  const buffer = await load(out.ctx, url);
  if (!buffer || mine !== request || performance.now() - asked > LATEST_START_MS || !audible()) return;
  const src = out.ctx.createBufferSource();
  const gain = out.ctx.createGain();
  src.buffer = buffer;
  gain.gain.value = 1.15;
  src.connect(gain).connect(out.node);
  const line = { src, gain };
  playing = line;
  src.onended = () => {
    gain.disconnect();
    if (playing === line) playing = null;
  };
  src.start();
  music.duck(buffer.duration);
}
