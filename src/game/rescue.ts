import { CHAPTERS, CREATURES, fillTeam } from './data';
import { chapterStars, progressConfig } from './progress';
import type { CreatureVisualId, SaveState } from './types';

/**
 * Resgates: heróis que se ganham cumprindo uma missão da história, sem sorteio. Eles não saem no Portal;
 * as estrelas deles vêm do Despertar, na Mochila. Nada novo é salvo: a missão se lê das fases, das estrelas
 * e da Torre, e o prêmio é ter o herói. Pedido do dono: só heróis de apoio, que ajudam o time sem vencer a luta sozinhos. Uma missão só aparece quando o herói dela já está no jogo.
 */
export interface Rescue {
  hero: string;
  /** Capítulo da missão, ou 0 para a Torre. */
  chapter: number;
  kind: 'clear' | 'stars' | 'tower';
  goal: number;
}

export const RESCUES: Rescue[] = [
  { hero: 'lila', chapter: 1, kind: 'clear', goal: 5 },
  { hero: 'bule', chapter: 2, kind: 'stars', goal: 9 },
  { hero: 'nalu', chapter: 3, kind: 'stars', goal: 10 },
  { hero: 'alba', chapter: 4, kind: 'clear', goal: 5 },
  { hero: 'giro', chapter: 0, kind: 'tower', goal: 10 },
];

export const isRescueHero = (id: string): boolean => RESCUES.some((r) => r.hero === id);

/** Missões valendo nesta versão. */
export const activeRescues = (): Rescue[] => (progressConfig.enabled ? RESCUES.filter((r) => r.hero in CREATURES) : []);

export function rescueCount(save: SaveState, r: Rescue): number {
  const n =
    r.kind === 'tower' ? save.towerBestFloor
    : r.kind === 'stars' ? chapterStars(save, r.chapter)
    : (CHAPTERS.find((c) => c.id === r.chapter)?.stageIds ?? []).filter((id) => save.clearedStages.includes(id)).length;
  return Math.min(r.goal, n);
}

export const rescueText = (r: Rescue): string =>
  r.kind === 'tower' ? `Chegue ao andar ${r.goal} da Torre`
  : r.kind === 'stars' ? `Junte ${r.goal} estrelas no capítulo ${r.chapter}`
  : `Vença todas as fendas do capítulo ${r.chapter}`;

/** Entrega quem já foi resgatado e ainda não chegou. Vale também para quem cumpriu a missão antes de ela existir. */
export function grantRescues(save: SaveState): CreatureVisualId[] {
  const got = activeRescues()
    .filter((r) => !save.owned[r.hero] && rescueCount(save, r) >= r.goal)
    .map((r) => r.hero as CreatureVisualId);
  for (const id of got) save.owned[id] = { id, stars: 0, level: 1 };
  if (got.length) fillTeam(save);
  return got;
}
