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
  /** Dano direto, para quem ainda não está em campo na chegada pelo Portal. */
  strike(e: BattleEnemy, damage: number, breakPower: number, color: string): void;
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
      if (e) h.hit(u, e, 1.6 + hits * 0.35, 170 + hits * 70);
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
    for (const f of struck) h.hit(u, f, 2.6);
    if (e.hp > 0) h.hit(u, e, 4 + 0.9 * struck.length);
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
  lila(h, u) {
    let thread = 70;
    for (const a of team(h).filter((x) => x !== u).sort((x, y) => y.prisma - x.prisma)) {
      const used = Math.min(thread, 100 - a.prisma);
      if (used <= 0) continue;
      a.prisma += used;
      thread -= used;
      h.mark(a.x, a.y, u.def.accentColor);
    }
    for (const a of team(h)) h.heal(a, Math.round(u.maxHp * 0.16 * vital(u)));
    charge(h, 0, true);
  },
  bule(h, u) {
    // Nunca adianta a dele: dois chás seguidos seriam técnica sem fim.
    const others = team(h).filter((a) => a !== u).sort((a, b) => b.skillCooldown - a.skillCooldown);
    others.forEach((a, i) => {
      a.skillCooldown = Math.max(0, a.skillCooldown - (i === 0 ? 3 : 1));
      if (i === 0) h.mark(a.x, a.y, u.def.accentColor);
    });
    for (const a of team(h)) h.heal(a, Math.round(u.maxHp * 0.18 * vital(u)));
    charge(h, 8, true);
  },
  nalu(h, u) {
    const a = mostHurt(h);
    if (a) {
      // A cura acompanha a vida que falta ao alvo, com teto, e não o ataque de Nalu.
      h.heal(a, Math.min(Math.round((a.maxHp - a.hp) * 0.25), Math.round(u.maxHp * 0.32 * vital(u))));
      h.mark(a.x, a.y, u.def.accentColor);
    }
    for (const x of team(h)) h.heal(x, Math.round(u.maxHp * 0.05 * vital(u)));
    charge(h, 6, true);
  },
  vico(h, u) {
    const e = best(foes(h), near(u.x, u.y));
    if (!e) return;
    const { x, y } = e;
    h.hit(u, e, 1.9);
    // A volta segue até onde Vico estiver agora: arrastar muda o caminho.
    h.later(u, 0.6, () => {
      const dx = u.x - x, dy = u.y - y, len = dx * dx + dy * dy || 1;
      for (const f of foes(h)) {
        const k = Math.max(0, Math.min(1, ((f.x - x) * dx + (f.y - y) * dy) / len));
        if (Math.hypot(f.x - x - dx * k, f.y - y - dy * k) <= f.radius + 34) h.hit(u, f, 1.7, 160);
      }
    });
  },
  tuca(h, u) {
    const struck: BattleEnemy[] = [];
    for (let i = 0; i < 3; i++) {
      const from = struck[i - 1] ?? u;
      const list = foes(h).filter((f) => !struck.includes(f));
      const e = list.find((f) => f.archetype === 'crystal_totem') ?? best(list, near(from.x, from.y));
      if (!e) break;
      struck.push(e);
      h.hit(u, e, e.archetype === 'crystal_totem' ? 4.8 : 2.4);
      h.mark(e.x, e.y, u.def.accentColor);
    }
    // Contra um inimigo só, a pedra bate nele de novo.
    if (struck.length === 1 && struck[0].hp > 0) h.hit(u, struck[0], 1.6);
  },
  fito(h, u) {
    let e = best(foes(h), near(u.x, u.y));
    const zap = (mult: number, extra: number): void => {
      if (!e || e.hp <= 0 || !h.enemies.includes(e)) e = best(foes(h), (f) => f.breakShield * 1e8 + f.hp);
      if (!e) return;
      h.hit(u, e, mult, extra);
      h.mark(e.x, e.y, u.def.accentColor);
    };
    zap(0.9, 0);
    h.later(u, 0.6, () => zap(0.9, 0));
    h.later(u, 1.2, () => zap(2.4, 120));
  },
  malho(h, u) {
    u.tauntTimer = TAUNT;
    for (const a of team(h)) h.shield(a, Math.round(u.maxHp * (a === u ? 0.24 : 0.12) * vital(u)));
    let done = false;
    h.guard(u, TAUNT, (attacker) => {
      // O aviso vem antes do dano: a ruptura só se sabe um instante depois.
      h.later(u, 0.12, () => {
        if (done || u.shield > 0) return;
        done = true;
        const e = attacker && attacker.hp > 0 ? attacker : best(foes(h), near(u.x, u.y));
        if (e) h.hit(u, e, 3.4, 420);
      });
    });
    h.later(u, TAUNT, () => {
      if (done) return;
      done = true;
      const a = mostHurt(h);
      if (!a) return;
      h.shield(a, Math.round(u.maxHp * 0.2 * vital(u)));
      h.mark(a.x, a.y, u.def.accentColor);
    }, true);
  },
  boia(h, u) {
    u.tauntTimer = TAUNT;
    const kept = team(h).filter((a) => a !== u).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    for (const a of team(h)) h.shield(a, Math.round(u.maxHp * (a === kept ? 0.26 : 0.18) * vital(u)));
    if (!kept) return;
    h.mark(kept.x, kept.y, u.def.accentColor);
    let left = 3;
    h.guard(u, TAUNT, () => {
      if (left-- > 0) h.heal(kept, Math.round(u.maxHp * 0.09 * vital(u)));
    });
  },
  solon(h, u) {
    u.tauntTimer = TAUNT;
    for (const a of team(h)) h.shield(a, Math.round(u.maxHp * (a === u ? 0.18 : 0.06) * vital(u)));
    for (const e of foes(h)) e.freezeTimer = Math.max(e.freezeTimer, 0.8);
    let hits = 0;
    h.guard(u, TAUNT, () => {
      hits = Math.min(4, hits + 1);
    });
    h.later(u, TAUNT, () => {
      for (const a of team(h)) h.heal(a, Math.round(u.maxHp * 0.01 * hits * vital(u)));
      const e = best(foes(h), (f) => f.breakShield * 1e8 + f.hp);
      if (e) h.hit(u, e, 1 + hits * 0.3, 80 + hits * 50);
    });
  },
  forno(h, u) {
    u.tauntTimer = TAUNT;
    for (const a of team(h)) h.shield(a, Math.round(u.maxHp * 0.24 * vital(u)));
    // Fora os Protetores: cada um já tem a própria guarda.
    const kept = team(h).filter((a) => a.def.role !== 'bastiao').sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (!kept) return;
    h.mark(kept.x, kept.y, u.def.accentColor);
    let ready = true;
    h.guard(kept, TAUNT, () => {
      if (!ready || !u.alive) return;
      ready = false;
      h.shield(kept, Math.round(u.maxHp * 0.3 * vital(u)));
      h.mark(kept.x, kept.y, u.def.accentColor);
    });
  },
  caldo(h, u) {
    const a = mostHurt(h);
    charge(h, 10, true);
    if (!a) return;
    const serve = (k: number): void => {
      h.heal(a, Math.round(u.maxHp * k * vital(u)));
      h.mark(a.x, a.y, u.def.accentColor);
    };
    serve(0.27);
    h.later(u, 0.8, () => {
      if (a.alive && a.hp < a.maxHp * 0.5) serve(0.15);
    }, true);
  },
  leque(h, u) {
    const front = foes(h).filter((f) => f.y < u.y + 20).sort((a, b) => near(u.x, u.y)(b) - near(u.x, u.y)(a)).slice(0, 4);
    front.forEach((f, i) => {
      h.hit(u, f, 2.6, 80);
      if (i < 2 && f.hp > 0 && !f.isBoss) f.y = Math.max(110, f.y - 42);
    });
    // Contra um inimigo só, o vento volta.
    if (front.length === 1 && front[0].hp > 0) h.hit(u, front[0], 2.2, 80);
  },
  pino(h, u) {
    u.tauntTimer = TAUNT;
    for (const a of team(h)) h.shield(a, Math.round(u.maxHp * 0.16 * vital(u)));
    let ready = true;
    h.guard(u, TAUNT, () => {
      if (!ready) return;
      ready = false;
      for (const a of team(h)) h.shield(a, Math.round(u.maxHp * (a === u ? 0.16 : 0.08) * vital(u)));
      h.mark(u.x, u.y, u.def.accentColor);
    });
  },
  soneca(h, u) {
    const a = mostHurt(h);
    charge(h, 10, true);
    if (!a) return;
    const rock = (): void => {
      h.heal(a, Math.round(u.maxHp * 0.125 * vital(u)));
      h.mark(a.x, a.y, u.def.accentColor);
    };
    rock();
    for (let i = 1; i < 5; i++) h.later(u, i * 0.8, rock, true);
  },
  garoa(h, u) {
    for (const a of team(h)) if (Math.hypot(a.x - u.x, a.y - u.y) <= 170) h.heal(a, Math.round(u.maxHp * 0.23 * vital(u)));
    charge(h, 10, true);
  },
  giro(h, u) {
    u.tauntTimer = TAUNT;
    for (const a of team(h)) h.shield(a, Math.round(u.maxHp * 0.31 * vital(u)));
    charge(h, 0, true);
    const e = best(foes(h), (f) => f.breakShield * 1e8 + f.hp);
    if (e) h.hit(u, e, 0.8, 560);
  },
};

