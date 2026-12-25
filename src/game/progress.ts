import { CHAPTER6_ON, CHAPTER7_ON, CHAPTER8_ON, CHAPTER9_ON, CHAPTER10_ON, EXPANSION, SEASON_START } from './release';
import { CHAPTERS, CREATURES, MAXED_DUPLICATE_ESSENCE, RELIC_LIST, STAGES } from './data';
import type { BattleEndSummary } from './engine';
import type { CreatureVisualId, ProgressState, SaveState } from './types';

/**
 * Estrelas das fases, Jornada do Invocador e Passe da Maré (ver PASSE.md).
 *
 * `enabled` só vira verdadeiro depois que o dono publicar firestore.v2.rules: as regras atuais
 * recusam o campo `progress`. `seasonStart` é o dia local em que a temporada começa.
 */
export const progressConfig: { enabled: boolean; season: number; seasonStart: string | null } = {
  enabled: EXPANSION,
  season: 1,
  seasonStart: SEASON_START,
};

export const emptyProgress = (): ProgressState => ({ stars: {}, journey: [], season: progressConfig.season, done: [], counts: {}, claimed: [] });

// --- Estrelas ---

type Counter = 'win' | 'combo' | 'dodge' | 'skill' | 'orb' | 'guardian' | 'tower' | 'safe' | 'boss';

export interface StageChallenge {
  counter: 'combo' | 'dodge' | 'orb' | 'guardian';
  goal: number;
}

const CHALLENGE_TEXT: Record<StageChallenge['counter'], (n: number) => string> = {
  combo: (n) => `Ligue ${n} Elos`,
  dodge: (n) => `Faça ${n} esquivas`,
  orb: (n) => `Pegue ${n} orbes`,
  guardian: (n) => `Chame o Guardião ${n === 1 ? 'uma vez' : `${n} vezes`}`,
};

/** Desafio da terceira estrela. */
export const STAGE_CHALLENGES: Record<number, StageChallenge> = {
  1: { counter: 'dodge', goal: 2 },
  10: { counter: 'combo', goal: 6 },
  2: { counter: 'combo', goal: 8 },
  11: { counter: 'guardian', goal: 2 },
  3: { counter: 'guardian', goal: 3 },
  4: { counter: 'combo', goal: 14 },
  12: { counter: 'orb', goal: 4 },
  5: { counter: 'dodge', goal: 10 },
  13: { counter: 'orb', goal: 8 },
  6: { counter: 'dodge', goal: 10 },
  7: { counter: 'orb', goal: 6 },
  14: { counter: 'combo', goal: 11 },
  8: { counter: 'guardian', goal: 5 },
  15: { counter: 'dodge', goal: 6 },
  9: { counter: 'combo', goal: 15 },
  16: { counter: 'combo', goal: 12 },
  17: { counter: 'orb', goal: 4 },
  18: { counter: 'combo', goal: 20 },
  19: { counter: 'dodge', goal: 5 },
  20: { counter: 'guardian', goal: 6 },
};

if (EXPANSION) {
  Object.assign(STAGE_CHALLENGES, {
    21: { counter: 'combo', goal: 12 },
    22: { counter: 'orb', goal: 5 },
    23: { counter: 'guardian', goal: 3 },
    24: { counter: 'dodge', goal: 5 },
    25: { counter: 'combo', goal: 15 },
  } satisfies Record<number, StageChallenge>);
}

if (EXPANSION && CHAPTER6_ON) {
  Object.assign(STAGE_CHALLENGES, {
    26: { counter: 'orb', goal: 6 },
    27: { counter: 'dodge', goal: 5 },
    28: { counter: 'guardian', goal: 3 },
    29: { counter: 'combo', goal: 14 },
    30: { counter: 'combo', goal: 15 },
  } satisfies Record<number, StageChallenge>);
}

if (EXPANSION && CHAPTER6_ON && CHAPTER7_ON) {
  Object.assign(STAGE_CHALLENGES, {
    31: { counter: 'orb', goal: 6 },
    32: { counter: 'dodge', goal: 6 },
    33: { counter: 'combo', goal: 14 },
    34: { counter: 'guardian', goal: 4 },
    35: { counter: 'combo', goal: 15 },
  } satisfies Record<number, StageChallenge>);
}

