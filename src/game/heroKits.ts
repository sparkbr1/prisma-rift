import type { BattleEnemy, BattleUnit, Projectile } from './types';

/**
 * Técnicas próprias do segundo elenco. Quem não está aqui usa a técnica do papel, em engine.ts.
 * A proposta está em art/elenco2/KITS.md; os números daqui valem mais, porque foram medidos contra os do papel.
 */
export interface KitHost {
  units: BattleUnit[];
  enemies: BattleEnemy[];
  projectiles: Projectile[];
  elapsed: number;
  /** Dano em ATQ de quem lança; a quebra acompanha o dano, mais `extraBreak`. */
  hit(u: BattleUnit, e: BattleEnemy, atkMult: number, extraBreak?: number): void;
  heal(u: BattleUnit, amount: number): void;
  shield(u: BattleUnit, amount: number): void;
  /** Tempo de luta: para com o letreiro, a pausa e a espera da onda. Não acontece se `u` cair ou, sem `acrossWaves`, se a onda virar. */
  later(u: BattleUnit, seconds: number, run: () => void, acrossWaves?: boolean): void;
  /** Avisa cada golpe que `u` receber até o prazo. */
  guard(u: BattleUnit, seconds: number, onHit: (attacker: BattleEnemy | null) => void): void;
  mark(x: number, y: number, color: string): void;
}

const TAUNT = 4.5;
const vital = (u: BattleUnit): number => (u.relicId === 'emerald_vital' ? 1.25 : 1);
const team = (h: KitHost): BattleUnit[] => h.units.filter((a) => a.alive && !a.isGuardian);
const foes = (h: KitHost): BattleEnemy[] => h.enemies.filter((e) => e.hp > 0);
const mostHurt = (h: KitHost): BattleUnit | undefined => team(h).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
const best = (list: BattleEnemy[], score: (e: BattleEnemy) => number): BattleEnemy | undefined =>
  list.reduce<BattleEnemy | undefined>((top, e) => (!top || score(e) > score(top) ? e : top), undefined);
const near = (x: number, y: number) => (e: BattleEnemy): number => -Math.hypot(e.x - x, e.y - y);
const charge = (h: KitHost, prisma: number, haste: boolean): void => {
  for (const a of team(h)) {
    a.prisma = Math.min(100, a.prisma + prisma);
    if (haste) a.buffTimer = Math.max(a.buffTimer, 4.5);
  }
};

