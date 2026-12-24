import * as THREE from 'three';
import { setFace, type AnimatedRig } from './models3d';
import { Stage, Sketch, beat, rise, star } from './skillMoves';
import type { CreatureVisualId } from './types';

// How a hero feels, told with the body alone and on top of its resting motion: tired when hurt, sitting and dizzy
// once knocked out, and a short celebration of its own when the rift closes. Body space, as in skillMoves.ts.

/** Share of health under which a hero looks tired */
const TIRED_BELOW = 0.25;
/** Seconds between the last hit and sitting on the floor */
const SIT_S = 0.55;
/** Under the freed boss, heroes wait for its moment to pass and then celebrate smaller */
const BOSS_WAIT_S = 0.6;
const BESIDE_BOSS = 0.6;
/** Every celebration fits the shortest victory pause */
const CHEER_S = 0.78;
/** Height of the hip, and how gradually the legs turn there */
const HIP = 0.32;
const BEND = 0.14;
/** Turned forward, a long skirt would show its dark inside: these sink into it, legs hidden */
const ROBED = new Set<CreatureVisualId>(['tsukimi', 'lumina']);
const ROBE_DROP = 0.2;

/** `k` runs from 0 to 1, `n` is how big: 1, or less beside a freed boss */
type Cheer = (rig: AnimatedRig, k: number, n: number) => void;

const hop = (k: number, from: number, to: number): number => (k > from && k < to ? Math.sin(((k - from) / (to - from)) * Math.PI) : 0);
const open = (rig: AnimatedRig, by: number): void => {
  if (!rig.leftWing || !rig.rightWing) return;
  rig.leftWing.rotation.y += by;
  rig.rightWing.rotation.y -= by;
};
const ears = (rig: AnimatedRig, back: number): void => rig.ears?.forEach((ear) => (ear.rotation.x -= back));
const nod = (rig: AnimatedRig, down: number): void => {
  if (rig.head) rig.head.rotation.x += down;
};

