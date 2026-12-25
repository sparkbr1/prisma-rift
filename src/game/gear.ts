import { EXPANSION, GEAR_ON } from './release';
import type { CreatureVisualId, ElementType, SaveState, StageDef } from './types';

/**
 * Equipamentos: arma (ataque) e roupa (vida), um conjunto por capítulo, do 6 ao 10. Só no menu, sem 3D.
 * Cópias e melhorias moram na `bag` (`arma_teatro`, `n_arma_teatro`); quem veste o quê, em `gear`.
 * Nunca à venda por dinheiro, nem em sorteio pago, nem no passe.
 */
export const GEAR_ENABLED: boolean = EXPANSION && GEAR_ON;

export type GearSlot = 'arma' | 'roupa';
export type GearSetId = 'estacao' | 'grafica' | 'arvore' | 'teatro' | 'vidraria';
export type GearId = `${GearSlot}_${GearSetId}`;

export interface GearSet {
  id: GearSetId;
  name: string;
  chapter: number;
  /** A lasca que melhora as peças. */
  element: ElementType;
  effect: string;
  /** O que aparece em cima do herói quando a luta começa. */
  battle: string;
  arma: string;
  roupa: string;
}

export const GEAR_SETS: readonly GearSet[] = [
  { id: 'estacao', name: 'Estação', chapter: 6, element: 'faisca', effect: 'Começa a luta com +20 de Prisma', battle: '✦ +20 PRISMA', arma: 'Bastão Postal', roupa: 'Colete Expresso' },
  { id: 'grafica', name: 'Gráfica', chapter: 7, element: 'chama', effect: 'Técnica recarrega 8% mais rápido', battle: '✦ TÉCNICA 8% MAIS RÁPIDA', arma: 'Rolo de Tinta', roupa: 'Avental de Impressão' },
  { id: 'arvore', name: 'Grande Árvore', chapter: 8, element: 'brisa', effect: 'Recebe 10% mais cura', battle: '✦ CURA +10%', arma: 'Lâmina de Folha', roupa: 'Manto de Carvalho' },
  { id: 'teatro', name: 'Teatro', chapter: 9, element: 'eter', effect: 'Esquiva Perfeita dá +10 de Prisma', battle: '✦ ESQUIVA +10', arma: 'Leque do Avesso', roupa: 'Capa do Espetáculo' },
  { id: 'vidraria', name: 'Vidraria', chapter: 10, element: 'mare', effect: 'Elos com este herói causam 8% mais dano', battle: '✦ ELO +8%', arma: 'Machado da Aurora', roupa: 'Peitoral Solar' },
];

export const GEAR_SLOTS: readonly GearSlot[] = ['arma', 'roupa'];
const pieceId = (slot: GearSlot, set: GearSetId): GearId => `${slot}_${set}`;
export const GEAR_IDS: readonly GearId[] = GEAR_SETS.flatMap((s) => GEAR_SLOTS.map((slot) => pieceId(slot, s.id)));
/** Vitórias seguidas sem peça. */
const DRY = 'sem_peca';
export const GEAR_BAG_IDS: readonly string[] = GEAR_ENABLED ? [...GEAR_IDS, ...GEAR_IDS.map((id) => `n_${id}`), DRY] : [];

const split = (id: string): [GearSlot, GearSet | undefined] => {
  const [slot, set] = id.split('_');
  return [slot as GearSlot, GEAR_SETS.find((s) => s.id === set)];
};
export const gearSetOf = (id: GearId): GearSet => split(id)[1]!;
export const gearName = (id: string): string => {
  const [slot, set] = split(id);
  return set && GEAR_IDS.includes(id as GearId) ? set[slot] : '';
};

const held = (save: SaveState, id: string): number => save.bag?.[id] ?? 0;
function keep(save: SaveState, id: string, total: number): void {
  const bag = (save.bag ??= {});
  if (total > 0) bag[id] = Math.min(9999, total);
  else delete bag[id];
}

// --- Vestir ---

/** Peça que o herói veste neste espaço. */
export function wornPiece(save: SaveState, hero: string, slot: GearSlot): GearId | null {
  if (!GEAR_ENABLED) return null;
  const id = pieceId(slot, (save.gear?.[hero] ?? '.').split('.')[GEAR_SLOTS.indexOf(slot)] as GearSetId);
  return GEAR_IDS.includes(id) ? id : null;
}

