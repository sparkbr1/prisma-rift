import * as THREE from 'three';
import { ArenaScenery } from './arenaScenery';
import { CREATURES, ELEMENT_META, MOB_VARIANTS } from './data';
import { ARENA_H, ARENA_W, BattleEngine, sharedLife, PORTAL_ORB_R, PORTAL_ORB_X, PORTAL_ORB_Y } from './engine';
import {
  animateBoss3D,
  animateRescue3D,
  animateRig3D,
  buildCreatureModel3D,
  buildEnemyModel3D,
  disposeLooks,
  disposeRig,
  getCreaturePortrait3D,
  setLightInk,
  shareLook,
  type AnimatedRig,
  type SharedLook,
  warmCreature,
} from './models3d';
import { wholeTeam, StageCamera, type Shot } from './stageCamera';
import { ImpactFx, elementLike } from './impact';
import { PaceWatch } from './pace';
import { watchContext } from './glContext';
import { reducedMotion, settings } from './settings';
import { HeroMood } from './heroMoods';
import { ENTRY_S, FoeMove, dissolveCrystal, enter, goHome, openFreedWings } from './foeMoves';
import { ARRIVAL, SkillMove, beat, moveInk } from './skillMoves';
import { FloorMarks, SHADE_SIZE } from './floorMarks';
import type { EnemyArchetype, ElementType, FloatingText, StageDef, TelegraphZone } from './types';

const WORLD_W = 11.4;
const WORLD_D = 17.6;
const INK = '#16233b';
/** The interface palette of src/styles/main.css, for what the canvas draws over the arena */
const HUD = {
  ink: '#0b1031',
  fill: 'rgba(24, 29, 70, 0.95)',
  fillLit: 'rgba(40, 51, 116, 0.97)',
  empty: '#283374',
  rim: '#ffd15a',
  gold: '#ffe680',
  text: '#fff3d8',
  soft: '#d9e3ff',
};
const HUD_FONT = "'Exo 2', system-ui, sans-serif";
/** Seconds a floating text takes to go away */
const TEXT_LEAVES_S = 0.12;
/** From this scale up, a text born at the center of the arena is an announcement, not a combat number */
const ANNOUNCE_SCALE = 1.15;
// Every enemy warning is red outside; the element only colors the inside
const DANGER = 0xef4444;
const DANGER_EDGE = 0xdc2626;
const HELD = 0x38a3f5;
const HELD_EDGE = 0x1d4ed8;
/** A warning the player prevented comes apart in this time, its border turning gold */
const BREAK_S = 0.22;
const PREVENTED = 0xffe08a;
const WARNING_EDGE = 0.14;
/** On every floor, warm or violet, the red edge runs between a dark line outside and a light one inside: [color, width] */
const WARNING_RIMS = [[0x2a0a1c, 0.085], [0xfff4dc, 0.06]] as const;
/** The spared centre of a ring: a pale tick over ink, told by its shape and not by its color */
const SAFE = 0xeafff4;
const SAFE_INK = 0x14304a;

/** A tick lying flat, one unit to each side; `grow` thickens it into its own outline */
function tickShape(grow: number): THREE.ShapeGeometry {
  const [w, d] = [0.13 + grow, grow * 0.7];
  const [a, b, c] = [[-0.62 - d, 0.02 + d], [-0.18, -0.42], [0.72 + d, 0.48 + d]];
  const k = w * Math.SQRT1_2;
  return new THREE.ShapeGeometry(new THREE.Shape([[a[0] - k, a[1] - k], [b[0], b[1] - 2 * k], [c[0] + k, c[1] - k], [c[0] - k, c[1] + k], [b[0], b[1] + 2 * k], [a[0] + k, a[1] + k]].map(([x, y]) => new THREE.Vector2(x, y))));
}

export function arenaToWorld(ax: number, ay: number): { x: number; z: number } {
  return {
    x: ((ax / ARENA_W) - 0.5) * WORLD_W,
    z: ((ay / ARENA_H) - 0.5) * WORLD_D,
  };
}

export function worldToArena(wx: number, wz: number): { x: number; y: number } {
  return {
    x: (wx / WORLD_W + 0.5) * ARENA_W,
    y: (wz / WORLD_D + 0.5) * ARENA_H,
  };
}

interface UnitNode {
  rig: AnimatedRig;
  /** Height of the figure in the world, so labels sit above ears and horns */
  top: number;
  ring: THREE.Mesh;
  pulseRing: THREE.Mesh;
  shadow: THREE.Mesh;
  /** Guardians only: how far back they are drawn, so the mobs gathered on them stay in view */
  backstep: number;
  /** Guardians only: how far to the side they are drawn, so the boss's face stays in view */
  sidestep: number;
  /** Guardians only: drawn over the veil of their entrance */
  inSpot?: boolean;
  /** Only while the unique technique plays */
  move?: SkillMove | null;
  /** Chapter 9 only: the still picture its shadow is cut from */
  outline?: THREE.WebGLRenderTarget;
  mood: HeroMood;
}

interface EnemyNode {
  archetype: ActiveEnemy['archetype'];
  rig: AnimatedRig;
  top: number;
  shadow: THREE.Mesh;
  /** Only on the Veloz variant */
  trail?: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  phase: number;
  /** `bobPhase` when it joined the fight */
  born: number;
  scale: number;
  /** Closes a stage that has no boss */
  captain: boolean;
  /** `hitAnim` and `staggerTimer` of the frame before, to notice a new blow */
  lastHit: number;
  lastStagger: number;
  /** Bosses: how the body prepares and lands what the floor warns about */
  move?: FoeMove;
}

/** The engine drops a boss the moment it falls, so its figure stays here for the rescue */
interface RescuedBoss {
  node: EnemyNode;
  since: number;
  scale: number;
  /** Cora: how open the fight left her wings */
  open: number;
}
/** A mob whose crack closed, on its way home */
interface FreedMob {
  node: EnemyNode;
  since: number;
  /** Leaves towards the nearest side */
  side: number;
}
/** More than this at once and the first ones leave at once, so a big wave does not weigh on the next. The last wave has no next. */
const FREED_MAX = 5;
/** How fast the engine advances an enemy's `bobPhase`, per second */
const FOE_PACE = 3.5;
/** How fast the engine advances an ally's `bobPhase`, per second */
const IDLE_PACE = 4.2;
const RESCUE_LEAVES_AFTER_S = 1.8;
/** The healing crystal goes sooner, so it does not look like a target */
const CRYSTAL_LEAVES_AFTER_S = 0.75;
const RESCUE_LEAVING_S = 0.4;

/** How much of a full blow shows on each size of enemy: way back, squash and shake */
const RECOIL = { mob: [0.62, 0.34, 0], elite: [0.4, 0.24, 0.05], boss: [0.16, 0.07, 0.14] } as const;
const SHOT_HEIGHT = 0.78;
const BOSS_SHOT_S = 1.3;
/** The names techniques are shouted with, as the engine writes them */
const SHOUTS = new Set(Object.values(CREATURES).map((c) => `${ELEMENT_META[c.element].icon} ${c.skillName.toUpperCase()}!`));

const TRAIL_COLOR = '#22d3ee';
/** World units per frame; below this a mob counts as standing still */
const TRAIL_MIN_STEP = 0.002;

/** Three flat streaks that fade out towards -Z. */
function buildTrailGeometry(): THREE.BufferGeometry {
  const position: number[] = [];
  const color: number[] = [];
  for (const [x, y, halfWidth, length] of [[-0.5, 0.3, 0.17, 1.9], [0, 0.75, 0.24, 2.4], [0.5, 0.3, 0.17, 1.9]]) {
    const tip = halfWidth * 0.4;
    const corners = [[x - halfWidth, 0], [x + halfWidth, 0], [x + tip, -length], [x - tip, -length]];
    for (const i of [0, 1, 2, 0, 2, 3]) {
      position.push(corners[i][0], y, corners[i][1]);
      color.push(1, 1, 1, i < 2 ? 1 : 0);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 4));
  return geometry;
}

type ActiveEnemy = BattleEngine['enemies'][number];
type ActiveUnit = BattleEngine['units'][number];

const HEAL_EVERY_S = 3.6;
const HEAL_GLOW_S = 0.6;
/** The engine does not expose the heal itself, only the cooldown it resets */
const healingPulse = (e: ActiveEnemy): number =>
  e.archetype === 'crystal_totem' ? THREE.MathUtils.clamp(1 - (HEAL_EVERY_S - e.skillCooldown) / HEAL_GLOW_S, 0, 1) : 0;

/** Texts the engine places over a boss or miniboss */
const BOSS_NEWS = /CHEFE/;
/** Said at the top of the screen once the fight is won */
const VICTORY_NEWS = /★ CHEFE LIBERTADO|FENDA PURIFICADA/;
/** Already said by the label above the enemy */
const REPEATED = /ESCUDO QUEBRADO/;
/** How long the engine keeps a shield broken */
const STAGGER_S = 5.5;

const BOSS_SCALE = 2.5;
const OLD_BOSS_SCALE = 1.58;
const ELITE_SCALE = 1.42;
/** The mob that closes a stage without a boss: above the elite of its middle wave, still far from a boss */
const CAPTAIN_SCALE = 1.7;
/** Keeps a boss that stands by the edge whole on narrow screens */
const BOSS_REACH = 3.75;

/** A guardian's entrance: raised clear of the mobs by up to a tenth of the arena's height, over a stage a quarter darker */
const SPOT_RAISE = 1.5;
/** The sun behind Aurelion would reach the panels at the top */
const SPOT_RAISE_SUN = 1.05;
const SPOT_DARK = 0.25;
const FALLEN_SHADE = 0.78;
/** What is left of the victory pause when the camera leaves the freed boss for the whole scene */
const TEAM_IN_VIEW_S = 1.1;
/** The same for a captain, whose pause is shorter */
const CAPTAIN_TEAM_IN_VIEW_S = 0.9;
/** With reduced motion a freed captain stops here, crack closed and not yet fading, and stays to the end like a boss */
const CAPTAIN_STAYS_S = 0.3;
/** How long a spell still in the air takes to leave once the fight is won */
const SPELLS_LEAVE_S = 0.3;
/** The longest the first drawing waits for the scenery's file and for the graphics driver */
const SCENERY_LIMIT_MS = 700;
const COMPILE_LIMIT_MS = 4000;
const OPENING_TEXT = 'Preparando a arena…';
const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
/** Where the rift train waits, at the head of its lane, and the seconds it takes to cross the floor */
const TRAIN_WAITS = -8;
const TRAIN_RUNS = 0.75;
/** Drawn after the dark veil: the arriving guardian and the floor warnings */
const SPOT_LAYER = 1;

/** Between leaving the portal and the end of its entrance */
/** The clock of wings, tails and halos: stopped for reduced motion. Blows and techniques have their own. */
const resting = (phase: number): number => (reducedMotion() ? 0 : phase);
const arriving = (u: ActiveUnit): boolean => u.isGuardian === true && u.alive && u.bobPhase < ARRIVAL * IDLE_PACE;

function enemySpot(e: ActiveEnemy): { x: number; z: number } {
  const spot = arenaToWorld(e.x, e.y);
  if (e.isBoss) spot.x = THREE.MathUtils.clamp(spot.x, -BOSS_REACH, BOSS_REACH);
  return spot;
}

/** The ally a technique has just marked with a ring in the color of `caster`, or else the nearest one: where a thread or some steam goes */
function helped(engine: BattleEngine, caster: ActiveUnit): THREE.Vector3 | undefined {
  const allies = engine.units.filter((a) => a !== caster && a.alive && !a.isGuardian);
  const marked = allies.find((a) => engine.particles.some((p) => p.kind === 'ring' && p.color === caster.def.accentColor && Math.hypot(a.x - p.x, a.y - p.y) < 1));
  const far = (a: ActiveUnit): number => Math.hypot(a.x - caster.x, a.y - caster.y);
  const mark = marked ?? allies.sort((a, b) => far(a) - far(b))[0];
  if (!mark) return undefined;
  const { x, z } = arenaToWorld(mark.x, mark.y);
  return new THREE.Vector3(x, 0, z);
}

/** Arena distance within which a mob ends up hidden behind the guardian */
const GUARDIAN_COVERS = { side: 62, behind: 105 };
const GUARDIAN_BACKSTEP_MAX = 3;

function guardianBackstep(guardian: ActiveUnit, enemies: readonly ActiveEnemy[]): number {
  let farthest = 0;
  for (const e of enemies) {
    const behind = guardian.y - e.y;
    if (e.isBoss || Math.abs(e.x - guardian.x) > GUARDIAN_COVERS.side || behind < -20 || behind > GUARDIAN_COVERS.behind) continue;
    farthest = Math.max(farthest, (behind / ARENA_H) * WORLD_D + 0.9);
  }
  return Math.min(GUARDIAN_BACKSTEP_MAX, farthest);
}

/** Between the guardian and the boss behind it, in the world, and the farthest from the middle it still fits whole */
const BESIDE_BOSS = 3.3;
const GUARDIAN_REACH = 3.6;

type Spot = { x: number; z: number };

/** The least it can move to uncover the bosses behind it, without hiding the hero standing there */
function guardianSidestep(at: Spot, side: number, bosses: readonly Spot[], heroes: readonly Spot[]): number {
  const behind = bosses.filter((b) => b.z < at.z + 1);
  const cost = (to: number) =>
    behind.reduce((sum, b) => sum + Math.max(0, BESIDE_BOSS - Math.abs(to - b.x)), 0) * 5 +
    heroes.filter((h) => h.z < at.z + 0.6 && at.z - h.z < 3 && Math.abs(h.x - to) < 1.7).length * 2 +
    Math.abs(to - at.x) * 0.6 +
    // Stays on the side it already took
    Math.abs(to - at.x - side) * 0.5;
  const options = behind.flatMap((b) => [b.x - BESIDE_BOSS, b.x + BESIDE_BOSS]).map((x) => THREE.MathUtils.clamp(x, -GUARDIAN_REACH, GUARDIAN_REACH));
  return options.reduce((best, to) => (cost(to) < cost(best) ? to : best), at.x) - at.x;
}

/** With two bosses side by side, the place that hides neither: in the gap, a step behind them */
const BEHIND_PAIR = 1.4;
const PAIR_GAP = 2.6;
function betweenPair(bosses: readonly Spot[]): Spot | null {
  const [a, b] = bosses;
  if (bosses.length !== 2 || Math.abs(a.x - b.x) < PAIR_GAP) return null;
  return { x: (a.x + b.x) / 2, z: Math.min(a.z, b.z) - BEHIND_PAIR };
}

/** The bell stands behind the body and rises for the blow: the bar waits above it */
const BAR_LIFT: Partial<Record<EnemyArchetype, number>> = { bell_larva: 0.62, letter_gull: 0.42 };
const figureTop = (rig: AnimatedRig): number => new THREE.Box3().setFromObject(rig.root).max.y;

interface FxPaint {
  color: THREE.ColorRepresentation;
  opacity?: number;
  transparent?: boolean;
  depthWrite?: boolean;
  side?: THREE.Side;
}

const LIGHT_DPR = 1.25;

/** Never goes back: trying the full scene again in every battle would make it stutter every time */
let slowDevice = false;

export class Arena3DRenderer {
  private glCanvas: HTMLCanvasElement;
  private hudCanvas: HTMLCanvasElement;
  private hudCtx: CanvasRenderingContext2D;
  private renderer: THREE.WebGLRenderer;
  /** Where the arena is drawn: `glCanvas`, or its stand-in once that one lost its context for good */
  private stageCanvas: HTMLCanvasElement;
  private unwatch: () => void;
  private lost = false;
  private lastDrawn: { engine: BattleEngine; nowMs: number } | null = null;
  /** The phone took the arena's 3D away. Pause the fight here; the arena comes back by itself, on the same frame. */
  public onContextLost: (() => void) | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private raycaster = new THREE.Raycaster();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  private unitNodes = new Map<string, UnitNode>();
  private enemyNodes = new Map<string, EnemyNode>();
  private freed: FreedMob[] = [];
  /** The warnings of the frame before, and those a broken guard has just taken away */
  private warned: readonly TelegraphZone[] = [];
  private prevented: { tel: TelegraphZone; since: number }[] = [];
  private rescued: RescuedBoss[] = [];
  private scenery: ArenaScenery | null = null;
  private train: { tel: BattleEngine['telegraphs'][number]; since: number } | null = null;
  private sceneryStage: StageDef | null = null;
  private hemi!: THREE.HemisphereLight;
  private sun!: THREE.DirectionalLight;
  private dynamicGroup = new THREE.Group();
  private readonly floorMarks = new FloorMarks();
  private portraitImages = new Map<string, HTMLImageElement>();
  private portraitShown = new Map<string, HTMLImageElement>();
  /** Where each text was put: the screen height of an announcement, or how far a number was moved aside */
  private textSpots = new WeakMap<FloatingText, { x: number; y: number }>();