if (EXPANSION && CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON) {
  Object.assign(STAGE_CHALLENGES, {
    36: { counter: 'dodge', goal: 6 },
    37: { counter: 'orb', goal: 6 },
    38: { counter: 'combo', goal: 14 },
    39: { counter: 'guardian', goal: 4 },
    40: { counter: 'combo', goal: 16 },
  } satisfies Record<number, StageChallenge>);
}

if (EXPANSION && CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON && CHAPTER9_ON) {
  Object.assign(STAGE_CHALLENGES, {
    41: { counter: 'orb', goal: 6 },
    42: { counter: 'guardian', goal: 4 },
    43: { counter: 'dodge', goal: 7 },
    44: { counter: 'combo', goal: 15 },
    45: { counter: 'dodge', goal: 8 },
  } satisfies Record<number, StageChallenge>);
}

if (EXPANSION && CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON && CHAPTER9_ON && CHAPTER10_ON) {
  Object.assign(STAGE_CHALLENGES, {
    46: { counter: 'orb', goal: 6 },
    47: { counter: 'combo', goal: 15 },
    48: { counter: 'dodge', goal: 8 },
    49: { counter: 'guardian', goal: 4 },
    50: { counter: 'combo', goal: 16 },
  } satisfies Record<number, StageChallenge>);
}

export const challengeText = (stageId: number): string => {
  const c = STAGE_CHALLENGES[stageId];
  return c ? CHALLENGE_TEXT[c.counter](c.goal) : '';
};

/** 1 venceu, 2 ninguém caiu, 4 desafio. */
export const STAR_WIN = 1;
export const STAR_SAFE = 2;
export const STAR_CHALLENGE = 4;

const battleCount = (s: BattleEndSummary, counter: Counter): number => {
  switch (counter) {
    case 'win': return s.victory ? 1 : 0;
    case 'combo': return s.combosUsed;
    case 'dodge': return s.perfectDodges;
    case 'skill': return s.skillsUsed;
    case 'orb': return s.orbsCollected;
    case 'guardian': return s.overSummons;
    case 'tower': return s.victory && s.stage.isTower ? 1 : 0;
    case 'safe': return s.victory && s.aliveCount === s.totalSquad ? 1 : 0;
    case 'boss': return s.victory && s.stage.waves.some((w) => w.some((e) => e.isBoss || e.isCaptain)) ? 1 : 0;
  }
};

/** Estrelas de uma luta. Só vitória dá estrela. */
export function starsOfBattle(s: BattleEndSummary): number {
  if (!s.victory || s.stage.isTower) return 0;
  const c = STAGE_CHALLENGES[s.stage.id];
  return STAR_WIN | (battleCount(s, 'safe') ? STAR_SAFE : 0) | (c && battleCount(s, c.counter) >= c.goal ? STAR_CHALLENGE : 0);
}

/** Quem venceu a fase antes das estrelas existirem já tem a primeira. */
export const stageStars = (save: SaveState, stageId: number): number =>
  save.clearedStages.includes(stageId) ? STAR_WIN | (save.progress?.stars[stageId] ?? 0) : 0;

export const countStars = (bits: number): number => (bits & 1) + ((bits >> 1) & 1) + ((bits >> 2) & 1);

export const totalStars = (save: SaveState): number => STAGES.reduce((n, s) => n + countStars(stageStars(save, s.id)), 0);

export const chapterStars = (save: SaveState, chapterId: number): number =>
  (CHAPTERS.find((c) => c.id === chapterId)?.stageIds ?? []).reduce((n, id) => n + countStars(stageStars(save, id)), 0);

// --- Prêmios ---

export interface Reward {
  crystals?: number;
  essence?: number;
  relic?: string;
  /** Itens da Mochila para o Despertar (id -> quantidade). */
  items?: Record<string, number>;
  /** O jogador escolhe uma criatura desta raridade. */
  chooseRarity?: 4;
}

