import { CHAPTERS, CREATURES, ELEMENT_META, getLevelUpCost } from './data';
import { GEAR_BAG_IDS, grantGear } from './gear';
import { progressConfig } from './progress';
import { CHAPTER6_ON, CHAPTER7_ON, CHAPTER8_ON, CHAPTER9_ON, CHAPTER10_ON } from './release';
import type { CreatureVisualId, ElementType, EnemyArchetype, SaveState, StageDef } from './types';

/**
 * Mochila: os Amigos da Fenda (criaturas libertadas) e os itens que caem nas vitórias.
 * Tudo mora em um campo só do save, `bag` (id -> quantidade), que entra junto com `progress`.
 *
 * `trade` marca o que poderá ser trocado entre jogadores. Hoje é só a marca: o save é escrito pelo
 * aparelho, então uma troca de verdade precisa ser conferida em servidor antes de existir.
 */
export interface FriendDef {
  id: EnemyArchetype;
  name: string;
  element: ElementType;
  rarity: 1 | 2;
  trade: true;
}

const friend = (id: EnemyArchetype, name: string, element: ElementType, rarity: 1 | 2): FriendDef => ({ id, name, element, rarity, trade: true });

export const FRIENDS: readonly FriendDef[] = [
  friend('slime_moss', 'Musguinho', 'brisa', 1),
  friend('wolf_ember', 'Brasinha', 'chama', 1),
  friend('crab_frost', 'Geladinho', 'mare', 1),
  friend('wisp_storm', 'Faisquinha', 'faisca', 1),
  friend('puffer_pearl', 'Perolito', 'mare', 1),
  friend('bell_larva', 'Guizinho', 'eter', 1),
  friend('drake_ash', 'Cinzento', 'chama', 2),
  friend('golem_moss', 'Ninho', 'brisa', 2),
  friend('serpent_frost', 'Cristalina', 'mare', 2),
  ...(CHAPTER6_ON ? [friend('letter_gull', 'Selinho', 'eter', 1), friend('cactus_sprout', 'Brotim', 'brisa', 1)] : []),
  ...(CHAPTER6_ON && CHAPTER7_ON ? [friend('toc_stamp', 'Toc', 'chama', 1), friend('dobra_paper', 'Dobra', 'brisa', 1)] : []),
  ...(CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON ? [friend('seed_spinner', 'Pião', 'brisa', 1), friend('dew_cap', 'Pingo', 'mare', 1)] : []),
  ...(CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON && CHAPTER9_ON ? [friend('trick_hat', 'Truque', 'eter', 1), friend('mima_mask', 'Mima', 'brisa', 1)] : []),
  ...(CHAPTER6_ON && CHAPTER7_ON && CHAPTER8_ON && CHAPTER9_ON && CHAPTER10_ON ? [friend('bellow_box', 'Fole', 'brisa', 1), friend('glass_duck', 'Vidrinho', 'mare', 1)] : []),
];

export type ItemId = `lasca_${ElementType}` | 'nucleo';

export interface ItemDef {
  id: ItemId;
  name: string;
  desc: string;
  element: ElementType | null;
  trade: boolean;
}

const ELEMENTS: readonly ElementType[] = ['chama', 'mare', 'brisa', 'faisca', 'eter'];
const lasca = (element: ElementType): ItemId => `lasca_${element}`;

export const ITEMS = (): ItemDef[] => [
  ...ELEMENTS.map((element) => ({
    id: lasca(element),
    name: `Lasca de ${ELEMENT_META[element].label}`,
    desc: element === 'eter' ? 'Cai mais na Torre do Eco' : 'Cai ao vencer as fendas',
    element,
    trade: true,
  })),
  { id: 'nucleo', name: 'Núcleo de Fenda', desc: 'Cai no último chefe do capítulo e a cada 5 andares da Torre', element: null, trade: false },
];

const FRIEND_ESSENCE: Record<FriendDef['rarity'], number> = { 1: 30, 2: 80 };
/** Treinar com um amigo do mesmo elemento rende mais. */
const SAME_ELEMENT = 1.5;
const MAX_EACH = 9999;
const MAX_LEVEL = 30;
const MAX_STARS = 5;