  private width = ARENA_W;
  private height = ARENA_H;
  private dpr = Math.min(2, window.devicePixelRatio || 1);
  private disposed = false;

  // Reusable shared geometries for fast 60fps dynamic effects (zero per-frame VRAM leaks!)
  private sphereGeo = new THREE.SphereGeometry(1, 12, 10);
  private ringGeo = new THREE.RingGeometry(0.82, 1.0, 28);
  private circleGeo = new THREE.CircleGeometry(1, 28);
  private halfDiscGeo = new THREE.CircleGeometry(1, 14, 0, Math.PI);
  private tickGeo = tickShape(0);
  private tickInkGeo = tickShape(0.075);
  /** Rings by inner edge, in hundredths of the outer one: whole, half and hatched */
  private bandGeos = new Map<string, THREE.BufferGeometry>();
  private halfRingGeo = new THREE.RingGeometry(0.82, 1, 14, 1, 0, Math.PI);
  private cylGeo = new THREE.CylinderGeometry(1, 1, 1, 10);
  private coneGeo = new THREE.ConeGeometry(0.45, 2.8, 5);
  private planeGeo = new THREE.PlaneGeometry(1, 1);
  private octaGeo = new THREE.OctahedronGeometry(0.38, 0);
  private trailGeo = buildTrailGeometry();
  private readonly shades = {
    unit: new THREE.MeshBasicMaterial({ color: 0x16233b, transparent: true, opacity: 0.26 }),
    enemy: new THREE.MeshBasicMaterial({ color: 0x16233b, transparent: true, opacity: 0.28 }),
  };
  /** Materials of equal mobs */
  private readonly looks = new Map<string, SharedLook>();
  /** Effect materials, reused every frame: `used` counts how many this frame took */
  private readonly paints = new Map<string, { used: number; list: THREE.MeshBasicMaterial[] }>();
  private readonly orbPaints = new Map<number, THREE.MeshStandardMaterial>();
  private light = false;
  private readonly moveInk = moveInk();
  private readonly impact = new ImpactFx();
  /** Allied shots of the frame before: the engine drops them on contact, and the spark needs to know which one it was */
  private flying: { x: number; y: number; vx: number; vy: number; element: ElementType }[] = [];
  private lastFrameMs = 0;
  /** Elements behind the banner on screen, and during the frame in which it leaves and the blow lands */
  private announced: ElementType[] = [];
  private strike: ElementType[] = [];
  private strikes = 0;
  private readonly view = new StageCamera();
  /** When the boss or the captains came in */
  private bossSince = -Infinity;
  /** Length of the victory pause, seen on its first frame */
  private pauseS = 0;
  /** 1 while the ELO and orb labels show, 0 during the big moments */
  private labelsShown = 1;
  /** 0 to 1 while a guardian makes its entrance */
  private spotlight = 0;
  private readonly veil = new THREE.Mesh(this.planeGeo, new THREE.MeshBasicMaterial({ color: 0x0b1031, transparent: true, depthTest: false, depthWrite: false }));
  private readonly spot = new THREE.Vector3();
  private readonly pace = new PaceWatch();
  private paceWave = 0;
  private lastWorkMs = 0;
  private opening: 'due' | 'going' | 'over' = 'due';

  constructor(glCanvas: HTMLCanvasElement, hudCanvas: HTMLCanvasElement, theme: 'meadow' | 'crystal' | 'altar') {
    this.glCanvas = glCanvas;
    this.hudCanvas = hudCanvas;
    this.hudCtx = hudCanvas.getContext('2d')!;

    this.stageCanvas = glCanvas;
    this.renderer = this.openRenderer();
    this.unwatch = this.watchStage();

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(38, ARENA_W / ARENA_H, 0.5, 110);
    this.camera.position.set(0, 11.2, 18.8);
    this.camera.lookAt(0, 0.55, 0.6);

    this.setupLighting(theme);
    this.veil.scale.setScalar(20);
    this.veil.renderOrder = 999;
    this.veil.frustumCulled = false;
    this.scene.add(this.floorMarks.group, this.dynamicGroup, this.impact.group, this.veil);
    // One invisible draw of each, so the first technique, Elo and orb do not stop the fight to compile
    for (const [geometry, material] of [[this.trailGeo, this.moveInk], [this.octaGeo, this.fxPaint({ color: 0xffffff })], [this.octaGeo, this.orbPaint(0xfbbf24)]] as const) {
      const warm = new THREE.Mesh(geometry, material);
      warm.scale.setScalar(0);
      warm.frustumCulled = false;
      warm.onAfterRender = () => (warm.visible = false);
      this.scene.add(warm);
    }
    this.resize();
  }

  /** From 1 to 0 as the fight ends: the victory belongs to the freed boss and the team, with no pillar or dark veil over them */
  private settling(engine: BattleEngine): number {
    return this.pauseS > 0 ? Math.max(0, 1 - (this.pauseS - engine['victorySlowTimer']) / SPELLS_LEAVE_S) : 1;
  }

  /** One at a time, the rarest first */
  private chooseShot(engine: BattleEngine, t: number, winning: boolean): Shot | null {
    if (winning) {
      const freed = this.rescued.find(({ node }) => node.rig.boss)?.node ?? this.freed.findLast(({ node }) => node.captain)?.node;
      // Close on the freed boss first; then back, so the team celebrating is also in view
      const team = engine.units.filter((u) => !u.isGuardian).map((u) => arenaToWorld(u.x, u.y));
      const whole = wholeTeam(this.camera, team, freed ? 0.04 : 0.07);
      // Closer to the freed boss at first, but less so with a hero by the edge of the screen
      if (freed && engine['victorySlowTimer'] > (freed.captain ? CAPTAIN_TEAM_IN_VIEW_S : TEAM_IN_VIEW_S)) {
        return { at: freed.rig.root.position.clone().setY(freed.top * 0.5), closer: whole.closer < 0 ? 0.04 : 0.155, turn: 0.38 };
      }
      return whole;
    }
    const guardian = engine.units.find(arriving);
    if (guardian) {
      const { x, z } = arenaToWorld(guardian.x, guardian.y);
      return { at: new THREE.Vector3(x + (this.unitNodes.get(guardian.uid)?.sidestep ?? 0), 1.7, z), closer: 0.1, turn: 0.22 };
    }
    if (engine.cutIn) return { at: new THREE.Vector3(0, 1, -1.5), closer: 0.07, turn: 0.15 };
    if (t - this.bossSince < BOSS_SHOT_S) {
      const leaders = engine.enemies.filter((e) => e.isBoss || this.enemyNodes.get(e.uid)?.captain);
      if (leaders.length > 0) {
        // Halfway between them when a stage closes with a pair
        const at = new THREE.Vector3();
        for (const e of leaders) {
          const { x, z } = enemySpot(e);
          at.add(new THREE.Vector3(x, (this.enemyNodes.get(e.uid)?.top ?? 3) * 0.55, z));
        }
        return { at: at.divideScalar(leaders.length), closer: leaders.length > 1 ? 0.05 : 0.1, turn: 0.22 };
      }
    }
    const caster = engine.units.find((u) => u.alive && u.skillAnim > 0.2);
    if (!caster) return null;
    const { x, z } = arenaToWorld(caster.x, caster.y);
    return { at: new THREE.Vector3(x, 1, z), closer: 0.04, turn: 0.07 };
  }

  /** Recoil away from the player, sparks on contact and the reeling of a broken shield. All of it is only drawn. */
  private showBlow(engine: BattleEngine, e: ActiveEnemy, node: EnemyNode): void {
    const { root } = node.rig;
    const isNew = e.hitAnim > node.lastHit;
    const broke = e.staggerTimer > 0 && node.lastStagger <= 0;
    node.lastHit = e.hitAnim;
    node.lastStagger = e.staggerTimer;
    const still = reducedMotion();

    root.scale.setScalar(node.scale);
    root.rotation.x = root.rotation.z = 0;
    const [back, squash, shake] = RECOIL[e.isBoss ? 'boss' : e.isElite || node.rig.riftMaterial ? 'elite' : 'mob'];
    const force = still ? 0 : e.hitAnim * e.hitPower;
    if (force > 0) {
      // Pressed at the blow, then a little too tall before settling
      const press = force * Math.cos((1 - e.hitAnim) * 4.2) * squash;
      root.position.z -= force * e.hitAnim * back * node.scale;
      root.position.x += Math.sin(e.hitAnim * 38) * force * shake * node.scale;
      root.rotation.x = -force * e.hitAnim * back * 0.4;
      root.scale.set(node.scale * (1 + press * 0.7), node.scale * (1 - press), node.scale * (1 + press * 0.7));
    }
    if (e.staggerTimer > 0 && !still) {
      const reel = Math.min(1, e.staggerTimer / 0.5) * (e.isBoss ? 1 : 1.4);
      root.rotation.z = Math.sin(e.staggerTimer * 4.2) * 0.085 * reel;
      root.rotation.x += Math.sin(e.staggerTimer * 8.4) * 0.03 * reel;
      root.position.x += Math.sin(e.staggerTimer * 4.2) * -0.12 * reel;
    }

    if (!isNew && !broke) return;
    const spot = enemySpot(e);
    // On the side the blow came from, low enough to leave the eyes in view, and in front of the body's own volume
    const at = new THREE.Vector3(spot.x, node.top * 0.3, spot.z + node.top * 0.42);
    const build = e.isBoss ? 1.5 : e.isElite ? 1.2 : 1;
    if (broke) this.impact.shatter(at.clone().setY(node.top * 0.45), node.top * 0.42, e.isBoss ? 24 : 12);

    // An Elo or an arrival strikes everyone at once: one spark each, taking turns among the elements in it
    if (this.strike.length > 0) {
      this.impact.spark(this.strike[this.strikes++ % this.strike.length], at, 1.15 * build);
      return;
    }

    const size = (0.2 + e.hitPower * 0.95) * build;
    if (broke) {
      this.impact.spark('eter', at, size);
      return;
    }
    const shot = this.flying
      .map((f) => ({ f, gap: Math.hypot(f.x - e.x, f.y - e.y) - e.radius }))
      .filter(({ gap }) => gap < 34)
      .sort((a, b) => a.gap - b.gap)[0]?.f;
    if (shot) at.x -= (shot.vx / (Math.hypot(shot.vx, shot.vy) || 1)) * node.top * 0.3;
    const caster = engine.units.filter((u) => u.alive && u.skillAnim > 0).sort((a, b) => b.skillAnim - a.skillAnim)[0];
    const spell = engine.spellVfx.at(-1);
    this.impact.spark(shot?.element ?? (spell ? elementLike(spell.colorA) : caster?.def.element ?? 'eter'), at, size);
  }

  /** Follows the mob, points against its movement and fades while it stands still. */
  private updateTrail(trail: NonNullable<EnemyNode['trail']>, x: number, z: number): void {
    const dx = x - trail.position.x;
    const dz = z - trail.position.z;
    const moving = Math.hypot(dx, dz) > TRAIL_MIN_STEP;
    if (moving) trail.rotation.y = Math.atan2(dx, dz);
    trail.position.set(x, 0, z);
    trail.material.opacity += ((moving ? 0.9 : 0) - trail.material.opacity) * 0.15;
    trail.scale.z = 0.2 + trail.material.opacity;
    trail.visible = !reducedMotion() && trail.material.opacity > 0.02;
  }

  private setupLighting(theme: 'meadow' | 'crystal' | 'altar'): void {
    const hemi = new THREE.HemisphereLight(
      0xffffff,
      theme === 'altar' ? 0xf59e0b : theme === 'crystal' ? 0x38bdf8 : 0x6ee7b7,
      1.2
    );
    this.hemi = hemi;
    hemi.layers.enable(SPOT_LAYER);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(theme === 'altar' ? 0xfffbeb : 0xffffff, 1.6);
    sun.position.set(8, 18, 14);
    this.sun = sun;
    sun.layers.enable(SPOT_LAYER);
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(theme === 'crystal' ? 0x67e8f9 : 0xfde68a, 0.72);
    rim.position.set(-10, 8, -12);
    rim.layers.enable(SPOT_LAYER);
    this.scene.add(rim);
  }

  /** The stage decides the scenery's light, so it is built on the first frame of each stage */
  private ensureScenery(stage: StageDef): ArenaScenery {
    if (this.scenery && this.sceneryStage === stage) return this.scenery;
    if (this.scenery) {
      this.scene.remove(this.scenery.group);
      this.scenery.dispose();
    }
    const scenery = new ArenaScenery(stage.theme, stage.id);
    this.scenery = scenery;
    scenery.setLight(this.light);
    this.sceneryStage = stage;
    this.scene.add(scenery.group);
    this.scene.background = scenery.sky;
    if (scenery.light) {
      const { sky, ground, sun, power } = scenery.light;
      this.hemi.color.set(sky);
      this.hemi.groundColor.set(ground);
      this.hemi.intensity = 1.2 * power;
      this.sun.color.set(sun);
      this.sun.intensity = 1.6 * power;
    }
    return scenery;
  }

  private openRenderer(): THREE.WebGLRenderer {
    const renderer = new THREE.WebGLRenderer({ canvas: this.stageCanvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    // Asking each program for its errors makes the first frame of the fight wait for the graphics driver
    renderer.debug.checkShaderErrors = import.meta.env.DEV;
    renderer.setPixelRatio(this.light ? Math.min(LIGHT_DPR, this.dpr) : this.dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = false; // crisp mobile shadow blobs = 60fps everywhere!
    return renderer;
  }

  private watchStage(): () => void {
    return watchContext(this.stageCanvas, {
      lost: () => {
        this.lost = true;
        this.drawWaiting();
        this.onContextLost?.();
      },
      back: () => this.drawAgain(),
      gone: () => this.replaceStage(),
    });
  }

  /** The same frame as before, so a paused fight shows where it stopped */
  private drawAgain(): void {
    this.lost = false;
    // Pictures drawn by the old context are gone with it, and there is nothing left to free
    for (const node of this.unitNodes.values()) node.outline = undefined;
    // Compiling everything again is slow on any phone, and says nothing about this one
    this.pace.restart();
    if (this.lastDrawn) this.render(this.lastDrawn.engine, this.lastDrawn.nowMs);
  }

  /** A canvas cannot get a second context. The app listens to touches on the old one, so it stays on top, unseen. */
  private replaceStage(): void {
    const fresh = document.createElement('canvas');
    fresh.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    this.unwatch();
    this.renderer.dispose();
    if (this.stageCanvas !== this.glCanvas) this.stageCanvas.remove();
    this.glCanvas.before(fresh);
    this.stageCanvas = fresh;
    try {
      this.renderer = this.openRenderer();
    } catch {
      // The phone has nothing to give yet: the message stays, and leaving the fight still works
      this.unwatch = () => undefined;
      return;
    }
    this.unwatch = this.watchStage();
    this.resize();
    this.drawAgain();
  }

  private drawWaiting(message = 'Recuperando a arena…'): void {
    const ctx = this.hudCtx;
    ctx.save();
    ctx.setTransform(this.hudCanvas.width / ARENA_W, 0, 0, this.hudCanvas.height / ARENA_H, 0, 0);
    ctx.clearRect(0, 0, ARENA_W, ARENA_H);
    ctx.font = `800 16px ${HUD_FONT}`;
    outlinedText(ctx, message, ARENA_W / 2, ARENA_H / 2, HUD.text, 4);
    ctx.restore();
  }

  public resize(): void {
    const rect = this.glCanvas.parentElement?.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect?.width || ARENA_W));
    const h = Math.max(360, Math.round(rect?.height || ARENA_H));
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();

    this.hudCanvas.width = Math.round(w * this.dpr);
    this.hudCanvas.height = Math.round(h * this.dpr);
  }

  /**
   * Maps screen pointer coordinates to logical arena (0..390, 0..620) using exact 3D ground raycasting!
   * Also detects HUD Over-Summon Portal Orb hits directly in HUD space.
   */
  public screenToArena(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.glCanvas.getBoundingClientRect();
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;

    // 1. Check bottom-right HUD Portal Orb region first (in normalized HUD space)
    const hudX = (lx / rect.width) * ARENA_W;
    const hudY = (ly / rect.height) * ARENA_H;
    if (Math.hypot(hudX - PORTAL_ORB_X, hudY - PORTAL_ORB_Y) <= PORTAL_ORB_R + 14) {
      return { x: PORTAL_ORB_X, y: PORTAL_ORB_Y };
    }

    // 2. Raycast onto exact 3D sanctuary floor plane (y = 0)
    const ndc = new THREE.Vector2((lx / rect.width) * 2 - 1, -(ly / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const hit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.groundPlane, hit)) {
      return worldToArena(hit.x, hit.z);
    }
    return { x: hudX, y: hudY };
  }

  private projectToHud(wx: number, wy: number, wz: number): { x: number; y: number } {
    const v = new THREE.Vector3(wx, wy, wz).project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * this.width,
      y: (-v.y * 0.5 + 0.5) * this.height,
    };
  }

