import { sound } from './audio';
import { CREATURES, ELEMENT_META, getCreatureStats, resolveCombo, rollRandomRelic } from './data';
import type {
  BattleEnemy,
  BattleUnit,
  BlessingDef,
  CutInBanner,
  ElementType,
  EnemyArchetype,
  FloatingText,
  Particle,
  Projectile,
  RelicDef,
  RelicId,
  ResonanceComboDef,
  RiftOrb,
  RiftOrbKind,
  SaveState,
  SpellVfx,
  SpellVfxKind,
  StageDef,
  TelegraphZone,
} from './types';

export const ARENA_W = 390;
export const ARENA_H = 620;
export const PORTAL_ORB_X = ARENA_W - 48;
export const PORTAL_ORB_Y = ARENA_H - 52;
export const PORTAL_ORB_R = 32;

export const BLESSING_POOL: BlessingDef[] = [
  {
    id: 'combo_amp',
    icon: '🔥',
    name: 'Sobrecarga Elemental',
    desc: 'Elos de Ressonância causam +40% de dano e quebram mais escudo.',
    color: '#ef4444',
  },
  {
    id: 'prisma_haste',
    icon: '⚡',
    name: 'Eco Acelerado',
    desc: 'Todo o time recarrega Prisma +38% mais rápido.',
    color: '#eab308',
  },
  {
    id: 'celestial_wall',
    icon: '🛡️',
    name: 'Muralha Celeste',
    desc: 'Cura 35% do HP imediatamente e concede escudo protetor ao time.',
    color: '#0ea5e9',
  },
  {
    id: 'skill_mastery',
    icon: '✨',
    name: 'Maestria Tática',
    desc: 'Técnicas Individuais (Toque / teclas 1–4) recarregam 35% mais rápido.',
    color: '#10b981',
  },
  {
    id: 'titan_flame',
    icon: '🌀',
    name: 'Chama do Titã',
    desc: 'Ganha +1 Gema de Elo agora e o Guardião luta +6s em campo.',
    color: '#f59e0b',
  },
  {
    id: 'frost_dodge',
    icon: '❄️',
    name: 'Esquiva Suprema',
    desc: 'Esquivas Perfeitas dão +40% Prisma e congelam inimigos próximos.',
    color: '#06b6d4',
  },
];

export interface BattleEndSummary {
  victory: boolean;
  stage: StageDef;
  reward: number;
  essenceReward: number;
  droppedRelic: RelicDef | null;
  newTowerBest?: boolean;
  firstClear: boolean;
  combosUsed: number;
  perfectDodges: number;
  overSummons: number;
  skillsUsed: number;
  orbsCollected: number;
  elapsed: number;
}

const ENEMY_SPECS: Record<
  EnemyArchetype,
  { name: string; element: ElementType; hp: number; breakShield: number; atk: number; speed: number; radius: number }
> = {
  slime_moss: { name: 'Slime de Musgo', element: 'brisa', hp: 1180, breakShield: 0, atk: 38, speed: 30, radius: 22 },
  wolf_ember: { name: 'Lobo de Brasa', element: 'chama', hp: 1380, breakShield: 0, atk: 50, speed: 42, radius: 23 },
  golem_moss: { name: 'Golem de Musgo', element: 'brisa', hp: 11800, breakShield: 1650, atk: 80, speed: 20, radius: 42 },
  crab_frost: { name: 'Caranguejo Glacial', element: 'mare', hp: 1720, breakShield: 0, atk: 54, speed: 26, radius: 25 },
  wisp_storm: { name: 'Fagulha Celeste', element: 'faisca', hp: 1450, breakShield: 0, atk: 60, speed: 38, radius: 21 },
  serpent_frost: { name: 'Serpente Glacial', element: 'mare', hp: 15800, breakShield: 2250, atk: 96, speed: 26, radius: 44 },
  drake_ash: { name: 'Draco de Cinzas', element: 'chama', hp: 2050, breakShield: 0, atk: 70, speed: 35, radius: 26 },
  boss_solar_dragon: { name: 'Drakon Solar', element: 'chama', hp: 21500, breakShield: 2900, atk: 114, speed: 22, radius: 50 },
  boss_crystal_archon: { name: 'Arconte de Cristal', element: 'mare', hp: 15200, breakShield: 2200, atk: 94, speed: 24, radius: 46 },
  boss_storm_sovereign: { name: 'Soberano da Tempestade', element: 'faisca', hp: 17800, breakShield: 2500, atk: 106, speed: 28, radius: 46 },
  crystal_totem: { name: 'Cristal Curativo', element: 'eter', hp: 1450, breakShield: 0, atk: 0, speed: 0, radius: 22 },
};

let idSeq = 1;
const nextId = (prefix: string) => `${prefix}_${idSeq++}`;

export class BattleEngine {
  public stage: StageDef;
  public save: SaveState;
  public units: BattleUnit[] = [];
  public enemies: BattleEnemy[] = [];
  public telegraphs: TelegraphZone[] = [];
  public projectiles: Projectile[] = [];
  public particles: Particle[] = [];
  public texts: FloatingText[] = [];
  public orbs: RiftOrb[] = [];
  public spellVfx: SpellVfx[] = [];
  public cutIn: CutInBanner | null = null;

  public waveIndex = 0;
  public elapsed = 0;
  public timeScale = 1;
  public speedMult: 1 | 1.5 = 1;
  public hitStopTimer = 0;
  public bossAlert: { text: string; timer: number; maxTimer: number; color: string } | null = null;
  public screenShake = 0;
  public portalGems = 0; // 0..3 -> Over-Summon ready at 3!
  public finished = false;
  public victory = false;

  // Roguelike mid-run blessings
  public activeBlessings = new Set<string>();
  public pendingBlessings: BlessingDef[] | null = null;
  private blessingWavesTriggered = new Set<number>();

  // Stats for summary
  public combosUsed = 0;
  public perfectDodges = 0;
  public overSummons = 0;
  public skillsUsed = 0;
  public orbsCollected = 0;

  // Gesture state (unified one-finger control!)
  public dragMode: 'none' | 'unit' | 'portal' = 'none';
  public dragUnit: BattleUnit | null = null;
  public linkedUnits: BattleUnit[] = [];
  public pointerX = 0;
  public pointerY = 0;
  private downX = 0;
  private downY = 0;
  public previewCombo: ResonanceComboDef | null = null;

  private onFinish: (summary: BattleEndSummary) => void;
  private onBlessingPrompt?: (choices: BlessingDef[]) => void;
  private waveDelay = 1.1;
  private orbSpawnTimer = 5.5;
  private attackCounters = new Map<string, number>();

  constructor(
    stage: StageDef,
    save: SaveState,
    onFinish: (summary: BattleEndSummary) => void,
    onBlessingPrompt?: (choices: BlessingDef[]) => void
  ) {
    this.stage = stage;
    this.save = save;
    this.onFinish = onFinish;
    this.onBlessingPrompt = onBlessingPrompt;
    this.initSquad();
    this.spawnWave(0);
    this.seedAmbientPetals();
  }

  public toggleSpeed(): 1 | 1.5 {
    this.speedMult = this.speedMult === 1 ? 1.5 : 1;
    sound.playSelect();
    return this.speedMult;
  }

  public getReadyComboPreview(): { units: BattleUnit[]; combo: ResonanceComboDef } | null {
    if (this.finished || this.pendingBlessings) return null;
    const ready = this.units.filter((u) => u.alive && !u.isGuardian && u.prisma >= 100);
    if (ready.length < 2) return null;
    const chosen = ready.slice(0, 3);
    return {
      units: chosen,
      combo: resolveCombo(chosen.map((u) => u.def.element)),
    };
  }

  public triggerQuickResonance(): boolean {
    const ready = this.getReadyComboPreview();
    if (!ready) return false;
    this.executeResonanceCombo(ready.units);
    return true;
  }