const KNOWN = new Set<string>([...FRIENDS.map((f) => f.id), ...ELEMENTS.map(lasca), 'nucleo', ...GEAR_BAG_IDS]);
export const isBagId = (id: string): boolean => KNOWN.has(id);

export function sanitizeBag(raw: unknown): Record<string, number> | undefined {
  if (!progressConfig.enabled) return undefined;
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [id, value] of Object.entries(raw)) {
    const n = Math.floor(Number(value));
    if (isBagId(id) && n > 0) out[id] = Math.min(MAX_EACH, n);
  }
  return out;
}

/** Junta dois aparelhos: cada um soma o que ganhou e desconta o que gastou. */
export function mergeBag(base: SaveState['bag'], mine: SaveState['bag'], remote: SaveState['bag']): SaveState['bag'] {
  if (!mine || !remote) return mine ?? remote;
  const out: Record<string, number> = {};
  for (const id of new Set([...Object.keys(mine), ...Object.keys(remote)])) {
    out[id] = (remote[id] ?? 0) + (mine[id] ?? 0) - (base?.[id] ?? 0);
  }
  return out;
}

export const bagCount = (save: SaveState, id: string): number => save.bag?.[id] ?? 0;

function addToBag(save: SaveState, id: string, n: number): void {
  const bag = (save.bag ??= {});
  const total = Math.min(MAX_EACH, (bag[id] ?? 0) + n);
  if (total > 0) bag[id] = total;
  else delete bag[id];
}

// --- O que cai nas vitórias ---

/** Amigos que podem aparecer: só quem luta nesta fase. */
export const stageFriends = (stage: StageDef): FriendDef[] =>
  FRIENDS.filter((f) => stage.waves.some((wave) => wave.some((e) => e.archetype === f.id)));

const isChapterEnd = (stage: StageDef): boolean => !stage.isTower && CHAPTERS.some((c) => c.stageIds.at(-1) === stage.id);

export const dropsCore = (stage: StageDef): boolean => (stage.isTower ? (stage.towerFloor ?? 0) % 5 === 0 : isChapterEnd(stage));

/** Sorteia e guarda o que caiu. Devolve id -> quantidade para a tela de resultado. */
export function grantDrops(save: SaveState, stage: StageDef, random: () => number = Math.random, firstClear = false): Record<string, number> {
  if (!progressConfig.enabled) return {};
  const drops: Record<string, number> = {};
  const drop = (id: string, n = 1) => {
    drops[id] = (drops[id] ?? 0) + n;
    addToBag(save, id, n);
  };
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)];

  // Quem aparece mais na fase aparece mais aqui.
  const crowd = stageFriends(stage).flatMap((f) =>
    Array<FriendDef>(stage.waves.flat().reduce((n, e) => n + (e.archetype === f.id ? e.count : 0), 0)).fill(f)
  );
  if (crowd.length > 0) {
    const first = pick(crowd);
    drop(first.id);
    drop(lasca(first.element));
    if (random() < 0.35) drop(pick(crowd).id);
  }
  if (stage.isTower) drop('lasca_eter', 2);
  else drop(lasca(pick(ELEMENTS)));
  if (dropsCore(stage)) drop('nucleo');
  const piece = grantGear(save, stage, firstClear, random);
  if (piece) drops[piece] = 1;
  return drops;
}

// --- Amigos: voltar para casa ou treinar ---

export type FriendPick = Record<string, number>;

/** Só o que o jogador tem mesmo. */
const chosen = (save: SaveState, picks: FriendPick): { def: FriendDef; n: number }[] =>
  FRIENDS.map((def) => ({ def, n: Math.min(bagCount(save, def.id), Math.max(0, Math.floor(picks[def.id] ?? 0))) })).filter((c) => c.n > 0);

export const homeEssence = (save: SaveState, picks: FriendPick): number =>
  chosen(save, picks).reduce((sum, { def, n }) => sum + FRIEND_ESSENCE[def.rarity] * n, 0);