const CHEERS: Record<CreatureVisualId, Cheer> = {
  // One quick turn on tiptoe, tails out
  kitsune_sol(rig, k, n) {
    const out = beat(k, 0.05, 0.3, 0.7, 1);
    rig.body.rotation.y += rise(k, 0.08, 0.72) * Math.PI * 2;
    rig.body.position.y += hop(k, 0.08, 0.72) * 0.3 * n;
    rig.tails?.forEach((tail, i) => (tail.rotation.z += ([-1, 1, 0][i] ?? 0) * out * 0.6));
    nod(rig, -0.16 * out);
  },
  // Beats his chest twice, proud and heavy
  glacius({ body, head }, k, n) {
    const thump = hop(k, 0.12, 0.38) + hop(k, 0.42, 0.68);
    const proud = beat(k, 0, 0.15, 0.78, 1);
    body.scale.x *= 1 + (0.07 * proud + 0.15 * thump) * n;
    body.scale.y *= 1 + (0.05 * proud - 0.13 * thump) * n;
    body.scale.z *= 1 + 0.12 * thump * n;
    body.rotation.x += (0.3 * thump - 0.17 * proud) * n;
    body.position.y += 0.1 * proud * n;
    if (head) head.rotation.x -= 0.26 * proud - 0.2 * thump;
  },
  // A backward loop in the air, around her own middle
  zephyra(rig, k, n) {
    const angle = -rise(k, 0.14, 0.76) * Math.PI * 2;
    const middle = 0.75;
    rig.body.position.y += middle * (1 - Math.cos(angle)) + hop(k, 0.05, 0.92) * 0.5 * n;
    rig.body.position.z -= middle * Math.sin(angle);
    rig.body.rotation.x += angle;
    open(rig, 0.4 * beat(k, 0, 0.2, 0.75, 1));
  },
  // Three springs from side to side, too fast to stay put
  voltlynx({ body, tails, ears: tips }, k, n) {
    const side = beat(k, 0.05, 0.2, 0.32, 0.46) - beat(k, 0.32, 0.46, 0.6, 0.78);
    body.position.x += side * 0.34 * n;
    body.position.y += (hop(k, 0.05, 0.3) + hop(k, 0.32, 0.58) + hop(k, 0.6, 0.88) * 1.3) * 0.24 * n;
    body.rotation.z -= side * 0.24 * n;
    tails?.forEach((tail) => (tail.rotation.z += side * 0.7));
    tips?.forEach((ear) => (ear.scale.y *= 1 + 0.18 * beat(k, 0.6, 0.72, 0.8, 0.95)));
  },
  // Stomps left and right, like two beats on a drum
  raijin_kiba({ body, halo }, k, n) {
    const left = hop(k, 0.06, 0.4);
    const right = hop(k, 0.46, 0.8);
    body.rotation.z += (left - right) * 0.2 * n;
    body.position.y += (left + right) * 0.16 * n;
    body.scale.y *= 1 - (hop(k, 0.38, 0.5) + hop(k, 0.78, 0.92)) * 0.12 * n;
    if (halo) halo.scale.multiplyScalar(1 + 0.14 * (hop(k, 0.36, 0.56) + hop(k, 0.76, 0.98)));
  },
  // One long leap that floats, as if on the moon
  tsukimi(rig, k, n) {
    const up = hop(k, 0.12, 0.88) ** 0.7;
    rig.body.scale.y *= 1 - 0.12 * (hop(k, 0, 0.18) + hop(k, 0.84, 1)) * n;
    rig.body.position.y += up * 0.62 * n;
    rig.body.rotation.z += Math.sin(k * Math.PI * 2) * 0.12 * n;
    ears(rig, 0.45 * up);
    nod(rig, -0.14 * up);
  },
  // Cannot hold still: small bounces, and the whole back end wags
  pyropup({ body, tails, head }, k, n) {
    const glad = beat(k, 0, 0.12, 0.85, 1);
    const wag = Math.sin(k * Math.PI * 7) * glad;
    body.position.y += Math.abs(Math.sin(k * Math.PI * 4)) * 0.3 * glad * n;
    body.rotation.y += wag * 0.34 * n;
    tails?.forEach((tail) => (tail.rotation.z += wag * 0.9));
    if (head) head.rotation.z -= wag * 0.12;
  },
  // Rolls from side to side like a wave
  coralli(rig, k, n) {
    const swell = beat(k, 0, 0.16, 0.8, 1);
    const wave = Math.sin(k * Math.PI * 3) * swell;
    rig.body.rotation.z += wave * 0.24 * n;
    rig.body.position.x -= wave * 0.2 * n;
    rig.body.position.y += (0.06 + Math.abs(wave) * 0.14) * swell * n;
    open(rig, 0.35 * wave);
    if (rig.head) rig.head.rotation.z -= wave * 0.2;
  },
  // Rises a little and bows in thanks, light spread wide
  lumina(rig, k, n) {
    const float = beat(k, 0, 0.3, 0.7, 1);
    const bow = beat(k, 0.3, 0.5, 0.64, 0.84);
    rig.body.position.y += float * 0.34 * n;
    rig.body.rotation.x += bow * 0.3 * n;
    nod(rig, bow * 0.22 - (float - bow) * 0.1);
    rig.halo?.scale.multiplyScalar(1 + 0.22 * float);
    open(rig, 0.4 * float);
  },
  // Draws breath and lets out a roar at the sky
  ignis_rex(rig, k, n) {
    const breath = beat(k, 0, 0.24, 0.3, 0.42);
    const roar = beat(k, 0.32, 0.44, 0.74, 1);
    const shiver = Math.sin(k * 70) * 0.025 * roar;
    rig.body.scale.multiplyScalar(1 + (0.05 * breath + 0.06 * roar) * n);
    rig.body.rotation.x += (0.12 * breath - 0.2 * roar) * n;
    rig.body.position.y += 0.1 * roar * n;
    nod(rig, 0.2 * breath - 0.4 * roar);
    if (rig.head) rig.head.rotation.z += shiver;
    open(rig, 0.55 * roar - 0.3 * breath);
  },
  // The guardians only open their wings: the day belongs to the team
  aurelion(rig, k, n) {
    const wide = beat(k, 0, 0.3, 0.7, 1);
    open(rig, 0.45 * wide);
    rig.body.position.y += 0.12 * wide * n;
  },
  sylphina(rig, k, n) {
    const wide = beat(k, 0, 0.3, 0.7, 1);
    open(rig, 0.4 * wide);
    rig.body.position.y += 0.16 * wide * n;
  },
};