  private getPortraitImg(id: string): HTMLImageElement {
    // Kept by picture, because a portrait changes when the creature's mesh arrives late
    const src = getCreaturePortrait3D(id as Parameters<typeof getCreaturePortrait3D>[0]);
    let img = this.portraitImages.get(src);
    if (!img) {
      img = new Image();
      img.src = src;
      this.portraitImages.set(src, img);
    }
    // The one before stays until the new one is decoded, so the circle is never empty in between
    if (img.complete && img.naturalWidth > 0) this.portraitShown.set(id, img);
    return this.portraitShown.get(id) ?? img;
  }

  public render(engine: BattleEngine, nowMs: number): void {
    if (this.disposed) return;
    if (this.lost) {
      // The player went on too early: nobody fights unseen
      this.onContextLost?.();
      return;
    }
    if (this.opening !== 'over') {
      if (this.opening === 'due') void this.open(engine);
      return;
    }
    this.lastDrawn = { engine, nowMs };
    this.pass(engine, nowMs);
    // 5. Render WebGL 3D Scene
    this.drawStage();

    // 6. Render Crisp 2D HUD Overlay projected onto 3D positions
    this.renderHudOverlay(engine, nowMs * 0.001);
    // Counted from the frame's own start, so the fight's rules are included
    this.lastWorkMs = performance.now() - nowMs;
  }

  /** False while the arena is being prepared. The fight must not go on until then: nobody fights unseen. */
  public get ready(): boolean {
    return this.opening === 'over';
  }

  /** Everything the first drawing needs, spread over several frames with the waiting message on screen */
  private async open(engine: BattleEngine): Promise<void> {
    this.opening = 'going';
    this.renderer.setClearColor(0x0b1031);
    this.renderer.clear();
    this.drawWaiting(OPENING_TEXT);
    try {
      await wait(0);
      if (this.disposed) return;
      // On a slow connection the props come later, as the fight goes on
      await Promise.race([this.ensureScenery(engine.stage).arrived, wait(SCENERY_LIMIT_MS)]);
      for (const id of new Set([...engine.units.map((u) => u.def.id), ...engine.enemies.map((e) => e.archetype)])) await warmCreature(id);
      if (this.disposed) return;
      this.pass(engine, performance.now());
      await wait(0);
      if (this.disposed) return;
      // A driver that never answers must not keep the player out: the first drawing then waits for it
      await Promise.race([this.renderer.compileAsync(this.scene, this.camera), wait(COMPILE_LIMIT_MS)]);
      if (this.disposed) return;
      // The hud paints its portraits the first time: done here, unseen, so the first drawing is shorter
      this.renderHudOverlay(engine, performance.now() * 0.001);
      this.drawWaiting(OPENING_TEXT);
      await wait(0);
    } catch (err) {
      console.warn('The arena was not prepared ahead:', err);
    }
    this.opening = 'over';
  }