/** Os amigos voltam para casa e deixam Essência. Devolve quanto. */
export function sendHome(save: SaveState, picks: FriendPick): number {
  const essence = homeEssence(save, picks);
  for (const { def, n } of chosen(save, picks)) addToBag(save, def.id, -n);
  save.essence = Math.min(9999999, save.essence + essence);
  return essence;
}

export interface TrainingPlan {
  from: number;
  to: number;
  /** Essência da carteira usada para completar o primeiro nível. */
  pay: number;
  /** O que sobra do treino volta como Essência. */
  back: number;
  /** Quanto falta para o primeiro nível, já contando a carteira. Acima de zero, não dá para treinar. */
  missing: number;
}

export function planTraining(save: SaveState, heroId: CreatureVisualId, picks: FriendPick): TrainingPlan | null {
  const hero = save.owned[heroId];
  const team = chosen(save, picks);
  if (!hero || hero.level >= MAX_LEVEL || team.length === 0) return null;
  const { element } = CREATURES[heroId];
  let pool = team.reduce((sum, { def, n }) => sum + FRIEND_ESSENCE[def.rarity] * n * (def.element === element ? SAME_ELEMENT : 1), 0);
  let to = hero.level;
  const short = Math.max(0, getLevelUpCost(to) - pool);
  if (short > save.essence) return { from: to, to, pay: 0, back: 0, missing: short - save.essence };
  pool += short;
  while (to < MAX_LEVEL && pool >= getLevelUpCost(to)) {
    pool -= getLevelUpCost(to);
    to += 1;
  }
  return { from: hero.level, to, pay: short, back: pool, missing: 0 };
}

export function trainWithFriends(save: SaveState, heroId: CreatureVisualId, picks: FriendPick): TrainingPlan | null {
  const plan = planTraining(save, heroId, picks);
  if (!plan || plan.missing > 0) return null;
  for (const { def, n } of chosen(save, picks)) addToBag(save, def.id, -n);
  save.essence = Math.min(9999999, save.essence - plan.pay + plan.back);
  save.owned[heroId].level = plan.to;
  return plan;
}

// --- Relíquias repetidas ---

const SPARE_RELIC_ESSENCE = 15;

/** Uma de cada já serve para a equipe toda; o resto pode virar Essência. */
export const spareRelics = (save: SaveState): number => Object.values(save.relics).reduce((sum, n) => sum + Math.max(0, n - 1), 0);

export const spareRelicEssence = (save: SaveState): number => spareRelics(save) * SPARE_RELIC_ESSENCE;

export function tradeSpareRelics(save: SaveState): number {
  const essence = spareRelicEssence(save);
  for (const [id, n] of Object.entries(save.relics)) if (n > 1) save.relics[id] = 1;
  save.essence = Math.min(9999999, save.essence + essence);
  return essence;
}

// --- Itens: Despertar dá uma estrela sem depender de repetida ---

const AWAKEN_SHARDS = [10, 15, 22, 30, 40];
const AWAKEN_CORES = [1, 1, 2, 3, 4];
const AWAKEN_RARITY: Record<3 | 4 | 5, number> = { 3: 1, 4: 1.5, 5: 2 };

export interface AwakenCost {
  id: ItemId;
  need: number;
  have: number;
}

export function awakenCost(save: SaveState, heroId: CreatureVisualId): AwakenCost[] | null {
  const hero = save.owned[heroId];
  if (!hero || hero.stars >= MAX_STARS) return null;
  const { element, rarity } = CREATURES[heroId];
  const need = (list: number[]): number => Math.ceil(list[hero.stars] * AWAKEN_RARITY[rarity]);
  return [
    { id: lasca(element), need: need(AWAKEN_SHARDS), have: bagCount(save, lasca(element)) },
    { id: 'nucleo', need: need(AWAKEN_CORES), have: bagCount(save, 'nucleo') },
  ];
}

export function awaken(save: SaveState, heroId: CreatureVisualId): boolean {
  const cost = awakenCost(save, heroId);
  if (!cost || cost.some((c) => c.have < c.need)) return false;
  for (const c of cost) addToBag(save, c.id, -c.need);
  save.owned[heroId].stars += 1;
  return true;
}