export const wearers = (save: SaveState, id: GearId): string[] =>
  Object.keys(save.gear ?? {}).filter((hero) => wornPiece(save, hero, split(id)[0]) === id);

/** Cópias que ninguém está vestindo. */
export const freeCopies = (save: SaveState, id: GearId): number => Math.max(0, held(save, id) - wearers(save, id).length);

function setSlot(save: SaveState, hero: string, slot: GearSlot, id: GearId | null): void {
  const gear = (save.gear ??= {});
  const pair = GEAR_SLOTS.map((s) => {
    const piece = s === slot ? id : wornPiece(save, hero, s);
    return piece ? gearSetOf(piece).id : '';
  });
  if (pair.some(Boolean)) gear[hero] = pair.join('.');
  else delete gear[hero];
}

/** Veste a peça; sem cópia livre, traz a de `from`. Tocar na que já está vestida tira. */
export function wear(save: SaveState, hero: CreatureVisualId, id: GearId, from?: string): boolean {
  if (!GEAR_ENABLED || !save.owned[hero] || held(save, id) < 1) return false;
  const [slot] = split(id);
  if (wornPiece(save, hero, slot) === id) {
    setSlot(save, hero, slot, null);
    return true;
  }
  if (freeCopies(save, id) < 1) {
    if (!from || !wearers(save, id).includes(from)) return false;
    setSlot(save, from, slot, null);
  }
  setSlot(save, hero, slot, id);
  return true;
}

/** O melhor par com o que está livre ou já está neste herói. Conjunto completo desempata. */
export function bestPair(save: SaveState, hero: CreatureVisualId): GearId[] {
  const options = GEAR_SLOTS.map((slot) => {
    const now = wornPiece(save, hero, slot);
    return [...GEAR_IDS.filter((id) => split(id)[0] === slot && (id === now || freeCopies(save, id) > 0)), null];
  });
  let best: (GearId | null)[] = [null, null];
  let top = -1;
  for (const a of options[0]) for (const b of options[1]) {
    // Um conjunto inteiro vale mais que um nível de melhoria; o que já veste ganha no empate.
    const score = (a ? gearPercent(save, a) : 0) + (b ? gearPercent(save, b) : 0) + (a && b && gearSetOf(a) === gearSetOf(b) ? 1.2 : 0)
      + (a && a === wornPiece(save, hero, 'arma') ? 0.01 : 0) + (b && b === wornPiece(save, hero, 'roupa') ? 0.01 : 0);
    if (score > top) [top, best] = [score, [a, b]];
  }
  return best.filter((id): id is GearId => id !== null);
}

export function wearBest(save: SaveState, hero: CreatureVisualId): boolean {
  const pair = bestPair(save, hero).filter((id) => wornPiece(save, hero, split(id)[0]) !== id);
  pair.forEach((id) => wear(save, hero, id));
  return pair.length > 0;
}

/**
 * Veste o time inteiro: quem está fora empresta, e quem já tem o melhor fica como está.
 * Devolve só o que mudou; as peças que sobram voltam para quem emprestou.
 */
export function dressTeam(save: SaveState, team: CreatureVisualId[]): SaveState['gear'] {
  const before = save.gear ?? {};
  const inTeam = (hero: string): boolean => team.includes(hero as CreatureVisualId);
  const pick = (keep: boolean) => Object.fromEntries(Object.entries(before).filter(([hero]) => inTeam(hero) === keep));
  const plan: SaveState = { ...save, gear: pick(true) };
  team.forEach((hero) => wearBest(plan, hero));
  const gear = sanitizeGear({ ...plan.gear, ...pick(false) }, save) ?? {};
  return team.some((hero) => gear[hero] !== before[hero]) ? gear : undefined;
}

// --- Força ---

export const MAX_GEAR_LEVEL = 5;
export const gearLevel = (save: SaveState, id: GearId): number => Math.min(MAX_GEAR_LEVEL, 1 + held(save, `n_${id}`));
const percentAt = (level: number): number => 2 + (level - 1) * 0.5;
export const gearPercent = (save: SaveState, id: GearId): number => percentAt(gearLevel(save, id));

export interface GearBonus {
  atk: number;
  hp: number;
}