  /** Brings the whole scene up to date with the fight, without drawing it */
  private pass(engine: BattleEngine, nowMs: number): void {
    const t = nowMs * 0.001;
    this.chooseDetail(engine, nowMs);

    const dt = Math.min(0.05, Math.max(0, (nowMs - this.lastFrameMs) / 1000));
    this.strike = engine.cutIn ? [] : this.announced;
    this.announced = engine.cutIn ? [...new Set(engine.cutIn.creatureIds.map((id) => CREATURES[id].element))] : [];

    // 1. Heroic ~31-degree anime RPG camera with gentle sway, impact shake and short close-ups
    // Still won while the last frames are drawn under the result
    const winning = engine['victorySlowTimer'] > 0 || (engine.finished && engine.victory);
    this.view.frame(this.camera, {
      dt,
      t,
      shake: engine.screenShake,
      shot: this.chooseShot(engine, t, winning),
      held: engine.dragMode !== 'none',
      danger: engine.telegraphs.length > 0 && !winning,
      still: reducedMotion(),
    });
    const busy = winning || engine.cutIn !== null || engine.spellVfx.length > 0 || engine.units.some((u) => u.alive && (u.skillAnim > 0 || arriving(u)));
    this.labelsShown = THREE.MathUtils.clamp(this.labelsShown + (busy ? -dt * 9 : dt * 4), 0, 1);

    this.ensureScenery(engine.stage).update(t, winning);

    // 2. Sync Friendly 3D Units
    const aliveUnitIds = new Set<string>();
    const suggested = engine.getReadyComboPreview()?.units.slice(0, 2) ?? [];
    this.spotlight = 0;
    this.pauseS = winning ? Math.max(this.pauseS, engine['victorySlowTimer']) : 0;
    const feeling = {
      dt,
      won: winning ? this.pauseS - engine['victorySlowTimer'] : null,
      besideBoss: this.rescued.some(({ node }) => node.rig.boss),
      still: reducedMotion(),
      light: this.light,
    };
    const bosses = [...engine.enemies.filter((e) => e.isBoss).map(enemySpot), ...this.rescued.filter(({ node }) => node.rig.boss).map(({ node }) => node.rig.root.position)];
    const heroes = engine.units.filter((u) => u.alive && !u.isGuardian).map((u) => arenaToWorld(u.x, u.y));
    for (const u of engine.units) {
      let node = this.unitNodes.get(u.uid);
      const isNew = !node;
      if (!u.alive) {
        if (!node || u.isGuardian) continue;
        aliveUnitIds.add(u.uid);
        this.seatFallen(node, u);
        node.mood.play({ ...feeling, health: 0, busy: false });
        continue;
      }
      aliveUnitIds.add(u.uid);
      if (!node) {
        const rig = buildCreatureModel3D(u.def.id);
        const scale = u.isGuardian ? 1.65 : 1.24;
        rig.root.scale.setScalar(scale);

        const ring = new THREE.Mesh(
          this.ringGeo,
          new THREE.MeshBasicMaterial({
            color: ELEMENT_META[u.def.element].color,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.scale.setScalar(u.isGuardian ? 1.25 : 0.82);

        const pulseRing = new THREE.Mesh(
          this.ringGeo,
          new THREE.MeshBasicMaterial({
            color: 0xf59e0b,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
          })
        );
        pulseRing.rotation.x = -Math.PI / 2;

        const shadow = new THREE.Mesh(
          this.circleGeo,
          this.shades.unit
        );
        shadow.rotation.x = -Math.PI / 2;
        shadow.scale.setScalar(u.isGuardian ? 0.95 : 0.64);

        this.scene.add(rig.root, ring, pulseRing, shadow);
        node = { rig, top: figureTop(rig), ring, pulseRing, shadow, backstep: 0, sidestep: 0, mood: new HeroMood(u.def.id, rig) };
        if (this.light) setLightInk(rig, true);
        this.unitNodes.set(u.uid, node);
      }

      const wp = arenaToWorld(u.x, u.y);
      if (u.isGuardian) {
        const gap = betweenPair(bosses);
        const back = gap ? wp.z - gap.z : guardianBackstep(u, engine.enemies);
        node.backstep = isNew && gap ? back : node.backstep + (back - node.backstep) * 0.08;
        wp.z -= node.backstep;
        const beside = gap ? gap.x - wp.x : guardianSidestep(wp, node.sidestep, bosses, heroes);
        node.sidestep = isNew ? beside : node.sidestep + (beside - node.sidestep) * 0.08;
        wp.x += node.sidestep;
      }
      node.rig.root.position.set(wp.x, 0.02, wp.z);
      // Heroic 3/4 diagonal stance so player admires their cute anime faces & wings!
      const sideTilt = wp.x < 0 ? 0.34 : -0.34;
      node.rig.root.rotation.y = sideTilt;

      node.shadow.position.set(wp.x, 0.02, wp.z);
      node.ring.position.set(wp.x, 0.035, wp.z);
      node.pulseRing.position.set(wp.x, 0.04, wp.z);

      const isReady = !u.isGuardian && u.prisma >= 100;
      const isLinked = engine.linkedUnits.includes(u);
      const ringMat = node.ring.material as THREE.MeshBasicMaterial;
      ringMat.color.set(isLinked ? '#ffffff' : isReady ? '#f59e0b' : ELEMENT_META[u.def.element].color);
      ringMat.opacity = isReady || u.isGuardian ? 0.95 : 0.55 + (u.prisma / 100) * 0.35;

      const pMat = node.pulseRing.material as THREE.MeshBasicMaterial;
      // Only around the pair the game suggests linking
      if (suggested.includes(u)) {
        const pulse = reducedMotion() ? 0.5 : (Math.sin(t * 7 + u.bobPhase) + 1) * 0.5;
        node.pulseRing.scale.setScalar(0.92 + pulse * 0.28);
        pMat.opacity = (0.72 - pulse * 0.5) * this.labelsShown;
      } else {
        pMat.opacity = 0;
      }
      node.pulseRing.visible = pMat.opacity > 0;
      // The colored ring already marks where an ally stands
      node.shadow.visible = !this.light || u.isGuardian === true;

      // Guardians never cast; the first moments of their idle clock are the walk out of the portal
      // Called at the very end, a guardian is already standing there to celebrate
      const played = u.isGuardian ? (winning ? 1 : u.bobPhase / IDLE_PACE / ARRIVAL) : 1 - u.skillAnim;
      const casting = played < 1;
      // First, so a technique starts from the figure at rest
      node.mood.rest();
      if (casting && node.move === undefined) node.move = u.isGuardian ? SkillMove.arriving(u.def.id, node.rig, this.light) : SkillMove.for(u.def.id, node.rig, this.light, helped(engine, u));
      node.move?.rest();
      if (!casting && node.move !== undefined) {
        node.move?.dispose();
        node.move = undefined;
      }
      animateRig3D(node.rig, resting(u.bobPhase), node.move ? 0 : u.attackAnim, u.hitFlash > 0, false, false);
      node.move?.play(played, reducedMotion());
      node.mood.play({ ...feeling, health: u.isGuardian ? 1 : u.hp / u.maxHp, busy: !!node.move });
      if (u.isGuardian) {
        const shown = casting ? beat(played, 0.02, 0.24, 0.78, 1) : 0;
        this.spotlight = Math.max(this.spotlight, shown);
        if (!reducedMotion()) node.rig.root.position.y += (node.rig.legs ? 0 : u.def.id === 'aurelion' ? SPOT_RAISE_SUN : SPOT_RAISE) * shown; // hooves strike the floor
        if (casting || node.inSpot) node.rig.root.traverse((o) => o.layers.set(casting ? SPOT_LAYER : 0));
        node.inSpot = casting;
      }
    }

    for (const [uid, node] of this.unitNodes) {
      if (!aliveUnitIds.has(uid)) {
        this.scene.remove(node.rig.root, node.ring, node.pulseRing, node.shadow);
        this.freeUnit(node);
        this.unitNodes.delete(uid);
      }
    }

    // 3. Shots and loose sparkles, then 3D Enemies & Bosses, whose blows add sparks
    this.impact.begin(this.camera);
    for (const pr of engine.projectiles) {
      const wp = arenaToWorld(pr.x, pr.y);
      this.impact.shot(pr.element, !pr.fromAlly, this.spot.set(wp.x, SHOT_HEIGHT, wp.z), pr.vx, pr.vy, (pr.radius / ARENA_W) * WORLD_W * 1.2);
    }
    for (const pt of engine.particles) {
      if (pt.kind !== 'spark' || this.light) continue;
      const wp = arenaToWorld(pt.x, pt.y);
      this.impact.dot(this.spot.set(wp.x, 0.65 + (1 - pt.alpha) * 0.9, wp.z), (0.08 + pt.size * 0.014) * Math.min(1, pt.alpha * 1.4), pt.color);
    }
    const aliveEnemyIds = new Set<string>();
    for (const e of engine.enemies) {
      aliveEnemyIds.add(e.uid);
      let node = this.enemyNodes.get(e.uid);
      if (!node) {
        const rig = buildEnemyModel3D(e.archetype);
        const variant = e.variant ? MOB_VARIANTS[e.variant] : undefined;
        const captain = Boolean(e.isElite && engine.stage.waves[engine.waveIndex]?.some((entry) => entry.isCaptain));
        const scale = e.isBoss ? (rig.boss ? BOSS_SCALE : OLD_BOSS_SCALE) : e.isElite ? (captain ? CAPTAIN_SCALE : ELITE_SCALE) : 1.12 * (variant?.size ?? 1);
        if (variant) {
          const tint = new THREE.Color(variant.color);
          for (const color of rig.baseColors.values()) color.lerp(tint, 0.26);
          if (e.variant === 'blindado' && rig.armor) rig.armor.visible = true;
          if (e.variant === 'explosivo' && rig.embers) rig.embers.visible = true;
        }
        // Bosses recolor their own crack; the older models build theirs from scratch
        if (rig.baked && !rig.riftMaterial) shareLook(rig, `${e.archetype}/${e.variant ?? ''}`, this.looks);
        if (this.light) setLightInk(rig, true);
        rig.root.scale.setScalar(scale);

        const shadow = new THREE.Mesh(
          this.circleGeo,
          this.shades.enemy
        );
        shadow.rotation.x = -Math.PI / 2;
        shadow.scale.setScalar(e.isBoss ? (rig.boss ? 1.75 : 1.45) : e.isElite ? (captain ? 1.08 : 0.9) : 0.65 * (variant?.size ?? 1));

        this.scene.add(rig.root, shadow);
        node = { archetype: e.archetype, rig, top: figureTop(rig), shadow, phase: e.bobPhase, scale, captain, lastHit: e.hitAnim, lastStagger: e.staggerTimer, born: e.bobPhase, move: FoeMove.for(e, rig, this.light) };
        if (e.variant === 'veloz') {
          node.trail = new THREE.Mesh(
            this.trailGeo,
            new THREE.MeshBasicMaterial({ color: TRAIL_COLOR, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
          );
          const start = arenaToWorld(e.x, e.y);
          node.trail.position.set(start.x, 0, start.z);
          this.scene.add(node.trail);
        }
        this.enemyNodes.set(e.uid, node);
        if (e.isBoss || captain) this.bossSince = t;
      }
      const wp = enemySpot(e);
      if (node.trail) this.updateTrail(node.trail, wp.x, wp.z);
      node.rig.root.position.set(wp.x, 0.02, wp.z);
      node.rig.root.rotation.y = Math.sin(resting(e.bobPhase) * 0.4) * 0.14;
      node.shadow.position.set(wp.x, 0.02, wp.z);

      node.move?.rest();
      node.move?.follow(e, engine.telegraphs, engine.lights);
      animateRig3D(node.rig, resting(e.bobPhase), node.move ? node.move.lunge(e, reducedMotion()) : e.attackAnim, e.hitFlash > 0, e.freezeTimer > 0, true);
      node.phase = e.bobPhase;
      animateBoss3D(node.rig, resting(e.bobPhase), { health: Math.max(0, e.hp / e.maxHp), enraged: e.enraged, staggered: e.staggerTimer > 0, healing: healingPulse(e) }, reducedMotion());
      node.move?.play(reducedMotion());
      const entry = (e.bobPhase - node.born) / FOE_PACE / ENTRY_S;
      if (!e.isBoss && entry < 1 && !reducedMotion()) enter(node.rig, entry);
      this.showBlow(engine, e, node);
    }

    for (const [uid, node] of this.enemyNodes) {
      if (!aliveEnemyIds.has(uid)) {
        node.move?.dispose();
        if (node.rig.riftMaterial) {
          this.rescued.push({ node, since: t, scale: node.scale, open: engine.lights >= 3 ? 1 : engine.lights * 0.16 });
          this.enemyNodes.delete(uid);
          continue;
        }
        if (node.trail) {
          this.scene.remove(node.trail);
          node.trail.material.dispose();
        }
        if (node.rig.baked) {
          node.shadow.visible = false;
          if (node.rig.embers) node.rig.embers.visible = false;
          this.freed.push({ node, since: t, side: node.rig.root.position.x < 0 ? -1 : 1 });
        } else {
          this.scene.remove(node.rig.root, node.shadow);
          disposeRig(node.rig);
        }
        this.enemyNodes.delete(uid);
      }
    }

    this.flying = engine.projectiles.filter((p) => p.fromAlly).map(({ x, y, vx, vy, element }) => ({ x, y, vx, vy, element }));
    this.updateRescued(t, engine.enemies.length > 0);
    this.updateFreed(t, engine.waveIndex + 1 < engine.stage.waves.length);

    this.impact.finish(dt, reducedMotion());
    this.lastFrameMs = nowMs;

    // 4. Dynamic 3D FX (Telegraphs, Constellation 3D Beam, Projectiles, Shockwave Rings, Particles)
    this.rebuildDynamicFX(engine, t);
  }

  /** During an entrance the stage is drawn first, then darkened, and the guardian and the warnings come over it in full color */
  private drawStage(): void {
    const { renderer, scene, camera, veil } = this;
    const dark = this.spotlight > 0;
    veil.visible = dark;
    camera.layers.set(0);
    if (!dark) {
      camera.layers.enable(SPOT_LAYER);
      renderer.render(scene, camera);
      return;
    }
    veil.material.opacity = SPOT_DARK * this.spotlight;
    veil.quaternion.copy(camera.quaternion);
    veil.position.set(0, 0, -1).applyQuaternion(camera.quaternion).add(camera.position);
    this.dynamicGroup.traverse((o) => o.layers.set(SPOT_LAYER));
    renderer.render(scene, camera);

    const { background } = scene;
    scene.background = null; // it would wipe the first drawing
    renderer.autoClear = false;
    camera.layers.set(SPOT_LAYER);
    renderer.render(scene, camera);
    renderer.autoClear = true;
    scene.background = background;
  }

  /** Mobs are not beaten, they are set free: calm first, then off home. They carry no bar, so nobody aims at them. */
  private updateFreed(t: number, moreToCome: boolean): void {
    const still = reducedMotion();
    this.freed = this.freed.filter(({ node, since, side }, i) => {
      const { rig, scale } = node;
      const elapsed = t - since;
      node.move?.rest();
      animateRig3D(rig, node.phase + elapsed * FOE_PACE, 0, elapsed < 0.08, false, true);
      const left = moreToCome && i < this.freed.length - FREED_MAX ? 0 : goHome(node.archetype, rig, still && node.captain ? Math.min(elapsed, CAPTAIN_STAYS_S) : elapsed, side, still);
      if (left <= 0) {
        this.scene.remove(rig.root, node.shadow);
        disposeRig(rig);
        return false;
      }
      rig.root.rotation.x = rig.root.rotation.z = 0;
      rig.root.scale.setScalar(scale * left);
      return true;
    });
  }

  /** The freed boss stands through the victory beat; while a fight goes on it leaves after a moment. */
  private updateRescued(t: number, fighting: boolean): void {
    this.rescued = this.rescued.filter(({ node, since, scale, open }) => {
      const elapsed = t - since;
      animateRig3D(node.rig, node.phase, 0, elapsed < 0.1, false, true);
      animateRescue3D(node.rig, elapsed, reducedMotion());
      if (node.archetype === 'boss_cora') openFreedWings(node.rig, elapsed, open, reducedMotion());
      if (!node.rig.boss && !reducedMotion()) dissolveCrystal(node.rig, elapsed);
      const left = fighting ? 1 - (elapsed - (node.rig.boss ? RESCUE_LEAVES_AFTER_S : CRYSTAL_LEAVES_AFTER_S)) / RESCUE_LEAVING_S : 1;
      if (left <= 0) {
        this.scene.remove(node.rig.root, node.shadow);
        disposeRig(node.rig);
        return false;
      }
      node.rig.root.scale.setScalar(scale * Math.min(1, left));
      node.shadow.visible = left >= 1;
      return true;
    });
  }

  /** Light by choice, or for the rest of the visit once the phone showed it cannot keep up */
  private chooseDetail(engine: BattleEngine, nowMs: number): void {
    if (engine.waveIndex !== this.paceWave) {
      this.paceWave = engine.waveIndex;
      if (engine.stage.waves[this.paceWave]?.some((entry) => entry.isBoss)) this.pace.restart();
    }
    if (settings.quality === 'auto' && !slowDevice) slowDevice = this.pace.frame(nowMs, this.lastWorkMs);
    const light = settings.quality === 'light' || slowDevice;
    if (light === this.light) return;
    this.light = light;
    this.renderer.setPixelRatio(light ? Math.min(LIGHT_DPR, this.dpr) : this.dpr);
    this.scenery?.setLight(light);
    for (const { rig } of [...this.unitNodes.values(), ...this.enemyNodes.values(), ...this.rescued.map((r) => r.node), ...this.freed.map((r) => r.node)]) setLightInk(rig, light);
  }

  /** A knocked out hero stays where it fell, out of the fight: no ring or bar, and duller than those still standing */
  private seatFallen(node: UnitNode, u: ActiveUnit): void {
    node.move?.dispose();
    node.move = undefined;
    node.ring.visible = node.pulseRing.visible = false;
    node.shadow.visible = true;
    node.mood.rest();
    animateRig3D(node.rig, resting(u.bobPhase), 0, false, false, false);
    for (const m of node.rig.materials) if ('color' in m && m.color instanceof THREE.Color) m.color.multiplyScalar(FALLEN_SHADE);
  }

  private freeUnit(node: UnitNode): void {
    node.outline?.dispose();
    node.move?.dispose();
    node.mood.dispose();
    disposeRig(node.rig);
    for (const ring of [node.ring, node.pulseRing]) (ring.material as THREE.Material).dispose();
  }

  /** Building these again every frame would also make the GPU compile their programs again */
  private fxPaint({ color, opacity = 1, transparent = false, depthWrite = true, side = THREE.FrontSide }: FxPaint): THREE.MeshBasicMaterial {
    const key = `${transparent}${depthWrite}${side}`;
    let pool = this.paints.get(key);
    if (!pool) this.paints.set(key, (pool = { used: 0, list: [] }));
    const paint = (pool.list[pool.used++] ??= new THREE.MeshBasicMaterial({ transparent, depthWrite, side }));
    paint.color.set(color);
    paint.opacity = opacity;
    return paint;
  }

  private orbPaint(color: number): THREE.MeshStandardMaterial {
    let paint = this.orbPaints.get(color);
    if (!paint) this.orbPaints.set(color, (paint = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.7, roughness: 0.2 })));
    return paint;
  }

  /** Flat strip on the floor, `length` long in z before turning */
  private addWarningStrip(x: number, z: number, width: number, length: number, color: THREE.ColorRepresentation, opacity: number, y: number, turn = 0): void {
    const strip = new THREE.Mesh(this.planeGeo, this.fxPaint({ color, transparent: true, opacity, depthWrite: false }));
    strip.scale.set(Math.max(0.001, width), length, 1);
    strip.rotation.set(-Math.PI / 2, 0, turn);
    strip.position.set(x, y, z);
    this.dynamicGroup.add(strip);
  }

  private bandGeo(inner: number, kind: 'whole' | 'half' | 'hatch' = 'whole'): THREE.BufferGeometry {
    const hundredths = Math.min(99, Math.max(0, Math.round(inner * 100)));
    const key = kind + hundredths;
    let geo = this.bandGeos.get(key);
    if (!geo) {
      const from = hundredths / 100;
      if (kind === 'hatch') {
        const stripes = 26;
        const at = (turns: number, radius: number): number[] => [Math.cos(turns * Math.PI * 2) * radius, Math.sin(turns * Math.PI * 2) * radius, 0];
        const corners = Array.from({ length: stripes }, (_, i) => {
          const [a, thick, lean] = [i / stripes, 0.36 / stripes, 0.75 / stripes];
          const [p, q, u, v] = [at(a, from), at(a + thick, from), at(a + lean + thick, 1), at(a + lean, 1)];
          return [p, u, q, p, v, u].flat();
        });
        geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(corners.flat(), 3));
      } else {
        geo = new THREE.RingGeometry(from, 1, kind === 'half' ? 28 : 56, 1, 0, kind === 'half' ? Math.PI : Math.PI * 2);
      }
      this.bandGeos.set(key, geo);
    }
    return geo;
  }

  /** Flat ring on the floor, from the radius `inner` to `outer` */
  private addWarningBand(x: number, z: number, inner: number, outer: number, color: THREE.ColorRepresentation, opacity: number, y: number, kind?: 'hatch'): void {
    const band = new THREE.Mesh(this.bandGeo(inner / outer, kind), this.fxPaint({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }));
    band.rotation.x = -Math.PI / 2;
    band.position.set(x, y, z);
    // The arena is a little shallower than wide in world units, and here a step decides who is hit
    band.scale.set(outer, outer * (WORLD_D / ARENA_H) / (WORLD_W / ARENA_W), 1);
    this.dynamicGroup.add(band);
  }

  /** A warning that goes away before its time, with its owner's guard broken, was prevented by the player: it splits in two */
  private breakWarnings(engine: BattleEngine, t: number): void {
    for (const tel of this.warned) {
      if (tel.elapsed >= tel.duration || engine.telegraphs.includes(tel)) continue;
      if (engine.enemies.some((e) => e.uid === tel.sourceUid && e.staggerTimer > 0)) this.prevented.push({ tel, since: t });
    }
    this.warned = engine.telegraphs.slice();
    this.prevented = this.prevented.filter(({ since }) => t - since < BREAK_S);

    for (const { tel, since } of this.prevented) {
      const k = (t - since) / BREAK_S;
      const apart = reducedMotion() ? 0 : 0.12 + 0.5 * k * (2 - k);
      const left = 1 - k * k;
      const { x, z } = arenaToWorld(tel.x, tel.y);
      const width = ((tel.width ?? 48) / ARENA_W) * WORLD_W;
      const split = (cx: number, cz: number, length: number, turn: number): void => {
        for (const side of [-1, 1]) {
          const out = side * (width / 4 + apart);
          const rim = side * (width / 2 + apart);
          this.addWarningStrip(cx + Math.cos(turn) * out, cz - Math.sin(turn) * out, width / 2, length, tel.shade ? tel.color : DANGER, 0.5 * left, 0.055, turn);
          this.addWarningStrip(cx + Math.cos(turn) * rim, cz - Math.sin(turn) * rim, WARNING_EDGE * 1.4, length, PREVENTED, left, 0.06, turn);
        }
      };
      if (tel.kind === 'line' && tel.x2 !== undefined && tel.y2 !== undefined) {
        const end = arenaToWorld(tel.x2, tel.y2);
        split((x + end.x) / 2, (z + end.z) / 2, Math.hypot(end.x - x, end.z - z), Math.atan2(end.x - x, end.z - z));
      } else if (tel.kind === 'cross') {
        split(x, 0, WORLD_D * 0.85, 0);
        split(0, z, WORLD_W * 0.92, Math.PI / 2);
      } else {
        const thick = tel.kind === 'ring' ? width : 0;
        const radius = (tel.radius / ARENA_W) * WORLD_W + thick / 2;
        const pieces: [THREE.BufferGeometry, number, number, number, number][] = thick
          ? [
              [this.bandGeo(1 - thick / radius, 'half'), DANGER, 0.5, 0.055, radius],
              [this.bandGeo(1 - WARNING_EDGE / radius, 'half'), PREVENTED, 1, 0.06, radius],
              [this.bandGeo(1 - WARNING_EDGE / (radius - thick), 'half'), PREVENTED, 1, 0.06, radius - thick],
            ]
          : [[this.halfDiscGeo, DANGER, 0.5, 0.055, radius], [this.halfRingGeo, PREVENTED, 1, 0.06, radius]];
        for (const side of [0, 1]) {
          const cut = 0.6 + side * Math.PI;
          for (const [geometry, color, opacity, y, size] of pieces) {
            const half = new THREE.Mesh(geometry, this.fxPaint({ color, transparent: true, opacity: opacity * left, side: THREE.DoubleSide }));
            half.rotation.set(-Math.PI / 2, 0, cut + (side ? -1 : 1) * apart * 0.25);
            half.position.set(x - Math.sin(cut) * apart, y, z - Math.cos(cut) * apart);
            half.scale.setScalar(size);
            this.dynamicGroup.add(half);
          }
        }
      }
    }
  }

  /**
   * The rift train: it waits at the head of its lane while the warning counts, then crosses it.
   * A link sends it down another line, off the side of the floor.
   */
  private runTrain(engine: BattleEngine, t: number): void {
    const scenery = this.scenery;
    scenery?.hide('trem', 'via');
    if (!scenery) return;
    const tel = engine.telegraphs.find((other) => other.train);
    if (tel) this.train = { tel, since: t };
    if (!this.train) return;
    const { x } = arenaToWorld(this.train.tel.x, 0);
    const calm = reducedMotion();
    if (tel) {
      const come = calm ? 1 : Math.min(1, tel.elapsed * 3 + 0.05);
      const shiver = calm ? 0 : Math.sin(t * 46) * 0.018;
      scenery.place('via', x, 0, 0);
      scenery.place('trem', x + shiver, Math.abs(shiver), TRAIN_WAITS - (1 - come) * 0.8, come)?.rotation.set(0, 0, 0);
      const gate = (radius: number, color: number, opacity: number): void => {
        const ring = new THREE.Mesh(this.ringGeo, this.fxPaint({ color, transparent: true, opacity, side: THREE.DoubleSide }));
        ring.position.set(x, 1.1, TRAIN_WAITS - 1.3);
        ring.scale.setScalar(radius * come);
        this.dynamicGroup.add(ring);
      };
      gate(1.5, 0xa855f7, 0.9);
      gate(1.32, 0xf5e1ff, 0.8);
      return;
    }
    const k = (t - this.train.since) / TRAIN_RUNS;
    const diverted = this.train.tel.elapsed < this.train.tel.duration;
    if (calm || k >= 1 || k < 0) {
      this.train = null;
      return;
    }
    if (!diverted) {
      scenery.place('trem', x, 0, TRAIN_WAITS + (k * 0.6 + k * k * 0.4) * 21);
      return;
    }
    const side = x < 0 ? -1 : 1;
    const turn = Math.min(1, k * 2.2) * 1.35;
    scenery.place('trem', x + side * k * k * 11, 0, TRAIN_WAITS + Math.sin(Math.min(1, k * 1.4) * Math.PI * 0.5) * 1.6)?.rotation.set(0, side * turn, 0);
  }

  /** The figure of an ally as its shadow shows it: one still picture, taken the first time it is asked for */
  private outlineOf(uid: string): THREE.Texture | null {
    const node = this.unitNodes.get(uid);
    if (!node) return null;
    if (node.outline) return node.outline.texture;
    const { w, h, foot } = SHADE_SIZE;
    const target = (node.outline = new THREE.WebGLRenderTarget(180, 204, { samples: 4 }));
    const eye = new THREE.OrthographicCamera(-w / 2, w / 2, h - foot, -foot, 0.1, 12);
    const { x, z } = node.rig.root.position;
    eye.position.set(x, 0, z + 6);
    eye.updateMatrixWorld();
    const color = this.renderer.getClearColor(new THREE.Color());
    const alpha = this.renderer.getClearAlpha();
    const before = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(target);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.clear();
    this.renderer.render(node.rig.root, eye);
    this.renderer.setRenderTarget(before);
    this.renderer.setClearColor(color, alpha);
    return target.texture;
  }

  private rebuildDynamicFX(engine: BattleEngine, t: number): void {
    this.dynamicGroup.clear();
    for (const pool of this.paints.values()) pool.used = 0;
    this.runTrain(engine, t);

    // Telegraphs on 3D sanctuary floor
    const iced = new Set(engine.enemies.filter((e) => e.freezeTimer > 0).map((e) => e.uid));
    for (const tel of engine.telegraphs) {
      // Held back by ice: the same shape in blue, until it starts to count again
      const [base, fill, edge] = iced.has(tel.sourceUid) ? [HELD, HELD, HELD_EDGE] : tel.shade ? [tel.color, '#9333ea', '#e9d5ff'] : tel.pair ? (engine.pairCount(tel) > 1 ? ['#10b981', '#10b981', '#d1fae5'] : [tel.color, '#f59e0b', '#ffe08a']) : [tel.color, DANGER, DANGER_EDGE];
      const p = Math.min(1, tel.elapsed / tel.duration);
      const wp = arenaToWorld(tel.x, tel.y);
      if (tel.kind === 'circle') {
        const wr = (tel.radius / ARENA_W) * WORLD_W;
        const outer = new THREE.Mesh(
          this.circleGeo,
          this.fxPaint({ color: fill, transparent: true, opacity: tel.pair ? 0.55 : 0.22 })
        );
        outer.rotation.x = -Math.PI / 2;
        outer.position.set(wp.x, 0.045, wp.z);
        outer.scale.setScalar(wr);
        this.dynamicGroup.add(outer);

        const inner = new THREE.Mesh(
          this.circleGeo,
          this.fxPaint({ color: fill, transparent: true, opacity: tel.pair ? 0.7 : 0.44 })
        );
        inner.rotation.x = -Math.PI / 2;
        inner.position.set(wp.x, 0.055, wp.z);
        inner.scale.setScalar(Math.max(0.05, wr * p));
        this.dynamicGroup.add(inner);

        const border = new THREE.Mesh(
          this.ringGeo,
          this.fxPaint({ color: edge, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
        );
        border.rotation.x = -Math.PI / 2;
        border.position.set(wp.x, 0.06, wp.z);
        border.scale.setScalar(wr);
        this.dynamicGroup.add(border);
        const [[ink, out], [light, within]] = WARNING_RIMS;
        for (const [from, to, color] of [[wr, wr + out, ink], [wr * 0.82 - within, wr * 0.82, light]] as const) {
          const rim = new THREE.Mesh(this.bandGeo(from / to), this.fxPaint({ color, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide }));
          rim.rotation.x = -Math.PI / 2;
          rim.position.set(wp.x, 0.06, wp.z);
          rim.scale.setScalar(to);
          this.dynamicGroup.add(rim);
        }
      } else if (tel.kind === 'ring') {
        // Only the band hurts: it fills from its middle to both edges, and the centre shows a tick
        const middle = (tel.radius / ARENA_W) * WORLD_W;
        const h = ((tel.width ?? 40) / ARENA_W) * WORLD_W / 2;
        const e = WARNING_EDGE / 2;
        this.addWarningBand(wp.x, wp.z, middle - h, middle + h, fill, 0.26, 0.045);
        this.addWarningBand(wp.x, wp.z, middle - h, middle + h, edge, 0.42, 0.05, 'hatch');
        this.addWarningBand(wp.x, wp.z, middle - h * p, middle + h * p, fill, 0.46, 0.055);
        for (const at of [middle - h, middle + h]) this.addWarningBand(wp.x, wp.z, at - e, at + e, edge, 0.95, 0.06);
        const [[ink, out], [light, within]] = WARNING_RIMS;
        for (const [from, to, color] of [
          [middle + h + e, middle + h + e + out, ink],
          [middle - h - e - out, middle - h - e, ink],
          [middle + h - e - within, middle + h - e, light],
          [middle - h + e, middle - h + e + within, light],
        ] as const) this.addWarningBand(wp.x, wp.z, Math.max(0, from), to, color, 0.95, 0.06);
        for (const [geometry, color, y] of [[this.tickInkGeo, SAFE_INK, 0.05], [this.tickGeo, SAFE, 0.055]] as const) {
          const tick = new THREE.Mesh(geometry, this.fxPaint({ color, transparent: true, opacity: 0.85, depthWrite: false }));
          tick.rotation.x = -Math.PI / 2;
          tick.position.set(wp.x, y, wp.z);
          tick.scale.setScalar((middle - h) * 0.5);
          this.dynamicGroup.add(tick);
        }
      } else if (tel.kind === 'line' && tel.x2 !== undefined && tel.y2 !== undefined) {
        const wp2 = arenaToWorld(tel.x2, tel.y2);
        const dx = wp2.x - wp.x;
        const dz = wp2.z - wp.z;
        const len = Math.hypot(dx, dz);
        const ww = ((tel.width ?? 52) / ARENA_W) * WORLD_W;
        const turn = Math.atan2(dx, dz);
        const [cx, cz] = [(wp.x + wp2.x) / 2, (wp.z + wp2.z) / 2];
        this.addWarningStrip(cx, cz, ww, len, base, 0.34, 0.045, turn);
        this.addWarningStrip(cx, cz, ww * p, len, fill, 0.44, 0.055, turn);
        // Border: the two long sides, then the two ends
        const [ux, uz] = [dx / len, dz / len];
        for (const side of [-1, 1]) {
          this.addWarningStrip(cx + (side * uz * ww) / 2, cz - (side * ux * ww) / 2, WARNING_EDGE, len + WARNING_EDGE, edge, 0.95, 0.06, turn);
          this.addWarningStrip(cx + (side * dx) / 2, cz + (side * dz) / 2, ww, WARNING_EDGE, edge, 0.95, 0.06, turn);
          for (const [i, [color, thick]] of WARNING_RIMS.entries()) {
            // How far the middle of the line is from the border, outwards for the dark one
            const off = (i ? -1 : 1) * (WARNING_EDGE + thick) / 2;
            const [across, along] = [ww / 2 + off, len / 2 + off];
            this.addWarningStrip(cx + side * uz * across, cz - side * ux * across, thick, along * 2 + thick, color, 0.95, 0.06, turn);
            this.addWarningStrip(cx + side * ux * along, cz + side * uz * along, across * 2 - thick, thick, color, 0.95, 0.06, turn);
          }
        }
      } else if (tel.kind === 'cross') {
        const ww = ((tel.width ?? 48) / ARENA_W) * WORLD_W;
        const [halfW, halfD] = [WORLD_W * 0.46, WORLD_D * 0.425];
        const box = (x0: number, x1: number, z0: number, z1: number, color: THREE.ColorRepresentation, opacity: number, y: number) => {
          if (x1 > x0 && z1 > z0) this.addWarningStrip((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, color, opacity, y);
        };
        for (const [w, color, opacity, y] of [[ww, base, 0.34, 0.045], [ww * p, fill, 0.44, 0.055]] as const) {
          const h = w / 2;
          box(wp.x - h, wp.x + h, -halfD, halfD, color, opacity, y);
          box(-halfW, wp.x - h, wp.z - h, wp.z + h, color, opacity, y);
          box(wp.x + h, halfW, wp.z - h, wp.z + h, color, opacity, y);
        }
        // Border follows the outline of the cross, leaving its centre open; `off` moves it outwards
        const outline = (off: number, thick: number, color: THREE.ColorRepresentation) => {
          const [h, e, w, d] = [ww / 2 + off, thick / 2, halfW + off, halfD + off];
          for (const side of [-1, 1]) {
            const [x, z] = [wp.x + side * h, wp.z + side * h];
            box(x - e, x + e, -d, wp.z - h + e, color, 0.95, 0.06);
            box(x - e, x + e, wp.z + h - e, d, color, 0.95, 0.06);
            box(-w, wp.x - h + e, z - e, z + e, color, 0.95, 0.06);
            box(wp.x + h - e, w, z - e, z + e, color, 0.95, 0.06);
            box(wp.x - h - e, wp.x + h + e, side * d - e, side * d + e, color, 0.95, 0.06);
            box(side * w - e, side * w + e, wp.z - h - e, wp.z + h + e, color, 0.95, 0.06);
          }
        };
        outline(0, WARNING_EDGE, edge);
        const [[ink, out], [light, within]] = WARNING_RIMS;
        outline((WARNING_EDGE + out) / 2, out, ink);
        outline(-(WARNING_EDGE + within) / 2, within, light);
      }
    }
    this.breakWarnings(engine, t);

    // 3D Luminous Constellation Link Beam & Reposition Aim Ring!
    if (engine.dragMode === 'unit' && engine.dragUnit) {
      if (engine.linkedUnits.length >= 2 && !engine.dragMoves()) {
        const pts = engine.linkedUnits.map((u) => {
          const w = arenaToWorld(u.x, u.y);
          return new THREE.Vector3(w.x, 0.72, w.z);
        });
        if (engine.linkedUnits.length < 3) {
          const pw = arenaToWorld(engine.pointerX, engine.pointerY);
          pts.push(new THREE.Vector3(pw.x, 0.72, pw.z));
        }
        for (let i = 0; i < pts.length - 1; i++) {
          this.addBeam3D(pts[i], pts[i + 1], 0.13, 0xfbbf24, 0.95);
          this.addBeam3D(pts[i], pts[i + 1], 0.06, 0xffffff, 1.0);
        }
      } else {
        const uW = arenaToWorld(engine.dragUnit.x, engine.dragUnit.y);
        const cx = Math.max(38, Math.min(ARENA_W - 38, engine.pointerX));
        const cy = Math.max(210, Math.min(ARENA_H - 96, engine.pointerY));
        const pW = arenaToWorld(cx, cy);
        this.addBeam3D(
          new THREE.Vector3(uW.x, 0.28, uW.z),
          new THREE.Vector3(pW.x, 0.28, pW.z),
          0.06,
          engine.dragUnit.prisma >= 100 ? 0xfbbf24 : 0x38bdf8,
          0.85
        );
        // If dragging an ELO-ready hero, highlight valid combo teammates with glowing golden tethers!
        if (engine.dragUnit.prisma >= 100) {
          for (const partner of engine.units) {
            if (!partner.alive || partner.isGuardian || partner === engine.dragUnit || partner.prisma < 100) continue;
            const partW = arenaToWorld(partner.x, partner.y);
            const beacon = new THREE.Mesh(
              this.ringGeo,
              this.fxPaint({ color: 0xfbbf24, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
            );
            beacon.rotation.x = -Math.PI / 2;
            beacon.position.set(partW.x, 0.09, partW.z);
            beacon.scale.setScalar(1.25 + Math.sin(t * 10) * 0.16);
            this.dynamicGroup.add(beacon);
          }
        }
        const targetDisc = new THREE.Mesh(
          this.ringGeo,
          this.fxPaint({ color: 0x0ea5e9, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
        );
        targetDisc.rotation.x = -Math.PI / 2;
        targetDisc.position.set(pW.x, 0.07, pW.z);
        targetDisc.scale.setScalar(0.75);
        this.dynamicGroup.add(targetDisc);
      }
    } else if (engine.dragMode === 'portal') {
      const px = Math.max(46, Math.min(ARENA_W - 46, engine.pointerX));
      const py = Math.max(105, Math.min(ARENA_H - 120, engine.pointerY));
      const pW = arenaToWorld(px, py);
      const portalDisc = new THREE.Mesh(
        this.circleGeo,
        this.fxPaint({ color: 0xf59e0b, transparent: true, opacity: 0.28 })
      );
      portalDisc.rotation.x = -Math.PI / 2;
      portalDisc.position.set(pW.x, 0.07, pW.z);
      portalDisc.scale.setScalar(2.7);
      const portalRing = new THREE.Mesh(
        this.ringGeo,
        this.fxPaint({ color: 0xfbbf24, transparent: true, opacity: 0.95, side: THREE.DoubleSide })
      );
      portalRing.rotation.x = -Math.PI / 2;
      portalRing.position.set(pW.x, 0.08, pW.z);
      portalRing.scale.setScalar(2.7 + Math.sin(t * 8) * 0.14);
      this.dynamicGroup.add(portalDisc, portalRing);
    }

    // Via Livre (capítulo 6): a flor aberta sobre o anel que marca o alcance dela
    this.scenery?.hide('flor', 'carta');
    if (engine.bloom) {
      const wp = arenaToWorld(engine.bloom.x, engine.bloom.y);
      const beat = reducedMotion() ? 0 : Math.sin(t * 5);
      const pulse = 1.2 + beat * 0.05;
      const { life, maxLife } = engine.bloom;
      const open = reducedMotion() ? 1 : Math.min(1, (maxLife - life) * 3 + 0.05, life * 2.5 + 0.05);
      const flower = this.scenery?.place('flor', wp.x, 0.05 + 0.3 * open, wp.z, open * (0.86 + beat * 0.02));
      if (flower) flower.rotation.set(0.26, Math.PI, 0);
      for (const [scale, color] of flower ? ([[pulse, 0xfde047]] as const) : ([[pulse, 0xfb923c], [pulse * 0.6, 0xfde047]] as const)) {
        const ring = new THREE.Mesh(this.ringGeo, this.fxPaint({ color, transparent: true, opacity: Math.min(0.9, engine.bloom.life), side: THREE.DoubleSide }));
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(wp.x, 0.07, wp.z);
        ring.scale.setScalar(scale);
        this.dynamicGroup.add(ring);
      }
    }

    this.floorMarks.update(engine, this.scenery, arenaToWorld, t, reducedMotion(), (uid) => this.outlineOf(uid));

    // 3D Collectible Rift Orbs (spin & bob on arena floor!)
    for (const orb of engine.orbs) {
      const wp = arenaToWorld(orb.x, orb.y);
      const col = orb.kind === 'prisma' ? 0xeab308 : orb.kind === 'heal' ? 0x10b981 : orb.kind === 'letter' ? 0xfde047 : 0xf97316;
      const crystal = new THREE.Mesh(
        this.octaGeo,
        this.orbPaint(col)
      );
      crystal.position.set(wp.x, 0.72 + Math.sin(resting(orb.bobPhase)) * 0.16, wp.z);
      crystal.rotation.y = resting(orb.bobPhase) * 0.9;
      crystal.rotation.x = 0.35;
      // The urgent letter keeps its seal turned to the player
      const letter = orb.kind === 'letter' && this.scenery?.place('carta', wp.x, crystal.position.y + 0.1, wp.z, 0.9);
      if (letter) letter.rotation.set(-0.4, Math.sin(resting(orb.bobPhase) * 0.8) * 0.4, Math.sin(resting(orb.bobPhase) * 1.3) * 0.08);

      const orbRing = new THREE.Mesh(
        this.ringGeo,
        this.fxPaint({ color: col, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
      );
      orbRing.rotation.x = -Math.PI / 2;
      orbRing.position.set(wp.x, 0.06, wp.z);
      orbRing.scale.setScalar(0.5 + Math.sin(resting(orb.bobPhase) * 1.5) * 0.05);
      this.dynamicGroup.add(orbRing);
      if (!letter) this.dynamicGroup.add(crystal);
    }

    // 3D Boss/Elite Break Shield Ring & Stagger Halo
    for (const e of engine.enemies) {
      if (e.breakShield <= 0 && e.staggerTimer <= 0) continue;
      const wp = enemySpot(e);
      if (e.breakShield > 0) {
        const shieldRing = new THREE.Mesh(
          this.ringGeo,
          this.fxPaint({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
        );
        shieldRing.rotation.x = -Math.PI / 2;
        shieldRing.position.set(wp.x, 0.08, wp.z);
        shieldRing.scale.setScalar(e.isBoss ? 2.05 : 1.15);
        this.dynamicGroup.add(shieldRing);
      } else if (e.isBoss) {
        const stunRing = new THREE.Mesh(
          this.ringGeo,
          this.fxPaint({ color: 0xfbbf24, transparent: true, opacity: 0.95, side: THREE.DoubleSide })
        );
        stunRing.rotation.x = -Math.PI / 2;
        stunRing.position.set(wp.x, this.enemyNodes.get(e.uid)?.top ?? 2.5, wp.z);
        stunRing.scale.setScalar(1.15 + Math.sin(t * 10) * 0.1);
        this.dynamicGroup.add(stunRing);
      }
    }

    // 3D Spectacular Spell VFX (Resonance Combos & Over-Summon!)
    const settling = this.settling(engine);
    for (const vfx of settling > 0 ? engine.spellVfx : []) {
      const p = Math.min(1, vfx.elapsed / vfx.duration);
      const fade = (p < 0.72 ? 1 : Math.max(0, 1 - (p - 0.72) / 0.28)) * settling;
      const wp = arenaToWorld(vfx.x, vfx.y);
      const colA = new THREE.Color(vfx.colorA);
      const colB = new THREE.Color(vfx.colorB);

      if (vfx.kind === 'meteor') {
        // Giant blazing 3D meteor crashing from sky + expanding magma shockwave crater!
        const impactP = Math.min(1, p / 0.42);
        if (impactP < 1) {
          const dropY = (1 - impactP) * 14 + 0.85;
          const dropX = wp.x + (1 - impactP) * 2.8;
          const dropZ = wp.z - (1 - impactP) * 2.2;
          const meteor = new THREE.Mesh(
            this.sphereGeo,
            this.fxPaint({ color: colA })
          );
          meteor.position.set(dropX, dropY, dropZ);
          meteor.scale.setScalar(1.15);
          const aura = new THREE.Mesh(
            this.sphereGeo,
            this.fxPaint({ color: colB, transparent: true, opacity: 0.55, depthWrite: false })
          );
          aura.position.set(dropX, dropY, dropZ);
          aura.scale.setScalar(1.75);
          this.dynamicGroup.add(meteor, aura);
          // Blazing meteor tail beam
          this.addBeam3D(
            new THREE.Vector3(dropX, dropY, dropZ),
            new THREE.Vector3(dropX + 1.5, dropY + 4.5, dropZ - 1.2),
            0.42,
            colB.getHex(),
            0.55
          );
        } else {
          const blastP = (p - 0.42) / 0.58;
          const crater = new THREE.Mesh(
            this.circleGeo,
            this.fxPaint({ color: colA, transparent: true, opacity: (1 - blastP) * 0.55, depthWrite: false })
          );
          crater.rotation.x = -Math.PI / 2;
          crater.position.set(wp.x, 0.09, wp.z);
          crater.scale.setScalar(0.8 + blastP * 4.2);

          const dome = new THREE.Mesh(
            this.sphereGeo,
            this.fxPaint({ color: colB, transparent: true, opacity: (1 - blastP) * 0.5, depthWrite: false })
          );
          dome.position.set(wp.x, 0.3, wp.z);
          dome.scale.set(1.2 + blastP * 3.0, 0.9 + blastP * 2.1, 1.2 + blastP * 3.0);

          const shockRing = new THREE.Mesh(
            this.ringGeo,
            this.fxPaint({ color: 0xffffff, transparent: true, opacity: (1 - blastP) * 0.9, side: THREE.DoubleSide })
          );
          shockRing.rotation.x = -Math.PI / 2;
          shockRing.position.set(wp.x, 0.12, wp.z);
          shockRing.scale.setScalar(1.0 + blastP * 4.8);
          this.dynamicGroup.add(crater, dome, shockRing);
        }
      } else if (vfx.kind === 'tornado') {
        // Towering 3D spinning wind/flame vortex with 5 stacked luminous funnel rings + swirling shards!
        for (let i = 0; i < 6; i++) {
          const h = 0.25 + i * 0.72;
          const rad = (0.75 + i * 0.42) * (0.85 + Math.sin(p * Math.PI) * 0.35);
          const ring = new THREE.Mesh(
            this.ringGeo,
            this.fxPaint({
              color: i % 2 === 0 ? colA : colB,
              transparent: true,
              opacity: fade * 0.82,
              side: THREE.DoubleSide,
            })
          );
          ring.rotation.x = -Math.PI / 2 + Math.sin(t * 14 + i) * 0.16;
          ring.rotation.z = t * (10 + i * 2);
          ring.position.set(wp.x + Math.cos(t * 12 + i) * 0.16, h, wp.z + Math.sin(t * 12 + i) * 0.16);
          ring.scale.setScalar(rad);
          this.dynamicGroup.add(ring);
        }
        const coreCol = new THREE.Mesh(
          this.cylGeo,
          this.fxPaint({ color: colB, transparent: true, opacity: fade * 0.35 })
        );
        coreCol.position.set(wp.x, 2.2, wp.z);
        coreCol.scale.set(0.55, 4.4, 0.55);
        this.dynamicGroup.add(coreCol);
      } else if (vfx.kind === 'chain_lightning') {
        // Jagged segmented 3D lightning arcs jumping through enemies in mid-air!
        const pts = vfx.points && vfx.points.length >= 2 ? vfx.points : [{ x: vfx.x, y: vfx.y + 120 }, { x: vfx.x, y: vfx.y }];
        for (let i = 0; i < pts.length - 1; i++) {
          const w1 = arenaToWorld(pts[i].x, pts[i].y);
          const w2 = arenaToWorld(pts[i + 1].x, pts[i + 1].y);
          const pA = new THREE.Vector3(w1.x, 1.15, w1.z);
          const pB = new THREE.Vector3(w2.x, 1.15, w2.z);
          const segs = 4;
          let prev = pA;
          for (let s = 1; s <= segs; s++) {
            const frac = s / segs;
            const next = new THREE.Vector3().lerpVectors(pA, pB, frac);
            if (s < segs) {
              const jitter = Math.sin(t * 48 + i * 7 + s * 13) * 0.48;
              next.x += jitter;
              next.y += Math.cos(t * 42 + s * 9) * 0.36;
            }
            this.addBeam3D(prev, next, 0.14, colA.getHex(), fade * 0.92);
            this.addBeam3D(prev, next, 0.06, 0xffffff, fade);
            prev = next;
          }
          // Vertical sky thunderbolt strike onto each chained target!
          this.addBeam3D(
            new THREE.Vector3(w2.x, 0.1, w2.z),
            new THREE.Vector3(w2.x + Math.sin(t * 30 + i) * 0.35, 8.5, w2.z),
            0.16,
            colB.getHex(),
            fade * 0.8
          );
        }
      } else if (vfx.kind === 'frost_pillars') {
        // Cluster of 7 jagged translucent cyan 3D crystal spikes erupting from the sanctuary floor!
        const erupt = Math.min(1, p / 0.24);
        for (let i = 0; i < 7; i++) {
          const ang = (i / 6) * Math.PI * 2;
          const dist = i === 0 ? 0 : 1.75;
          const hScale = (i === 0 ? 1.35 : 0.82 + (i % 2) * 0.25) * erupt;
          const spike = new THREE.Mesh(
            this.coneGeo,
            this.fxPaint({
              color: i % 2 === 0 ? colA : colB,
              transparent: true,
              opacity: fade * 0.85,
            })
          );
          spike.position.set(wp.x + Math.cos(ang) * dist, 1.15 * hScale, wp.z + Math.sin(ang) * dist);
          spike.scale.set(0.85, Math.max(0.05, hScale), 0.85);
          spike.rotation.z = i === 0 ? 0 : -Math.cos(ang) * 0.28;
          spike.rotation.x = i === 0 ? 0 : Math.sin(ang) * 0.28;
          this.dynamicGroup.add(spike);
        }
        const frostRing = new THREE.Mesh(
          this.ringGeo,
          this.fxPaint({ color: 0xbae6fd, transparent: true, opacity: fade * 0.9, side: THREE.DoubleSide })
        );
        frostRing.rotation.x = -Math.PI / 2;
        frostRing.position.set(wp.x, 0.1, wp.z);
        frostRing.scale.setScalar(1.2 + p * 3.1);
        this.dynamicGroup.add(frostRing);
      } else if (vfx.kind === 'solar_beam') {
        // Towering celestial light pillar crashing from the heavens + twin expanding sanctuary rings!
        const widthFactor = Math.sin(p * Math.PI) * 1.15 + 0.25;
        const outerBeam = new THREE.Mesh(
          this.cylGeo,
          this.fxPaint({ color: colA, transparent: true, opacity: fade * 0.45 })
        );
        outerBeam.position.set(wp.x, 7.2, wp.z);
        outerBeam.scale.set(1.25 * widthFactor, 14.5, 1.25 * widthFactor);

        const innerBeam = new THREE.Mesh(
          this.cylGeo,
          this.fxPaint({ color: 0xffffff, transparent: true, opacity: fade * 0.9 })
        );
        innerBeam.position.set(wp.x, 7.2, wp.z);
        innerBeam.scale.set(0.52 * widthFactor, 14.5, 0.52 * widthFactor);

        const gRing = new THREE.Mesh(
          this.ringGeo,
          this.fxPaint({ color: colB, transparent: true, opacity: fade * 0.92, side: THREE.DoubleSide })
        );
        gRing.rotation.x = -Math.PI / 2;
        gRing.position.set(wp.x, 0.11, wp.z);
        gRing.scale.setScalar(1.2 + p * 4.2);
        this.dynamicGroup.add(outerBeam, innerBeam, gRing);
      } else if (vfx.kind === 'portal_rift') {
        // Giant Over-Summon 3D dimensional vortex opening beneath the Guardian!
        const openScale = Math.min(1, p / 0.28);
        for (let r = 0; r < 2; r++) {
          const ring = new THREE.Mesh(
            this.ringGeo,
            this.fxPaint({
              color: r === 0 ? colA : colB,
              transparent: true,
              opacity: fade * (0.9 - r * 0.15),
              side: THREE.DoubleSide,
            })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.rotation.z = t * (r % 2 === 0 ? 4.5 : -5.5);
          ring.position.set(wp.x, 0.08 + r * 0.12, wp.z);
          ring.scale.setScalar((3.8 - r * 0.95) * openScale);
          this.dynamicGroup.add(ring);
        }
        const pillar = new THREE.Mesh(
          this.cylGeo,
          this.fxPaint({ color: colB, transparent: true, opacity: fade * 0.35 })
        );
        pillar.position.set(wp.x, 4.8, wp.z);
        pillar.scale.set(1.8 * openScale, 9.6, 1.8 * openScale);
        this.dynamicGroup.add(pillar);
      }
    }

    // 3D Shockwaves
    // The newest two: a big blow sends out many at once
    for (const pt of engine.particles.filter((p) => p.kind === 'ring').slice(-2)) {
      const wp = arenaToWorld(pt.x, pt.y);
      const r = new THREE.Mesh(
        this.ringGeo,
        this.fxPaint({ color: pt.color, transparent: true, opacity: pt.alpha, side: THREE.DoubleSide })
      );
      r.rotation.x = -Math.PI / 2;
      r.position.set(wp.x, 0.12, wp.z);
      r.scale.setScalar((pt.size / ARENA_W) * WORLD_W);
      this.dynamicGroup.add(r);
    }
  }

  private addBeam3D(a: THREE.Vector3, b: THREE.Vector3, radius: number, color: number, opacity: number): void {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    if (len < 0.05) return;
    const mesh = new THREE.Mesh(
      this.cylGeo,
      this.fxPaint({ color, transparent: true, opacity })
    );
    mesh.scale.set(radius, len, radius);
    mesh.position.copy(a).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    this.dynamicGroup.add(mesh);
  }

  private renderHudOverlay(engine: BattleEngine, t: number): void {
    const ctx = this.hudCtx;
    const sx = this.width / ARENA_W;
    const sy = this.height / ARENA_H;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, this.width, this.height);

    // Subtle slow-motion cinematic edge vignette when dragging
    if (engine.dragMode !== 'none') {
      const vg = ctx.createRadialGradient(
        this.width / 2,
        this.height / 2,
        this.width * 0.28,
        this.width / 2,
        this.height / 2,
        this.height * 0.65
      );
      vg.addColorStop(0, 'rgba(14, 30, 58, 0)');
      vg.addColorStop(1, 'rgba(14, 30, 58, 0.34)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // Slow motion: the whole screen says so, since the bubble on the floor hides nothing and is easy to miss
    const slow = engine.floor.find((m) => m.kind === 'bubble');
    if (slow) {
      const vg = ctx.createRadialGradient(this.width / 2, this.height / 2, this.width * 0.42, this.width / 2, this.height / 2, this.height * 0.62);
      vg.addColorStop(0, 'rgba(255, 130, 210, 0)');
      vg.addColorStop(0.6, 'rgba(255, 130, 210, 0.3)');
      vg.addColorStop(1, 'rgba(120, 160, 255, 0.72)');
      ctx.globalAlpha = Math.min(1, slow.life * 3);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.globalAlpha = 1;
    }

    ctx.textBaseline = 'alphabetic';
    /** What an announcement should not cover, and the labels no text may cover */
    const bodies: Box[] = [];
    const labels: Box[] = [];
    /** Health bars of the mobs, with the name of their variant */
    const bars: Box[] = [];
    /** Announcements stay under the feet of a boss, freed or not: its face tells the story */
    let bossFeet = 0;
    const addBody = (x: number, z: number, top: number, below = 0): void => {
      const head = this.projectToHud(x, top, z);
      const feet = this.projectToHud(x, 0, z);
      const half = (feet.y - head.y) * 0.42;
      bodies.push([feet.x - half, head.y, feet.x + half, feet.y + below]);
    };

    if (engine.bloom) {
      const wp = arenaToWorld(engine.bloom.x, engine.bloom.y);
      const sp = this.projectToHud(wp.x, 0.9, wp.z);
      ctx.globalAlpha = this.labelsShown;
      ctx.font = `800 10px ${HUD_FONT}`;
      outlinedText(ctx, '🌼 PEGUE: ESCUDO', THREE.MathUtils.clamp(sp.x, 54, this.width - 54), sp.y, '#fdba74', 3);
      ctx.globalAlpha = 1;
    }

    const inked = engine.stamp && engine.units.find((u) => u.uid === engine.stamp?.uid);
    // The last number is how high the label floats: over the paper copy or the ally that wears the seal.
    const marks: [number, number, string, string, number][] = engine.floor.map((m) => [m.x, m.kind === 'crack' ? m.y + 165 : m.kind === 'light' ? m.y + 74 : m.y, { ink: '🖋 ELO VIRA CURA', cure: '✚ CURA', lever: '⬇ LEVE UM ALIADO', leverOn: '✓', decoy: '🛡 ISCA', crack: '↔ CRUZE PARA FECHAR', drop: m.x === ARENA_W / 2 ? '💧 3 NUM ARRASTE SÓ' : '💧', dropOn: '✓', root: '🌱 PRESO: FAÇA UM ELO', sprout: '🌱 LEVE UM ALIADO: CURA', light: '🔦 +40% DE DANO AQUI', screen: '🎭 PARA OS TIROS', shade: '', pincer: '⇄ ARRASTE AQUI', pincerOn: '', bubble: '', sling: engine.dragMode === 'unit' && engine.onSling() ? '🏹 SOLTE: VAI VOAR!' : '🏹 SOLTE UM ALIADO' }[m.kind], m.kind === 'ink' ? '#c4b5fd' : m.kind === 'lever' ? '#fcd34d' : m.kind === 'decoy' ? '#7dd3fc' : '#6ee7b7', { decoy: 1.75, lever: 1.15, leverOn: 1.15, drop: 1.9, dropOn: 2.4, root: 2.75, sprout: 1.8, light: 0, screen: 2.3, pincer: 1.5 }[m.kind as string] ?? 0.9]);
    if (inked && engine.stamp) marks.push([inked.x, inked.y, `📮 LEVE AO INIMIGO ${Math.ceil(engine.stamp.left)}`, '#ddd6fe', 2.35]);
    const cora = engine.stage.rule?.threeLights ? engine.enemies.find((e) => e.archetype === 'boss_cora' && e.hp > 0) : undefined;
    if (cora) marks.push([cora.x, cora.y + 26, engine.lights < 3 ? `✨ FAÇA ELOS ${engine.lights}/3` : '✨ DANO DOBRADO', '#fde047', 0]);
    for (const u of engine.units) if (u.alive && engine.doubled.has(u.uid)) marks.push([u.x, u.y, '♪♪ EM DOBRO', '#fde047', 2.75]);
    for (const t of engine.telegraphs) if (t.pair) marks.push([t.x, t.y + t.radius + 14, engine.pairCount(t) > 1 ? '🤝 PRONTO: FIQUEM AQUI' : `👣 JUNTE 2 · ${engine.pairCount(t)}/2`, engine.pairCount(t) > 1 ? '#6ee7b7' : '#fde047', 0]);
    // The path of the finger, from drop to drop
    const drops = engine.floor.filter((m) => m.kind === 'drop' || m.kind === 'dropOn');
    if (drops.length > 1) {
      ctx.save();
      ctx.globalAlpha = this.labelsShown * 0.85;
      ctx.setLineDash([7, 7]);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#e0f7ff';
      ctx.beginPath();
      for (const m of drops) {
        const wp = arenaToWorld(m.x, m.y);
        const sp = this.projectToHud(wp.x, 0.05, wp.z);
        ctx.lineTo(sp.x, sp.y);
      }
      ctx.stroke();
      ctx.restore();
    }
    for (const [x, y, label, color, high] of marks) {
      const wp = arenaToWorld(x, y);
      const sp = this.projectToHud(wp.x, high, wp.z);
      ctx.globalAlpha = this.labelsShown;
      ctx.font = `800 11px ${HUD_FONT}`;
      const half = ctx.measureText(label).width / 2 + 6;
      outlinedText(ctx, label, THREE.MathUtils.clamp(sp.x, half, this.width - half), sp.y, color, 3);
      ctx.globalAlpha = 1;
    }

    // Project Collectible Rift Orb labels
    for (const orb of engine.orbs) {
      const wp = arenaToWorld(orb.x, orb.y);
      const sp = this.projectToHud(wp.x, orb.kind === 'letter' ? 1.75 : 1.4, wp.z);
      const label = orb.kind === 'prisma' ? '⚡ PRISMA' : orb.kind === 'heal' ? '💚 CURA' : orb.kind === 'letter' ? '✉ PRISMA CHEIO' : '🔥 FÚRIA';
      const col = orb.kind === 'prisma' ? HUD.gold : orb.kind === 'heal' ? '#6ee7b7' : orb.kind === 'letter' ? '#fde047' : '#fdba74';
      ctx.globalAlpha = this.labelsShown;
      ctx.font = `800 10px ${HUD_FONT}`;
      outlinedText(ctx, label, THREE.MathUtils.clamp(sp.x, 48, this.width - 48), sp.y, col, 3);
      ctx.globalAlpha = 1;
      addBody(wp.x, wp.z, 1.7);
    }

    // Project HP bars, Break Shield bars & status icons above every 3D enemy
    for (const e of engine.enemies) {
      const wp = enemySpot(e);
      const top = this.enemyNodes.get(e.uid)?.top ?? 1.4;
      const sp = this.projectToHud(wp.x, top + (BAR_LIFT[e.archetype] ?? 0.12), wp.z);
      addBody(wp.x, wp.z, top);
      if (e.isBoss || e.isElite) bossFeet = Math.max(bossFeet, this.projectToHud(wp.x, 0, wp.z).y);
      // An entrance has the stage to itself; the boss's bar at the top stays
      if (this.spotlight > 0.4) continue;
      let statusY = sp.y - 12;
      if (engine.platesDown) {
        ctx.font = `800 10px ${HUD_FONT}`;
        outlinedText(ctx, '🛡 ½ DANO', sp.x, sp.y + 12, '#fcd34d', 3);
      }
      // Her copies fall by the shield, so theirs is worth a bar
      if (e.archetype === 'nani_proof') drawMiniBar(ctx, sp.x - 22, sp.y + 3, 44, 5, e.breakShield / e.maxBreakShield, '#38bdf8');
      if (!e.isBoss && !e.isElite) {
        drawMiniBar(ctx, sp.x - 22, sp.y - 6, 44, 6, e.hp / e.maxHp, '#ef4444');
        bars.push([sp.x - 23, sp.y - (e.variant ? 22 : 7), sp.x + 23, sp.y + 1]);
        if (e.variant) {
          const { name, color } = MOB_VARIANTS[e.variant];
          ctx.font = '800 9px system-ui, sans-serif';
          ctx.textAlign = 'center';
          const w = ctx.measureText(name).width + 10;
          ctx.fillStyle = color;
          ctx.fillRect(sp.x - w / 2, sp.y - 21, w, 12);
          statusY = sp.y - 26;
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = INK;
          ctx.strokeText(name, sp.x, sp.y - 12);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(name, sp.x, sp.y - 12);
        }
      }
      if (e.staggerTimer > 0) {
        // Large as it breaks, then a plain label
        const fresh = THREE.MathUtils.clamp((e.staggerTimer - STAGGER_S + 0.7) / 0.35, 0, 1);
        // Mobs stand side by side, so theirs is short
        const [text, size] = e.isBoss || e.isElite ? ['💥 QUEBRADO +75%', 10 + fresh * 7] : ['💥 +75%', 10 + fresh * 3];
        ctx.font = `800 ${size}px ${HUD_FONT}`;
        outlinedText(ctx, text, sp.x, statusY, HUD.gold, 3);
        const half = ctx.measureText(text).width / 2 + 2;
        labels.push([sp.x - half, statusY - size, sp.x + half, statusY + 3]);
      } else if (e.armorBreakTimer > 0 || e.burnTimer > 0 || e.freezeTimer > 0) {
        const icons = `${e.burnTimer > 0 ? '🔥' : ''}${e.freezeTimer > 0 ? '❄️' : ''}${e.armorBreakTimer > 0 ? '💔' : ''}`;
        ctx.font = '12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(icons, sp.x, statusY);
      }
    }

    for (const { node } of this.rescued) {
      const { x, z } = node.rig.root.position;
      addBody(x, z, node.top);
      bossFeet = Math.max(bossFeet, this.projectToHud(x, 0, z).y);
    }

    // Project HP/Shield bars & Ready ELO badges onto 3D friendly heroes
    const showElo = engine.dragMode === 'none' && engine.units.filter((u) => !u.isGuardian && u.alive).length > 1 && (!engine.tutorialActive || engine.tutorial?.id === 'combo');
    for (const u of engine.units) {
      if (!u.alive) continue;
      const wp = arenaToWorld(u.x, u.y);
      wp.x += this.unitNodes.get(u.uid)?.sidestep ?? 0;
      wp.z -= this.unitNodes.get(u.uid)?.backstep ?? 0;
      const baseSp = this.projectToHud(wp.x, 0.05, wp.z + 0.65);
      drawMiniBar(ctx, baseSp.x - 24, baseSp.y + 4, 48, 6, u.hp / u.maxHp, '#10b981', u.shield / u.maxHp);

      // Sharing the weight: where the bar of each linked ally will stop
      if (engine.stage.rule?.shareLife && engine.linkedUnits.length > 1 && engine.linkedUnits.includes(u) && !engine.dragMoves()) {
        ctx.fillStyle = '#fde047';
        ctx.fillRect(baseSp.x - 25 + 48 * sharedLife(engine.linkedUnits), baseSp.y + 1, 3, 12);
      }

      const topSp = this.projectToHud(wp.x, this.unitNodes.get(u.uid)?.top ?? 1.75, wp.z);
      // The health bar sits under the feet
      addBody(wp.x, wp.z, this.unitNodes.get(u.uid)?.top ?? 1.75, baseSp.y + 12 - this.projectToHud(wp.x, 0, wp.z).y);
      const linkIdx = engine.linkedUnits.indexOf(u);
      if (linkIdx >= 0 && engine.linkedUnits.length >= 2 && !engine.dragMoves()) {
        ctx.beginPath();
        ctx.arc(topSp.x, topSp.y - 13, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(linkIdx + 1), topSp.x, topSp.y - 12.5);
        ctx.textBaseline = 'alphabetic';
        labels.push([topSp.x - 14, topSp.y - 27, topSp.x + 14, topSp.y + 1]);
      } else if (!u.isGuardian && u.prisma >= 100 && showElo && this.labelsShown > 0) {
        ctx.globalAlpha = this.labelsShown;
        ctx.font = `800 11px ${HUD_FONT}`;
        outlinedText(ctx, '✦ ELO', topSp.x, topSp.y - 11, HUD.gold, 3);
        ctx.globalAlpha = 1;
        const half = ctx.measureText('✦ ELO').width / 2 + 2;
        labels.push([topSp.x - half, topSp.y - 21, topSp.x + half, topSp.y - 8]);
      }
    }

    this.drawFloatingTexts(ctx, engine, bodies, labels, bars, bossFeet);

    // Screen-space Top HUD, Bottom Over-Summon Orb & Anime Cut-In Banner (scaled cleanly to arena logical coords)
    ctx.save();
    ctx.scale(sx, sy);
    this.drawTopHud(ctx, engine, t);
    this.drawBottomControls(ctx, engine, t);
    if (engine.cutIn) this.drawCutInBanner(ctx, engine);
    ctx.restore();

    ctx.restore();
  }

  /**
   * Announcements stay still where they cover the fewest creatures, normally between heroes and enemies.
   * Combat numbers rise from their creature, moved aside just enough to never touch a hero's ELO label.
   */
  private drawFloatingTexts(ctx: CanvasRenderingContext2D, engine: BattleEngine, bodies: Box[], labels: Box[], bars: Box[], bossFeet: number): void {
    // Damage on a boss in the middle of the arena is large and centered too, but it is a number
    const isAnnouncement = (ft: FloatingText): boolean =>
      ft.scale >= ANNOUNCE_SCALE && /\p{L}{3}/u.test(ft.text) && (ft.x === ARENA_W / 2 || BOSS_NEWS.test(ft.text));
    const taken = [...labels];
    const news: Box[] = [];
    // The victory has one line of its own, at the top
    const settling = this.settling(engine);
    if (settling <= 0) return;

    const draw = (ft: FloatingText, x: number, y: number, size: number): void => {
      // Solid until the last instant: half gone, ink and color would both turn into the floor
      ctx.globalAlpha = Math.min(1, ft.life / TEXT_LEAVES_S) * settling;
      ctx.font = `800 ${size}px ${HUD_FONT}`;
      outlinedText(ctx, ft.text, x, y, onInk(ft.color), size > 16 ? 5 : 3);
    };
    const measure = (text: string, size: number): number => {
      ctx.font = `800 ${size}px ${HUD_FONT}`;
      return ctx.measureText(text).width / 2 + 3;
    };

    ctx.save();
    for (const ft of engine.texts) {
      if (!isAnnouncement(ft) || (this.pauseS > 0 && VICTORY_NEWS.test(ft.text))) continue;
      const wanted = 14 * ft.scale;
      const size = wanted * Math.min(1, (this.width / 2 - 10) / measure(ft.text, wanted));
      const half = measure(ft.text, size);
      const x = this.width / 2;
      const boxAt = (y: number): Box => [x - half, y - size - 1, x + half, y + size * 0.3 + 1];
      const free = (y: number): boolean => !news.some((other) => overlap(boxAt(y), other) > 0);
      let spot = this.textSpots.get(ft);
      if (!spot) {
        const middle = this.height * 0.44;
        let best = Infinity;
        spot = { x: 0, y: middle };
        const from = Math.max(this.height * 0.2, Math.min(bossFeet + size, this.height * 0.6));
        // The resonance button covers the lower part of the floor while a link is ready
        const until = this.height * (engine.getReadyComboPreview() ? 0.79 : 0.85);
        for (let y = from; y < until; y += 4) {
          const box = boxAt(y);
          const cost =
            bodies.reduce((sum, body) => sum + overlap(box, body), 0) +
            [...taken, ...bars].reduce((sum, label) => sum + overlap(box, label) * 6, 0) +
            Math.abs(y - middle);
          if (cost < best && free(y)) {
            best = cost;
            spot = { x: 0, y };
          }
        }
        this.textSpots.set(ft, spot);
      }
      // The camera may bring a boss down onto it
      const clear = (y: number): boolean => !taken.some((label) => overlap(boxAt(y), label) > 0);
      if (bossFeet > 0 && spot.y < bossFeet + size) {
        spot.y = bossFeet + size;
        while (!clear(spot.y) && spot.y < this.height * 0.78) spot.y += 4;
      }
      while (!free(spot.y) && spot.y < this.height * 0.85) spot.y += 4;
      news.push(boxAt(spot.y));
      taken.push(boxAt(spot.y));
      draw(ft, x, spot.y, size);
    }

    const numbers: Box[] = [];
    for (const ft of engine.texts) {
      if (isAnnouncement(ft) || SHOUTS.has(ft.text) || REPEATED.test(ft.text) || this.spotlight > 0.4) continue;
      const size = Math.round(14 * ft.scale);
      const half = measure(ft.text, size);
      const rise = (y: number): { x: number; y: number } => {
        const wp = arenaToWorld(ft.x, y);
        return this.projectToHud(wp.x, 1.85, wp.z);
      };
      const now = rise(ft.y);
      const climb = now.y - rise(ft.y + ft.vy * ft.life).y;
      const placed = (dx: number): number => THREE.MathUtils.clamp(now.x + dx, half + 4, this.width - half - 4);
      const collides = (dx: number, dy: number, path: number): boolean => {
        const x = placed(dx);
        const box: Box = [x - half, now.y + dy - path - size, x + half, now.y + dy + size * 0.25];
        return taken.some((label) => overlap(box, label) > 0);
      };
      // Numbers of one creature climb together, so they only have to be apart when born; the same goes for health bars
      const crowded = (dx: number, dy: number): boolean => {
        const x = placed(dx);
        const box: Box = [x - half, now.y + dy - size, x + half, now.y + dy + size * 0.25];
        return numbers.some((other) => overlap(box, other) > 0) || bars.some((bar) => overlap([box[0], box[1] - climb, box[2], box[3]], bar) > 0);
      };
      let spot = this.textSpots.get(ft);
      if (!spot || collides(spot.x, spot.y, 0)) {
        spot = { x: 0, y: 0 };
        let best = Infinity;
        const born = !this.textSpots.has(ft);
        for (let dy = 0; dy >= -72; dy -= 4) {
          for (let dx = -96; dx <= 96; dx += 8) {
            const cost = Math.abs(dx) - dy;
            if (cost < best && !collides(dx, dy, climb) && !(born && crowded(dx, dy))) {
              best = cost;
              spot = { x: dx, y: dy };
            }
          }
        }
        this.textSpots.set(ft, spot);
      }
      const [x, y] = [placed(spot.x), now.y + spot.y];
      numbers.push([x - half, y - size, x + half, y + size * 0.25]);
      draw(ft, x, y, size);
    }
    ctx.restore();
  }

  /** Name, health and shield of a boss or elite. In a pair the shield bar alone tells of the shield, so the name keeps its size. */
  private drawLeader(ctx: CanvasRenderingContext2D, foe: ActiveEnemy, x: number, w: number, pair: boolean): void {
    const shield = !pair && foe.breakShield > 0 ? ' 🛡️' : '';
    const title = `${foe.isBoss ? '👑' : '★'} ${foe.name}${shield}`;
    ctx.fillStyle = foe.isBoss ? HUD.gold : HUD.soft;
    ctx.textAlign = 'left';
    ctx.font = `800 11.5px ${HUD_FONT}`;
    const fit = Math.min(1, w / ctx.measureText(title).width);
    if (fit < 1) ctx.font = `800 ${11.5 * fit}px ${HUD_FONT}`;
    ctx.fillText(title, x, 19);
    drawMiniBar(ctx, x, 27, w, 8, foe.hp / foe.maxHp, foe.enraged ? '#ef4444' : '#f97316');

    // 50% Boss Enrage threshold notch!
    if (foe.isBoss) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + w * 0.5 - 1, 26, 2, 10);
    }
    if (foe.maxBreakShield > 0) drawMiniBar(ctx, x, 39, w, 5, foe.breakShield / foe.maxBreakShield, foe.staggerTimer > 0 ? '#fbbf24' : '#38bdf8');
  }

  private drawTopHud(ctx: CanvasRenderingContext2D, engine: BattleEngine, t: number): void {
    const won = this.pauseS > 0;
    const settling = this.settling(engine);
    ctx.save();
    hudPanel(ctx, 14, 12, 108, 30, 15);
    ctx.fillStyle = HUD.text;
    ctx.font = `800 13px ${HUD_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`ONDA ${engine.waveIndex + 1} / ${engine.stage.waves.length}`, 68, 27.5);

    // Boss first; a stage that closes with a pair shows both in the same panel
    const leaders = engine.enemies.filter((e) => e.isBoss || e.isElite).sort((a, b) => Number(Boolean(b.isBoss)) - Number(Boolean(a.isBoss))).slice(0, 2);
    if (leaders.length > 0) {
      const bx = 130;
      const bw = ARENA_W - bx - 14;
      hudPanel(ctx, bx, 8, bw, 46, 12);
      const pair = leaders.length > 1;
      const inner = bw - (pair ? 28 : 20);
      const share = !pair ? 1 : leaders[0].isBoss ? 0.6 : 0.5;
      this.drawLeader(ctx, leaders[0], bx + 10, inner * share, pair);
      if (pair) this.drawLeader(ctx, leaders[1], bx + 18 + inner * share, inner * (1 - share), true);
    } else if (!engine.tutorialActive && !won) {
      // The tutorial shows its own hint, and two at once compete
      const readyCount = engine.units.filter((u) => u.alive && !u.isGuardian && u.prisma >= 100).length;
      const tipText =
        engine.isPortalReady()
          ? '🌀 Arraste o Portal para invocar!'
          : readyCount >= 2
            ? '✦ Elo pronto! Ligue dois aliados'
            : '👆 Arraste para desviar e pegar orbes';
      const lit = readyCount >= 2 || engine.isPortalReady();
      hudPanel(ctx, 130, 12, ARENA_W - 144, 30, 15, lit);
      ctx.fillStyle = lit ? HUD.gold : HUD.text;
      ctx.font = `700 12.5px ${HUD_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(tipText, 130 + (ARENA_W - 144) / 2, 27.5);
    }

    // Techniques in use, in the corner of the sky: by the creatures there is always someone to cover.
    // The tutorial speaks from this same corner, and what it says comes first.
    if (settling > 0 && !engine.tutorial) engine.texts.filter((ft) => SHOUTS.has(ft.text)).slice(-2).forEach((ft, i) => {
      const y = ((engine.bossAlert || engine.telegraphs.some((other) => other.train)) && !won ? 90 : 60) + i * 21;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (ft.life / ft.maxLife) * 3) * settling;
      ctx.font = `800 10.5px ${HUD_FONT}`;
      const text = ft.text.replace(/!$/, '');
      hudPanel(ctx, 14, y, ctx.measureText(text).width + 18, 18, 9);
      ctx.fillStyle = onInk(ft.color);
      ctx.textAlign = 'left';
      ctx.fillText(text, 23, y + 9.5);
      ctx.restore();
    });

    if (won) {
      // Always in the sky, where no hero or face can be under it
      ctx.save();
      ctx.globalAlpha = 1 - settling;
      ctx.font = `800 16px ${HUD_FONT}`;
      const news = engine.stage.waves[engine.waveIndex]?.some((entry) => entry.isBoss) ? '★ CHEFE LIBERTADO!' : '✦ FENDA PURIFICADA!';
      const width = ctx.measureText(news).width + 32;
      hudPanel(ctx, (ARENA_W - width) / 2, 47, width, 26, 13, true);
      ctx.fillStyle = HUD.gold;
      ctx.textAlign = 'center';
      ctx.fillText(news, ARENA_W / 2, 60.5);
      ctx.restore();
    }

    const slow = engine.floor.find((m) => m.kind === 'bubble');
    if (slow && !won) {
      const y = engine.bossAlert ? 90 : 60;
      hudPanel(ctx, ARENA_W - 114, y, 100, 24, 12, true);
      ctx.font = `800 12px ${HUD_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffc4e8';
      ctx.fillText('⏳ LENTO', ARENA_W - 64, y + 11);
      ctx.fillRect(ARENA_W - 102, y + 19, 76 * Math.min(1, slow.life / 2), 2.5);
    }

    // Dramatic Anime Boss Attack Alert Banner!
    // Enquanto o trem espera, o aviso dele fica: é a única hora em que o Elo o desvia.
    const train = engine.telegraphs.find((other) => other.train);
    const alert = train ? { text: `${train.attackName}! Faça um Elo para desviar`, timer: 1, color: '#b45309' } : engine.bossAlert;
    if (alert && !won) {
      const a = alert;
      const pulse = 0.85 + Math.sin(t * 22) * 0.15;
      ctx.save();
      // Always dark under the letters, so any arena behind it stays readable; only the border pulses
      const fade = Math.min(1, a.timer * 2.5);
      ctx.globalAlpha = fade;
      ctx.fillStyle = 'rgba(12, 16, 51, 0.94)';
      ctx.beginPath();
      ctx.roundRect(22, 60, ARENA_W - 44, 24, 10);
      ctx.fill();
      ctx.globalAlpha = fade * pulse;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = a.color;
      ctx.stroke();

      ctx.globalAlpha = fade;
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 11.5px ${HUD_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const alertTxt = a.text.length > 42 ? a.text.slice(0, 41) + '…' : a.text;
      ctx.fillText(alertTxt, ARENA_W / 2, 72.5, ARENA_W - 60);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawBottomControls(ctx: CanvasRenderingContext2D, engine: BattleEngine, t: number): void {
    ctx.save();
    if (engine.previewCombo && !engine.dragMoves()) {
      const c = engine.previewCombo;
      const boxW = ARENA_W - 118;
      hudPanel(ctx, 14, ARENA_H - 92, boxW, 64, 16, true);
      ctx.fillStyle = onInk(c.colorA);
      ctx.font = `800 14px ${HUD_FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText(`✦ ${c.name}`, 24, ARENA_H - 70);

      ctx.fillStyle = HUD.soft;
      ctx.font = '700 10px system-ui, sans-serif';
      const desc = c.shortDesc.length > 35 ? c.shortDesc.slice(0, 34).trimEnd() + '…' : c.shortDesc;
      ctx.fillText(desc, 24, ARENA_H - 49);
    } else if (engine.hasGuardian) {
      hudPanel(ctx, 18, ARENA_H - 74, 176, 40, 20);
      ctx.fillStyle = HUD.text;
      ctx.font = `800 12.5px ${HUD_FONT}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('ELOS:', 30, ARENA_H - 54);

      for (let i = 0; i < 3; i++) {
        const gx = 84 + i * 32;
        const gy = ARENA_H - 54;
        const lit = i < engine.portalGems;
        ctx.beginPath();
        ctx.moveTo(gx, gy - 10);
        ctx.lineTo(gx + 9, gy);
        ctx.lineTo(gx, gy + 10);
        ctx.lineTo(gx - 9, gy);
        ctx.closePath();
        ctx.fillStyle = lit ? '#f59e0b' : HUD.empty;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = lit ? HUD.gold : '#9eb0e0';
        ctx.stroke();
      }
    }

    if (!engine.hasGuardian) {
      ctx.restore();
      return;
    }
    const hasGuardianActive = engine.units.some((u) => u.isGuardian && u.alive);
    const ready = engine.portalGems >= 3 && !hasGuardianActive;
    const pulse = ready ? Math.sin(t * 7) * 3 : 0;

    if (ready) {
      ctx.beginPath();
      ctx.arc(PORTAL_ORB_X, PORTAL_ORB_Y, PORTAL_ORB_R + 7 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.34)';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(PORTAL_ORB_X, PORTAL_ORB_Y, PORTAL_ORB_R, 0, Math.PI * 2);
    ctx.fillStyle = ready ? '#fef3c7' : HUD.empty;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = HUD.ink;
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = ready ? HUD.rim : '#9eb0e0';
    ctx.stroke();

    // Draw 3D Studio Portrait clipped inside Guardian Orb!
    const img = this.getPortraitImg(engine.save.guardian);
    if (img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(PORTAL_ORB_X, PORTAL_ORB_Y, PORTAL_ORB_R - 3, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalAlpha = ready ? 1 : 0.55;
      ctx.drawImage(img, PORTAL_ORB_X - 31, PORTAL_ORB_Y - 31, 62, 62);
      ctx.restore();
    }

    // Pill label under Guardian Orb
    hudPanel(ctx, PORTAL_ORB_X - 28, PORTAL_ORB_Y + 18, 56, 16, 8, ready);
    ctx.fillStyle = ready ? HUD.gold : HUD.text;
    ctx.font = `800 10px ${HUD_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hasGuardianActive ? 'EM CAMPO' : ready ? 'PRONTO!' : `${engine.portalGems}/3`, PORTAL_ORB_X, PORTAL_ORB_Y + 26.5);
    ctx.restore();
  }

  private drawCutInBanner(ctx: CanvasRenderingContext2D, engine: BattleEngine): void {
    const c = engine.cutIn;
    if (!c) return;
    const p = c.timer / c.duration;
    const slideIn = p < 0.16 ? p / 0.16 : p > 0.82 ? (1 - p) / 0.18 : 1;

    ctx.save();

    // Brief anime white impact flash in first 140ms!
    if (c.timer < 0.14) {
      const flashAlpha = (1 - c.timer / 0.14) * 0.52;
      ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
      ctx.fillRect(0, 0, ARENA_W, ARENA_H);
    }

    const y = 204;
    const h = 114;
    ctx.globalAlpha = Math.max(0, Math.min(1, slideIn));

    ctx.save();
    ctx.translate((1 - slideIn) * -140, 0);

    // Slanted manga cut-in ribbon
    const grad = ctx.createLinearGradient(0, y, ARENA_W, y + h);
    grad.addColorStop(0, c.colorA);
    grad.addColorStop(0.55, c.colorB);
    grad.addColorStop(1, '#16233b');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, y + 12);
    ctx.lineTo(ARENA_W, y - 8);
    ctx.lineTo(ARENA_W, y + h - 10);
    ctx.lineTo(0, y + h + 10);
    ctx.closePath();
    ctx.fill();

    // Animated diagonal manga speedlines clipped inside the ribbon!
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    for (let i = 0; i < 11; i++) {
      const ly = y + i * 11;
      const offset = ((c.timer * 760 + i * 73) % (ARENA_W + 140)) - 70;
      ctx.lineWidth = i % 3 === 0 ? 3.5 : 1.8;
      ctx.beginPath();
      ctx.moveTo(offset - 60, ly + 4);
      ctx.lineTo(offset + 75, ly - 5);
      ctx.stroke();
    }
    ctx.restore();

    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Enlarged glowing 3D character portraits bursting slightly past the ribbon edge!
    c.creatureIds.forEach((cid, i) => {
      const img = this.getPortraitImg(cid);
      if (img.complete && img.naturalWidth > 0) {
        const px = 14 + i * 40;
        const py = y + 14;
        const sz = 72;
        ctx.save();
        ctx.beginPath();
        ctx.arc(px + sz / 2, py + sz / 2, sz / 2, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.clip();
        ctx.drawImage(img, px, py, sz, sz);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(px + sz / 2, py + sz / 2, sz / 2, 0, Math.PI * 2);
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#fef08a';
        ctx.stroke();
      }
    });

    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 17.5px system-ui, sans-serif';
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.strokeText(c.title, ARENA_W - 14, y + 36);
    ctx.fillText(c.title, ARENA_W - 14, y + 36);

    ctx.font = '800 11.5px system-ui, sans-serif';
    ctx.strokeText(c.subtitle, ARENA_W - 14, y + 60);
    ctx.fillStyle = '#fef08a';
    ctx.fillText(c.subtitle, ARENA_W - 14, y + 60);

    if (c.quote) {
      ctx.font = 'italic 800 10.5px system-ui, sans-serif';
      const q = c.quote.length > 36 ? c.quote.slice(0, 35) + '…"' : c.quote;
      ctx.lineWidth = 3;
      ctx.strokeText(q, ARENA_W - 14, y + 86);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(q, ARENA_W - 14, y + 86);
    }

    ctx.restore();
    ctx.restore();
  }

  public dispose(): void {
    this.disposed = true;
    this.unwatch();
    this.lastDrawn = null;
    this.scenery?.dispose();
    this.floorMarks.dispose();
    this.sphereGeo.dispose();
    this.ringGeo.dispose();
    this.circleGeo.dispose();
    this.halfDiscGeo.dispose();
    this.halfRingGeo.dispose();
    this.tickGeo.dispose();
    this.tickInkGeo.dispose();
    this.bandGeos.forEach((geo) => geo.dispose());
    this.cylGeo.dispose();
    this.coneGeo.dispose();
    this.planeGeo.dispose();
    this.octaGeo.dispose();
    this.trailGeo.dispose();
    this.unitNodes.forEach((node) => this.freeUnit(node));
    for (const node of [...this.enemyNodes.values(), ...this.rescued.map((r) => r.node), ...this.freed.map((r) => r.node)]) {
      node.move?.dispose();
      disposeRig(node.rig);
      node.trail?.material.dispose();
    }
    disposeLooks(this.looks);
    this.impact.dispose();
    for (const { list } of this.paints.values()) list.forEach((paint) => paint.dispose());
    for (const paint of [...this.orbPaints.values(), this.shades.unit, this.shades.enemy, this.moveInk, this.veil.material]) paint.dispose();
    this.renderer.dispose();
    // Each battle has a new canvas: without this its memory waits for the garbage collector
    this.renderer.forceContextLoss();
    if (this.stageCanvas !== this.glCanvas) this.stageCanvas.remove();
  }
}

/** Left, top, right and bottom, in screen pixels */
type Box = [number, number, number, number];
const overlap = (a: Box, b: Box): number =>
  Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));

const inkTones = new Map<string, string>();
/** The same hue, light enough to read against the dark outline and panels */
function onInk(color: string): string {
  let tone = inkTones.get(color);
  if (!tone) {
    const c = new THREE.Color(color);
    const { h, s, l } = c.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
    // Raising only the lightness keeps the color vivid; mixing in white would wash it out
    for (let up = l; up < 0.8 && 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b < 0.4; up += 0.02) {
      c.setHSL(h, s > 0.4 ? 1 : s, up, THREE.SRGBColorSpace);
    }
    tone = `#${c.getHexString()}`;
    inkTones.set(color, tone);
  }
  return tone;
}

function outlinedText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, outline: number): void {
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = outline;
  ctx.strokeStyle = HUD.ink;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

/** Indigo panel with a gold rim, and a dark line outside it so the gold also holds on warm ground */
function hudPanel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: number, lit = false): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.lineWidth = 4.4;
  ctx.strokeStyle = HUD.ink;
  ctx.stroke();
  ctx.fillStyle = lit ? HUD.fillLit : HUD.fill;
  ctx.fill();
  ctx.lineWidth = lit ? 2.2 : 1.6;
  ctx.strokeStyle = HUD.rim;
  ctx.stroke();
}

function drawMiniBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  ratio: number,
  color: string,
  shieldRatio = 0
): void {
  ctx.save();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(x - 1, y - 1, w + 2, h + 2, 4);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(0, Math.min(1, ratio)) * w, h, 3);
  ctx.fill();

  if (shieldRatio > 0.01) {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(x, y, Math.min(1, shieldRatio) * w, h * 0.45, 2);
    ctx.fill();
  }
  ctx.restore();
}