/** Chegada pelo Portal, depois do impacto. `broken` são os escudos que o impacto quebrou. */
export const HERO_ARRIVALS: Record<string, (h: KitHost, x: number, y: number, broken: number, atk: number) => void> = {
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
  vulco(h, _x, _y, _broken, atk) {
    const lit = foes(h).filter((e) => e.burnTimer > 0);
    const e = best(foes(h), (f) => f.hp);
    if (e) {
      h.mark(e.x, e.y, '#f97316');
      h.strike(e, Math.round(atk * (4.2 + 1.1 * Math.min(4, lit.length))), 900, '#f97316');
    }
    for (const f of foes(h)) f.burnTimer = Math.max(f.burnTimer, 4);
    // O calor também ampara o grupo.
    for (const a of team(h)) h.shield(a, 500);
    charge(h, 30, true);
  },
  alba(h) {
    const hurt = mostHurt(h);
    for (const a of team(h)) {
      h.heal(a, 260);
      h.shield(a, a === hurt ? 720 : 360);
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
  lila: { startPrisma: 20 },
  bule: { damageTaken: 0.85 },
  nalu: { damageTaken: 0.85 },
  giro: { damageTaken: 0.8 },
  vico: { startPrisma: 20 },
  tuca: { pierce: true },
  fito: { startPrisma: 20 },
  malho: { damageTaken: 0.8 },
  boia: { damageTaken: 0.8 },
  solon: { damageTaken: 0.9 },
  forno: { damageTaken: 0.8 },
  caldo: { damageTaken: 0.85 },
  leque: { startPrisma: 20 },
  pino: { damageTaken: 0.8 },
  soneca: { startPrisma: 20 },
  garoa: { damageTaken: 0.85 },
};