/** Jornada do Invocador: permanente e grátis, um prêmio a cada 5 estrelas. */
export const JOURNEY: { stars: number; reward: Reward }[] = [
  { stars: 5, reward: { crystals: 160 } },
  { stars: 10, reward: { essence: 300 } },
  { stars: 15, reward: { crystals: 160, relic: 'topaz_breaker' } },
  { stars: 20, reward: { crystals: 240 } },
  { stars: 25, reward: { essence: 500 } },
  { stars: 30, reward: { crystals: 320 } },
  { stars: 35, reward: { essence: 600, relic: 'diamond_titan' } },
  { stars: 40, reward: { crystals: 320 } },
  { stars: 45, reward: { chooseRarity: 4 } },
  { stars: 50, reward: { crystals: 320 } },
  { stars: 55, reward: { essence: 900 } },
  { stars: 60, reward: { crystals: 480 } },
  // Daqui em diante, Essência e Núcleos: o fim de cada capítulo ajuda a despertar quem o jogador já tem.
  ...(EXPANSION ? [65, 70, 75].map(stars => ({ stars, reward: { essence: 900, ...(stars === 75 ? { items: { nucleo: 2 } } : {}) } })) : []),
  ...(EXPANSION && CHAPTER6_ON ? [80, 85, 90].map(stars => ({ stars, reward: { essence: 1000, ...(stars === 90 ? { items: { nucleo: 2 } } : {}) } })) : []),
  ...(EXPANSION && CHAPTER6_ON && CHAPTER7_ON ? [95, 100, 105].map(stars => ({ stars, reward: { essence: 1100, ...(stars === 105 ? { items: { nucleo: 2 } } : {}) } })) : []),
  ...(EXPANSION && CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON ? [110, 115, 120].map(stars => ({ stars, reward: { essence: 1200, ...(stars === 120 ? { items: { nucleo: 3 } } : {}) } })) : []),
  ...(EXPANSION && CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON && CHAPTER9_ON ? [125, 130, 135].map(stars => ({ stars, reward: { essence: 1300, ...(stars === 135 ? { items: { nucleo: 3 } } : {}) } })) : []),
  ...(EXPANSION && CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON && CHAPTER9_ON && CHAPTER10_ON ? [140, 145, 150].map(stars => ({ stars, reward: stars === 150 ? { chooseRarity: 4 as const, items: { nucleo: 5 } } : { essence: 1400 } })) : []),
];

export const PASS_LEVELS = 40;
export const PASS_LEVEL_POINTS = 1000;
/** Depois do 40, cada nível de pontos rende um bônus fixo. As missões chegam a 52. */
export const PASS_MAX_CLAIM = 52;
export const PASS_DAYS = 42;

export const PASS_BONUS_ESSENCE = 150;

/** Materiais do Despertar na trilha grátis: 15 lascas de cada elemento e 8 Núcleos. */
const PASS_ITEMS: Record<number, Record<string, number>> = {
  3: { lasca_chama: 15 }, 8: { nucleo: 1 }, 11: { lasca_mare: 15 }, 17: { nucleo: 1 }, 19: { lasca_brisa: 15 },
  23: { nucleo: 2 }, 27: { lasca_faisca: 15 }, 31: { nucleo: 2 }, 36: { lasca_eter: 15 }, 38: { nucleo: 2 },
};

/** Trilha grátis: prêmio em todo nível, 1.600 cristais no total. */
export function passFreeReward(level: number): Reward {
  if (level > PASS_LEVELS) return { essence: PASS_BONUS_ESSENCE };
  if (level % 5 === 0) return { crystals: 200 };
  if (level === 13) return { relic: 'emerald_vital' };
  if (level === 33) return { relic: 'amethyst_tactic' };
  return { essence: 100 + level * 5, ...(PASS_ITEMS[level] ? { items: PASS_ITEMS[level] } : {}) };
}

function grant(save: SaveState, reward: Reward, choice?: CreatureVisualId): void {
  save.crystals = Math.min(9999999, save.crystals + (reward.crystals ?? 0));
  save.essence = Math.min(9999999, save.essence + (reward.essence ?? 0));
  if (reward.relic) save.relics[reward.relic] = (save.relics[reward.relic] ?? 0) + 1;
  for (const [id, n] of Object.entries(reward.items ?? {})) (save.bag ??= {})[id] = Math.min(9999, (save.bag[id] ?? 0) + n);
  if (reward.chooseRarity && choice) {
    const own = save.owned[choice];
    if (!own) save.owned[choice] = { id: choice, stars: 0, level: 1 };
    else if (own.stars < 5) own.stars += 1;
    else save.essence = Math.min(9999999, save.essence + MAXED_DUPLICATE_ESSENCE[reward.chooseRarity]);
  }
}