/** Three little stars going round a dizzy head, each always facing the player */
const dizzyStars = (spin: number, light: boolean): Sketch => {
  const s = new Sketch();
  const around = [0, 1, 2].map((i) => spin + (i * Math.PI * 2) / 3).sort((a, b) => Math.sin(a) - Math.sin(b));
  for (const a of around) {
    const [x, y, z] = [Math.cos(a) * 0.4, -Math.sin(a) * 0.05, Math.sin(a) * 0.3];
    if (!light) star(s, [x, y, z], 0.18, 0.088, 5, '#5b3a00', 0.95);
    star(s, [x, y, z + 0.01], 0.125, 0.058, 5, '#ffd84a', 1);
  }
  return s;
};

interface Seat {
  pieces: { mesh: THREE.Mesh; bent: THREE.BufferGeometry }[];
  /** How far the body comes down */
  drop: number;
}

/** The figures have no knees: copies of the trunk with everything under the hip turned forward, made once per fall */
function bendLegs({ body, leftWing, rightWing, head, halo, orbiters, tails = [], ears: tips = [] }: AnimatedRig, size: number): Seat {
  const apart = new Set<THREE.Object3D | undefined>([leftWing, rightWing, head, halo, orbiters, ...tails, ...tips]);
  const pieces: Seat['pieces'] = [];
  const hip = HIP / size;
  let lowest = Infinity;
  for (const part of body.children) {
    if (apart.has(part)) continue;
    part.traverse((mesh) => {
      if (!(mesh instanceof THREE.Mesh)) return;
      const bent = (mesh.geometry as THREE.BufferGeometry).clone();
      const at = bent.getAttribute('position');
      const normal = bent.getAttribute('normal');
      for (let i = 0; i < at.count; i++) {
        const y = at.getY(i) + part.position.y;
        const z = at.getZ(i) + part.position.z;
        const below = hip - y;
        if (below <= 0) {
          lowest = Math.min(lowest, y);
          continue;
        }
        const angle = rise(below * size, 0, BEND) * Math.PI * 0.5;
        const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
        const newY = hip - below * cos + z * sin;
        lowest = Math.min(lowest, newY);
        at.setY(i, newY - part.position.y);
        at.setZ(i, z * cos + below * sin - part.position.z);
        if (!normal) continue;
        const [ny, nz] = [normal.getY(i), normal.getZ(i)];
        normal.setY(i, ny * cos + nz * sin);
        normal.setZ(i, nz * cos - ny * sin);
      }
      bent.computeBoundingSphere();
      if (mesh.userData.ink) mesh.userData.ink = { full: bent, light: mesh.userData.ink.light && bent };
      pieces.push({ mesh, bent });
    });
  }
  return { pieces, drop: Number.isFinite(lowest) ? lowest * size : 0 };
}

export interface HeroState {
  dt: number;
  /** Share of health left; 0 once knocked out */
  health: number;
  /** Seconds since the rift closed, or null while the fight goes on */
  won: number | null;
  /** A freed boss is on stage */
  besideBoss: boolean;
  /** A technique or an entrance is moving the body */
  busy: boolean;
  still: boolean;
  light: boolean;
}

/** One per hero on the field. `rest` goes before everything else that moves the figure in a frame, `play` after it. */
export class HeroMood {
  private readonly home: { node: THREE.Object3D; position: THREE.Vector3; rotation: THREE.Euler; scale: THREE.Vector3 }[];
  private readonly id: CreatureVisualId;
  private readonly rig: AnimatedRig;
  private tired = 0;
  private sat = 0;
  private seat: Seat | null = null;
  private clock = 0;
  private stars: { stage: Stage; mesh: THREE.Mesh; light: boolean } | null = null;
  /** At rest, in the space of the figure */
  private readonly headTop: number;

  constructor(id: CreatureVisualId, rig: AnimatedRig) {
    this.id = id;
    this.rig = rig;
    // The skull alone: ears and halos would lift the stars too far
    const skull = new THREE.Box3();
    for (const piece of rig.head?.children ?? []) if (piece instanceof THREE.Mesh) skull.expandByObject(piece);
    this.headTop = skull.isEmpty() ? 1.4 : (skull.max.y - rig.root.position.y) / rig.root.scale.y;
    const moving = [rig.body, rig.head, rig.leftWing, rig.rightWing, rig.halo, ...(rig.tails ?? []), ...(rig.ears ?? [])];
    this.home = moving.filter((node) => node !== undefined).map((node) => ({ node, position: node.position.clone(), rotation: node.rotation.clone(), scale: node.scale.clone() }));
  }

