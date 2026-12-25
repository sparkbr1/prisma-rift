import { CREATURE_LIST, CREATURES, getCreatureStats, ownedSquad } from './data';
import { gearBonus } from './gear';
import type { CreatureVisualId, RelicId, RoleType, SaveState } from './types';

/** Times prontos. A ordem é a da arena: dois na frente, dois atrás. */
export const TEAM_STYLES: { id: string; name: string; roles: RoleType[] }[] = [
  { id: 'equilibrado', name: 'Equilibrado', roles: ['cacador', 'bastiao', 'cacador', 'tecelao'] },
  { id: 'ataque', name: 'Ataque', roles: ['cacador', 'cacador', 'cacador', 'tecelao'] },
  { id: 'protecao', name: 'Proteção', roles: ['bastiao', 'bastiao', 'cacador', 'tecelao'] },
];

const power = (save: SaveState, id: CreatureVisualId): number => {
  const own = save.owned[id];
  const s = getCreatureStats(id, own.stars, own.level, save.equippedRelics[id] as RelicId | undefined, gearBonus(save, id));
  return s.hp * s.atk;
};

/** Quem o jogador tem para as quatro vagas, do mais forte ao mais fraco. */
const fighters = (save: SaveState) =>
  CREATURE_LIST.filter((c) => c.role !== 'guardiao' && save.owned[c.id]).sort((a, b) => power(save, b.id) - power(save, a.id));

/** O mais forte de cada papel. Papel que falta fica com o melhor que sobrar. */
export function buildTeam(save: SaveState, roles: RoleType[]): CreatureVisualId[] {
  const free = fighters(save);
  const team = roles.map((role) => {
    const at = free.findIndex((c) => c.role === role);
    return at < 0 ? null : free.splice(at, 1)[0].id;
  });
  return team.map((id) => id ?? free.shift()?.id).filter((id): id is CreatureVisualId => Boolean(id));
}

export interface TeamAdvice {
  /** O que este time faz bem e o que pede do jogador. */
  title: string;
  text: string;
  /** Uma sugestão por vez, a mais importante. `hero` vai para `slot` (se já está no time, trocam de lugar). */
  tip?: { text: string; hero?: CreatureVisualId; slot?: number };
}

export function adviseTeam(save: SaveState): TeamAdvice {
  const team = ownedSquad(save);
  const role = (id: CreatureVisualId) => CREATURES[id].role;
  const count = (r: RoleType) => team.filter((id) => role(id) === r).length;
  const [atk, def, heal] = [count('cacador'), count('bastiao'), count('tecelao')];

  const [title, text] =
    def >= 2 ? ['Time resistente', 'Aguenta muito golpe, mas a luta demora mais. Bom para chefes que machucam.']
    : atk && def && heal ? ['Time equilibrado', 'O Protetor segura os golpes, quem ataca derruba os inimigos e o Curandeiro mantém todos de pé.']
    : atk >= 3 ? ['Time de ataque', 'Derruba rápido, mas cai fácil. Pede dedo bom na esquiva.']
    : heal >= 2 ? ['Time de apoio', 'Cura bastante e enche o Prisma. Use muitos Elos para causar dano.']
    : ['Time misto', 'Vale testar! Veja quem cai primeiro na luta e ajuste.'];

  const bench = fighters(save).filter((c) => !team.includes(c.id));
  /** Sai o mais fraco do papel que mais se repete. O líder (vaga 0) é escolha do jogador: a dica nunca o tira. */
  const weakest = () => {
    const crowd = (id: CreatureVisualId) => count(role(id));
    return team.map((id, slot) => ({ id, slot })).slice(1).sort((a, b) => crowd(b.id) - crowd(a.id) || power(save, a.id) - power(save, b.id))[0].slot;
  };
  const need = (r: RoleType, why: string, label: string): TeamAdvice['tip'] => {
    const c = bench.find((x) => x.role === r);
    if (!c) return { text: `${why} Quando ganhar um ${label}, teste no time.` };
    const slot = weakest();
    return { text: `${why} Experimente ${c.name} no lugar de ${CREATURES[team[slot]].name}.`, hero: c.id, slot };
  };

  let tip: TeamAdvice['tip'];
  const backGuard = team.findIndex((id, i) => i >= 2 && role(id) === 'bastiao');
  const frontOther = [1, 0].find((i) => team[i] && role(team[i]) !== 'bastiao');
  if (team.length < 4) tip = undefined;
  else if (!def) tip = need('bastiao', 'Falta um Protetor: ele atrai os golpes e dá escudo ao time.', 'Protetor');
  else if (!heal) tip = need('tecelao', 'Falta um Curandeiro: ele recupera a vida do time durante a luta.', 'Curandeiro');
  else if (!atk) tip = need('cacador', 'Falta um Atacante: sem ele, chefes e escudos demoram a cair.', 'Atacante');
  else if (backGuard >= 0 && frontOther !== undefined)
    tip = {
      text: `${CREATURES[team[backGuard]].name} é Protetor e está atrás. Na frente, ele recebe os golpes no lugar de ${CREATURES[team[frontOther]].name}.`,
      hero: team[backGuard],
      slot: frontOther,
    };
  else {
    const better = bench
      .map((c) => ({ c, slot: team.findIndex((id, i) => i > 0 && role(id) === c.role && power(save, c.id) > power(save, id) * 1.15) }))
      .find((x) => x.slot >= 0);
    const elements = new Set(team.map((id) => CREATURES[id].element));
    const repeated = team.findIndex((id, i) => team.some((o, j) => j < i && CREATURES[o].element === CREATURES[id].element));
    const fresh = repeated < 0 ? undefined : bench.find((c) => c.role === role(team[repeated]) && !elements.has(c.element));
    if (better)
      tip = {
        text: `${better.c.name} está mais forte que ${CREATURES[team[better.slot]].name} e faz o mesmo papel.`,
        hero: better.c.id,
        slot: better.slot,
      };
    else if (elements.size < 3 && fresh)
      tip = { text: `Elementos diferentes abrem Elos diferentes. ${fresh.name} traz um elemento novo.`, hero: fresh.id, slot: repeated };
  }
  return { title, text, tip };
}