/**
 * Na tela, use sempre `claimReward` (firebase.ts), que resgata dentro da conta: chamar direto no save
 * de quem está logado deixaria dois aparelhos gastarem o mesmo prêmio.
 * Verdadeiro se o prêmio foi entregue. Com escolha, falta `choice` válida não gasta o prêmio. */
export function claimJourney(save: SaveState, stars: number, choice?: CreatureVisualId): boolean {
  const step = JOURNEY.find((j) => j.stars === stars);
  const p = save.progress;
  if (!progressConfig.enabled || !p || !step || p.journey.includes(stars) || totalStars(save) < stars) return false;
  if (step.reward.chooseRarity && (!choice || CREATURES[choice]?.rarity !== step.reward.chooseRarity)) return false;
  p.journey.push(stars);
  grant(save, step.reward, choice);
  return true;
}

// --- Passe ---

export interface PassMission {
  key: string;
  kind: 'daily' | 'weekly' | 'season';
  counter: Counter;
  goal: number;
  points: number;
  count: number;
  done: boolean;
  /** Só nas diárias: dias que ainda faltam para sair da lista, contando hoje. */
  daysLeft?: number;
}

type Template = [Counter, number];

const DAILY: Template[][] = [
  [['win', 3], ['combo', 10], ['dodge', 6]],
  [['win', 3], ['skill', 30], ['orb', 6]],
  [['win', 3], ['combo', 10], ['guardian', 3]],
  [['win', 3], ['dodge', 6], ['safe', 1]],
];
const WEEKLY: Template[] = [
  ['win', 12], ['combo', 45], ['dodge', 25], ['skill', 120], ['orb', 25], ['guardian', 10], ['safe', 5], ['boss', 8],
];
const SEASON: Template[] = [
  ['win', 40], ['combo', 160], ['dodge', 90], ['guardian', 35], ['tower', 8], ['boss', 25],
];
const DAILY_STACK = 3;

const dayNumber = (d: Date): number => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);

/** Dia da temporada, de 0 a 41, ou null fora dela. */
export function passDay(now: Date = new Date()): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(progressConfig.seasonStart ?? '');
  if (!progressConfig.enabled || !m) return null;
  const day = dayNumber(now) - Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000);
  return day >= 0 && day < PASS_DAYS ? day : null;
}

/** A conta já está numa temporada mais nova que este jogo: o passe fica parado até atualizar. */
export const passOutdated = (save: SaveState): boolean => (save.progress?.season ?? 0) > progressConfig.season;

/** Missões abertas. As diárias juntam até 3 dias; as semanais ficam até o fim da temporada. */
export function passMissions(save: SaveState, now: Date = new Date()): PassMission[] {
  const today = passDay(now);
  const p = save.progress;
  if (today === null || !p || passOutdated(save)) return [];
  const mission = (key: string, kind: PassMission['kind'], [counter, goal]: Template, points: number, daysLeft?: number): PassMission => {
    const done = p.done.includes(key);
    return { key, kind, counter, goal, points, count: done ? goal : Math.min(goal, p.counts[key] ?? 0), done, daysLeft };
  };
  const out: PassMission[] = [];
  for (let d = Math.max(0, today - DAILY_STACK + 1); d <= today; d++) {
    DAILY[d % DAILY.length].forEach((t, i) => out.push(mission(`d${d}.${i}`, 'daily', t, 200, DAILY_STACK - (today - d))));
  }
  for (let w = 0; w <= Math.floor(today / 7); w++) WEEKLY.forEach((t, i) => out.push(mission(`w${w}.${i}`, 'weekly', t, 500)));
  SEASON.forEach((t, i) => out.push(mission(`s${i}`, 'season', t, 500)));
  return out;
}

const MISSION_KEY = /^(?:d(\d|[1-3]\d|4[01])\.[0-2]|w[0-5]\.[0-7]|s[0-5])$/;
/** O limite das regras do Firestore para `counts`. */
const MAX_COUNTS = 80;
const dailyDay = (key: string): number => (key[0] === 'd' ? parseInt(key.slice(1), 10) : -1);

function missionGoal(key: string): number {
  const [a, b] = key.slice(1).split('.').map(Number);
  return (key[0] === 'd' ? DAILY[a % DAILY.length][b] : key[0] === 'w' ? WEEKLY[b] : SEASON[a])[1];
}