export const HERO_SKILLS: Record<string, (h: KitHost, u: BattleUnit) => void> = {
  folhito(h, u) {
    u.tauntTimer = TAUNT;
    for (const a of team(h)) h.shield(a, Math.round(u.maxHp * 0.29 * vital(u)));
    let ready = true;
    h.guard(u, TAUNT, (attacker) => {
      if (!ready) return;
      ready = false;
      // Um instante depois: o golpe do inimigo ainda está sendo resolvido.
      h.later(u, 0.12, () => {
        const e = attacker && attacker.hp > 0 ? attacker : best(foes(h), near(u.x, u.y));
        if (e) h.hit(u, e, 3.6, 520);
      });
    });
  },
  nimbus(h, u) {
    const drop = (): void => {
      const a = mostHurt(h);
      if (!a) return;
      h.heal(a, Math.round(u.maxHp * 0.13 * vital(u)));
      h.mark(a.x, a.y, u.def.accentColor);
    };
    drop();
    // A cura acompanha o grupo até a onda seguinte.
    h.later(u, 1, drop, true);
    h.later(u, 2, drop, true);
    charge(h, 10, true);
  },
  kaze(h, u) {
    const e = best(foes(h), (f) => Math.hypot(f.x - u.x, f.y - u.y));
    if (!e) return;
    h.hit(u, e, 3.2);
    e.armorBreakTimer = Math.max(e.armorBreakTimer, 4);
    h.later(u, 0.6, () => {
      if (e.hp > 0 && h.enemies.includes(e)) h.hit(u, e, 4.6);
    });
  },
  zizi(h, u) {
    const pair = team(h).map((a, i) => ({ a, i })).sort((x, y) => x.a.prisma - y.a.prisma || x.i - y.i).slice(0, 2);
    for (const { a } of pair) {
      h.heal(a, Math.round(u.maxHp * 0.28 * vital(u)));
      a.prisma = Math.min(100, a.prisma + 26);
      h.mark(a.x, a.y, u.def.accentColor);
    }
    charge(h, 0, true);
  },
  rokuro(h, u) {
    u.tauntTimer = TAUNT;
    for (const a of team(h)) h.shield(a, Math.round(u.maxHp * (a === u ? 0.3 : 0.1) * vital(u)));
    let hits = 0;
    h.guard(u, TAUNT, () => {
      hits = Math.min(3, hits + 1);
    });
    h.later(u, TAUNT, () => {
      const e = best(foes(h), (f) => f.breakShield * 1e8 + f.hp);
      if (e) h.hit(u, e, 1.8 + hits * 0.45, 200 + hits * 90);
    });
  },
  pinguito(h, u) {
    const e = best(foes(h), near(u.x, u.y));
    if (!e) return;
    h.hit(u, e, 1.8, 60);
    if (e.hp > 0) h.hit(u, e, 1.8, 60);
    if (e.hp > 0) e.freezeTimer = Math.max(e.freezeTimer, 1.4);
  },
  nerissa(h, u) {
    const e = best(foes(h), (f) => f.hp);
    if (!e) return;
    const others = foes(h).filter((f) => f !== e && Math.hypot(f.x - e.x, f.y - e.y) <= 110).sort((a, b) => near(e.x, e.y)(b) - near(e.x, e.y)(a));
    const struck = [e, ...others.slice(0, 2)];
    for (const f of struck) h.hit(u, f, 2.3);
    if (e.hp > 0) h.hit(u, e, 3.4 + 0.8 * struck.length);
  },
  kuro(h, u) {
    for (let i = 0; i < 3; i++) {
      const e = best(foes(h), (f) => -f.hp);
      if (!e) return;
      h.hit(u, e, 1.25);
      e.burnTimer = Math.max(e.burnTimer, 2.2);
    }
  },
  salamira(h, u) {
    const a = mostHurt(h);
    for (const ally of team(h)) h.heal(ally, Math.round(u.maxHp * 0.22 * vital(u)));
    charge(h, 14, false);
    if (!a) return;
    h.mark(a.x, a.y, u.def.primaryColor);
    for (const e of foes(h)) {
      if (Math.hypot(e.x - a.x, e.y - a.y) > 150) continue;
      h.hit(u, e, 1.1);
      e.burnTimer = Math.max(e.burnTimer, 3.5);
    }
  },
  noctis(h, u) {
    const list = foes(h);
    const e = list.find((f) => f.archetype === 'crystal_totem') ?? best(list.filter((f) => f.isBoss || f.isElite), near(u.x, u.y)) ?? best(list, near(u.x, u.y));
    const aligned = team(h).filter((a) => a !== u && a.prisma >= 50).length;
    if (e) h.hit(u, e, 5.2 + 0.6 * aligned);
  },
};

/** Chegada pelo Portal, depois do impacto. `broken` são os escudos que o impacto quebrou. */
export const HERO_ARRIVALS: Record<string, (h: KitHost, x: number, y: number, broken: number) => void> = {
  kirion(h, _x, _y, broken) {
    const amount = 440 + Math.min(2, broken) * 130;
    for (const a of team(h)) h.shield(a, amount);
    charge(h, 35, false);
  },
  mochi(h, x, y) {
    const eaten = h.projectiles.filter((p) => !p.fromAlly).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, 6);
    for (const p of eaten) {
      h.mark(p.x, p.y, '#c4b5fd');
      h.projectiles.splice(h.projectiles.indexOf(p), 1);
    }
    for (const a of team(h)) {
      h.heal(a, 220);
      h.shield(a, 300 + eaten.length * 40);
    }
  },
};

/** Passivas do segundo elenco: só as que o motor cumpre de verdade. */
export const HERO_TRAITS: Record<string, { damageTaken?: number; startPrisma?: number; pierce?: boolean; allyAttack?: number }> = {
  pyropup: { damageTaken: 0.75, allyAttack: 1.1 },
  folhito: { damageTaken: 0.75 },
  nimbus: { damageTaken: 0.85 },
  kaze: { startPrisma: 30 },
  zizi: { startPrisma: 20 },
  rokuro: { damageTaken: 0.8 },
  pinguito: { startPrisma: 20 },
  nerissa: { pierce: true },
  salamira: { startPrisma: 20 },
  noctis: { pierce: true },
};