  private initSquad(): void {
    const startPositions = [
      { x: 96, y: 395 },
      { x: 294, y: 395 },
      { x: 142, y: 478 },
      { x: 248, y: 478 },
    ];
    this.units = this.save.squad.map((id, idx) => {
      const def = CREATURES[id];
      const owned = this.save.owned[id];
      const stars = owned?.stars ?? 0;
      const level = owned?.level ?? 1;
      const relicId = this.save.equippedRelics[id] as RelicId | undefined;
      const stats = getCreatureStats(id, stars, level, relicId);
      const maxHp = Math.round(stats.hp * 1.4);
      const atk = stats.atk;
      const pos = startPositions[idx] ?? { x: 195, y: 430 };
      const shieldRatio = relicId === 'emerald_vital' ? 0.36 : 0.3;
      const initialShield = def.role === 'bastiao' ? Math.round(maxHp * shieldRatio) : 0;
      const skillMaxCooldown = relicId === 'amethyst_tactic' ? 4.68 : 6.5;
      return {
        uid: nextId('unit'),
        def,
        stars,
        level,
        relicId,
        x: pos.x,
        y: pos.y,
        targetX: pos.x,
        targetY: pos.y,
        hp: maxHp,
        maxHp,
        shield: initialShield,
        atk,
        prisma: 58 + idx * 8,
        atkCooldown: 0.4 + idx * 0.15,
        skillCooldown: 1.5 + idx * 0.5, // Ready quickly for active play!
        skillMaxCooldown,
        hitFlash: 0,
        bobPhase: idx * 1.4,
        attackAnim: 0,
        alive: true,
        dashTimer: 0,
        buffTimer: 0,
        tauntTimer: 0,
      };
    });
  }

  private seedAmbientPetals(): void {
    for (let i = 0; i < 16; i++) {
      this.particles.push({
        x: Math.random() * ARENA_W,
        y: Math.random() * ARENA_H,
        vx: -10 - Math.random() * 14,
        vy: 12 + Math.random() * 18,
        size: 3 + Math.random() * 3.5,
        color: this.stage.theme === 'crystal' ? '#bae6fd' : this.stage.theme === 'altar' ? '#fed7aa' : '#ffffff',
        alpha: 0.45 + Math.random() * 0.35,
        life: 999,
        maxLife: 999,
        kind: 'petal',
        angle: Math.random() * Math.PI * 2,
      });
    }
  }

  private spawnWave(index: number): void {
    this.waveIndex = index;
    const wave = this.stage.waves[index];
    if (!wave) return;
    const scale = this.stage.statScale ?? 1;

    // Inter-wave recovery for longer 5-wave tactical battles
    if (index > 0) {
      for (const u of this.units) {
        if (!u.alive || u.isGuardian) continue;
        const heal = Math.round(u.maxHp * 0.12);
        u.hp = Math.min(u.maxHp, u.hp + heal);
      }
    }

    const list: { archetype: EnemyArchetype; isBoss: boolean }[] = [];
    for (const entry of wave) {
      for (let i = 0; i < entry.count; i++) {
        list.push({ archetype: entry.archetype, isBoss: Boolean(entry.isBoss) });
      }
    }

    const eliteWaveIdx = Math.min(2, this.stage.waves.length - 2);
    const total = list.length;
    list.forEach((item, i) => {
      const spec = ENEMY_SPECS[item.archetype];
      // Promote first enemy on Wave 3 (or penultimate Tower wave) into an Elite Sub-Boss with a Break Shield!
      const isElite = index === eliteWaveIdx && i === 0 && !item.isBoss;
      const baseHp = isElite ? Math.round(spec.hp * 2.4) : spec.hp;
      const hp = Math.round(baseHp * scale);
      const breakShield = Math.round((isElite ? 950 : spec.breakShield) * Math.min(2.2, 1 + (scale - 1) * 0.65));
      const atk = Math.round((isElite ? Math.round(spec.atk * 1.2) : spec.atk) * Math.min(2.4, 1 + (scale - 1) * 0.55));
      const spacing = (ARENA_W - 96) / Math.max(1, total - 1);
      const x = total === 1 ? ARENA_W / 2 : 48 + i * spacing;
      const y = item.isBoss ? 128 : isElite ? 132 : 112 + (i % 2) * 34;

      this.enemies.push({
        uid: nextId('enemy'),
        archetype: item.archetype,
        name: isElite ? `★ Elite ${spec.name}` : spec.name,
        element: spec.element,
        isBoss: item.isBoss,
        isElite,
        x,
        y,
        radius: isElite ? spec.radius + 9 : spec.radius,
        hp,
        maxHp: hp,
        breakShield,
        maxBreakShield: breakShield,
        staggerTimer: 0,
        atk,
        speed: spec.speed,
        atkCooldown: 1.1 + Math.random() * 0.7,
        skillCooldown: item.isBoss ? 2.5 : isElite ? 3.2 : 4.8 + Math.random() * 2.4,
        hitFlash: 0,
        burnTimer: 0,
        freezeTimer: 0,
        armorBreakTimer: 0,
        bobPhase: i * 1.1,
        attackAnim: 0,
        enraged: false,
      });
      this.spawnBurst(x, y, ELEMENT_META[spec.element].color, isElite ? 16 : 10);
    });

    if (index > 0) {
      const label =
        index === this.stage.waves.length - 1
          ? '⚠ CHEFE DA FENDA!'
          : index === eliteWaveIdx
            ? `★ ONDA ${index + 1} · SUB-CHEFE ELITE!`
            : `ONDA ${index + 1}/${this.stage.waves.length}`;
      this.addFloatingText(ARENA_W / 2, 268, label, '#f59e0b', 1.35);
    }
  }

