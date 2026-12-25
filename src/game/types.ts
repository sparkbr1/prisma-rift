export type ElementType = 'chama' | 'mare' | 'brisa' | 'faisca' | 'eter';

export type RoleType = 'bastiao' | 'cacador' | 'tecelao' | 'guardiao';

export type Rarity = 3 | 4 | 5;

export type CreatureVisualId =
  | import('./release').ExpansionHero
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
  | 'crystal_totem'
  | 'puffer_pearl'
  | 'boss_nauria'
  | 'bell_larva'
  | 'boss_elia'
  | 'letter_gull'
  | 'cactus_sprout'
  | 'mole_drill'
  | 'boss_bruma'
  | 'toc_stamp'
  | 'dobra_paper'
  | 'rolo_ink'
  | 'boss_nani'
  | 'nani_proof'
  | 'seed_spinner'
  | 'dew_cap'
  | 'pecker_knock'
  | 'boss_cora'
  | 'trick_hat'
  | 'mima_mask'
  | 'drum_nut'
  | 'boss_balta'
  | 'bellow_box'
  | 'glass_duck'
  | 'bubble_toad'
  | 'boss_bras';

/** Variação de um mob padrão: mesmo modelo, outra cor e outro jeito de lutar. */
export type MobVariant = 'veloz' | 'blindado' | 'explosivo' | 'gigante';

export interface WaveEntry {
  archetype: EnemyArchetype;
  count: number;
  isBoss?: boolean;
  /** Minichefe que fecha as fases do meio do capítulo: mais forte que o da onda 3. */
  isCaptain?: boolean;
  variant?: MobVariant;
  /** Substitui o nome padrão, por exemplo nos ecos do capítulo 3. */
  name?: string;
}

/** Regra que muda a fenda inteira. Multiplicadores ausentes valem 1. */
export interface StageRule {
  name: string;
  desc: string;
  prismaMult?: number;
  orbRateMult?: number;
  skillRechargeMult?: number;
  enemySpeedMult?: number;
  /** Área de perigo sobre um aliado a cada `every` segundos, sempre com aviso. */
  hazard?: { every: number; radius: number; warning: number; damage: number; color: string };
  /** A cada tantos segundos: orbe com selo, flor com escudo, trem que um Elo desvia. */
  letterEvery?: number;
  bloomEvery?: number;
  trainEvery?: number;
  /** Capítulo 7: carimbo que se devolve, cópia ao esquivar, poças de tinta, chapas com alavancas. */
  stampEvery?: number;
  carbonCopy?: boolean;
  inkEvery?: number;
  plates?: boolean;
  /** Capítulo 8: rachadura que se cruza, gotas num só arraste, raízes que um Elo solta, broto ao vento, três luzes na chefe. */
  crackEvery?: number;
  dropsEvery?: number;
  rootEvery?: number;
  sproutEvery?: number;
  threeLights?: boolean;
  /** Capítulo 9: canhão de luz num aliado, biombo que para tiros, esquiva que dobra o ataque, Elo que reparte a vida, sombras um segundo atrás. */
  spotlight?: boolean;
  screen?: boolean;
  counterbeat?: boolean;
  shareLife?: boolean;
  shadowEvery?: number;
  /** Capítulo 10: cercar pelos dois lados, linha do Elo que corta, esquiva que abre a bolha lenta, tira elástica, golpe que dois seguram. */
  pincerEvery?: number;
  cutLine?: boolean;
  slowBubble?: boolean;
  slingEvery?: number;
  pairEvery?: number;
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
  /** Multiplica o ataque inimigo. Sem ele, o ataque deriva de statScale. */
  atkScale?: number;
  /** Nome do minichefe: o primeiro mob da onda 3. */
  miniBoss?: string;
  /** Nível de time indicado, medido nas jornadas simuladas. */
  recommendedLevel?: number;
  rule?: StageRule;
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
  /** Estrelas, Jornada e Passe. Só existe com progressConfig.enabled. */
  progress?: ProgressState;
  /** Mochila: amigos da fenda e itens, id -> quantidade. Entra junto com `progress`. */
  bag?: Record<string, number>;
  /** Herói -> 'arma.roupa', pelos conjuntos (`teatro.vidraria`). Só existe com os equipamentos ligados. */
  gear?: Record<string, string>;
}

export interface ProgressState {
  /** Fase -> 2 (ninguém caiu) e 4 (desafio). A estrela da vitória vem de clearedStages. */
  stars: Record<string, number>;
  /** Marcos da Jornada já resgatados. */
  journey: number[];
  season: number;
  /** Missões do passe concluídas; os pontos saem daqui. */
  done: string[];
  counts: Record<string, number>;
  /** Níveis grátis do passe já resgatados. */
  claimed: number[];
}

export interface BattleUnit {
  uid: string;
  def: CreatureDef;
  stars: number;
  level: number;
  relicId?: RelicId;
  /** Conjunto completo de equipamento, que liga o efeito dele. */
  set?: string | null;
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
  /** De 1 a 0 em 0,9 s ao usar a técnica única. O ataque comum não mexe nele. */
  skillAnim: number;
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
  variant?: MobVariant;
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
  /** Reação ao golpe: 1 no contato, 0 em 0,22 s. */
  hitAnim: number;
  /** Força do golpe da reação: 0,25 ataque comum, 0,7 técnica ou Elo, 1 quebra de escudo. */
  hitPower: number;
}

export type RiftOrbKind = 'prisma' | 'heal' | 'fury' | 'letter';

/** Flor do Jardim dos Sinais: dá escudo ao primeiro aliado que chegar nela. */
export interface BloomPad {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
}

/** Marcas de chão dos capítulos 7 e 8. */
export interface FloorMark {
  kind: 'ink' | 'cure' | 'lever' | 'leverOn' | 'decoy' | 'crack' | 'drop' | 'dropOn' | 'root' | 'sprout' | 'light' | 'screen' | 'shade' | 'pincer' | 'pincerOn' | 'bubble' | 'sling';
  x: number;
  y: number;
  radius: number;
  life: number;
  /** De quem é a sombra. */
  uid?: string;
  /** Onde o estilingue pousa. */
  x2?: number;
  y2?: number;
}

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
  /** No anel, `radius` é o meio da faixa e `width` a largura dela; o centro é seguro. */
  kind: 'circle' | 'line' | 'cross' | 'ring';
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
  /** Ao cair, quem atacou marca outro anel em outro lugar. */
  echo?: boolean;
  /** Investida da Bitola: se não pegar ninguém, prende a broca. */
  drill?: boolean;
  /** Trem da fenda: um Elo desvia. */
  train?: boolean;
  /** Passo atrasado: pega também quem deixou a sombra na faixa. */
  shade?: boolean;
  /** Ombro a ombro: com dois aliados ou mais dentro, o golpe volta. */
  pair?: boolean;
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
  /** Quem atirou: o uid do inimigo ou do aliado. */
  sourceUid?: string;
  /** Topázio de quem atirou. */
  breakMult?: number;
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
  /** Dano comum acumulado neste inimigo; golpes seguidos somam no mesmo número. */
  tally?: { uid: string; total: number; until: number };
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