/** Fecha missões que chegaram à meta ao juntar dois aparelhos e larga as diárias mais velhas acima do limite. */
function settleCounts(p: ProgressState): void {
  for (const [k, n] of Object.entries(p.counts)) {
    if (p.season !== progressConfig.season || n < missionGoal(k)) continue;
    if (!p.done.includes(k)) p.done.push(k);
    delete p.counts[k];
  }
  const extra = Object.keys(p.counts).length - MAX_COUNTS;
  if (extra <= 0) return;
  const daily = Object.keys(p.counts).filter((k) => dailyDay(k) >= 0).sort((a, b) => dailyDay(a) - dailyDay(b));
  for (const k of daily.slice(0, extra)) delete p.counts[k];
}

const missionPoints = (key: string): number => (key[0] === 'd' ? 200 : 500);

/** Os pontos saem das missões feitas, e não de um total guardado: dois aparelhos nunca somam a mesma missão. */
export const passPoints = (save: SaveState): number => (save.progress?.done ?? []).reduce((n, k) => n + missionPoints(k), 0);
/** Níveis com prêmio liberado, contando os bônus depois do 40. */
export const passClaimable = (save: SaveState): number => Math.min(PASS_MAX_CLAIM, Math.floor(passPoints(save) / PASS_LEVEL_POINTS));
export const passLevel = (save: SaveState): number => Math.min(PASS_LEVELS, Math.floor(passPoints(save) / PASS_LEVEL_POINTS));

export function claimPassLevel(save: SaveState, level: number): boolean {
  const p = save.progress;
  if (!progressConfig.enabled || !p || passOutdated(save) || !Number.isInteger(level) || level < 1 || level > passClaimable(save) || p.claimed.includes(level)) return false;
  p.claimed.push(level);
  grant(save, passFreeReward(level));
  return true;
}

/** Soma uma luta às missões: em cada tipo, primeiro a mais antiga; o que sobra passa para a seguinte. */
function countMissions(save: SaveState, summary: BattleEndSummary, now: Date): void {
  const p = save.progress;
  if (!p) return;
  const today = passDay(now);
  // Diária vencida não volta. A folga de um dia é para fusos diferentes.
  for (const k of Object.keys(p.counts)) {
    const d = dailyDay(k);
    if (today !== null && !passOutdated(save) && d >= 0 && (d <= today - DAILY_STACK || d > today + 1)) delete p.counts[k];
  }
  const left = new Map<string, number>();
  for (const m of passMissions(save, now)) {
    if (m.done) continue;
    const pool = `${m.kind}:${m.counter}`;
    const have = left.get(pool) ?? battleCount(summary, m.counter);
    const used = Math.min(have, m.goal - m.count);
    left.set(pool, have - used);
    if (used <= 0) continue;
    if (m.count + used >= m.goal) {
      p.done.push(m.key);
      delete p.counts[m.key];
    } else p.counts[m.key] = m.count + used;
  }
}

/** Chamado pelo motor ao fim de cada luta. Devolve as estrelas que são novas. */
export function recordBattle(save: SaveState, summary: BattleEndSummary, now: Date = new Date()): number {
  if (!progressConfig.enabled) return 0;
  save.progress ??= emptyProgress();
  const p = save.progress;
  countMissions(save, summary, now);
  const id = summary.stage.id;
  const got = starsOfBattle(summary);
  // A primeira estrela vem de clearedStages, que o motor já atualizou.
  const before = summary.firstClear ? 0 : stageStars(save, id);
  const extra = (p.stars[id] ?? 0) | (got & (STAR_SAFE | STAR_CHALLENGE));
  if (extra) p.stars[id] = extra;
  return got & ~before;
}

// --- Salvamento ---