  public applyBlessing(blessingId: string): void {
    this.activeBlessings.add(blessingId);
    this.pendingBlessings = null;

    if (blessingId === 'celestial_wall') {
      for (const u of this.units) {
        if (!u.alive || u.isGuardian) continue;
        u.maxHp = Math.round(u.maxHp * 1.2);
        u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.35));
        u.shield = Math.min(Math.round(u.maxHp * 0.5), u.shield + Math.round(u.maxHp * 0.25));
      }
      this.addFloatingText(ARENA_W / 2, 340, '🛡️ MURALHA CELESTE ATIVA!', '#0ea5e9', 1.2);
    } else if (blessingId === 'titan_flame') {
      this.portalGems = Math.min(3, this.portalGems + 1);
      this.addFloatingText(ARENA_W / 2, 340, '🌀 +1 GEMA DE ELO!', '#f59e0b', 1.2);
    } else if (blessingId === 'skill_mastery') {
      for (const u of this.units) {
        u.skillMaxCooldown = u.relicId === 'amethyst_tactic' ? 3.2 : 4.2;
        u.skillCooldown = Math.min(u.skillCooldown, 1.0);
      }
      this.addFloatingText(ARENA_W / 2, 340, '✨ TÉCNICAS ACELERADAS!', '#10b981', 1.2);
    } else {
      const b = BLESSING_POOL.find((x) => x.id === blessingId);
      if (b) this.addFloatingText(ARENA_W / 2, 340, `${b.icon} ${b.name.toUpperCase()}!`, b.color, 1.15);
    }
    sound.playLinkNode(3);
  }

  // --- ACTIVE MANUAL UNIT SKILL (TAP UNIT OR PRESS 1-4 ON PC!) ---

  public triggerUnitSkill(squadIndex: number): boolean {
    if (this.finished || this.pendingBlessings) return false;
    const combatUnits = this.units.filter((u) => !u.isGuardian);
    const u = combatUnits[squadIndex];
    if (!u || !u.alive || u.skillCooldown > 0) return false;
    return this.executeUnitSkill(u);
  }

  public executeUnitSkill(u: BattleUnit): boolean {
    if (!u.alive || u.isGuardian || u.skillCooldown > 0) return false;

    u.skillCooldown = u.skillMaxCooldown;
    u.attackAnim = 1;
    this.skillsUsed += 1;
    sound.playLinkNode(2);
    const elMeta = ELEMENT_META[u.def.element];
    this.spawnRing(u.x, u.y, elMeta.color, 64);

    const vitalMult = u.relicId === 'emerald_vital' ? 1.25 : 1.0;
    const breakMult = u.relicId === 'topaz_breaker' ? 1.5 : 1.0;

    if (u.def.role === 'bastiao') {
      // Protective Shield + Taunt + Break Shockwave
      u.tauntTimer = 4.5;
      this.healSquad(0, Math.round(u.maxHp * 0.22 * vitalMult));
      this.addFloatingText(u.x, u.y - 34, `${elMeta.icon} ${u.def.skillName.toUpperCase()}!`, '#0ea5e9', 1.1);
      for (const e of this.enemies) {
        this.damageEnemy(e, Math.round(u.atk * 1.45), elMeta.color, false, Math.round(260 * breakMult));
      }
    } else if (u.def.role === 'tecelao') {
      // Vital Pulse: Team Heal + +20% Prisma to all + Speed Buff
      this.healSquad(Math.round(u.maxHp * 0.19 * vitalMult), 0);
      for (const ally of this.units) {
        if (ally.alive && !ally.isGuardian) {
          ally.prisma = Math.min(100, ally.prisma + 20);
          ally.buffTimer = Math.max(ally.buffTimer, 4.5);
        }
      }
      this.addFloatingText(u.x, u.y - 34, `${elMeta.icon} ${u.def.skillName.toUpperCase()}!`, '#10b981', 1.1);
    } else {
      // Hunter (DPS): 3-Bolt Piercing Break Volley aimed at Totem / Boss / nearest enemy!
      const target =
        this.enemies.find((e) => e.archetype === 'crystal_totem') ??
        this.enemies.find((e) => e.isBoss || e.isElite) ??
        this.findNearestEnemy(u.x, u.y);
      const baseAngle = target ? Math.atan2(target.y - u.y, target.x - u.x) : -Math.PI / 2;
      for (const spread of [-0.14, 0, 0.14]) {
        const ang = baseAngle + spread;
        this.projectiles.push({
          id: nextId('sk'),
          fromAlly: true,
          x: u.x,
          y: u.y - 12,
          vx: Math.cos(ang) * 520,
          vy: Math.sin(ang) * 520,
          radius: 10,
          damage: Math.round(u.atk * 1.55),
          color: elMeta.color,
          trailColor: '#fef08a',
          element: u.def.element,
          pierce: true,
          hitIds: new Set(),
          life: 1.5,
        });
      }
      u.prisma = Math.min(100, u.prisma + 16);
      this.addFloatingText(u.x, u.y - 34, `${elMeta.icon} ${u.def.skillName.toUpperCase()}!`, elMeta.color, 1.1);
    }
    return true;
  }

  public castOverSummonAuto(): boolean {
    if (this.finished || this.pendingBlessings) return false;
    const hasGuardianActive = this.units.some((u) => u.isGuardian && u.alive);
    if (this.portalGems < 3 || hasGuardianActive) return false;
    const focus = this.enemies.find((e) => e.isBoss || e.isElite) ?? this.enemies[0];
    this.triggerOverSummon(focus ? focus.x : ARENA_W / 2, focus ? focus.y : 200);
    return true;
  }

  // --- UNIFIED ONE-FINGER POINTER CONTROLS ---

  public pointerDown(x: number, y: number): void {
    if (this.finished || this.pendingBlessings) return;
    this.pointerX = x;
    this.pointerY = y;
    this.downX = x;
    this.downY = y;

    // 1. Check Guardian Over-Summon Orb
    const hasGuardianActive = this.units.some((u) => u.isGuardian && u.alive);
    if (this.portalGems >= 3 && !hasGuardianActive) {
      const distOrb = Math.hypot(x - PORTAL_ORB_X, y - PORTAL_ORB_Y);
      if (distOrb <= PORTAL_ORB_R + 14) {
        this.dragMode = 'portal';
        sound.playSelect();
        return;
      }
    }

    // 2. Check nearest alive friendly unit
    let closest: BattleUnit | null = null;
    let bestDist = 48;
    for (const u of this.units) {
      if (!u.alive || u.isGuardian) continue;
      const d = Math.hypot(x - u.x, y - u.y);
      if (d < bestDist) {
        bestDist = d;
        closest = u;
      }
    }

    if (closest) {
      this.dragMode = 'unit';
      this.dragUnit = closest;
      this.linkedUnits = [closest];
      this.previewCombo = null;
      sound.playSelect();
    }
  }

  public pointerMove(x: number, y: number): void {
    if (this.finished || this.pendingBlessings || this.dragMode === 'none') return;
    this.pointerX = x;
    this.pointerY = y;

    if (this.dragMode === 'unit' && this.dragUnit && this.dragUnit.prisma >= 100 && this.linkedUnits.length < 3) {
      for (const u of this.units) {
        if (!u.alive || u.isGuardian || u.prisma < 100) continue;
        if (this.linkedUnits.includes(u)) continue;
        const d = Math.hypot(x - u.x, y - (u.y - 10));
        if (d <= 64) {
          this.linkedUnits.push(u);
          this.previewCombo = resolveCombo(this.linkedUnits.map((lu) => lu.def.element));
          sound.playLinkNode(this.linkedUnits.length);
          this.spawnRing(u.x, u.y, ELEMENT_META[u.def.element].color, 48);
          break;
        }
      }
    }
  }

  public pointerUp(x: number, y: number): void {
    if (this.finished || this.pendingBlessings || this.dragMode === 'none') return;
    this.pointerX = x;
    this.pointerY = y;

    if (this.dragMode === 'portal') {
      const distOrb = Math.hypot(x - PORTAL_ORB_X, y - PORTAL_ORB_Y);
      let castX = Math.max(46, Math.min(ARENA_W - 46, x));
      let castY = Math.max(105, Math.min(ARENA_H - 120, y));
      if (distOrb < PORTAL_ORB_R + 12 && this.enemies.length > 0) {
        const focus = this.enemies.find((e) => e.isBoss || e.isElite) ?? this.enemies[0];
        castX = focus.x;
        castY = focus.y;
      }
      this.triggerOverSummon(castX, castY);
    } else if (this.dragMode === 'unit' && this.dragUnit) {
      if (this.linkedUnits.length >= 2) {
        this.executeResonanceCombo(this.linkedUnits);
      } else {
        const dragDist = Math.hypot(x - this.downX, y - this.downY);
        if (dragDist <= 16) {
          // Quick Tap on a creature -> Cast its Active Tactical Skill!
          this.executeUnitSkill(this.dragUnit);
        } else {
          // Tactical Reposition / Dodge / Collect Rift Orb!
          const clampedX = Math.max(38, Math.min(ARENA_W - 38, x));
          const clampedY = Math.max(205, Math.min(ARENA_H - 110, y));
          const wasInDanger = this.isPointInTelegraph(this.dragUnit.x, this.dragUnit.y);
          const nowSafe = !this.isPointInTelegraph(clampedX, clampedY);
          this.dragUnit.targetX = clampedX;
          this.dragUnit.targetY = clampedY;
          this.dragUnit.dashTimer = 0.24;
          this.spawnBurst(this.dragUnit.x, this.dragUnit.y, ELEMENT_META[this.dragUnit.def.element].color, 7);

          if (wasInDanger && nowSafe) {
            this.perfectDodges += 1;
            const bonusPrisma = this.activeBlessings.has('frost_dodge') ? 40 : 24;
            this.dragUnit.prisma = Math.min(100, this.dragUnit.prisma + bonusPrisma);
            sound.playPerfectDodge();
            this.addFloatingText(clampedX, clampedY - 34, `✦ ESQUIVA PERFEITA! +${bonusPrisma}%`, '#0284c7', 1.15);
            this.spawnRing(clampedX, clampedY, '#38bdf8', 54);
            if (this.activeBlessings.has('frost_dodge')) {
              for (const e of this.enemies) e.freezeTimer = Math.max(e.freezeTimer, 2.2);
            }
          }
        }
      }
    }

    this.dragMode = 'none';
    this.dragUnit = null;
    this.linkedUnits = [];
    this.previewCombo = null;
  }

  private isPointInTelegraph(px: number, py: number): boolean {
    for (const t of this.telegraphs) {
      if (t.kind === 'circle') {
        if (Math.hypot(px - t.x, py - t.y) <= t.radius + 16) return true;
      } else if (t.kind === 'line' && t.x2 !== undefined && t.y2 !== undefined) {
        const d = pointToSegmentDist(px, py, t.x, t.y, t.x2, t.y2);
        if (d <= (t.width ?? 34) / 2 + 16) return true;
      } else if (t.kind === 'cross') {
        const halfW = (t.width ?? 42) / 2 + 14;
        if (Math.abs(px - t.x) <= halfW || Math.abs(py - t.y) <= halfW) return true;
      }
    }
    return false;
  }

  private emitSpellVfx(
    kind: SpellVfxKind,
    x: number,
    y: number,
    colorA: string,
    colorB: string,
    duration = 1.25,
    points?: { x: number; y: number }[]
  ): void {
    this.spellVfx.push({
      id: nextId('vfx'),
      kind,
      x,
      y,
      points,
      colorA,
      colorB,
      elapsed: 0,
      duration,
    });
  }

  private executeResonanceCombo(chain: BattleUnit[]): void {
    const elements = chain.map((u) => u.def.element);
    const combo = resolveCombo(elements);
    const isTriple = chain.length >= 3;

    let totalAtk = 0;
    let hasVoltlynx = false;
    let hasTsukimi = false;
    let hasZephyra = false;
    let hasDiamondTitan = false;
    let hasTopazBreaker = false;
    let hasEmeraldVital = false;

    for (const u of chain) {
      u.prisma = 0;
      u.attackAnim = 1;
      totalAtk += u.atk;
      if (u.def.id === 'voltlynx') hasVoltlynx = true;
      if (u.def.id === 'tsukimi') hasTsukimi = true;
      if (u.def.id === 'zephyra') hasZephyra = true;
      if (u.relicId === 'diamond_titan') hasDiamondTitan = true;
      if (u.relicId === 'topaz_breaker') hasTopazBreaker = true;
      if (u.relicId === 'emerald_vital') hasEmeraldVital = true;
      this.spawnRing(u.x, u.y, combo.colorA, 55);
    }

    const blessingAmp = this.activeBlessings.has('combo_amp') ? 1.4 : 1.0;
    const relicComboMult = hasDiamondTitan ? 1.35 : 1.0;
    const relicBreakMult = hasTopazBreaker ? 1.5 : 1.0;
    const relicVitalMult = hasEmeraldVital ? 1.25 : 1.0;

    const avgAtk = totalAtk / chain.length;
    const baseDamage = Math.round(avgAtk * combo.powerMult * (hasVoltlynx ? 1.25 : 1) * blessingAmp * relicComboMult);
    const breakDamage = Math.round((isTriple ? 1150 : 620) * blessingAmp * relicBreakMult);

    this.combosUsed += 1;
    this.portalGems = Math.min(3, this.portalGems + (isTriple ? 2 : 1));
    if (!this.save.discoveredCombos.includes(combo.id)) {
      this.save.discoveredCombos.push(combo.id);
    }

    sound.playCutIn();
    sound.playCombo(isTriple);
    this.hitStopTimer = isTriple ? 0.095 : 0.06;
    this.screenShake = isTriple ? 15 : 10;
    this.cutIn = {
      title: combo.name,
      subtitle: elements.map((e) => `${ELEMENT_META[e].icon} ${ELEMENT_META[e].label}`).join(' → '),
      quote: `"${chain[0].def.battleShout}"`,
      colorA: combo.colorA,
      colorB: combo.colorB,
      creatureIds: chain.map((u) => u.def.id),
      timer: 0,
      duration: 1.15,
    };

    const centerEnemy = this.enemies.find((e) => e.isBoss || e.isElite) ?? this.enemies[0];
    const cx = centerEnemy ? centerEnemy.x : ARENA_W / 2;
    const cy = centerEnemy ? centerEnemy.y : 165;

    switch (combo.effect) {
      case 'vortex_blast':
      case 'storm_vortex': {
        this.emitSpellVfx('tornado', cx, cy, combo.colorA, combo.colorB, 1.35);
        this.spawnRing(cx, cy, combo.colorA, 125);
        this.spawnRing(cx, cy, combo.colorB, 92);
        for (const e of this.enemies) {
          if (e.archetype !== 'crystal_totem') {
            e.x += (cx - e.x) * 0.55;
            e.y += (cy - e.y) * 0.45;
          }
          this.damageEnemy(e, baseDamage, combo.colorA, true, breakDamage);
          e.burnTimer = Math.max(e.burnTimer, 3.5);
        }
        break;
      }
      case 'ember_fan': {
        this.emitSpellVfx('meteor', cx, cy, '#f97316', '#fde047', 1.15);
        const origin = chain[chain.length - 1];
        for (let i = -4; i <= 4; i++) {
          const angle = -Math.PI / 2 + i * 0.16;
          this.projectiles.push({
            id: nextId('proj'),
            fromAlly: true,
            x: origin.x,
            y: origin.y - 12,
            vx: Math.cos(angle) * 460,
            vy: Math.sin(angle) * 460,
            radius: 10,
            damage: Math.round(baseDamage * 0.68),
            color: '#f97316',
            trailColor: '#fef08a',
            element: 'chama',
            pierce: true,
            hitIds: new Set(),
            life: 1.5,
          });
        }
        for (const e of this.enemies) this.shredBreakShield(e, Math.round(breakDamage * 0.7));
        break;
      }
      case 'superconduct_chain':
      case 'thunder_dash': {
        const origin = chain[chain.length - 1];
        const pts: { x: number; y: number }[] = [{ x: origin.x, y: origin.y }];
        for (const e of this.enemies.slice(0, 6)) {
          pts.push({ x: e.x, y: e.y });
        }
        if (pts.length < 2) pts.push({ x: cx, y: cy });
        this.emitSpellVfx('chain_lightning', cx, cy, '#fde047', '#38bdf8', 1.05, pts);
        this.spawnRing(cx, cy, combo.colorB, 110);
        for (const e of this.enemies) {
          this.damageEnemy(e, Math.round(baseDamage * 1.05), '#eab308', true, breakDamage);
          e.freezeTimer = Math.max(e.freezeTimer, 2.2);
          e.armorBreakTimer = Math.max(e.armorBreakTimer, 4.5);
          this.spawnBurst(e.x, e.y, '#38bdf8', 10);
        }
        break;
      }
      case 'gale_heal':
      case 'radiant_aegis':
      case 'eclipse_drain': {
        this.emitSpellVfx('solar_beam', cx, cy, combo.colorA, combo.colorB, 1.3);
        this.healSquad(
          Math.round(baseDamage * 0.58 * relicVitalMult),
          combo.effect === 'radiant_aegis' ? Math.round(baseDamage * 0.65 * relicVitalMult) : 0
        );
        for (const e of this.enemies) {
          this.damageEnemy(e, Math.round(baseDamage * 0.85), combo.colorA, true, breakDamage);
          e.armorBreakTimer = Math.max(e.armorBreakTimer, 5);
        }
        break;
      }
      case 'frost_nova':
      case 'steam_burst': {
        this.emitSpellVfx('frost_pillars', cx, cy, '#06b6d4', combo.colorB, 1.3);
        this.spawnRing(cx, cy, '#06b6d4', 130);
        for (const e of this.enemies) {
          this.damageEnemy(e, Math.round(baseDamage * 1.08), combo.colorA, true, breakDamage);
          e.freezeTimer = Math.max(e.freezeTimer, 2.8);
          e.armorBreakTimer = Math.max(e.armorBreakTimer, 4);
        }
        break;
      }
      case 'prism_judgment':
      case 'solar_meteor':
      default: {
        this.emitSpellVfx('meteor', cx, cy, combo.colorA, '#fbbf24', 1.35);
        if (isTriple) {
          this.emitSpellVfx('solar_beam', cx, cy, combo.colorB, '#38bdf8', 1.45);
        }
        this.spawnRing(cx, cy, combo.colorA, 150);
        this.spawnRing(cx, cy, '#fbbf24', 110);
        for (const e of this.enemies) {
          this.damageEnemy(e, Math.round(baseDamage * 1.15), combo.colorA, true, breakDamage);
          e.burnTimer = Math.max(e.burnTimer, 4);
          e.armorBreakTimer = Math.max(e.armorBreakTimer, 5);
        }
        if (isTriple) {
          this.healSquad(Math.round(baseDamage * 0.45 * relicVitalMult), Math.round(180 * relicVitalMult));
        }
        break;
      }
    }

    if (hasTsukimi) {
      this.healSquad(Math.round(190 * relicVitalMult), 0);
      for (const e of this.enemies) e.freezeTimer = Math.max(e.freezeTimer, 2.0);
    }
    if (hasZephyra) {
      for (const u of this.units) if (u.alive) u.buffTimer = Math.max(u.buffTimer, 4.5);
    }
  }

  private triggerOverSummon(x: number, y: number): void {
    const def = CREATURES[this.save.guardian];
    const owned = this.save.owned[def.id];
    const stars = owned?.stars ?? 0;
    const level = owned?.level ?? 1;
    const relicId = this.save.equippedRelics[def.id] as RelicId | undefined;
    const stats = getCreatureStats(def.id, stars, level, relicId);

    this.portalGems = 0;
    this.overSummons += 1;
    sound.playCutIn();
    sound.playPortalSummon();
    this.hitStopTimer = 0.095;
    this.screenShake = 17;

    this.emitSpellVfx('portal_rift', x, y, def.primaryColor, def.accentColor, 1.55);

    this.cutIn = {
      title: `OVER-SUMMON: ${def.name.toUpperCase()}`,
      subtitle: def.skillName,
      quote: `"${def.battleShout}"`,
      colorA: def.primaryColor,
      colorB: def.accentColor,
      creatureIds: [def.id],
      timer: 0,
      duration: 1.3,
    };

    this.spawnRing(x, y, def.primaryColor, 155);
    this.spawnRing(x, y, def.accentColor, 110);
    this.spawnBurst(x, y, '#fbbf24', 26);

    const entryDamage = Math.round(stats.atk * 4.2);
    const breakMult = relicId === 'topaz_breaker' ? 1.5 : 1.0;
    for (const e of this.enemies) {
      const dist = Math.hypot(e.x - x, e.y - y);
      if (dist <= 185) {
        this.damageEnemy(e, entryDamage, def.primaryColor, true, Math.round(1200 * breakMult));
      } else {
        this.damageEnemy(e, Math.round(entryDamage * 0.55), def.primaryColor, false, Math.round(600 * breakMult));
      }
      if (def.id === 'sylphina' && e.archetype !== 'crystal_totem') {
        e.x += (x - e.x) * 0.65;
        e.y += (y - e.y) * 0.65;
      }
    }

    if (def.id === 'aurelion') {
      this.healSquad(240, 340);
    } else if (def.id === 'sylphina') {
      for (const u of this.units) {
        if (u.alive && !u.isGuardian) u.prisma = Math.min(100, u.prisma + 40);
      }
      this.addFloatingText(ARENA_W / 2, 340, '🍃 +40% PRISMA PARA TODOS!', '#10b981', 1.15);
    }

    const gMaxHp = Math.round(stats.hp * 1.25);
    const duration = this.activeBlessings.has('titan_flame') ? 20 : 14;
    this.units.push({
      uid: nextId('guardian'),
      def,
      stars,
      level,
      relicId,
      x,
      y: Math.max(210, Math.min(ARENA_H - 125, y)),
      targetX: x,
      targetY: Math.max(210, Math.min(ARENA_H - 125, y)),
      hp: gMaxHp,
      maxHp: gMaxHp,
      shield: 0,
      atk: stats.atk,
      prisma: 0,
      atkCooldown: 0.35,
      skillCooldown: 99,
      skillMaxCooldown: 99,
      hitFlash: 0,
      bobPhase: 0,
      attackAnim: 0,
      alive: true,
      isGuardian: true,
      guardianTimer: duration,
      dashTimer: 0,
      buffTimer: 0,
      tauntTimer: 0,
    });
  }

  private healSquad(healAmount: number, shieldAmount: number): void {
    for (const u of this.units) {
      if (!u.alive || u.isGuardian) continue;
      if (healAmount > 0) {
        const actual = Math.min(u.maxHp - u.hp, healAmount);
        u.hp += actual;
        if (actual > 0) this.addFloatingText(u.x, u.y - 24, `+${actual}`, '#10b981', 0.95);
      }
      if (shieldAmount > 0) {
        u.shield = Math.min(Math.round(u.maxHp * 0.55), u.shield + shieldAmount);
      }
      this.spawnBurst(u.x, u.y, '#34d399', 6);
    }
  }

  private shredBreakShield(enemy: BattleEnemy, amount: number): void {
    if (enemy.breakShield <= 0 || amount <= 0) return;
    enemy.breakShield = Math.max(0, enemy.breakShield - amount);
    if (enemy.breakShield <= 0) {
      enemy.staggerTimer = 5.5;
      enemy.atkCooldown = 2.0;
      this.hitStopTimer = 0.085;
      this.screenShake = Math.max(this.screenShake, 14);
      sound.playShieldBreak();
      this.spawnRing(enemy.x, enemy.y, '#fbbf24', 120);
      this.addFloatingText(enemy.x, enemy.y - enemy.radius - 26, '💥 QUEBRA DE ESCUDO! +75% DANO', '#f59e0b', 1.25);
    }
  }

  private damageEnemy(
    enemy: BattleEnemy,
    rawDamage: number,
    color: string,
    isCrit: boolean,
    breakPower = 0
  ): void {
    if (breakPower > 0) {
      this.shredBreakShield(enemy, breakPower);
    }
    let mult = enemy.armorBreakTimer > 0 ? 1.28 : 1.0;
    if (enemy.staggerTimer > 0) {
      mult *= 1.75; // Massive reward for breaking boss/elite shields!
    } else if (enemy.breakShield > 0) {
      mult *= 0.58; // Shield reduces raw HP damage until broken!
    }

    const dmg = Math.max(1, Math.round(rawDamage * mult));
    enemy.hp = Math.max(0, enemy.hp - dmg);
    enemy.hitFlash = 0.14;
    this.addFloatingText(
      enemy.x + (Math.random() - 0.5) * 24,
      enemy.y - enemy.radius - 6,
      isCrit || enemy.staggerTimer > 0 ? `${dmg}!` : `${dmg}`,
      enemy.staggerTimer > 0 ? '#f59e0b' : isCrit ? '#f59e0b' : color,
      isCrit || enemy.staggerTimer > 0 ? 1.22 : 0.92
    );
    this.spawnBurst(enemy.x, enemy.y, color, isCrit ? 9 : 4);
    sound.playHit(isCrit);
  }

  private damageUnit(unit: BattleUnit, rawDamage: number): void {
    if (!unit.alive || unit.dashTimer > 0.05) return;
    let dmg = rawDamage;
    if (unit.def.id === 'glacius') dmg = Math.round(dmg * 0.75);
    if (unit.shield > 0) {
      const absorbed = Math.min(unit.shield, dmg);
      unit.shield -= absorbed;
      dmg -= absorbed;
    }
    if (dmg > 0) {
      unit.hp = Math.max(0, unit.hp - dmg);
      unit.hitFlash = 0.18;
      this.addFloatingText(unit.x, unit.y - 26, `-${dmg}`, '#ef4444', 1.0);
    } else {
      this.addFloatingText(unit.x, unit.y - 26, 'BLOQUEADO', '#0284c7', 0.85);
    }
    if (!unit.isGuardian) {
      unit.prisma = Math.min(100, unit.prisma + 6);
    }
    if (unit.hp <= 0) {
      unit.alive = false;
      this.spawnBurst(unit.x, unit.y, '#ef4444', 16);
      this.addFloatingText(unit.x, unit.y - 10, 'NOCAUTE!', '#dc2626', 1.15);
    }
  }

  public update(realDt: number): void {
    if (this.finished || this.pendingBlessings) return;
    const clampedReal = Math.min(0.05, realDt);

    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - clampedReal * 32);
    }

    if (this.bossAlert) {
      this.bossAlert.timer -= clampedReal;
      if (this.bossAlert.timer <= 0) this.bossAlert = null;
    }

    if (this.cutIn) {
      this.cutIn.timer += clampedReal;
      if (this.cutIn.timer >= this.cutIn.duration) {
        this.cutIn = null;
      }
    }

    // Crisp anime Hit-Stop pause on Shield Break / Triple Elo / Over-Summon!
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - clampedReal);
      this.updateSpellVfx(clampedReal * 0.5);
      return;
    }

    const targetScale = this.cutIn ? 0.12 : this.dragMode !== 'none' ? 0.18 : this.speedMult;
    this.timeScale += (targetScale - this.timeScale) * Math.min(1, clampedReal * 14);
    const dt = clampedReal * this.timeScale;
    this.elapsed += dt;

    this.updateSpellVfx(clampedReal);
    this.updateUnits(dt);
    this.updateOrbs(dt);
    this.updateEnemies(dt);
    this.updateTelegraphs(dt);
    this.updateProjectiles(dt);
    this.updateParticles(clampedReal);
    this.updateTexts(clampedReal);

    const aliveAllies = this.units.filter((u) => u.alive && !u.isGuardian);
    if (aliveAllies.length === 0) {
      this.finishBattle(false);
      return;
    }

    if (this.enemies.length === 0) {
      this.waveDelay -= dt;
      if (this.waveDelay <= 0) {
        const nextWave = this.waveIndex + 1;
        if (nextWave < this.stage.waves.length) {
          const bossWaveIdx = this.stage.waves.length - 1;
          const midWaveIdx = Math.min(2, bossWaveIdx - 1);
          // Offer Roguelike Rift Blessing before mid-wave and final boss wave!
          if ((nextWave === midWaveIdx || nextWave === bossWaveIdx) && !this.blessingWavesTriggered.has(nextWave) && this.onBlessingPrompt) {
            this.blessingWavesTriggered.add(nextWave);
            const pool = BLESSING_POOL.filter((b) => !this.activeBlessings.has(b.id));
            const shuffled = [...(pool.length >= 3 ? pool : BLESSING_POOL)].sort(() => Math.random() - 0.5);
            this.pendingBlessings = shuffled.slice(0, 3);
            this.onBlessingPrompt(this.pendingBlessings);
            return;
          }
          this.waveDelay = 1.25;
          this.spawnWave(nextWave);
        } else {
          this.finishBattle(true);
        }
      }
    }
  }

  private updateSpellVfx(dt: number): void {
    for (let i = this.spellVfx.length - 1; i >= 0; i--) {
      const v = this.spellVfx[i];
      v.elapsed += dt;
      if (v.elapsed >= v.duration) {
        this.spellVfx.splice(i, 1);
      }
    }
  }

  private updateOrbs(dt: number): void {
    this.orbSpawnTimer -= dt;
    if (this.orbSpawnTimer <= 0 && this.orbs.length < 2 && this.enemies.length > 0) {
      this.orbSpawnTimer = 8.5;
      const kinds: RiftOrbKind[] = ['prisma', 'heal', 'fury'];
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      const ox = 64 + Math.random() * (ARENA_W - 128);
      const oy = 250 + Math.random() * 210;
      this.orbs.push({
        id: nextId('orb'),
        kind,
        x: ox,
        y: oy,
        life: 14,
        maxLife: 14,
        bobPhase: Math.random() * 6,
      });
      this.spawnRing(ox, oy, kind === 'prisma' ? '#eab308' : kind === 'heal' ? '#10b981' : '#f97316', 44);
    }

    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const orb = this.orbs[i];
      orb.life -= dt;
      orb.bobPhase += dt * 4;
      if (orb.life <= 0) {
        this.orbs.splice(i, 1);
        continue;
      }

      // Any friendly unit stepping near the orb collects it!
      let collected = false;
      for (const u of this.units) {
        if (!u.alive || u.isGuardian) continue;
        if (Math.hypot(u.x - orb.x, u.y - orb.y) <= 38) {
          collected = true;
          this.orbsCollected += 1;
          sound.playPerfectDodge();
          if (orb.kind === 'prisma') {
            for (const a of this.units) if (a.alive && !a.isGuardian) a.prisma = Math.min(100, a.prisma + 32);
            this.addFloatingText(orb.x, orb.y - 24, '⚡ ORBE: +32% PRISMA!', '#eab308', 1.15);
            this.spawnRing(orb.x, orb.y, '#eab308', 70);
          } else if (orb.kind === 'heal') {
            this.healSquad(220, 120);
            this.addFloatingText(orb.x, orb.y - 24, '💚 ORBE: CURA + ESCUDO!', '#10b981', 1.15);
            this.spawnRing(orb.x, orb.y, '#10b981', 70);
          } else {
            for (const a of this.units) if (a.alive) a.buffTimer = Math.max(a.buffTimer, 8.0);
            this.addFloatingText(orb.x, orb.y - 24, '🔥 ORBE: FÚRIA +40%!', '#f97316', 1.15);
            this.spawnRing(orb.x, orb.y, '#f97316', 70);
          }
          break;
        }
      }
      if (collected) this.orbs.splice(i, 1);
    }
  }

  private updateUnits(dt: number): void {
    const prismaRateMult = this.activeBlessings.has('prisma_haste') ? 1.38 : 1.0;

    for (let i = this.units.length - 1; i >= 0; i--) {
      const u = this.units[i];
      if (!u.alive) continue;

      u.bobPhase += dt * 4.2;
      if (u.hitFlash > 0) u.hitFlash = Math.max(0, u.hitFlash - dt);
      if (u.attackAnim > 0) u.attackAnim = Math.max(0, u.attackAnim - dt * 3.8);
      if (u.dashTimer > 0) u.dashTimer = Math.max(0, u.dashTimer - dt);
      if (u.buffTimer > 0) u.buffTimer = Math.max(0, u.buffTimer - dt);
      if (u.tauntTimer > 0) u.tauntTimer = Math.max(0, u.tauntTimer - dt);
      if (!u.isGuardian && u.skillCooldown > 0) {
        u.skillCooldown = Math.max(0, u.skillCooldown - dt);
      }

      if (u.isGuardian && u.guardianTimer !== undefined) {
        u.guardianTimer -= dt;
        if (u.guardianTimer <= 0) {
          this.spawnBurst(u.x, u.y, u.def.primaryColor, 18);
          this.units.splice(i, 1);
          continue;
        }
      }

      const dx = u.targetX - u.x;
      const dy = u.targetY - u.y;
      const moveLerp = u.dashTimer > 0 ? 18 : 8;
      u.x += dx * Math.min(1, dt * moveLerp);
      u.y += dy * Math.min(1, dt * moveLerp);

      const unitPrismaMult = prismaRateMult * (u.relicId === 'sapphire_prisma' ? 1.32 : 1.0);
      if (!u.isGuardian) {
        u.prisma = Math.min(100, u.prisma + dt * 4.5 * unitPrismaMult);
      }

      const atkBuff = u.buffTimer > 0 ? 1.4 : 1.0;
      u.atkCooldown -= dt * (u.buffTimer > 0 ? 1.32 : 1.0);
      if (u.atkCooldown <= 0 && this.enemies.length > 0) {
        const target = this.findNearestEnemy(u.x, u.y);
        if (target) {
          u.atkCooldown = 1 / u.def.atkSpeed;
          u.attackAnim = 1;
          const angle = Math.atan2(target.y - u.y, target.x - u.x);
          const speed = u.def.role === 'bastiao' ? 360 : 450;
          const pierce = u.def.id === 'ignis_rex' || u.def.id === 'coralli';
          this.projectiles.push({
            id: nextId('p'),
            fromAlly: true,
            x: u.x,
            y: u.y - 10,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: u.isGuardian ? 11 : 7,
            damage: Math.round(u.atk * atkBuff),
            color: ELEMENT_META[u.def.element].color,
            trailColor: u.def.accentColor,
            element: u.def.element,
            pierce,
            hitIds: pierce ? new Set() : undefined,
            life: 1.4,
          });
          if (!u.isGuardian) {
            u.prisma = Math.min(100, u.prisma + u.def.prismaGain * unitPrismaMult);
          }

          if (u.def.id === 'lumina') {
            const count = (this.attackCounters.get(u.uid) ?? 0) + 1;
            this.attackCounters.set(u.uid, count);
            if (count % 4 === 0) {
              const lowest = this.units
                .filter((a) => a.alive && !a.isGuardian)
                .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
              if (lowest) {
                const heal = Math.round(u.atk * 1.4 * (u.relicId === 'emerald_vital' ? 1.25 : 1));
                lowest.hp = Math.min(lowest.maxHp, lowest.hp + heal);
                this.addFloatingText(lowest.x, lowest.y - 24, `+${heal}`, '#10b981', 0.9);
              }
            }
          }
        }
      }
    }
  }

  private spawnCrystalTotem(anchorX: number, anchorY: number): void {
    const scale = this.stage.statScale ?? 1;
    const spec = ENEMY_SPECS.crystal_totem;
    const hp = Math.round(spec.hp * scale);
    const offset = Math.random() < 0.5 ? -95 : 95;
    const tx = Math.max(54, Math.min(ARENA_W - 54, anchorX + offset));
    const ty = Math.max(108, Math.min(255, anchorY + 46));
    this.enemies.push({
      uid: nextId('enemy'),
      archetype: 'crystal_totem',
      name: spec.name,
      element: spec.element,
      isBoss: false,
      x: tx,
      y: ty,
      radius: spec.radius,
      hp,
      maxHp: hp,
      breakShield: 0,
      maxBreakShield: 0,
      staggerTimer: 0,
      atk: 0,
      speed: 0,
      atkCooldown: 99,
      skillCooldown: 3.4,
      hitFlash: 0,
      burnTimer: 0,
      freezeTimer: 0,
      armorBreakTimer: 0,
      bobPhase: Math.random() * 6,
      attackAnim: 0,
      enraged: false,
    });
    this.spawnRing(tx, ty, '#34d399', 64);
    this.addFloatingText(tx, ty - 26, '💎 CRISTAL CURATIVO!', '#10b981', 1.05);
  }

  private updateEnemies(dt: number): void {
    const scale = this.stage.statScale ?? 1;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hp <= 0) {
        this.spawnBurst(e.x, e.y, ELEMENT_META[e.element].color, e.isBoss ? 28 : 12);
        this.enemies.splice(i, 1);
        continue;
      }

      e.bobPhase += dt * 3.5;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.attackAnim > 0) e.attackAnim = Math.max(0, e.attackAnim - dt * 3.5);
      if (e.armorBreakTimer > 0) e.armorBreakTimer = Math.max(0, e.armorBreakTimer - dt);

      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        if (Math.random() < dt * 3.2) {
          this.damageEnemy(e, Math.round(e.maxHp * 0.01 + 22), '#f97316', false, 18);
        }
      }

      // Stationary Healing Crystal Totem pulses +5% HP to boss/allies every 3.6s until destroyed!
      if (e.archetype === 'crystal_totem') {
        e.skillCooldown -= dt;
        if (e.skillCooldown <= 0) {
          e.skillCooldown = 3.6;
          this.spawnRing(e.x, e.y, '#10b981', 120);
          let healedAny = false;
          for (const ally of this.enemies) {
            if (ally.archetype === 'crystal_totem' || ally.hp >= ally.maxHp) continue;
            const amount = Math.round(ally.maxHp * 0.055);
            ally.hp = Math.min(ally.maxHp, ally.hp + amount);
            healedAny = true;
            this.addFloatingText(ally.x, ally.y - ally.radius - 10, `+${amount}`, '#10b981', 0.92);
          }
          if (healedAny) {
            this.addFloatingText(e.x, e.y - 28, '💎 PULSO CURATIVO!', '#059669', 0.95);
          }
        }
        continue;
      }

      // Staggered boss/elite cannot move or attack until timer ends, then regenerates 65% shield!
      if (e.staggerTimer > 0) {
        e.staggerTimer -= dt;
        if (e.staggerTimer <= 0 && e.maxBreakShield > 0) {
          e.breakShield = Math.round(e.maxBreakShield * 0.65);
          this.addFloatingText(e.x, e.y - e.radius - 18, '🛡️ ESCUDO RESTAURADO!', '#38bdf8', 1.0);
        }
        continue;
      }

      const frozenFactor = e.freezeTimer > 0 ? 0.25 : 1.0;
      if (e.freezeTimer > 0) e.freezeTimer = Math.max(0, e.freezeTimer - dt);

      // Boss enrage at 50% HP: restores shield + summons 2 guards (or healing totem for Crystal Archon)!
      if (e.isBoss && !e.enraged && e.hp <= e.maxHp * 0.5) {
        e.enraged = true;
        e.breakShield = Math.round(e.maxBreakShield * 0.85);
        this.addFloatingText(e.x, e.y - e.radius - 16, '🔥 FÚRIA DO CHEFE! +REFORÇOS', '#dc2626', 1.25);
        this.spawnRing(e.x, e.y, '#ef4444', 105);

        if (e.archetype === 'boss_crystal_archon') {
          this.spawnCrystalTotem(e.x, e.y);
        }

        const minionType: EnemyArchetype =
          e.archetype === 'boss_solar_dragon'
            ? 'drake_ash'
            : e.archetype === 'boss_storm_sovereign'
              ? 'wisp_storm'
              : e.archetype === 'boss_crystal_archon'
                ? 'crab_frost'
                : e.archetype === 'serpent_frost'
                  ? 'wisp_storm'
                  : 'wolf_ember';
        const spec = ENEMY_SPECS[minionType];
        const sides = e.archetype === 'boss_crystal_archon' ? [1] : [-1, 1];
        for (const side of sides) {
          const mx = Math.max(54, Math.min(ARENA_W - 54, e.x + side * 95));
          const my = Math.min(240, e.y + 38);
          const mHp = Math.round(spec.hp * 0.8 * scale);
          this.enemies.push({
            uid: nextId('enemy'),
            archetype: minionType,
            name: spec.name,
            element: spec.element,
            isBoss: false,
            x: mx,
            y: my,
            radius: spec.radius,
            hp: mHp,
            maxHp: mHp,
            breakShield: 0,
            maxBreakShield: 0,
            staggerTimer: 0,
            atk: Math.round(spec.atk * Math.min(2.2, 1 + (scale - 1) * 0.55)),
            speed: spec.speed,
            atkCooldown: 1.4,
            skillCooldown: 5.5,
            hitFlash: 0,
            burnTimer: 0,
            freezeTimer: 0,
            armorBreakTimer: 0,
            bobPhase: side,
            attackAnim: 0,
            enraged: false,
          });
          this.spawnBurst(mx, my, ELEMENT_META[spec.element].color, 12);
        }
      }

      const target = this.findNearestAlly(e.x, e.y);
      if (!target) continue;

      const preferredY = e.isBoss ? 148 : 218;
      const dist = Math.hypot(target.x - e.x, target.y - e.y);
      if (e.y < preferredY || (!e.isBoss && dist > 165)) {
        const ang = Math.atan2(target.y - e.y, target.x - e.x);
        e.x += Math.cos(ang) * e.speed * frozenFactor * dt;
        e.y += Math.sin(ang) * e.speed * frozenFactor * dt;
        e.x = Math.max(36, Math.min(ARENA_W - 36, e.x));
        e.y = Math.max(85, Math.min(345, e.y));
      }

      e.atkCooldown -= dt * frozenFactor * (e.enraged ? 1.25 : 1);
      if (e.atkCooldown <= 0) {
        e.atkCooldown = e.isBoss ? 1.65 : 2.2;
        e.attackAnim = 1;
        const ang = Math.atan2(target.y - e.y, target.x - e.x);
        this.projectiles.push({
          id: nextId('ep'),
          fromAlly: false,
          x: e.x,
          y: e.y + 10,
          vx: Math.cos(ang) * 235,
          vy: Math.sin(ang) * 235,
          radius: e.isBoss ? 9 : 6,
          damage: e.atk,
          color: '#ef4444',
          trailColor: '#fca5a5',
          element: e.element,
          life: 2.2,
        });
      }

      e.skillCooldown -= dt * frozenFactor * (e.enraged ? 1.32 : 1);
      if (e.skillCooldown <= 0) {
        if (e.isBoss || e.isElite) {
          e.skillCooldown = e.enraged ? 3.2 : 4.2;
          if (e.archetype === 'boss_crystal_archon') {
            const totemsCount = this.enemies.filter((x) => x.archetype === 'crystal_totem').length;
            if (totemsCount < 2 && Math.random() < 0.48) {
              this.spawnCrystalTotem(e.x, e.y);
              this.bossAlert = { text: '💎 ARCONTE: INVOCAÇÃO DO CRISTAL!', timer: 1.8, maxTimer: 1.8, color: '#0284c7' };
            } else {
              const isLine = Math.random() < 0.5;
              const atkName = isLine ? '❄️ LANÇA BOREAL' : '❄️ PRISÃO DE SAFIRA';
              this.bossAlert = { text: `⚠ ${e.name.toUpperCase()}: ${atkName}!`, timer: 1.8, maxTimer: 1.8, color: '#0284c7' };
              this.telegraphs.push({
                id: nextId('tel'),
                kind: isLine ? 'line' : 'circle',
                x: isLine ? e.x : target.x,
                y: isLine ? e.y : target.y,
                x2: target.x,
                y2: ARENA_H - 60,
                radius: 72,
                width: 54,
                duration: 1.75,
                elapsed: 0,
                damage: Math.round(e.atk * 1.8),
                sourceUid: e.uid,
                color: '#06b6d4',
                attackName: atkName,
              });
            }
          } else if (e.archetype === 'boss_storm_sovereign') {
            if (Math.random() < 0.5) {
              const atkName = '⚡ JULGAMENTO DOS RELÂMPAGOS';
              this.bossAlert = { text: `⚠ SOBERANO: ${atkName}!`, timer: 1.85, maxTimer: 1.85, color: '#ca8a04' };
              this.telegraphs.push({
                id: nextId('tel'),
                kind: 'cross',
                x: target.x,
                y: target.y,
                radius: 76,
                width: 48,
                duration: 1.8,
                elapsed: 0,
                damage: Math.round(e.atk * 1.85),
                sourceUid: e.uid,
                color: '#eab308',
                attackName: atkName,
              });
            } else {
              const atkName = '⚡ TEMPESTADE DUPLA';
              this.bossAlert = { text: `⚠ SOBERANO: ${atkName}!`, timer: 1.75, maxTimer: 1.75, color: '#ca8a04' };
              const allies = this.units.filter((u) => u.alive);
              const secondTarget = allies.find((u) => u.uid !== target.uid) ?? target;
              for (const tUnit of [target, secondTarget]) {
                this.telegraphs.push({
                  id: nextId('tel'),
                  kind: 'circle',
                  x: tUnit.x,
                  y: tUnit.y,
                  radius: 62,
                  duration: 1.7,
                  elapsed: 0,
                  damage: Math.round(e.atk * 1.7),
                  sourceUid: e.uid,
                  color: '#eab308',
                  attackName: atkName,
                });
              }
            }
          } else if (e.archetype === 'boss_solar_dragon') {
            const isCross = Math.random() < 0.5;
            const atkName = isCross ? '☄️ CRUZ DA COROA SOLAR' : '🔥 METEORO DO ALTAR';
            this.bossAlert = { text: `⚠ DRAKON SOLAR: ${atkName}!`, timer: 1.9, maxTimer: 1.9, color: '#dc2626' };
            this.telegraphs.push({
              id: nextId('tel'),
              kind: isCross ? 'cross' : 'circle',
              x: target.x,
              y: target.y,
              radius: 76,
              width: 50,
              duration: 1.85,
              elapsed: 0,
              damage: Math.round(e.atk * 1.9),
              sourceUid: e.uid,
              color: '#ef4444',
              attackName: atkName,
            });
          } else if (e.archetype === 'serpent_frost') {
            const atkName = '🌊 SOPRO DO ABISMO';
            this.bossAlert = { text: `⚠ SERPENTE: ${atkName}!`, timer: 1.8, maxTimer: 1.8, color: '#0284c7' };
            this.telegraphs.push({
              id: nextId('tel'),
              kind: 'line',
              x: e.x,
              y: e.y,
              x2: target.x,
              y2: ARENA_H - 60,
              radius: 40,
              width: 56,
              duration: 1.75,
              elapsed: 0,
              damage: Math.round(e.atk * 1.75),
              sourceUid: e.uid,
              color: '#06b6d4',
              attackName: atkName,
            });
          } else {
            const atkName = e.isBoss ? '🌿 TERREMOTO ANCESTRAL' : '💥 INVESTIDA ELITE';
            if (e.isBoss) {
              this.bossAlert = { text: `⚠ ${e.name.toUpperCase()}: ${atkName}!`, timer: 1.8, maxTimer: 1.8, color: '#dc2626' };
            }
            this.telegraphs.push({
              id: nextId('tel'),
              kind: 'circle',
              x: target.x,
              y: target.y,
              radius: 68,
              duration: 1.8,
              elapsed: 0,
              damage: Math.round(e.atk * 1.65),
              sourceUid: e.uid,
              color: '#ef4444',
              attackName: atkName,
            });
          }
        } else if (this.telegraphs.length < 2) {
          e.skillCooldown = 6.2;
          this.telegraphs.push({
            id: nextId('tel'),
            kind: 'circle',
            x: target.x,
            y: target.y,
            radius: 52,
            duration: 1.75,
            elapsed: 0,
            damage: Math.round(e.atk * 1.45),
            sourceUid: e.uid,
            color: '#ef4444',
          });
        }
      }
    }
  }

  private updateTelegraphs(dt: number): void {
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const t = this.telegraphs[i];
      t.elapsed += dt;
      if (t.elapsed >= t.duration) {
        this.screenShake = Math.max(this.screenShake, 6);
        this.spawnRing(t.x, t.y, t.color, t.radius + 16);
        for (const u of this.units) {
          if (!u.alive) continue;
          let hit = false;
          if (t.kind === 'circle') {
            hit = Math.hypot(u.x - t.x, u.y - t.y) <= t.radius + 12;
          } else if (t.kind === 'line' && t.x2 !== undefined && t.y2 !== undefined) {
            hit = pointToSegmentDist(u.x, u.y, t.x, t.y, t.x2, t.y2) <= (t.width ?? 48) / 2 + 12;
          } else if (t.kind === 'cross') {
            const hw = (t.width ?? 46) / 2 + 10;
            hit = Math.abs(u.x - t.x) <= hw || Math.abs(u.y - t.y) <= hw;
          }
          if (hit) {
            this.damageUnit(u, t.damage);
          }
        }
        this.telegraphs.splice(i, 1);
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;

      if (p.life <= 0 || p.x < -30 || p.x > ARENA_W + 30 || p.y < -30 || p.y > ARENA_H + 30) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (p.fromAlly) {
        let consumed = false;
        const isSkillBolt = p.id.startsWith('sk_');
        const hasTopaz = this.units.some((u) => u.alive && u.relicId === 'topaz_breaker' && u.def.element === p.element);
        const topazMult = hasTopaz ? 1.5 : 1.0;
        for (const e of this.enemies) {
          if (p.hitIds?.has(e.uid)) continue;
          if (Math.hypot(p.x - e.x, p.y - e.y) <= e.radius + p.radius) {
            const breakDmg = Math.round((isSkillBolt ? p.damage * 1.45 : p.damage * 0.25) * topazMult);
            this.damageEnemy(e, p.damage, p.color, isSkillBolt, breakDmg);
            if (p.element === 'chama') e.burnTimer = Math.max(e.burnTimer, 2.2);
            if (p.pierce && p.hitIds) {
              p.hitIds.add(e.uid);
            } else {
              consumed = true;
              break;
            }
          }
        }
        if (consumed) this.projectiles.splice(i, 1);
      } else {
        let consumed = false;
        for (const u of this.units) {
          if (!u.alive) continue;
          if (Math.hypot(p.x - u.x, p.y - u.y) <= 22 + p.radius) {
            this.damageUnit(u, p.damage);
            consumed = true;
            break;
          }
        }
        if (consumed) this.projectiles.splice(i, 1);
      }
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.kind === 'petal') {
        pt.angle = (pt.angle ?? 0) + dt * 1.4;
        if (pt.y > ARENA_H + 10) pt.y = -10;
        if (pt.x < -10) pt.x = ARENA_W + 10;
        continue;
      }
      pt.life -= dt;
      if (pt.kind === 'ring') {
        pt.size += dt * 210;
      }
      pt.alpha = Math.max(0, pt.life / pt.maxLife);
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
  }

  private updateTexts(dt: number): void {
    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.y += t.vy * dt;
      t.life -= dt;
      if (t.life <= 0) this.texts.splice(i, 1);
    }
  }

  private findNearestEnemy(x: number, y: number): BattleEnemy | null {
    // Prioritize healing totems if close, otherwise nearest enemy
    let best: BattleEnemy | null = null;
    let bestD = Infinity;
    for (const e of this.enemies) {
      const bias = e.archetype === 'crystal_totem' ? -45 : 0;
      const d = Math.hypot(e.x - x, e.y - y) + bias;
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  private findNearestAlly(x: number, y: number): BattleUnit | null {
    // Active Taunt from Bastiao tank draws all enemy aggro!
    const taunter = this.units.find((u) => u.alive && u.tauntTimer > 0);
    if (taunter) return taunter;

    let best: BattleUnit | null = null;
    let bestD = Infinity;
    for (const u of this.units) {
      if (!u.alive) continue;
      const aggroBonus = u.def.role === 'bastiao' || u.isGuardian ? -55 : 0;
      const d = Math.hypot(u.x - x, u.y - y) + aggroBonus;
      if (d < bestD) {
        bestD = d;
        best = u;
      }
    }
    return best;
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 4,
        color,
        alpha: 1,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        kind: i % 3 === 0 ? 'star' : 'spark',
      });
    }
  }

  private spawnRing(x: number, y: number, color: string, initialMaxSize: number): void {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: Math.max(18, initialMaxSize * 0.25),
      color,
      alpha: 0.9,
      life: 0.38,
      maxLife: 0.38,
      kind: 'ring',
    });
  }

  private addFloatingText(x: number, y: number, text: string, color: string, scale = 1): void {
    this.texts.push({
      x,
      y,
      vy: -36,
      text,
      color,
      scale,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  private finishBattle(victory: boolean): void {
    this.finished = true;
    this.victory = victory;
    let reward = 0;
    let essenceReward = 0;
    let droppedRelic: RelicDef | null = null;
    let firstClear = false;
    let newTowerBest = false;

    if (victory) {
      sound.playVictory();
      if (this.stage.isTower && this.stage.towerFloor) {
        reward = this.stage.rewardFirst;
        if (this.stage.towerFloor > this.save.towerBestFloor) {
          this.save.towerBestFloor = this.stage.towerFloor;
          newTowerBest = true;
          firstClear = true;
        }
      } else {
        firstClear = !this.save.clearedStages.includes(this.stage.id);
        reward = firstClear ? this.stage.rewardFirst : this.stage.rewardRepeat;
        if (firstClear) this.save.clearedStages.push(this.stage.id);
      }
      essenceReward = this.stage.essenceReward;
      this.save.crystals += reward;
      this.save.essence += essenceReward;

      droppedRelic = rollRandomRelic();
      this.save.relics[droppedRelic.id] = (this.save.relics[droppedRelic.id] ?? 0) + 1;
    } else {
      sound.playDefeat();
      if (this.waveIndex >= 2) {
        essenceReward = Math.round(this.stage.essenceReward * 0.25);
        this.save.essence += essenceReward;
      }
    }

    this.onFinish({
      victory,
      stage: this.stage,
      reward,
      essenceReward,
      droppedRelic,
      newTowerBest,
      firstClear,
      combosUsed: this.combosUsed,
      perfectDodges: this.perfectDodges,
      overSummons: this.overSummons,
      skillsUsed: this.skillsUsed,
      orbsCollected: this.orbsCollected,
      elapsed: this.elapsed,
    });
  }
}

function pointToSegmentDist(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