/** Multiplicadores de ataque e vida. `swap` responde "e se vestisse esta?". */
export function gearBonus(save: SaveState, hero: string, swap?: GearId): GearBonus {
  const mult = (slot: GearSlot): number => {
    const id = swap && split(swap)[0] === slot ? swap : wornPiece(save, hero, slot);
    return id ? 1 + gearPercent(save, id) / 100 : 1;
  };
  return { atk: mult('arma'), hp: mult('roupa') };
}

/** Conjunto completo do herói, que liga o efeito. */
export function gearSet(save: SaveState, hero: string): GearSetId | null {
  const [a, b] = GEAR_SLOTS.map((slot) => wornPiece(save, hero, slot));
  return a && b && gearSetOf(a) === gearSetOf(b) ? gearSetOf(a).id : null;
}

export const gearBattleText = (set: string): string => GEAR_SETS.find((s) => s.id === set)!.battle;

// --- Melhorar ---

const UP_COPIES = [1, 1, 2, 2];
const UP_SHARDS = [6, 10, 16, 24];

export interface GearUpgrade {
  copies: number;
  haveCopies: number;
  shard: string;
  shards: number;
  haveShards: number;
  next: number;
  ready: boolean;
}

/** Só gasta cópia livre: ninguém perde a peça que está vestindo, e sempre sobra uma. */
export function gearUpgrade(save: SaveState, id: GearId): GearUpgrade | null {
  const level = gearLevel(save, id);
  if (!GEAR_ENABLED || held(save, id) < 1 || level >= MAX_GEAR_LEVEL) return null;
  const copies = UP_COPIES[level - 1];
  const shards = UP_SHARDS[level - 1];
  const haveCopies = Math.min(freeCopies(save, id), held(save, id) - 1);
  const shard = `lasca_${gearSetOf(id).element}`;
  const haveShards = held(save, shard);
  return { copies, haveCopies, shard, shards, haveShards, next: percentAt(level + 1), ready: haveCopies >= copies && haveShards >= shards };
}

export function upgradeGear(save: SaveState, id: GearId): boolean {
  const up = gearUpgrade(save, id);
  if (!up?.ready) return false;
  keep(save, id, held(save, id) - up.copies);
  keep(save, up.shard, up.haveShards - up.shards);
  keep(save, `n_${id}`, gearLevel(save, id));
  return true;
}

// --- Cair ---

const DROP_CHANCE = 1 / 3;

export const stageGearSet = (stage: StageDef): GearSet | undefined =>
  GEAR_ENABLED && !stage.isTower ? GEAR_SETS.find((s) => s.chapter === Math.ceil(stage.id / 5)) : undefined;

/** Primeira vitória no chefe garante; nas outras, 1 em 3, e a terceira vitória sem peça garante. */
export function grantGear(save: SaveState, stage: StageDef, firstClear: boolean, random: () => number = Math.random): GearId | null {
  const set = stageGearSet(stage);
  if (!set) return null;
  const dry = held(save, DRY);
  if (!(firstClear && stage.id % 5 === 0) && dry < 2 && random() >= DROP_CHANCE) {
    keep(save, DRY, dry + 1);
    return null;
  }
  keep(save, DRY, 0);
  const pair = GEAR_SLOTS.map((slot) => pieceId(slot, set.id));
  const missing = pair.filter((id) => held(save, id) < 1);
  const id = missing.length === 1 ? missing[0] : pair[Math.floor(random() * 2)];
  keep(save, id, held(save, id) + 1);
  return id;
}

// --- Salvar ---

/** Só herói que existe, peça conhecida e cópia que a mochila tem. */
export function sanitizeGear(raw: unknown, clean: SaveState): SaveState['gear'] {
  if (!GEAR_ENABLED) return undefined;
  const probe: SaveState = { ...clean, gear: {} };
  if (!raw || typeof raw !== 'object') return {};
  for (const [hero, value] of Object.entries(raw)) {
    if (!clean.owned[hero] || typeof value !== 'string') continue;
    value.split('.').slice(0, 2).forEach((set, i) => {
      const id = pieceId(GEAR_SLOTS[i], set as GearSetId);
      if (GEAR_IDS.includes(id) && freeCopies(probe, id) > 0) setSlot(probe, hero, GEAR_SLOTS[i], id);
    });
  }
  return probe.gear;
}