/** Limpa o campo vindo do aparelho ou da conta. Undefined enquanto o recurso estiver desligado. */
export function sanitizeProgress(raw: unknown): ProgressState | undefined {
  if (!progressConfig.enabled) return undefined;
  const out = emptyProgress();
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as Record<string, unknown>;
  const entries = (v: unknown): [string, unknown][] => (v && typeof v === 'object' && !Array.isArray(v) ? Object.entries(v) : []);
  const list = (v: unknown): unknown[] => (Array.isArray(v) ? [...new Set(v)] : []);
  for (const [id, bits] of entries(r.stars)) {
    const b = Number(bits) & (STAR_SAFE | STAR_CHALLENGE);
    if (STAGE_CHALLENGES[Number(id)] && b) out.stars[id] = b;
  }
  out.journey = list(r.journey).filter((n): n is number => JOURNEY.some((j) => j.stars === n));
  // Temporada nova começa do zero. Se a conta já está numa mais nova que este jogo, ela fica como está.
  const season = Number.isInteger(r.season) && (r.season as number) <= 999 ? (r.season as number) : 0;
  if (season < progressConfig.season) return out;
  out.season = season;
  out.done = list(r.done).filter((k): k is string => typeof k === 'string' && MISSION_KEY.test(k));
  for (const [k, n] of entries(r.counts)) {
    const c = Math.floor(Number(n));
    if (MISSION_KEY.test(k) && !out.done.includes(k) && c > 0) out.counts[k] = Math.min(c, 999);
  }
  out.claimed = list(r.claimed).filter((n): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= PASS_MAX_CLAIM);
  settleCounts(out);
  return out;
}

/** O jogador trocou o progresso da conta pelo do aparelho. O que o aparelho nem conhecia não se perde. */
export function replaceProgress(mine: ProgressState | undefined, remote: ProgressState | undefined): ProgressState | undefined {
  if (!mine || !remote) return mine ?? remote;
  const untouched = !mine.journey.length && !mine.done.length && !mine.claimed.length && !Object.keys(mine.stars).length && !Object.keys(mine.counts).length;
  if (untouched) return remote;
  return remote.season > mine.season ? { ...remote, stars: mine.stars, journey: mine.journey } : mine;
}

/** Junta dois aparelhos. `refund` é o que os dois resgataram ao mesmo tempo e só vale uma vez. */
export function mergeProgress(
  base: ProgressState | undefined,
  mine: ProgressState | undefined,
  remote: ProgressState | undefined
): { progress: ProgressState | undefined; refund: { crystals: number; essence: number; relics: Record<string, number>; items: Record<string, number> } } {
  const refund = { crystals: 0, essence: 0, relics: {} as Record<string, number>, items: {} as Record<string, number> };
  if (!mine || !remote) return { progress: mine ?? remote, refund };
  const from = base ?? emptyProgress();
  const union = <T>(a: T[], b: T[]): T[] => [...new Set([...a, ...b])];
  const out: ProgressState = { ...emptyProgress(), season: Math.max(mine.season, remote.season) };
  // Só o passe da temporada mais nova conta.
  const pass = (p: ProgressState): Pick<ProgressState, 'done' | 'counts' | 'claimed'> => (p.season === out.season ? p : { done: [], counts: {}, claimed: [] });
  const [oldPass, minePass, remotePass] = [pass(from), pass(mine), pass(remote)];
  for (const id of union(Object.keys(remote.stars), Object.keys(mine.stars))) out.stars[id] = (remote.stars[id] ?? 0) | (mine.stars[id] ?? 0);
  out.journey = union(remote.journey, mine.journey);
  out.done = union(remotePass.done, minePass.done);
  out.claimed = union(remotePass.claimed, minePass.claimed);
  for (const k of union(Object.keys(remotePass.counts), Object.keys(minePass.counts))) {
    const n = (remotePass.counts[k] ?? 0) + (minePass.counts[k] ?? 0) - (oldPass.counts[k] ?? 0);
    if (!out.done.includes(k) && n > 0) out.counts[k] = n;
  }
  settleCounts(out);
  const both = (a: number[], b: number[], c: number[]): number[] => a.filter((n) => b.includes(n) && !c.includes(n));
  const twice = [
    ...both(mine.journey, remote.journey, from.journey).map((n) => JOURNEY.find((j) => j.stars === n)?.reward ?? {}),
    ...both(minePass.claimed, remotePass.claimed, oldPass.claimed).map(passFreeReward),
  ];
  for (const reward of twice) {
    refund.crystals += reward.crystals ?? 0;
    refund.essence += reward.essence ?? 0;
    for (const [id, n] of Object.entries(reward.items ?? {})) refund.items[id] = (refund.items[id] ?? 0) + n;
    if (reward.relic) refund.relics[reward.relic] = (refund.relics[reward.relic] ?? 0) + 1;
  }
  return { progress: out, refund };
}

export const relicName = (id: string): string => RELIC_LIST.find((r) => r.id === id)?.name ?? id;