  rest(): void {
    for (const { node, position, rotation, scale } of this.home) {
      node.position.copy(position);
      node.rotation.copy(rotation);
      node.scale.copy(scale);
    }
  }

  play(state: HeroState): void {
    this.clock += state.dt;
    const glad = state.won !== null && state.won >= (state.besideBoss && !state.still ? BOSS_WAIT_S : 0);
    const weary = state.health > 0 && state.health < TIRED_BELOW && !state.busy && state.won === null;
    setFace(this.rig, state.health <= 0 ? 'dizzy' : glad ? 'glad' : weary ? 'tired' : 'gaze');
    if (state.health <= 0) {
      this.sit(state);
      return;
    }
    this.tired = THREE.MathUtils.damp(this.tired, weary ? 1 : 0, 6, state.dt);
    if (this.tired > 0.01) this.slump(this.tired, state.still);
    if (state.won === null || state.busy) return;
    if (state.still) {
      // Only a raised chin
      nod(this.rig, -0.16 * rise(state.won, 0, 0.3));
      return;
    }
    const k = (state.won - (state.besideBoss ? BOSS_WAIT_S : 0)) / CHEER_S;
    if (k > 0 && k < 1) CHEERS[this.id](this.rig, k, state.besideBoss ? BESIDE_BOSS : 1);
  }

  /** Shoulders down, sagging to one side and short of breath, still standing. The face stays up, or its tired eyes would be lost. */
  private slump(much: number, still: boolean): void {
    const { rig } = this;
    const breath = still ? 0 : Math.sin(this.clock * 6.5);
    rig.body.rotation.x += 0.36 * much;
    rig.body.rotation.z += 0.13 * much;
    rig.body.scale.y *= 1 - (0.1 - 0.035 * breath) * much;
    rig.body.scale.x *= 1 + (0.04 - 0.02 * breath) * much;
    // Leaning would put the toes under the floor
    rig.body.position.y += 0.07 * much;
    nod(rig, (-0.12 - 0.06 * breath) * much);
    if (rig.head) rig.head.rotation.z += 0.14 * much;
    ears(rig, 0.7 * much);
    rig.tails?.forEach((tail) => (tail.rotation.x -= 0.5 * much));
    open(rig, -0.35 * much);
  }

  /** Lands on the floor with a small bounce and stays there, head going round under the stars */
  private sit({ dt, still, light }: HeroState): void {
    const { rig } = this;
    this.seat ??= ROBED.has(this.id) ? { pieces: [], drop: ROBE_DROP } : bendLegs(rig, this.home[0].node.scale.y);
    this.sat = still ? SIT_S : Math.min(SIT_S, this.sat + dt);
    const k = this.sat / SIT_S;
    const down = rise(k, 0.1, 0.6);
    const bump = hop(k, 0.6, 1);
    const spin = still ? 0.6 : this.clock * 3.1;
    // On the way down the legs go through the floor; on landing they are out in front, and nothing above the hip jumps
    if (k >= 0.6) for (const { mesh, bent } of this.seat.pieces) mesh.geometry = bent;
    rig.body.position.y += -this.seat.drop * down + 0.06 * bump;
    rig.body.rotation.z += Math.sin(spin) * 0.05 * down;
    rig.body.scale.y *= 1 - 0.07 * bump;
    if (rig.head) {
      rig.head.rotation.x += (0.14 + Math.cos(spin) * 0.08) * down;
      rig.head.rotation.z += Math.sin(spin) * 0.16 * down;
    }
    ears(rig, 0.6 * down);
    open(rig, -0.4 * down);
    if (k < 0.6) return;
    if (!this.stars) {
      const stage = new Stage(light);
      this.stars = { stage, light, mesh: stage.add(dizzyStars(spin, light), undefined, 3) };
      rig.root.add(stage.root);
    }
    dizzyStars(spin, this.stars.light).reshape(this.stars.mesh.geometry);
    const { root } = this.stars.stage;
    root.position.set(0, this.headTop - this.seat.drop + 0.04, 0);
    root.rotation.y = -rig.root.rotation.y;
  }

  dispose(): void {
    for (const { bent } of this.seat?.pieces ?? []) bent.dispose();
    this.stars?.stage.dispose();
    this.stars = null;
  }
}
