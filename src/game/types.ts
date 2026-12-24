export type ElementType = 'chama' | 'mare' | 'brisa' | 'faisca' | 'eter';

export type RoleType = 'bastiao' | 'cacador' | 'tecelao' | 'guardiao';

export type Rarity = 3 | 4 | 5;

export type CreatureVisualId =
  | 'kitsune_sol'
  | 'zephyra'
  | 'glacius'
  | 'voltlynx'
  | 'aurelion'
  | 'ignis_rex'
  | 'tsukimi'
  | 'raijin_kiba'
  | 'sylphina'
  | 'pyropup'
  | 'coralli'
  | 'lumina';

export type ExpressionStyle = 'cheerful' | 'serene' | 'cool' | 'imperial';

export interface CreatureDef {
  id: CreatureVisualId;
  name: string;
  title: string;
  element: ElementType;
  role: RoleType;
  rarity: Rarity;
  hp: number;
  atk: number;
  range: number;
  atkSpeed: number; // attacks per second
  prismaGain: number; // prisma gained per attack
  skillName: string;
  battleShout: string;
  summonQuote: string;
  lobbyQuote: string;
  expression: ExpressionStyle;
  passiveName: string;
  passiveDesc: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

export type RelicId =
  | 'ruby_solar'
  | 'sapphire_prisma'
  | 'emerald_vital'
  | 'topaz_breaker'
  | 'amethyst_tactic'
  | 'diamond_titan';

export interface RelicDef {
  id: RelicId;
  name: string;
  icon: string;
  statLabel: string;
  desc: string;
  color: string;
}

export type ComboEffectKind =
  | 'vortex_blast'
  | 'ember_fan'
  | 'superconduct_chain'
  | 'steam_burst'
  | 'frost_nova'
  | 'gale_heal'
  | 'thunder_dash'
  | 'eclipse_drain'
  | 'solar_meteor'
  | 'radiant_aegis'
  | 'storm_vortex'
  | 'prism_judgment';

export interface ResonanceComboDef {
  id: string;
  first: ElementType;
  second: ElementType;
  name: string;
  shortDesc: string;
  effect: ComboEffectKind;
  powerMult: number;
  colorA: string;
  colorB: string;
}

export type EnemyArchetype =
  | 'slime_moss'
  | 'wolf_ember'
  | 'golem_moss'
  | 'crab_frost'
  | 'wisp_storm'
  | 'serpent_frost'
  | 'drake_ash'
  | 'boss_solar_dragon'
  | 'boss_crystal_archon'
  | 'boss_storm_sovereign'
  | 'crystal_totem';

export interface WaveEntry {
  archetype: EnemyArchetype;
  count: number;
  isBoss?: boolean;
}

export interface StageDef {
  id: number;
  name: string;
  subtitle: string;
  theme: 'meadow' | 'crystal' | 'altar';
  difficulty: 1 | 2 | 3;
  rewardFirst: number;
  rewardRepeat: number;
  essenceReward: number;
  bossName: string;
  tip: string;
  waves: WaveEntry[][];
  isTower?: boolean;
  towerFloor?: number;
  statScale?: number;
}

export interface OwnedCreature {
  id: CreatureVisualId;
  stars: number; // 0 = base, +1 per duplicate (up to 5)
  level: number; // 1..30
}

export interface SaveState {
  crystals: number;
  essence: number;
  towerBestFloor: number;
  pityEpic: number;
  pityLegend: number;
  totalSummons: number;
  owned: Record<string, OwnedCreature>;
  relics: Record<string, number>;
  equippedRelics: Record<string, string>;
  squad: CreatureVisualId[]; // 4 active combat creatures
  guardian: CreatureVisualId; // 1 portal guardian
  clearedStages: number[];
  discoveredCombos: string[];
  muted: boolean;
}

export interface BattleUnit {
  uid: string;
  def: CreatureDef;
  stars: number;
  level: number;
  relicId?: RelicId;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  hp: number;
  maxHp: number;
  shield: number;
  atk: number;
  prisma: number; // 0..100
  atkCooldown: number;
  skillCooldown: number;
  skillMaxCooldown: number;
  hitFlash: number;
  bobPhase: number;
  attackAnim: number;
  alive: boolean;
  isGuardian?: boolean;
  guardianTimer?: number;
  dashTimer: number;
  buffTimer: number;
  tauntTimer: number;
}

export interface BattleEnemy {
  uid: string;
  archetype: EnemyArchetype;
  name: string;
  element: ElementType;
  isBoss: boolean;
  isElite?: boolean;
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  breakShield: number;
  maxBreakShield: number;
  staggerTimer: number;
  atk: number;
  speed: number;
  atkCooldown: number;
  skillCooldown: number;
  hitFlash: number;
  burnTimer: number;
  freezeTimer: number;
  armorBreakTimer: number;
  bobPhase: number;
  attackAnim: number;
  enraged: boolean;
}

export type RiftOrbKind = 'prisma' | 'heal' | 'fury';

export interface RiftOrb {
  id: string;
  kind: RiftOrbKind;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  bobPhase: number;
}

export interface BlessingDef {
  id: string;
  icon: string;
  name: string;
  desc: string;
  color: string;
}

export type SpellVfxKind =
  | 'meteor'
  | 'tornado'
  | 'chain_lightning'
  | 'frost_pillars'
  | 'solar_beam'
  | 'portal_rift';

export interface SpellVfx {
  id: string;
  kind: SpellVfxKind;
  x: number;
  y: number;
  points?: { x: number; y: number }[];
  colorA: string;
  colorB: string;
  elapsed: number;
  duration: number;
}

export interface TelegraphZone {
  id: string;
  kind: 'circle' | 'line' | 'cross';
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  radius: number;
  width?: number;
  duration: number;
  elapsed: number;
  damage: number;
  sourceUid: string;
  color: string;
  attackName?: string;
}

export interface Projectile {
  id: string;
  fromAlly: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  color: string;
  trailColor: string;
  element: ElementType;
  pierce?: boolean;
  hitIds?: Set<string>;
  life: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  kind: 'spark' | 'ring' | 'petal' | 'star' | 'slash';
  angle?: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

export interface CutInBanner {
  title: string;
  subtitle: string;
  quote?: string;
  colorA: string;
  colorB: string;
  creatureIds: CreatureVisualId[];
  timer: number;
  duration: number;
}
