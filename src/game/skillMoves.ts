import * as THREE from 'three';
import { rockCradle, type AnimatedRig } from './models3d';
import type { ComingHero } from './creatureMeshes';
import type { CreatureVisualId } from './types';

// The gesture and the light stage effect of each unique technique. Everything here is in body space: feet at 0,
// the figure about 1.5 tall, +Z towards the player and -Z towards the enemies.

type Point = readonly [number, number, number];

const { smoothstep, lerp } = THREE.MathUtils;
/** 0 before `from`, 1 after `to`, eased */
export const rise = (k: number, from: number, to: number): number => smoothstep(k, from, to);
/** Up between a and b, down between c and d */
export const beat = (k: number, a: number, b: number, c: number, d: number): number => rise(k, a, b) * (1 - rise(k, c, d));
/** Passes a little over 1 before settling, for things that pop up */
const pop = (k: number, from: number, to: number): number => {
  const x = THREE.MathUtils.clamp((k - from) / (to - from), 0, 1) - 1;
  return 1 + 2.4 * x * x * x + 1.4 * x * x;
};
/** One arch between `from` and `to` */
const hop01 = (k: number, from: number, to: number): number => (k > from && k < to ? Math.sin(((k - from) / (to - from)) * Math.PI) : 0);
const turn = (i: number, of: number): number => (i / of) * Math.PI * 2;

/**
 * Collects painted triangles for one mesh. The material never writes depth, so the floor warnings, drawn later, always
 * show over an effect; in exchange shapes must be added from back to front, and each one be convex.
 */
export class Sketch {
  private readonly position: number[] = [];
  private readonly color: number[] = [];
  private readonly paint = new THREE.Color();

  tri(a: Point, b: Point, c: Point, color: string, alpha: number | readonly [number, number, number] = 1): this {
    this.position.push(...a, ...b, ...c);
    const { r, g, b: blue } = this.paint.set(color);
    for (let i = 0; i < 3; i++) this.color.push(r, g, blue, typeof alpha === 'number' ? alpha : alpha[i]);
    return this;
  }

  /** Seen from both sides, for thin things */
  leaf(a: Point, b: Point, c: Point, color: string, alpha?: number | readonly [number, number, number]): this {
    const back = typeof alpha === 'object' ? ([alpha[0], alpha[2], alpha[1]] as const) : alpha;
    return this.tri(a, b, c, color, alpha).tri(a, c, b, color, back);
  }

  /**
   * A convex solid of stacked rings around a leaning axis, `rings` as [height, radius], painted by facet: dark, middle
   * and light tone. With `ink` it gets the dark contour of the creatures.
   */
  solid(at: Point, rings: readonly (readonly [number, number])[], sides: number, tones: readonly [string, string, string], { lean = [0, 0], ink = '', edge = 0.018, alpha = 1, spin = 0.4 }: { lean?: readonly [number, number]; ink?: string; edge?: number; alpha?: number; spin?: number } = {}): this {
    const place = (i: number, k: number, grow: number): Point => {
      const [h, r] = rings[i];
      const a = turn(k, sides) + spin;
      const wide = r + (r > 0 ? grow : 0);
      const high = h + (i === 0 ? -grow : i === rings.length - 1 ? grow * 2 : 0);
      return [at[0] + Math.cos(a) * wide + lean[0] * high, at[1] + high, at[2] + Math.sin(a) * wide + lean[1] * high];
    };
    for (const grow of ink ? [edge, 0] : [0]) {
      for (let i = 0; i < rings.length - 1; i++) {
        for (let k = 0; k < sides; k++) {
          const [a, b, c, d] = [place(i, k, grow), place(i, k + 1, grow), place(i + 1, k + 1, grow), place(i + 1, k, grow)];
          const facing = Math.cos(turn(k + 0.5, sides) + spin - 2.3) + (rings[i + 1][1] < rings[i][1] ? 0.35 : -0.2);
          const tone = grow ? ink : tones[facing > 0.45 ? 2 : facing > -0.35 ? 1 : 0];
          const faces: [Point, Point, Point][] = [];
          if (rings[i][1] > 0) faces.push([a, c, b]);
          if (rings[i + 1][1] > 0) faces.push([a, d, c]);
          // The contour is the inside of a slightly larger copy
          for (const [p, q, r] of faces) grow ? this.tri(p, r, q, tone, alpha) : this.tri(p, q, r, tone, alpha);
        }
      }
    }
    return this;
  }

  /** Flat ring or part of one, facing up when `flat`, else facing the player; the alphas are for the inner and outer edge */
  arc(at: Point, inner: number, outer: number, from: number, to: number, steps: number, color: string, alpha: readonly [number, number], flat = true): this {
    const spot = (r: number, a: number): Point => (flat ? [at[0] + Math.cos(a) * r, at[1], at[2] - Math.sin(a) * r] : [at[0] + Math.cos(a) * r, at[1] + Math.sin(a) * r, at[2]]);
    for (let i = 0; i < steps; i++) {
      const [a0, a1] = [lerp(from, to, i / steps), lerp(from, to, (i + 1) / steps)];
      const [a, b, c, d] = [spot(inner, a0), spot(outer, a0), spot(outer, a1), spot(inner, a1)];
      this.tri(a, b, c, color, [alpha[0], alpha[1], alpha[1]]);
      if (inner > 0) this.tri(a, c, d, color, [alpha[0], alpha[1], alpha[0]]);
    }
    return this;
  }

  /** A strip through `points`, as wide as `width(0..1)` in the direction `across` */
  ribbon(points: readonly Point[], width: (f: number) => number, across: Point, color: string, alpha: (f: number) => number): this {
    const edge = (i: number, side: number): Point => {
      const w = side * width(i / (points.length - 1));
      return [points[i][0] + across[0] * w, points[i][1] + across[1] * w, points[i][2] + across[2] * w];
    };
    for (let i = 0; i < points.length - 1; i++) {
      const [f0, f1] = [alpha(i / (points.length - 1)), alpha((i + 1) / (points.length - 1))];
      const [a, b, c, d] = [edge(i, -1), edge(i, 1), edge(i + 1, 1), edge(i + 1, -1)];
      this.leaf(a, b, c, color, [f0, f0, f1]).leaf(a, c, d, color, [f0, f1, f1]);
    }
    return this;
  }

  /** Moves the points of a geometry made earlier from the same drawing */
  reshape(geo: THREE.BufferGeometry): void {
    (geo.attributes.position as THREE.BufferAttribute).set(this.position).needsUpdate = true;
  }

  geometry(): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.position, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.color, 4));
    return geo;
  }
}

/** Before every other see-through thing, so warnings, rings and bars stay readable */
const UNDER_WARNINGS = -1;
const FLOOR = 0.012;

/** All effects share one GPU program: whoever keeps one of these spares each technique from compiling it again */
export function moveInk(): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
}

/** Holds what one technique puts on stage; `light` leaves contours and floor glows out */
export class Stage {
  readonly root = new THREE.Group();
  private readonly pieces: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];

  readonly light: boolean;
  /** Where the ally who receives it stands, in body space; out of battle, a spot beside the hero */
  readonly reach: THREE.Vector3;

  constructor(light: boolean, reach = new THREE.Vector3(0.98, 0, 0.1)) {
    this.light = light;
    this.reach = reach;
  }

  add(sketch: Sketch, parent: THREE.Object3D = this.root, order = 0): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> {
    const mesh = new THREE.Mesh(sketch.geometry(), moveInk());
    mesh.renderOrder = UNDER_WARNINGS + order * 0.01;
    mesh.frustumCulled = false;
    parent.add(mesh);
    this.pieces.push(mesh);
    return mesh;
  }

  fade(amount: number): void {
    for (const { material } of this.pieces) material.opacity *= amount;
  }

  /** Undoes the last `fade`, for pieces whose own drawing never sets how solid they are */
  unfade(): void {
    for (const { material, userData } of this.pieces) material.opacity = userData.solid ??= material.opacity;
  }

  dispose(): void {
    this.root.removeFromParent();
    for (const mesh of this.pieces) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  }
}

interface Move {
  /** Moves the figure, on top of its resting motion; skipped with reduced motion */
  pose(rig: AnimatedRig, k: number): void;
  /** Builds the effect and returns how it looks at `k`, from 0 to 1. With reduced motion `k` stays at the high point. */
  build(stage: Stage, rig: AnimatedRig): (k: number) => void;
}

const FIRE: readonly [string, string, string] = ['#f2551d', '#ff8420', '#ffb52e'];
const ICE: readonly [string, string, string] = ['#2b9fe0', '#74d8f7', '#dcfaff'];
const MOON: readonly [string, string, string] = ['#a9b8ff', '#dfe5ff', '#ffffff'];
const BOLT = '#ffe23d';

/** A tongue of fire with its heart, standing on `at`, as tall as `high` and leaning by `lean` */
const tongue = (s: Sketch, [x, y, z]: Point, wide: number, high: number, lean: number): Sketch => {
  for (const [size, color, up] of [[1, '#d8371c', 0], [0.8, '#ff7d1a', 0.004], [0.46, '#ffdf38', 0.008]] as const) {
    const [w, h] = [wide * size, high * size];
    s.leaf([x - w, y + h * 0.28, z + up], [x, y, z + up], [x + w, y + h * 0.28, z + up], color);
    s.leaf([x - w, y + h * 0.28, z + up], [x + w, y + h * 0.28, z + up], [x + lean * size, y + h, z + up], color);
  }
  return s;
};
/** When each ember of Kuro leaves the wheel */
const EMBERS_GO = [0.52, 0.6, 0.68] as const;

/** Where Pinguito turns round, and his way there and back: [x, z] for 0 to 1 */
const FAR = -2.25;
const LOOP = (q: number): readonly [number, number] => [Math.sin(q * Math.PI * 2) * 0.68, ((1 - Math.cos(q * Math.PI * 2)) / 2) * (FAR + 0.6)];
/** Vico's curve, out by one side and home by the other: [x, z] for 0 to 1 */
const ECHO = (q: number): readonly [number, number] => [Math.sin(q * Math.PI * 2) * 0.72, -(1 - Math.cos(q * Math.PI * 2)) * 1.05];
/** One strike as he gets there, one as he leaves */
const STRIKES = [0.35, 0.47] as const;

/** A round ember with a small curl of flame on top */
const flame = (s: Sketch, at: Point, size: number, ink: boolean): Sketch => {
  const scaled = (rings: readonly (readonly [number, number])[]) => rings.map(([h, r]) => [h * size, r * size] as const);
  s.solid(at, scaled([[0, 0.055], [0.05, 0.105], [0.13, 0.12], [0.2, 0.085], [0.34, 0]]), 5, FIRE, { ink: ink ? '#8c1d18' : '', edge: 0.016, lean: [0.16, 0] });
  // The heart faces the player from any side of the circle
  return s.solid([at[0], at[1], at[2] + 0.07 * size], scaled([[0.03, 0.03], [0.09, 0.075], [0.15, 0.06], [0.23, 0]]), 5, ['#ffe066', '#fff0a0', '#fffbe0']);
};

/** Jagged bolt through `points`, thick in the middle, with a white heart */
export const lightning = (s: Sketch, points: readonly Point[], width: number, across: Point, { ink = '#8a5200', color = BOLT, edge = 1.85, heart = 0.45 }: { ink?: string; color?: string; edge?: number; heart?: number } = {}): Sketch => {
  const shape = (scale: number) => (f: number) => width * scale * (0.25 + 0.75 * Math.sin(Math.PI * Math.min(1, f * 0.9 + 0.1)));
  const forward = (z: number) => points.map(([x, y, pz]): Point => [x, y, pz + z]);
  return s
    .ribbon(points, shape(edge), across, ink, () => 0.95)
    .ribbon(forward(0.004), shape(1.45), across, color, () => 1)
    .ribbon(forward(0.008), shape(heart), across, '#fffde0', () => 1);
};

/** Opens the wings to the sides, bigger */
const spread = (rig: AnimatedRig, open: number, size: number): void => {
  if (!rig.leftWing || !rig.rightWing) return;
  rig.leftWing.rotation.y += open;
  rig.rightWing.rotation.y -= open;
  for (const wing of [rig.leftWing, rig.rightWing]) wing.scale.multiplyScalar(size);
};

/** Where the hind hooves of a four-legged hero stand */
const HIND_Z = -0.3;
/** Goes up on the hind legs by `angle`, the front ones folding under the chest. Negative bows down over the front hooves. */
export const rear = (rig: AnimatedRig, angle: number, fold = 1): void => {
  const at = angle > 0 ? HIND_Z : 0.28;
  const size = rig.body.scale.z;
  rig.body.rotation.x -= angle;
  rig.body.position.y -= at * Math.sin(angle) * size;
  rig.body.position.z += at * (1 - Math.cos(angle)) * size;
  rig.legs?.forEach((leg, i) => (leg.rotation.x += i < 2 ? -angle * 1.5 * fold : angle * 0.9));
};

/** Two barks, the second one longer */
const barks = (k: number): number => beat(k, 0.31, 0.36, 0.41, 0.49) + beat(k, 0.51, 0.56, 0.66, 0.8);

/** A star facing the player; `reach` makes its points uneven */
export const star = (s: Sketch, [x, y, z]: Point, outer: number, inner: number, points: number, color: string, alpha: number, reach: (i: number) => number = () => 1): Sketch => {
  const spot = (i: number): Point => {
    const n = (i + points * 2) % (points * 2);
    const [a, r] = [Math.PI / 2 + (n / points) * Math.PI, n % 2 ? inner : outer * reach(n / 2)];
    return [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
  };
  for (let i = 0; i < points; i++) s.tri([x, y, z], spot(i * 2 - 1), spot(i * 2), color, alpha).tri([x, y, z], spot(i * 2), spot(i * 2 + 1), color, alpha);
  return s;
};

/** Color, share of the height, extra height, and opacity at the foot and at the top */
type FenceLayer = readonly [string, number, number, number, number];

/** A round wall opening outwards by `flare`, `top(n)` high at each of its `count` posts; `after` adds to a post once painted */
const fence = (s: Sketch, count: number, radius: number, flare: number, top: (n: number) => number, layers: readonly FenceLayer[], after?: (n: number) => void): Sketch => {
  const spot = (n: number, y: number): Point => {
    const [a, r] = [turn(n, count), radius * (1 + flare * y)];
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  };
  const spans = Array.from({ length: count }, (_, i) => i).sort((a, b) => Math.sin(turn(a + 0.5, count)) - Math.sin(turn(b + 0.5, count)));
  const seen = new Set<number>();
  for (const i of spans) {
    for (const [color, share, extra, low, high] of layers) {
      const [a, b, c, d] = [spot(i, 0.01), spot(i + 1, 0.01), spot(i + 1, top((i + 1) % count) * share + extra), spot(i, top(i) * share + extra)];
      s.leaf(a, b, c, color, [low, low, high]).leaf(a, c, d, color, [low, high, high]);
    }
    seen.add(i);
    // A post is done when the spans on both its sides are
    for (const n of [i, (i + 1) % count]) if (seen.has(n) && seen.has((n + count - 1) % count)) after?.(n);
  }
  return s;
};

/** Eight long petals around the stage: a closed bud at `open` 0, a flower on the floor at 1. Always the same triangles. */
const petals = (open: number, spin: number, light: boolean): Sketch => {
  const s = new Sketch();
  const count = 8;
  const rows = 8;
  const angles = Array.from({ length: count }, (_, i) => turn(i, count) + spin).sort((a, b) => Math.sin(a) - Math.sin(b));
  const layers = light ? ([[1, '#fff3c4', 0]] as const) : ([[1.12, '#0a5a40', 0], [1, '#ffcf4a', 0.008], [0.74, '#fffdf4', 0.016]] as const);
  for (const a of angles) {
    for (const [wide, color, out] of layers) {
      const spot = (row: number, side: number): Point => {
        const v = (row / rows) * (wide > 1 ? 1.03 : wide < 1 ? 0.86 : 1);
        const r = lerp(0.12 + 0.56 * Math.sin(Math.PI * Math.min(1, v * 0.94)), 0.22 + v * 0.98, open) + out;
        const y = lerp(v * 1.72, 0.03 + v * v * 0.78, open) + out;
        const half = 0.4 * wide * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.88) ** 1.25) ** 0.6;
        // Closed petals wrap around her, open ones lie flat
        const turnBy = side * Math.min(0.62, half / Math.max(0.3, r));
        return [Math.cos(a + turnBy) * r, y, Math.sin(a + turnBy) * r];
      };
      for (let row = 0; row < rows; row++) {
        const [p, q, t, u] = [spot(row, -1), spot(row, 1), spot(row + 1, 1), spot(row + 1, -1)];
        s.leaf(p, q, t, color, 0.94).leaf(p, t, u, color, 0.94);
      }
    }
  }
  return s;
};

/** When Nimbus's cloud lets each drop go */
const DROPS = [0.4, 0.52, 0.64] as const;

/** A soft cloud of round puffs [x, y, radius], facing the player: contour, body, light on top */
export const cloudlet = (s: Sketch, [x, y, z]: Point, size: number, puffs: readonly (readonly [number, number, number])[], [edge, body, top]: readonly [string, string, string], alpha = 1): Sketch => {
  const layer = (grow: number, shrink: number, up: number, lift: number, color: string): void => {
    if (color) for (const [px, py, r] of puffs) s.arc([x + px * size, y + (py + up * r) * size, z + lift], 0, r * size * shrink + grow, 0, Math.PI * 2, 14, color, [alpha, alpha], false);
  };
  layer(0.022, 1, 0, 0, edge);
  layer(0, 1, 0, 0.004, body);
  layer(0, 0.66, 0.2, 0.008, top);
  return s;
};

/** A broad leaf standing on its stalk at `at`, pointed on top; `lean` bends the tip aside. Tones: border, body, shine, veins */
export const broadLeaf = (s: Sketch, [x, y, z]: Point, high: number, wide: number, lean: number, [border, body, shine, vein]: readonly [string, string, string, string], alpha = 1): Sketch => {
  const N = 9;
  const axis = (f: number): readonly [number, number] => [x + lean * f * f * high, y + f * high];
  const half = (f: number): number => wide * Math.sin(Math.PI * f ** 0.72) ** 0.8;
  const blade = (side: number, from: number, to: number, grow: number, lift: number, color: string): void => {
    const at = (f: number, e: number): Point => { const [px, py] = axis(0.5 + (f - 0.5) * (1 + grow / high)); return [px + side * e * (half(f) + grow * 0.5), py, z + lift]; };
    for (let i = 0; i < N; i++) {
      const [a, b] = [i / N, (i + 1) / N];
      s.leaf(at(a, from), at(a, to), at(b, to), color, alpha).leaf(at(a, from), at(b, to), at(b, from), color, alpha);
    }
  };
  for (const side of [1, -1]) blade(side, 0, 1, 0.1, 0, border);
  for (const side of [1, -1]) blade(side, 0, 1, 0, 0.004, body);
  blade(-1, 0.55, 0.85, 0, 0.008, shine);
  const rib = (f0: number, f1: number, e: number, w: number): void => {
    const [ax, ay] = axis(f0);
    const [bx, by] = axis(f1);
    const [tx, ty] = [bx + e * half(f1), by];
    const l = Math.hypot(tx - ax, ty - ay);
    const [nx, ny] = [((ay - ty) / l) * w, ((tx - ax) / l) * w];
    s.leaf([ax - nx, ay - ny, z + 0.012], [ax + nx, ay + ny, z + 0.012], [tx, ty, z + 0.012], vein, alpha);
  };
  rib(0, 0.96, 0, 0.055 * wide + 0.012);
  for (const side of [1, -1]) for (const [f0, f1] of [[0.12, 0.36], [0.32, 0.58], [0.52, 0.77]]) rib(f0, f1, side * 0.8, 0.036 * wide + 0.008);
  return s;
};

const MOVES: Partial<Record<CreatureVisualId | ComingHero, Move>> = {
  // Valsa da Ressaca: a wide turn that drags the water round, then a tight one that gathers it all into a single swell
  nerissa: {
    pose(rig, k) {
      const wide = beat(k, 0.04, 0.18, 0.42, 0.56);
      const tight = beat(k, 0.5, 0.62, 0.74, 0.9);
      const dip = beat(k, 0, 0.06, 0.08, 0.16) + beat(k, 0.44, 0.5, 0.52, 0.6);
      rig.body.rotation.y = (rise(k, 0.08, 0.5) + rise(k, 0.52, 0.82)) * Math.PI * 2;
      // She waltzes across the floor and back to her place
      rig.body.position.x += Math.sin(rise(k, 0.08, 0.56) * Math.PI * 2) * 0.16;
      rig.body.position.y += wide * 0.1 + tight * 0.34;
      rig.body.scale.y *= 1 - dip * 0.09 + tight * 0.05;
      rig.body.rotation.z += wide * 0.1;
      rig.arms?.forEach((arm, i) => (arm.rotation.z += (i === 0 ? -1 : 1) * (wide * 0.7 + tight * 1.9)));
      for (const wing of [rig.leftWing, rig.rightWing]) {
        if (!wing) continue;
        wing.scale.x *= 1 + wide * 0.2 - tight * 0.22;
        wing.rotation.y += (wing === rig.leftWing ? 1 : -1) * (wide * 0.12 - tight * 0.14);
      }
      rig.tails?.forEach((tail) => {
        tail.rotation.z += wide * 0.7;
        tail.scale.multiplyScalar(1 + wide * 0.15);
      });
      if (rig.head) rig.head.rotation.x = -tight * 0.14;
    },
    build(stage) {
      const DEEP = '#0b1f7a';
      // Three streams of water circling her, one for each enemy the turn can reach
      const streams = new Sketch();
      const STEPS = 14;
      const pieces = [0, 1, 2].flatMap((n) => Array.from({ length: STEPS }, (_, i) => ({ n, i, a: turn(n, 3) + (i / STEPS) * 1.75 }))).sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
      for (const { n, i } of pieces) {
        const at = (step: number, r: number, y: number): Point => {
          const a = turn(n, 3) + (step / STEPS) * 1.75;
          return [Math.cos(a) * r, y, Math.sin(a) * r];
        };
        // Thin at the tail, tall and curling over at the front
        const high = (step: number) => 0.05 + 0.42 * Math.sin(Math.PI * Math.min(1, (step / STEPS) ** 1.4 * 0.94));
        const layer = (color: string, low: number, top: number, out: number, extra = 0) => {
          const [a, b] = [at(i, 1 + out, high(i) * low - extra), at(i + 1, 1 + out, high(i + 1) * low - extra)];
          const [c, d] = [at(i + 1, 1.1 + out, high(i + 1) * top + extra), at(i, 1.1 + out, high(i) * top + extra)];
          streams.leaf(a, b, c, color, 0.95).leaf(a, c, d, color, 0.95);
        };
        if (!stage.light) layer(DEEP, 0, 1, 0, 0.03);
        layer('#1668ee', 0, 1, 0.008);
        layer('#19cdff', 0.42, 1, 0.016);
        layer('#f4fdff', 0.84, 1, 0.024);
      }
      const ring = stage.add(streams, undefined, 1);

      // The swell: a round wall of water that closes and climbs in front of her, towards the toughest one
      const swell = stage.add(fence(new Sketch(), stage.light ? 20 : 30, 0.62, 0.22, (n) => 0.92 + 0.16 * Math.sin(turn(n, stage.light ? 20 : 30) * 5), [['#1047eb', 1, 0, 0.9, 0.55], ['#19cdff', 0.72, 0, 0.85, 0.35], ['#dff8ff', 0.3, 0, 0.9, 0]]), undefined, -1);
      const spray = new Sketch();
      const drops = stage.light ? 7 : 12;
      for (let i = 0; i < drops; i++) {
        const a = Math.PI * (0.06 + (0.88 * i) / (drops - 1));
        const [far, size] = [0.86 + (i % 3) * 0.17, 0.05 + (i % 2) * 0.025];
        const [x, y] = [Math.cos(a) * far, Math.sin(a) * far];
        const drop = (r: number, color: string, z: number) => {
          const [ux, uy] = [Math.cos(a), Math.sin(a)];
          spray.tri([x + ux * r * 2.3, y + uy * r * 2.3, z], [x - uy * r, y + ux * r, z], [x + uy * r, y - ux * r, z], color).tri([x - ux * r, y - uy * r, z], [x + uy * r, y - ux * r, z], [x - uy * r, y + ux * r, z], color);
        };
        if (!stage.light) drop(size + 0.022, DEEP, 0);
        drop(size, i % 2 ? '#19cdff' : '#f4fdff', 0.006);
      }
      const splash = stage.add(spray, undefined, 2);
      const floor = stage.light ? null : stage.add(new Sketch()
        .arc([0, FLOOR, 0], 0.35, 0.9, 0, Math.PI * 2, 32, '#19cdff', [0, 0.55])
        .arc([0, FLOOR, 0], 0.9, 0.98, 0, Math.PI * 2, 32, '#f4fdff', [1, 1])
        .arc([0, FLOOR, 0], 0.98, 1.04, 0, Math.PI * 2, 32, DEEP, [0.8, 0.8]), undefined, -2);
      return (k) => {
        const out = pop(k, 0.08, 0.3);
        const gather = rise(k, 0.5, 0.68);
        ring.rotation.y = -rise(k, 0.04, 0.7) * Math.PI * 3.2;
        const wide = (0.45 + out * 0.6) * (1 - gather * 0.45);
        ring.scale.set(wide, 0.4 + out * 0.7 + gather * 0.7, wide);
        ring.position.y = 0.04 + gather * 0.3;
        ring.material.opacity = beat(k, 0.08, 0.16, 0.56, 0.72);
        const climb = pop(k, 0.54, 0.7);
        const fall = rise(k, 0.76, 0.96);
        swell.position.set(0, 0, -0.42);
        swell.rotation.y = -k * 5;
        swell.scale.set(1.15 - climb * 0.25 + fall * 0.6, Math.max(0.001, climb * 1.25 * (1 - fall * 0.75)), 1.15 - climb * 0.25 + fall * 0.6);
        swell.visible = k > 0.54;
        swell.material.opacity = beat(k, 0.54, 0.6, 0.78, 0.96);
        const burst = rise(k, 0.6, 0.9);
        splash.position.set(0, 0.62 - burst * burst * 0.25, 0.1);
        splash.scale.setScalar(0.55 + burst * 0.65);
        splash.material.opacity = beat(k, 0.6, 0.65, 0.76, 0.93);
        if (!floor) return;
        floor.scale.setScalar(0.4 + rise(k, 0.08, 0.4) * 0.75 + fall * 0.35);
        floor.material.opacity = beat(k, 0.1, 0.22, 0.7, 0.95);
      };
    },
  },

  // Ponto de União: the spool spins, a thread arches over to the ally who gets the Prisma and winds round it, and the light runs along
  lila: {
    pose(rig, k) {
      const pull = beat(k, 0.02, 0.14, 0.2, 0.3);
      const cast = beat(k, 0.2, 0.32, 0.7, 0.92);
      const [spool] = rig.hands ?? [];
      if (spool) spool.rotation.y += rise(k, 0.16, 0.78) * Math.PI * 6;
      rig.body.scale.y *= 1 - pull * 0.09 + cast * 0.05;
      rig.body.scale.x *= 1 + pull * 0.04;
      rig.body.rotation.z += Math.sin(k * 34) * 0.03 * cast;
      if (rig.head) rig.head.rotation.x += 0.16 * pull - 0.2 * cast;
      rig.ears?.forEach((ear, i) => {
        ear.rotation.x += 0.5 * pull - 0.25 * cast;
        ear.rotation.z += (i ? -1 : 1) * Math.sin(k * 30) * 0.22 * cast;
      });
      rig.tails?.forEach((tail) => (tail.rotation.x -= 0.5 * cast));
    },
    build(stage) {
      const { x, z } = stage.reach;
      const [LIGHT, THREAD, INK] = ['#f0c8ff', '#a63bf0', '#3a0f66'];
      // Up from the spool, over, and one and a half turns round whoever receives it
      const way = new THREE.CatmullRomCurve3([
        [0, 0.95, 0.12], [x * 0.28, 1.72, z * 0.28 + 0.14], [x * 0.68, 1.75, z * 0.68 + 0.14], [x + 0.1, 1.15, z + 0.46],
        ...Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (0.25 - i * 0.5); return [x + Math.cos(a) * 0.5, 0.95 - i * 0.1, z + Math.sin(a) * 0.42 + 0.1]; }),
      ].map(([px, py, pz]) => new THREE.Vector3(px, py, pz)));
      const STEPS = 64;
      const points = way.getPoints(STEPS).map((p): Point => [p.x, p.y, p.z]);
      const lifted = (by: number) => points.map(([px, py, pz]): Point => [px, py, pz + by]);
      const across: Point = [0.35, 0.94, 0];
      const thread = [stage.add(new Sketch().ribbon(points, () => 0.07, across, INK, () => 0.95), undefined, 2), stage.add(new Sketch().ribbon(lifted(0.004), () => 0.045, across, THREAD, () => 1), undefined, 3), stage.add(new Sketch().ribbon(lifted(0.008), () => 0.015, across, LIGHT, () => 1), undefined, 4)];
      // The Prisma on its way: a cut gem in a soft light
      const gem = new Sketch().arc([0, 0, 0], 0.04, 0.24, 0, Math.PI * 2, 18, '#ffd84a', [0.8, 0], false);
      star(gem, [0, 0, 0.004], 0.15, 0.085, 4, INK, 1);
      star(gem, [0, 0, 0.008], 0.118, 0.064, 4, '#ffcf2e', 1);
      star(gem, [0, 0.02, 0.012], 0.055, 0.03, 4, '#fff6c8', 1);
      const prism = stage.add(gem, undefined, 6);
      const seal = stage.add(new Sketch().arc([0, FLOOR, 0], 0.2, 0.62, 0, Math.PI * 2, 28, THREAD, [0, 0.5]).arc([0, FLOOR + 0.002, 0], 0.62, 0.68, 0, Math.PI * 2, 28, '#ffd84a', [1, 1]), undefined, -2);
      seal.position.set(x, 0, z);
      const burst = star(star(new Sketch(), [0, 0, 0], 0.62, 0.16, 8, '#d88cff', 0.75, (i) => (i % 2 ? 0.66 : 1)), [0, 0, 0.004], 0.36, 0.1, 8, '#fff6c8', 1, (i) => (i % 2 ? 0.66 : 1));
      const flash = stage.add(burst, undefined, 5);
      flash.position.set(x, 0.72, z + 0.5);
      return (k) => {
        const count = Math.round(rise(k, 0.2, 0.52) * STEPS) * 12;
        for (const line of thread) {
          line.visible = count > 0;
          line.geometry.setDrawRange(0, count);
          line.material.opacity = 1 - rise(k, 0.84, 0.98);
        }
        const run = rise(k, 0.42, 0.72);
        const at = way.getPoint(run * 0.62);
        prism.position.set(at.x, at.y, at.z + 0.06);
        prism.visible = k > 0.38 && k < 0.78;
        prism.scale.setScalar(Math.max(0.001, pop(k, 0.38, 0.48) * (1 - rise(k, 0.72, 0.78))));
        seal.visible = k > 0.4;
        seal.scale.set(0.5 + rise(k, 0.4, 0.62) * 0.5, 1, 0.5 + rise(k, 0.4, 0.62) * 0.5);
        seal.material.opacity = beat(k, 0.4, 0.5, 0.84, 0.99);
        flash.visible = k > 0.7;
        flash.scale.setScalar(0.4 + rise(k, 0.7, 0.86) * 0.7);
        flash.rotation.z = k * 2;
        flash.material.opacity = beat(k, 0.7, 0.74, 0.8, 0.96);
      };
    },
  },

  // Chá dos Sete Tambores: the chick drums on the rim, tips the kettle, and the steam floats over to the ally whose cup it fills
  bule: {
    pose(rig, k) {
      const drum = hop01(k, 0.02, 0.1) + hop01(k, 0.1, 0.18) + hop01(k, 0.18, 0.26);
      const pour = beat(k, 0.26, 0.38, 0.62, 0.82);
      const [chick] = rig.hands ?? [];
      if (chick) {
        chick.position.y += 0.13 * drum + 0.05 * pour;
        chick.rotation.z -= 0.3 * pour;
      }
      rig.body.scale.y *= 1 - 0.05 * drum;
      // Tipped over its own foot, spout first
      rig.body.rotation.z += 0.34 * pour;
      rig.body.position.x -= 0.02 * pour;
      rig.body.position.y += 0.1 * pour;
      if (rig.head) rig.head.rotation.x -= 0.12 * drum;
      const flap = 0.5 * drum + (0.2 + Math.sin(k * 90) * 0.25) * pour;
      if (rig.leftWing) rig.leftWing.rotation.y += flap;
      if (rig.rightWing) rig.rightWing.rotation.y -= flap;
    },
    build(stage) {
      const { x, z } = stage.reach;
      const [RED, GOLD, INK] = ['#e01a3a', '#ffc91a', '#3a0d18'];
      const SPOUT: Point = [-0.72, 0.6, 0.05];
      const way = new THREE.CatmullRomCurve3([SPOUT, [-0.82, 1.25, 0.2], [x * 0.35 - 0.25, 2.1, z * 0.4 + 0.3], [x * 0.8, 2.2, z * 0.85 + 0.3], [x, 1.85, z + 0.28]].map(([px, py, pz]) => new THREE.Vector3(px, py, pz)));
      const PUFF = [[-0.45, 0, 0.5], [0.45, 0.02, 0.52], [0, 0.34, 0.56], [0, -0.16, 0.5]] as const;
      const puffs = Array.from({ length: 6 }, (_, i) => stage.add(cloudlet(new Sketch(), [0, 0, 0], 0.15 + (i % 3) * 0.03, PUFF, [stage.light ? '' : '#e8875a', '#ffd9b0', '#fffaf0']), undefined, 5 + i * 0.1));
      // Notes of the drumming, one ring for each beat
      const ring = new Sketch().arc([0, 0, 0], 0.2, 0.25, 0, Math.PI * 2, 24, GOLD, [1, 1], false).arc([0, 0, -0.004], 0.17, 0.28, 0, Math.PI * 2, 24, INK, [0.7, 0.7], false);
      const beats = [0.02, 0.1, 0.18].map(() => { const mesh = stage.add(ring, undefined, 4); mesh.position.set(0, 0.62, 0.42); return mesh; });
      // The cup, small and round, over the ally's head
      const drawn = new Sketch();
      for (const [grow, dz, body, rim] of [[0.026, 0, INK, INK], [0, 0.004, RED, GOLD]] as const) {
        drawn.arc([0.19, -0.03, dz], 0.045 - grow * 0.6, 0.08 + grow, 0, Math.PI * 2, 16, rim, [1, 1], false);
        drawn.arc([0, 0.03, dz + 0.001], 0, 0.19 + grow, Math.PI, Math.PI * 2, 18, body, [1, 1], false);
        drawn.leaf([-0.09 - grow, -0.2 - grow, dz + 0.001], [0.09 + grow, -0.2 - grow, dz + 0.001], [0.07, -0.1, dz + 0.001], rim).leaf([-0.09 - grow, -0.2 - grow, dz + 0.001], [0.07, -0.1, dz + 0.001], [-0.07, -0.1, dz + 0.001], rim);
        drawn.leaf([-0.21 - grow, 0.01 - grow, dz + 0.002], [0.21 + grow, 0.01 - grow, dz + 0.002], [0.21 + grow, 0.06 + grow, dz + 0.002], rim).leaf([-0.21 - grow, 0.01 - grow, dz + 0.002], [0.21 + grow, 0.06 + grow, dz + 0.002], [-0.21 - grow, 0.06 + grow, dz + 0.002], rim);
      }
      const cup = stage.add(drawn, undefined, 6);
      // The wait getting shorter: a golden dial that closes round the ally's feet
      const dial = stage.add(new Sketch().arc([0, FLOOR + 0.004, 0], 0.5, 0.64, Math.PI / 2, -Math.PI * 1.5, 40, GOLD, [1, 1]), undefined, -1);
      const plate = stage.add(new Sketch().arc([0, FLOOR, 0], 0, 0.7, 0, Math.PI * 2, 28, RED, [0.15, 0.6]), undefined, -2);
      for (const mesh of [dial, plate]) mesh.position.set(x, 0, z);
      // Wound the other way, the dial has to be seen from both sides
      dial.material.side = THREE.DoubleSide;
      return (k) => {
        beats.forEach((mesh, i) => {
          const f = rise(k, 0.04 + i * 0.08, 0.2 + i * 0.08);
          mesh.visible = f > 0 && f < 1;
          mesh.scale.setScalar(0.8 + f * 2.2);
          mesh.material.opacity = 1 - f;
        });
        puffs.forEach((mesh, i) => {
          const f = rise(k, 0.32 + i * 0.045, 0.62 + i * 0.045);
          const at = way.getPoint(f);
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(at.x + Math.sin(f * 9 + i) * 0.05, at.y, at.z);
          mesh.scale.setScalar(0.55 + f * 0.75);
          mesh.material.opacity = Math.min(1, f * 6) * (1 - rise(f, 0.86, 1));
        });
        cup.visible = plate.visible = k > 0.44;
        cup.position.set(x, 1.72 + Math.sin(k * 14) * 0.03, z + 0.3);
        cup.rotation.z = Math.sin(k * 20) * 0.08;
        cup.scale.setScalar(Math.max(0.001, pop(k, 0.44, 0.56) * 1.25 * (1 - rise(k, 0.9, 0.99))));
        plate.scale.set(0.5 + rise(k, 0.44, 0.6) * 0.5, 1, 0.5 + rise(k, 0.44, 0.6) * 0.5);
        plate.material.opacity = dial.material.opacity = 1 - rise(k, 0.88, 0.99);
        const closed = Math.round(rise(k, 0.52, 0.84) * 40) * 6;
        dial.visible = closed > 0;
        dial.geometry.setDrawRange(0, closed);
      };
    },
  },

  // Corredor de Vento: he plants himself, the pinwheel races, and a round wall of wind goes up about the group
  giro: {
    pose(rig, k) {
      const brace = beat(k, 0, 0.12, 0.18, 0.28);
      const hold = beat(k, 0.18, 0.32, 0.76, 0.96);
      rig.body.scale.y *= 1 - 0.09 * brace;
      rig.body.scale.x *= 1 + 0.05 * brace;
      rig.body.rotation.x += 0.1 * brace - 0.07 * hold;
      // The pinwheel goes up and forward, clear of the face
      const [right, left] = rig.arms ?? [];
      if (left) {
        left.rotation.z -= 0.3 * hold;
        left.rotation.x -= 0.3 * hold - 0.2 * brace;
      }
      if (right) right.rotation.z -= 0.7 * hold;
      if (rig.halo) rig.halo.rotation.z -= rise(k, 0.1, 0.9) * Math.PI * 12;
      if (rig.head) rig.head.rotation.x -= 0.14 * hold;
      rig.ears?.forEach((ear, i) => (ear.rotation.z += (i ? 1 : -1) * Math.sin(k * 60) * 0.14 * hold));
    },
    build(stage) {
      const [MINT, JADE, INK, GOLD] = ['#b8ffdc', '#22c48e', '#0a5a44', '#ffcf3a'];
      const count = stage.light ? 24 : 36;
      // Waves along the top, like cloth in the wind
      const wall = stage.add(fence(new Sketch(), count, 1.12, 0.16, (n) => 0.52 + 0.16 * Math.sin((n / count) * Math.PI * 10), [[JADE, 1, 0, 0.6, 0.08], [MINT, 0.5, 0, 0.8, 0]]), undefined, 1);
      // Gusts that taper, at three heights: a dark edge, the body and a light heart
      const gusts = [[1.22, 0.24, 0], [1.3, 0.62, 2.1], [1.12, 1, 4.2]].map(([r, y, from], i) => {
        const s = new Sketch();
        for (const [wide, out, color] of stage.light ? ([[0.05, 0.004, MINT]] as const) : ([[0.085, 0, INK], [0.06, 0.006, i === 1 ? GOLD : JADE], [0.024, 0.012, '#f2fff8']] as const)) {
          const arc = Array.from({ length: 23 }, (_, n): Point => { const a = from + (n / 22) * Math.PI * 1.25; return [Math.cos(a) * (r + out), y + (n / 22) * 0.16, Math.sin(a) * (r + out)]; });
          s.ribbon(arc, (f) => wide * Math.sin(Math.PI * (0.06 + f * 0.9)) ** 0.8, [0, 1, 0], color, (f) => 0.35 + 0.65 * f);
        }
        return stage.add(s, undefined, 2 + i * 0.1);
      });
      const lane = stage.add(new Sketch().arc([0, FLOOR, 0], 0.55, 1.12, 0, Math.PI * 2, 36, JADE, [0, 0.55]).arc([0, FLOOR + 0.002, 0], 1.12, 1.18, 0, Math.PI * 2, 36, '#f2fff8', [1, 1]), undefined, -2);
      return (k) => {
        const open = pop(k, 0.24, 0.46);
        const here = beat(k, 0.24, 0.34, 0.82, 0.99);
        for (const mesh of [wall, lane, ...gusts]) {
          mesh.visible = here > 0;
          mesh.material.opacity = here;
          mesh.scale.set(0.4 + open * 0.6, Math.max(0.001, open), 0.4 + open * 0.6);
        }
        wall.rotation.y = -k * 2.4;
        gusts.forEach((mesh, i) => (mesh.rotation.y = -k * (9 + i * 2)));
      };
    },
  },

  // Voz de Antes: the shell rises singing over her head, the voice floats across note by note, and the most hurt ally gets it back as life
  nalu: {
    pose(rig, k) {
      const call = beat(k, 0.02, 0.12, 0.18, 0.28);
      const sing = beat(k, 0.16, 0.34, 0.74, 0.96);
      const [shell] = rig.hands ?? [];
      if (shell) {
        shell.position.y += 1.36 * sing;
        shell.position.z -= 0.34 * sing;
        // The wide end is the mouth of the shell: it opens upwards
        shell.rotation.z += 0.62 * sing + Math.sin(k * 44) * 0.05 * sing;
        shell.rotation.y += Math.sin(k * 12) * 0.2 * sing;
        shell.scale.multiplyScalar(1 + 0.25 * sing);
      }
      rig.body.scale.y *= 1 - 0.09 * call + 0.03 * sing;
      rig.body.scale.x *= 1 + 0.04 * call;
      if (rig.head) {
        rig.head.rotation.x += 0.16 * call - 0.3 * sing;
        rig.head.rotation.z += Math.sin(k * 22) * 0.07 * sing;
      }
      rig.arms?.forEach((arm, i) => (arm.rotation.z += (i ? 1 : -1) * (0.34 + Math.sin(k * 44) * 0.14) * sing));
      rig.tails?.forEach((tail) => (tail.rotation.x -= 0.2 * sing + Math.sin(k * 30) * 0.12 * sing));
    },
    build(stage) {
      const { x, z } = stage.reach;
      const [DEEP, AQUA, PALE, GOLD, INK] = ['#1747ee', '#38d6ff', '#e6fcff', '#ffcf3a', '#0b1f66'];
      const from: Point = [0.12, 1.82, 0.42];
      const way = new THREE.CatmullRomCurve3([from, [x * 0.3 + 0.1, 2.3, z * 0.3 + 0.36], [x * 0.75, 2.2, z * 0.75 + 0.34], [x, 1.72, z + 0.34]].map(([px, py, pz]) => new THREE.Vector3(px, py, pz)));
      // The tune she sings: a ribbon of water, dark edge first
      const STEPS = 48;
      const line = way.getPoints(STEPS).map((p, i): Point => [p.x, p.y + Math.sin(i * 0.42) * 0.07, p.z - 0.08]);
      const layers = stage.light ? ([[0.05, AQUA]] as const) : ([[0.075, DEEP], [0.05, AQUA], [0.016, PALE]] as const);
      const tune = layers.map(([wide, color], i) => stage.add(new Sketch().ribbon(line.map(([px, py, pz]): Point => [px, py, pz + i * 0.004]), (f) => wide * (0.5 + 0.5 * Math.sin(f * Math.PI)), [0.2, 0.98, 0], color, () => (i ? 0.95 : 0.8)), undefined, 2 + i * 0.1));
      const note = (color: string): Sketch => {
        const s = new Sketch();
        for (const [grow, dz, tone] of [[0.026, 0, INK], [0, 0.004, color]] as const) {
          s.arc([-0.05, -0.1, dz], 0, 0.075 + grow, 0, Math.PI * 2, 14, tone, [1, 1], false);
          s.leaf([-0.006 - grow, -0.1, dz], [0.026 + grow, -0.1, dz], [0.026 + grow, 0.16 + grow, dz], tone).leaf([-0.006 - grow, -0.1, dz], [0.026 + grow, 0.16 + grow, dz], [-0.006 - grow, 0.16 + grow, dz], tone);
          s.leaf([0.01, 0.06 - grow * 1.4, dz], [0.14 + grow * 1.5, 0.03 - grow, dz], [0.01, 0.16 + grow, dz], tone);
        }
        return s;
      };
      const notes = [GOLD, PALE, AQUA, GOLD, PALE].map((color, i) => stage.add(note(color), undefined, 5 + i * 0.1));
      const waves = [0, 1, 2].map(() => stage.add(new Sketch().arc([0, 0, 0], 0.24, 0.29, 0, Math.PI * 2, 26, PALE, [1, 1], false).arc([0, 0, -0.004], 0.2, 0.33, 0, Math.PI * 2, 26, DEEP, [0.6, 0.6], false), undefined, 1));
      // What comes back: a heart over whoever was hurt the most
      const drawn = new Sketch();
      for (const [grow, dz, tone] of [[0.034, 0, INK], [0, 0.004, '#ff5f8f']] as const) {
        for (const side of [-1, 1]) drawn.arc([side * 0.088, 0.05, dz], 0, 0.112 + grow, 0, Math.PI * 2, 18, tone, [1, 1], false);
        drawn.leaf([-0.182 - grow, -0.004, dz], [0, -0.22 - grow * 1.4, dz], [0.182 + grow, -0.004, dz], tone);
        drawn.leaf([-0.182 - grow, -0.006, dz], [0.182 + grow, -0.006, dz], [0, 0.08, dz], tone);
      }
      drawn.arc([-0.1, 0.085, 0.008], 0, 0.034, 0, Math.PI * 2, 10, '#ffe3ec', [1, 1], false);
      const heart = stage.add(drawn, undefined, 7);
      const tide = stage.add(fence(new Sketch(), stage.light ? 16 : 28, 0.6, 0.06, (n) => (n % 2 ? 0.3 : 0.44), [[AQUA, 1, 0, 0.6, 0.05], [PALE, 0.45, 0, 0.8, 0]]), undefined, 0);
      const pool = stage.add(new Sketch().arc([0, FLOOR, 0], 0, 0.62, 0, Math.PI * 2, 30, AQUA, [0.2, 0.65]).arc([0, FLOOR + 0.002, 0], 0.62, 0.69, 0, Math.PI * 2, 30, PALE, [1, 1]), undefined, -2);
      for (const mesh of [tide, pool]) mesh.position.set(x, 0, z);
      return (k) => {
        const sung = Math.round(rise(k, 0.28, 0.54) * STEPS) * 12;
        for (const mesh of tune) {
          mesh.visible = sung > 0;
          mesh.geometry.setDrawRange(0, sung);
          mesh.material.opacity = 1 - rise(k, 0.76, 0.92);
        }
        waves.forEach((mesh, i) => {
          const f = rise(k, 0.26 + i * 0.13, 0.46 + i * 0.13);
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(...from);
          mesh.scale.setScalar(0.6 + f * 1.6);
          mesh.material.opacity = 1 - f;
        });
        notes.forEach((mesh, i) => {
          const f = rise(k, 0.3 + i * 0.05, 0.62 + i * 0.05);
          const at = way.getPoint(f);
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(at.x, at.y + Math.sin(f * 14 + i * 2) * 0.09 + 0.05, at.z + 0.04);
          mesh.rotation.z = Math.sin(f * 10 + i) * 0.3;
          mesh.scale.setScalar(Math.max(0.001, pop(f, 0, 0.2) * (1.1 - 0.5 * rise(f, 0.82, 1))));
        });
        const back = beat(k, 0.5, 0.58, 0.88, 0.99);
        heart.visible = tide.visible = pool.visible = back > 0;
        heart.position.set(x, 1.84 + rise(k, 0.5, 0.95) * 0.16, z + 0.36);
        heart.scale.setScalar(Math.max(0.001, pop(k, 0.5, 0.62) * (1.2 + 0.12 * Math.sin(k * 50)) * (1 - rise(k, 0.9, 0.99))));
        const spread = rise(k, 0.5, 0.7);
        for (const mesh of [tide, pool]) {
          mesh.material.opacity = back;
          mesh.scale.set(0.5 + spread * 0.5, Math.max(0.001, pop(k, 0.5, 0.66)), 0.5 + spread * 0.5);
        }
        tide.rotation.y = k * 3;
      };
    },
  },

  // Curva de Eco: he listens, lets go, and the curve comes back; only the way home cracks what it meets
  vico: {
    pose(rig, k) {
      const wind = beat(k, 0, 0.1, 0.14, 0.22);
      const listen = beat(k, 0.18, 0.28, 0.62, 0.74);
      const caught = hop01(k, 0.72, 0.9);
      const [toy] = rig.hands ?? [];
      if (toy) {
        const [x, z] = ECHO(rise(k, 0.14, 0.76));
        const out = beat(k, 0.14, 0.24, 0.66, 0.76);
        toy.position.x += x;
        toy.position.y += 0.62 * out;
        toy.position.z += z;
        toy.rotation.x -= 1.05 * out;
        toy.rotation.z += rise(k, 0.14, 0.76) * Math.PI * 12;
        toy.scale.multiplyScalar(1 + 0.75 * out);
      }
      rig.body.rotation.y += 0.55 * wind - 0.4 * hop01(k, 0.14, 0.3);
      rig.body.rotation.x += 0.1 * wind - 0.16 * hop01(k, 0.14, 0.34);
      rig.body.position.y += 0.14 * listen + 0.12 * caught;
      const flap = Math.sin(k * 60) * 0.3 * listen + 0.5 * caught;
      if (rig.leftWing) rig.leftWing.rotation.y += flap;
      if (rig.rightWing) rig.rightWing.rotation.y -= flap;
      if (rig.head) rig.head.rotation.z += 0.2 * listen;
      rig.ears?.forEach((ear, i) => {
        ear.rotation.z += (i ? 1 : -1) * 0.16 * listen;
        ear.scale.setScalar(1 + 0.12 * listen);
      });
    },
    build(stage) {
      const [VIOLET, PINK, GOLD, PALE, INK] = ['#8a3df0', '#ff6ad5', '#ffcf14', '#fff6c8', '#2a0f52'];
      // The curve in the air: violet on the way out, gold on the way back
      const N = 28;
      const half = (from: number): Point[] => Array.from({ length: N + 1 }, (_, i) => { const [x, z] = ECHO(from + (i / N) * 0.5); return [x, 0.9, z + 0.24]; });
      const strip = (from: number, color: string, heart: string) => ([[0.24, 0, INK], [0.17, 0.006, color], [0.06, 0.012, heart]] as const).slice(stage.light ? 1 : 0, stage.light ? 2 : 3)
        .map(([wide, up, tone]) => stage.add(new Sketch().ribbon(half(from).map(([x, y, z]): Point => [x, y + up, z]), (f) => wide * (0.25 + 0.75 * f), [0, 1, 0], tone, (f) => 0.25 + 0.75 * f), undefined, 1 + up * 50));
      const [away, home] = [strip(0, VIOLET, '#e6c8ff'), strip(0.5, GOLD, PALE)];
      // Wound to be read from above and from behind
      for (const mesh of [...away, ...home]) mesh.material.side = THREE.DoubleSide;
      // What he hears: rings that open at the far end of the curve and come to his ears
      const echo = new Sketch().arc([0, 0, 0], 0.27, 0.33, 0, Math.PI * 2, 28, PINK, [1, 1], false).arc([0, 0, -0.004], 0.24, 0.36, 0, Math.PI * 2, 28, INK, [0.5, 0.5], false);
      const rings = [0, 1, 2, 3].map(() => stage.add(echo, undefined, 3));
      const crack = stage.add(star(star(star(new Sketch(), [0, 0, 0], 0.72, 0.24, 8, INK, 1, (i) => (i % 2 ? 0.7 : 1)), [0, 0, 0.004], 0.62, 0.18, 8, GOLD, 1, (i) => (i % 2 ? 0.7 : 1)), [0, 0, 0.008], 0.34, 0.1, 8, '#ffffff', 1, (i) => (i % 2 ? 0.7 : 1)), undefined, 6);
      const shards = [0, 1, 2, 3, 4].map((i) => stage.add(new Sketch().leaf([-0.09, 0, 0], [0.09, 0.03, 0], [0.01, 0.17, 0], INK).leaf([-0.06, 0.016, 0.004], [0.062, 0.04, 0.004], [0.008, 0.135, 0.004], i % 2 ? PINK : PALE), undefined, 7));
      const floor = stage.add(new Sketch().arc([0, FLOOR, 0], 0.4, 0.78, 0, Math.PI * 2, 30, VIOLET, [0, 0.55]).arc([0, FLOOR, 0], 0.78, 0.84, 0, Math.PI * 2, 30, PINK, [1, 1]), undefined, -2);
      return (k) => {
        const q = rise(k, 0.14, 0.76);
        const show = (list: typeof away, from: number, gone: number): void => list.forEach((mesh) => {
          const count = Math.round(THREE.MathUtils.clamp((q - from) * 2, 0, 1) * N) * 12;
          mesh.visible = count > 0;
          mesh.geometry.setDrawRange(0, count);
          mesh.material.opacity = 1 - rise(k, gone, gone + 0.18);
        });
        show(away, 0, 0.56);
        show(home, 0.5, 0.78);
        rings.forEach((mesh, i) => {
          const f = rise(k, 0.3 + i * 0.07, 0.62 + i * 0.07);
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(0, 0.95 + f * 0.32, -1.9 + f * 2.2);
          mesh.scale.setScalar(1.7 - f * 0.9);
          mesh.material.opacity = Math.sin(f * Math.PI);
        });
        crack.visible = k > 0.44 && k < 0.78;
        crack.position.set(-0.12, 1, -2.05);
        crack.scale.setScalar(Math.max(0.001, pop(k, 0.44, 0.54)));
        crack.rotation.z = k * 1.5;
        crack.material.opacity = 1 - rise(k, 0.64, 0.8);
        shards.forEach((mesh, i) => {
          const f = rise(k, 0.46, 0.76);
          const a = (i / 5) * Math.PI * 2 + 0.5;
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(-0.12 + Math.cos(a) * f * 0.85, 1 + Math.sin(a) * f * 0.7 - f * f * 0.3, -2.02);
          mesh.rotation.z = a + f * 5;
          mesh.material.opacity = 1 - rise(f, 0.6, 1);
        });
        floor.scale.setScalar(0.6 + rise(k, 0, 0.2) * 0.3 + rise(k, 0.72, 0.9) * 0.4);
        floor.material.opacity = beat(k, 0, 0.08, 0.2, 0.34) + beat(k, 0.72, 0.77, 0.84, 0.98);
      };
    },
  },

  // Pedra de Tabela: she pulls back, the pebble strikes one, banks off it and strikes the other
  tuca: {
    pose(rig, k) {
      const pull = beat(k, 0.02, 0.16, 0.24, 0.3);
      const loose = hop01(k, 0.26, 0.48);
      const proud = beat(k, 0.62, 0.7, 0.82, 0.96);
      const [right, left] = rig.arms ?? [];
      if (left) {
        left.rotation.x -= 0.55 * pull + 0.3 * loose;
        left.rotation.z += 0.25 * pull;
      }
      if (right) {
        right.rotation.x += 0.7 * pull;
        right.rotation.z -= 1.1 * loose + 1.2 * proud;
      }
      rig.body.rotation.y -= 0.35 * pull - 0.25 * loose;
      rig.body.rotation.x += 0.14 * pull - 0.12 * loose;
      rig.body.position.z += 0.12 * pull;
      rig.body.position.y += 0.1 * loose + 0.14 * hop01(k, 0.62, 0.78);
      rig.body.scale.y *= 1 - 0.07 * pull;
      if (rig.head) rig.head.rotation.x -= 0.1 * pull + 0.16 * proud;
      rig.ears?.forEach((ear) => (ear.rotation.x += 0.3 * pull - 0.4 * loose + Math.sin(k * 50) * 0.08 * loose));
      rig.tails?.forEach((tail) => (tail.rotation.x -= 0.4 * loose));
    },
    build(stage) {
      const [LIME, GOLD, PALE, INK] = ['#a6ec1e', '#ffc118', '#fbffe0', '#17351a'];
      // Hand, first foe, second foe, and off it goes
      const STOPS: readonly Point[] = [[0.32, 0.85, 0.2], [-0.3, 1, -2], [0.9, 1.02, -1.85], [1.1, 1.9, -1.1]];
      const TIMES = [0.26, 0.42, 0.6, 0.78];
      const legs = [0, 1, 2].map((leg) => {
        const [a, b] = [STOPS[leg], STOPS[leg + 1]];
        const line = (up: number): Point[] => Array.from({ length: 13 }, (_, i) => { const f = i / 12; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f) + Math.sin(f * Math.PI) * (leg ? 0.3 : 0.16) + up, lerp(a[2], b[2], f)]; });
        const layers = ([[0.13, 0, INK], [0.085, 0.004, leg === 1 ? GOLD : LIME], [0.03, 0.008, PALE]] as const).slice(stage.light ? 1 : 0, stage.light ? 2 : 3);
        return layers.map(([wide, up, tone]) => { const mesh = stage.add(new Sketch().ribbon(line(up), (f) => wide * (0.2 + 0.8 * f), [0, 1, 0], tone, (f) => (leg === 2 ? 1 - f : 0.25 + 0.75 * f)), undefined, 1 + up * 50); mesh.material.side = THREE.DoubleSide; return mesh; });
      });
      const pebble = stage.add(new Sketch().arc([0, 0, 0], 0, 0.125, 0, Math.PI * 2, 18, INK, [1, 1], false).arc([0, 0, 0.004], 0, 0.1, 0, Math.PI * 2, 18, GOLD, [1, 1], false).arc([-0.03, 0.035, 0.008], 0, 0.034, 0, Math.PI * 2, 10, PALE, [1, 1], false), undefined, 6);
      const burst = star(star(star(new Sketch(), [0, 0, 0], 0.56, 0.2, 7, INK, 1), [0, 0, 0.004], 0.47, 0.15, 7, LIME, 1), [0, 0, 0.008], 0.26, 0.09, 7, PALE, 1);
      const hits = [1, 2].map((i) => { const mesh = stage.add(burst, undefined, 5); mesh.position.set(STOPS[i][0], STOPS[i][1], STOPS[i][2] + 0.1); return mesh; });
      const leaves = [0, 1, 2, 3, 4, 5].map((i) => stage.add(broadLeaf(new Sketch(), [0, 0, 0], 0.26, 0.08, i % 2 ? 0.2 : -0.2, ['#17451a', i % 2 ? '#6cc81f' : LIME, '#dcff8a', '#3f8a1c']), undefined, 4));
      const floor = stage.add(new Sketch().arc([0, FLOOR, 0], 0.4, 0.74, 0, Math.PI * 2, 30, LIME, [0, 0.6]).arc([0, FLOOR, 0], 0.74, 0.8, 0, Math.PI * 2, 30, GOLD, [1, 1]), undefined, -2);
      return (k) => {
        legs.forEach((list, i) => list.forEach((mesh) => {
          const count = Math.round(THREE.MathUtils.clamp((k - TIMES[i]) / (TIMES[i + 1] - TIMES[i]), 0, 1) * 12) * 12;
          mesh.visible = count > 0;
          mesh.geometry.setDrawRange(0, count);
          mesh.material.opacity = 1 - rise(k, TIMES[i + 1] + 0.06, TIMES[i + 1] + 0.2);
        }));
        const leg = k < TIMES[1] ? 0 : k < TIMES[2] ? 1 : 2;
        const f = THREE.MathUtils.clamp((k - TIMES[leg]) / (TIMES[leg + 1] - TIMES[leg]), 0, 1);
        const [a, b] = [STOPS[leg], STOPS[leg + 1]];
        pebble.visible = k > TIMES[0] && k < TIMES[3];
        pebble.position.set(lerp(a[0], b[0], f), lerp(a[1], b[1], f) + Math.sin(f * Math.PI) * (leg ? 0.3 : 0.16), lerp(a[2], b[2], f) + 0.03);
        pebble.rotation.z = -k * 30;
        pebble.material.opacity = 1 - rise(k, 0.7, 0.78);
        hits.forEach((mesh, i) => {
          const at = TIMES[i + 1];
          mesh.visible = k > at - 0.01 && k < at + 0.24;
          mesh.scale.setScalar(Math.max(0.001, pop(k, at - 0.01, at + 0.08) * (i ? 1.2 : 1)));
          mesh.rotation.z = k * 2 + i;
          mesh.material.opacity = 1 - rise(k, at + 0.1, at + 0.24);
        });
        leaves.forEach((mesh, i) => {
          const at = TIMES[1 + (i % 2)];
          const q = rise(k, at, at + 0.3);
          const [x, y, z] = STOPS[1 + (i % 2)];
          const angle = i * 1.05 + 0.4;
          mesh.visible = q > 0 && q < 1;
          mesh.position.set(x + Math.cos(angle) * q * 0.7, y + Math.sin(angle) * q * 0.5 - q * q * 0.35, z + 0.16);
          mesh.rotation.z = angle + q * 4;
          mesh.material.opacity = 1 - rise(q, 0.7, 1);
        });
        floor.scale.setScalar(0.6 + rise(k, 0, 0.22) * 0.5);
        floor.material.opacity = beat(k, 0, 0.08, 0.3, 0.5);
      };
    },
  },

  // Polos Trocados: the magnet leaps on the nearest foe, bolts and nails fly to it, and it lets go with a jolt
  fito: {
    pose(rig, k) {
      const wind = beat(k, 0, 0.1, 0.14, 0.2);
      const pullBack = beat(k, 0.2, 0.32, 0.66, 0.78);
      const caught = hop01(k, 0.78, 0.94);
      const [toy] = rig.hands ?? [];
      if (toy) {
        const away = beat(k, 0.12, 0.24, 0.68, 0.8);
        toy.position.y += 0.62 * away + 0.35 * Math.sin(away * Math.PI);
        toy.position.z -= 2.1 * away;
        toy.rotation.z += rise(k, 0.12, 0.26) * Math.PI * 2 + rise(k, 0.68, 0.82) * Math.PI * 2 + Math.sin(k * 90) * 0.12 * away;
        toy.scale.multiplyScalar(1 + 0.8 * away);
      }
      rig.body.scale.y *= 1 - 0.12 * wind + 0.05 * pullBack;
      rig.body.rotation.x += 0.16 * wind - 0.14 * pullBack;
      // Leans back, digging the big feet in, as if on a rope
      rig.body.position.z += 0.12 * pullBack + Math.sin(k * 80) * 0.012 * pullBack;
      rig.body.position.y += 0.18 * hop01(k, 0.1, 0.24) + 0.12 * caught;
      if (rig.arms?.[0]) rig.arms[0].rotation.x -= 0.9 * hop01(k, 0.08, 0.24) + 0.45 * pullBack;
      if (rig.head) rig.head.rotation.x -= 0.1 * pullBack;
      rig.ears?.forEach((ear, i) => {
        ear.rotation.x += 0.3 * wind - 0.35 * pullBack;
        ear.rotation.z += (i ? 1 : -1) * Math.sin(k * 70) * 0.06 * pullBack;
      });
      rig.tails?.forEach((tail) => (tail.rotation.z += 0.35 * pullBack));
    },
    build(stage) {
      const [CYAN, GOLD, PALE, INK] = ['#38dcff', '#ffcf1f', '#f2feff', '#15245e'];
      const FOE: Point = [0, 1.02, -1.95];
      // Field lines bowing from pole to pole
      const field = new Sketch();
      for (const [r, wide] of [[0.34, 0.055], [0.52, 0.045], [0.7, 0.035]] as const) for (const side of [-1, 1]) {
        const arc = (grow: number): Point[] => Array.from({ length: 15 }, (_, i) => { const a = -1.25 + (i / 14) * 2.5; return [side * Math.cos(a) * r * 0.9, Math.sin(a) * r, grow]; });
        if (!stage.light) field.ribbon(arc(0), (f) => (wide + 0.035) * Math.sin(Math.PI * (0.08 + f * 0.84)), [side, 0.3, 0], INK, () => 0.8);
        field.ribbon(arc(0.005), (f) => wide * Math.sin(Math.PI * (0.08 + f * 0.84)), [side, 0.3, 0], r > 0.5 ? CYAN : GOLD, () => 1);
      }
      const lines = stage.add(field, undefined, 2);
      lines.material.side = THREE.DoubleSide;
      lines.position.set(FOE[0], FOE[1], FOE[2] - 0.16);
      // A trail for the leap, there and back
      const way = Array.from({ length: 17 }, (_, i): Point => { const f = i / 16; return [0, 0.45 + f * 0.6 + Math.sin(f * Math.PI) * 0.42, 0.2 - f * 2.1]; });
      const cord = stage.add(new Sketch().ribbon(way, (f) => 0.15 * (0.3 + f * 0.7), [1, 0, 0], INK, (f) => 0.2 + f * 0.6).ribbon(way.map(([x, y, z]): Point => [x, y + 0.006, z + 0.006]), (f) => 0.09 * (0.3 + f * 0.7), [1, 0, 0], CYAN, (f) => 0.3 + f * 0.7), undefined, 1);
      cord.material.side = THREE.DoubleSide;
      // Scrap that comes flying: nuts, nails and washers
      const scrap = [0, 1, 2, 3, 4, 5, 6].map((i) => {
        const s = new Sketch();
        for (const [grow, z, tone] of [[0.022, 0, INK], [0, 0.004, i % 2 ? '#d7e4f5' : GOLD]] as const) {
          if (i % 3 === 0) s.arc([0, 0, z], 0.045 - grow, 0.095 + grow, 0, Math.PI * 2, 6, tone, [1, 1], false);
          else if (i % 3 === 1) s.leaf([-0.026 - grow, 0.1, z], [0, -0.15 - grow * 2, z], [0.026 + grow, 0.1, z], tone).leaf([-0.075 - grow, 0.1 - grow, z], [0.075 + grow, 0.1 - grow, z], [0, 0.15 + grow, z], tone);
          else s.arc([0, 0, z], 0.035 - grow, 0.08 + grow, 0, Math.PI * 2, 16, tone, [1, 1], false);
        }
        return stage.add(s, undefined, 5);
      });
      // Three jolts, the last one the biggest
      const jolt = star(star(star(new Sketch(), [0, 0, 0], 0.7, 0.24, 9, INK, 1, (i) => (i % 2 ? 0.72 : 1)), [0, 0, 0.004], 0.6, 0.18, 9, CYAN, 1, (i) => (i % 2 ? 0.72 : 1)), [0, 0, 0.008], 0.34, 0.12, 9, PALE, 1, (i) => (i % 2 ? 0.72 : 1));
      const jolts = [0, 1, 2].map(() => stage.add(jolt, undefined, 4));
      const bolts = [0, 1, 2, 3].map((i) => stage.add(lightning(new Sketch(), [[0, 0.22, 0], [0.1, 0.42, 0], [-0.06, 0.56, 0], [0.05, 0.86, 0]], 0.055, [1, 0, 0], { ink: INK, color: i % 2 ? GOLD : CYAN }), undefined, 6));
      const pad = stage.add(new Sketch().arc([0, FLOOR, 0], 0.4, 0.74, 0, Math.PI * 2, 30, CYAN, [0, 0.6]).arc([0, FLOOR, 0], 0.74, 0.8, 0, Math.PI * 2, 30, GOLD, [1, 1]), undefined, -2);
      return (k) => {
        const held = beat(k, 0.22, 0.3, 0.64, 0.72);
        lines.visible = held > 0;
        lines.scale.setScalar(0.85 + 0.25 * Math.sin(k * 40) ** 2);
        lines.material.opacity = held;
        const run = Math.round(rise(k, 0.12, 0.26) * 16) * 24;
        cord.visible = run > 0;
        cord.material.opacity = 1 - rise(k, 0.3, 0.46) + beat(k, 0.66, 0.7, 0.76, 0.86);
        scrap.forEach((mesh, i) => {
          const f = rise(k, 0.24 + i * 0.035, 0.44 + i * 0.035);
          const burst = rise(k, 0.66, 0.9);
          const a = i * 2.4;
          const far = f < 1 ? 1.5 * (1 - f) + 0.22 : 0.22 + burst * 1.1;
          mesh.visible = f > 0 && burst < 1;
          mesh.position.set(FOE[0] + Math.cos(a) * far, FOE[1] + Math.sin(a) * far * 0.75 - burst * burst * 0.5, FOE[2] + 0.12);
          mesh.rotation.z = a + f * 4 + burst * 7;
          mesh.material.opacity = Math.min(1, f * 4) * (1 - rise(burst, 0.6, 1));
        });
        jolts.forEach((mesh, i) => {
          const at = [0.24, 0.46, 0.66][i];
          mesh.visible = k > at && k < at + 0.22;
          mesh.position.set(FOE[0], FOE[1], FOE[2] - 0.14 + i * 0.01);
          mesh.scale.setScalar(Math.max(0.001, pop(k, at, at + 0.08) * [0.7, 0.8, 1.25][i]));
          mesh.rotation.z = i * 0.6 + k;
          mesh.material.opacity = 1 - rise(k, at + 0.1, at + 0.22);
        });
        bolts.forEach((mesh, i) => {
          const at = 0.46 + (i % 2) * 0.2;
          mesh.visible = k > at && k < at + 0.18;
          mesh.position.set(FOE[0], FOE[1], FOE[2] - 0.08);
          mesh.rotation.z = i * 1.57 + 0.6;
          mesh.material.opacity = 1 - rise(k, at + 0.08, at + 0.18);
        });
        pad.scale.setScalar(0.6 + rise(k, 0, 0.18) * 0.5);
        pad.material.opacity = beat(k, 0, 0.08, 0.2, 0.36) + beat(k, 0.76, 0.8, 0.86, 0.98);
      };
    },
  },

  // Homem ao Mar: off goes the lifebelt over his head, and it drops round the one who needs it most, with a splash
  boia: {
    pose(rig, k) {
      const crouch = beat(k, 0, 0.1, 0.14, 0.22);
      const heave = hop01(k, 0.12, 0.4);
      const stand = beat(k, 0.34, 0.46, 0.8, 0.95);
      const [belt] = rig.hands ?? [];
      if (belt) {
        const up = rise(k, 0.12, 0.3);
        const back = rise(k, 0.86, 0.98);
        belt.position.y += (up - back) * 1.7;
        belt.rotation.y += rise(k, 0.1, 0.98) * Math.PI * 4;
        // Up there it is already on its way; it comes home when the wave does
        belt.scale.multiplyScalar(Math.max(0.001, 1 - rise(k, 0.24, 0.32) + rise(k, 0.86, 0.92)));
      }
      rig.body.scale.y *= 1 - 0.14 * crouch + 0.07 * heave;
      rig.body.scale.x *= 1 + 0.06 * crouch;
      rig.body.position.y += 0.1 * heave;
      rig.body.rotation.x += 0.1 * crouch - 0.08 * stand;
      rig.arms?.forEach((arm, i) => (arm.rotation.z += (i ? 1 : -1) * (1.7 * heave + 0.7 * stand)));
      if (rig.head) rig.head.rotation.x -= 0.1 * heave - 0.06 * crouch;
    },
    build(stage) {
      const { x, z } = stage.reach;
      const [TEAL, WHITE, GOLD, AQUA, INK] = ['#14cdbd', '#ffffff', '#ffc81c', '#38bdf8', '#0d2160'];
      // The belt, seen from the camera: a flat band above and a wall under it, both cut into the same stripes
      const belt = new Sketch();
      const PIECES = 16;
      const circle = (r: number, y: number, from: number, to: number, n: number): Point[] => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
      belt.arc([0, 0.112, 0], 0.4, 0.7, 0, Math.PI * 2, 32, INK, [1, 1]).ribbon(circle(0.69, 0, 0, Math.PI * 2, 32), () => 0.26, [0, 1, 0], INK, () => 1);
      for (let i = 0; i < PIECES; i++) {
        const [a, b] = [turn(i, PIECES), turn(i + 1, PIECES)];
        const strap = i % 4 === 0;
        const tone = strap ? GOLD : i % 4 === 2 ? WHITE : TEAL;
        belt.arc([0, 0.118, 0], strap ? 0.41 : 0.43, strap ? 0.69 : 0.665, a, b, 3, tone, [1, 1]);
        belt.ribbon(circle(0.7, 0, a, b, 3), () => (strap ? 0.24 : 0.2), [0, 1, 0], tone, () => 1);
      }
      const ring = stage.add(belt, undefined, 5);
      ring.material.side = THREE.DoubleSide;
      // Its way through the air, and the line that ties it to him
      const way = new THREE.CatmullRomCurve3([[0, 1.75, 0], [x * 0.3, 2.35, z * 0.3 + 0.1], [x * 0.8, 2.25, z * 0.8 + 0.1], [x, 1.5, z]].map(([px, py, pz]) => new THREE.Vector3(px, py, pz)));
      const N = 24;
      const line = way.getPoints(N).map((p): Point => [p.x, p.y, p.z]);
      const trails = ([[0.11, INK, 0], [0.07, WHITE, 0.005]] as const).slice(stage.light ? 1 : 0).map(([wide, tone, up], i) => { const mesh = stage.add(new Sketch().ribbon(line.map(([px, py, pz]): Point => [px, py + up, pz + up]), () => wide, [0.25, 0.97, 0], tone, (f) => 0.3 + 0.7 * f), undefined, 1 + i); mesh.material.side = THREE.DoubleSide; return mesh; });
      const splash = stage.add(fence(new Sketch(), stage.light ? 18 : 30, 0.76, 0.2, (n) => (n % 2 ? 0.3 : 0.62), [[AQUA, 1, 0, 0.9, 0.15], [WHITE, 0.5, 0, 0.9, 0]]), undefined, 3);
      const pool = stage.add(new Sketch().arc([0, FLOOR, 0], 0, 0.86, 0, Math.PI * 2, 34, AQUA, [0.25, 0.75]).arc([0, FLOOR + 0.002, 0], 0.86, 0.93, 0, Math.PI * 2, 34, WHITE, [1, 1]), undefined, -2);
      const drops = Array.from({ length: stage.light ? 6 : 10 }, () => stage.add(new Sketch().leaf([-0.05, 0, 0], [0.05, 0, 0], [0, 0.16, 0], INK).arc([0, 0, 0], 0, 0.062, 0, Math.PI * 2, 12, INK, [1, 1], false).leaf([-0.032, 0.004, 0.004], [0.032, 0.004, 0.004], [0, 0.125, 0.004], AQUA).arc([0, 0, 0.004], 0, 0.042, 0, Math.PI * 2, 12, AQUA, [1, 1], false), undefined, 6));
      // He stays to take the blows: a low wall of water of his own
      const guard = stage.add(fence(new Sketch(), stage.light ? 18 : 28, 0.8, 0.1, (n) => (n % 2 ? 0.26 : 0.4), [[TEAL, 1, 0, 0.7, 0.05], [WHITE, 0.4, 0, 0.8, 0]]), undefined, 0);
      for (const mesh of [splash, pool]) mesh.position.set(x, 0, z);
      return (k) => {
        const fly = rise(k, 0.26, 0.48);
        const drop = rise(k, 0.48, 0.58);
        const at = way.getPoint(fly);
        const here = beat(k, 0.25, 0.29, 0.86, 0.96);
        ring.visible = here > 0;
        ring.position.set(at.x, at.y - drop * 1.02 + Math.sin(rise(k, 0.58, 0.8) * Math.PI * 3) * 0.05, at.z);
        ring.rotation.set(Math.sin(fly * Math.PI) * 0.45, k * 9, 0);
        ring.scale.setScalar(0.8 + 0.2 * drop);
        ring.material.opacity = here;
        const shown = Math.round(fly * N) * 12;
        for (const mesh of trails) {
          mesh.visible = shown > 0;
          mesh.geometry.setDrawRange(0, shown);
          mesh.material.opacity = 1 - rise(k, 0.54, 0.7);
        }
        const wet = rise(k, 0.54, 0.84);
        splash.visible = wet > 0 && wet < 1;
        splash.scale.set(0.75 + wet * 0.6, Math.max(0.001, Math.sin(wet * Math.PI) * 1.2), 0.75 + wet * 0.6);
        splash.material.opacity = 1 - rise(wet, 0.6, 1);
        pool.visible = k > 0.5;
        pool.scale.set(0.5 + rise(k, 0.52, 0.68) * 0.5, 1, 0.5 + rise(k, 0.52, 0.68) * 0.5);
        pool.material.opacity = beat(k, 0.52, 0.58, 0.86, 0.98);
        drops.forEach((mesh, i) => {
          const f = rise(k, 0.55 + (i % 3) * 0.02, 0.82 + (i % 3) * 0.03);
          const a = i * 2.4;
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(x + Math.cos(a) * (0.5 + f * 0.6), 0.5 + Math.sin(f * Math.PI) * (0.6 + (i % 3) * 0.2) - f * 0.3, z + 0.2 + Math.sin(a) * 0.3 * f);
          mesh.material.opacity = 1 - rise(f, 0.75, 1);
        });
        const own = beat(k, 0.36, 0.46, 0.84, 0.98);
        guard.visible = own > 0;
        guard.material.opacity = own;
        guard.scale.set(1, Math.max(0.001, pop(k, 0.36, 0.5)), 1);
        guard.rotation.y = -k * 3;
      };
    },
  },

  // Têmpera: he rears, the anvil leaps off his back and rings as it lands; the plates it strikes stand up around him, glowing, and cool to steel
  malho: {
    pose(rig, k) {
      const up = beat(k, 0.04, 0.2, 0.26, 0.34);
      const toss = hop01(k, 0.16, 0.44);
      const clang = beat(k, 0.43, 0.45, 0.47, 0.6);
      const again = hop01(k, 0.56, 0.68);
      const braced = beat(k, 0.36, 0.46, 0.8, 0.96);
      rear(rig, up * 0.42 - braced * 0.06);
      const [anvil] = rig.hands ?? [];
      if (anvil) {
        anvil.position.y += 0.75 * toss + 0.12 * again;
        anvil.rotation.z += Math.sin(rise(k, 0.16, 0.44) * Math.PI * 2) * 0.32;
        anvil.scale.y *= 1 - 0.14 * clang;
        anvil.scale.x *= 1 + 0.08 * clang;
      }
      rig.body.scale.y *= 1 - 0.14 * clang;
      rig.body.scale.x *= 1 + 0.07 * clang;
      rig.legs?.forEach((leg, i) => (leg.rotation.z += (i % 2 ? 1 : -1) * (0.12 * braced + 0.12 * clang)));
      if (rig.head) rig.head.rotation.x += 0.2 * braced - 0.12 * up;
      rig.ears?.forEach((ear) => (ear.rotation.x -= 0.35 * (up + clang)));
      rig.tails?.forEach((tail) => (tail.rotation.x += 0.4 * up - 0.25 * clang));
    },
    build(stage) {
      const [INK, STEEL, PALE, HOT, YELLOW, EMBER] = ['#1f1230', '#8f86b4', '#e6defa', '#ff7a14', '#ffe03a', '#d9361e'];
      // A forged plate: straight on top, round shoulders, tapering down
      const RIM = [[-0.2, 0.25], [0, 0.3], [0.2, 0.25], [0.22, 0.02], [0.13, -0.2], [0, -0.31], [-0.13, -0.2], [-0.22, 0.02]] as const;
      const plate = (s: Sketch, scale: number, z: number, tone: string): Sketch => {
        RIM.forEach(([x, y], i) => { const [nx, ny] = RIM[(i + 1) % RIM.length]; s.leaf([0, 0, z], [nx * scale, ny * scale, z], [x * scale, y * scale, z], tone); });
        return s;
      };
      const half = (s: Sketch, z: number, tone: string): Sketch => { for (let i = 1; i < 5; i++) { const [[x, y], [nx, ny]] = [RIM[i], RIM[i + 1]]; s.leaf([0, 0, z], [nx * 0.78, ny * 0.78, z], [x * 0.78, y * 0.78, z], tone); } return s; };
      const hot = plate(plate(plate(new Sketch(), 1.16, 0, INK), 1, 0.004, HOT), 0.7, 0.008, YELLOW);
      const cold = half(plate(plate(plate(new Sketch(), 1.16, 0, INK), 1, 0.004, PALE), 0.78, 0.008, STEEL), 0.01, '#746a9c').arc([0, 0.02, 0.014], 0, 0.055, 0, Math.PI * 2, 14, YELLOW, [1, 1], false);
      const PLACES = stage.light ? [[-0.92, 0.72, 0.1], [0, 2.02, -0.5], [0.92, 0.72, 0.1]] as const : [[-0.98, 0.6, 0.15], [-0.8, 1.42, -0.35], [0, 2.02, -0.55], [0.8, 1.42, -0.35], [0.98, 0.6, 0.15]] as const;
      const plates = PLACES.map(() => [stage.add(cold, undefined, 3), stage.add(hot, undefined, 4)]);
      // The stroke itself: a flash on the anvil and a ring that runs out along the floor
      const flash = stage.add(star(star(star(new Sketch(), [0, 0, 0], 0.72, 0.2, 10, EMBER, 1, (i) => (i % 2 ? 0.68 : 1)), [0, 0, 0.004], 0.6, 0.16, 10, HOT, 1, (i) => (i % 2 ? 0.68 : 1)), [0, 0, 0.008], 0.38, 0.12, 10, '#fff3b0', 1, (i) => (i % 2 ? 0.68 : 1)), undefined, 1);
      const wave = stage.add(new Sketch().arc([0, FLOOR, 0], 0.62, 0.9, 0, Math.PI * 2, 34, HOT, [0, 0.75]).arc([0, FLOOR + 0.002, 0], 0.9, 0.98, 0, Math.PI * 2, 34, YELLOW, [1, 1]), undefined, -2);
      const sparks = Array.from({ length: stage.light ? 7 : 14 }, (_, i) => stage.add(new Sketch().leaf([-0.035, 0, 0], [0.035, 0, 0], [0, 0.2, 0], i % 3 ? HOT : EMBER).leaf([-0.035, 0, 0], [0.035, 0, 0], [0, -0.07, 0], i % 3 ? HOT : EMBER).leaf([-0.018, 0, 0.004], [0.018, 0, 0.004], [0, 0.12, 0.004], '#fff3b0'), undefined, 6));
      return (k) => {
        const boom = rise(k, 0.43, 0.5);
        flash.visible = k > 0.43 && k < 0.7;
        flash.position.set(0.1, 1.18, 0.35);
        flash.scale.setScalar(Math.max(0.001, pop(k, 0.43, 0.52)));
        flash.rotation.z = k * 0.8;
        flash.material.opacity = 1 - rise(k, 0.53, 0.68);
        wave.visible = boom > 0;
        wave.scale.set(0.5 + rise(k, 0.43, 0.7) * 0.95, 1, 0.5 + rise(k, 0.43, 0.7) * 0.95);
        wave.material.opacity = boom * (1 - rise(k, 0.66, 0.9));
        plates.forEach(([steel, glow], i) => {
          const from = 0.46 + Math.abs(i - (plates.length - 1) / 2) * 0.03;
          const out = rise(k, from, from + 0.12);
          const [x, y, z] = PLACES[i];
          const gone = rise(k, 0.9, 1);
          for (const mesh of [steel, glow]) {
            mesh.visible = out > 0 && gone < 1;
            mesh.position.set(0.1 + (x - 0.1) * out, 1.1 + (y - 1.1) * out + Math.sin(k * 12 + i) * 0.02, z);
            mesh.rotation.set(0, (1 - out) * 5, -x * 0.14);
            mesh.scale.setScalar(Math.max(0.001, pop(k, from, from + 0.16) * (1 + gone * 0.3)));
          }
          steel.material.opacity = 1 - gone;
          glow.material.opacity = (1 - rise(k, 0.64 + i * 0.015, 0.8 + i * 0.015)) * (1 - gone);
        });
        sparks.forEach((mesh, i) => {
          const f = rise(k, 0.44 + (i % 3) * 0.012, 0.76 + (i % 4) * 0.04);
          const a = 0.25 + (i / (sparks.length - 1)) * (Math.PI - 0.5);
          const far = 0.35 + f * (0.75 + (i % 3) * 0.22);
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(0.1 + Math.cos(a) * far, 1.25 + Math.sin(a) * far - f * f * 0.7, 0.45);
          mesh.rotation.z = a - Math.PI / 2 - Math.cos(a) * f * 0.9;
          mesh.material.opacity = 1 - rise(f, 0.65, 1);
        });
      };
    },
  },

  // Hora Suspensa: he raises the dial, the great dial lights up on the floor, its shadow races round and stops dead, and the hour stands still with it
  solon: {
    pose(rig, k) {
      const crouch = beat(k, 0, 0.1, 0.16, 0.26);
      const raise = beat(k, 0.12, 0.28, 0.76, 0.92);
      const stop = beat(k, 0.5, 0.53, 0.55, 0.68);
      rig.body.scale.y *= 1 - 0.12 * crouch + 0.04 * raise - 0.07 * stop;
      rig.body.scale.x *= 1 + 0.05 * crouch + 0.04 * stop;
      rig.body.rotation.x += 0.1 * crouch - 0.05 * raise;
      rig.body.rotation.y -= 0.16 * raise;
      const [right, left] = rig.arms ?? [];
      if (left) {
        left.rotation.z += 0.75 * raise;
        left.rotation.x -= 0.62 * raise;
      }
      if (right) right.rotation.z -= 0.34 * raise;
      const [hand] = rig.hands ?? [];
      // Round it goes, then not a hair more
      if (hand) hand.rotation.z -= rise(k, 0.18, 0.5) * Math.PI * 4 + Math.sin(k * 110) * 0.09 * stop;
      if (rig.head) rig.head.rotation.x -= 0.1 * raise - 0.08 * crouch;
      rig.tails?.forEach((tail) => (tail.rotation.z += 0.2 * raise + Math.sin(k * 30) * 0.05 * beat(k, 0.1, 0.2, 0.44, 0.5)));
    },
    build(stage) {
      const [INK, PURPLE, VIOLET, GOLD, PALE, CYAN] = ['#1c0a48', '#7a26c8', '#c08cff', '#ffcc3e', '#fff6d0', '#35dcff'];
      const [CZ, R] = [-0.35, 1.45];
      const dial = new Sketch().arc([0, FLOOR, 0], 0, R, 0, Math.PI * 2, 48, PURPLE, [0.55, 0.8]).arc([0, FLOOR + 0.002, 0], R, R + 0.17, 0, Math.PI * 2, 48, INK, [1, 1]).arc([0, FLOOR + 0.004, 0], R + 0.03, R + 0.14, 0, Math.PI * 2, 48, GOLD, [1, 1]).arc([0, FLOOR + 0.003, 0], R * 0.42, R * 0.45, 0, Math.PI * 2, 36, VIOLET, [1, 1]);
      for (let i = 0; i < 12; i++) {
        const a = turn(i, 12);
        const [r0, r1, wide] = i % 3 ? [1.12, 1.32, 0.032] : [0.98, 1.36, 0.062];
        const at = (r: number, w: number): Point => [Math.cos(a) * r - Math.sin(a) * w, FLOOR + 0.006, Math.sin(a) * r + Math.cos(a) * w];
        dial.leaf(at(r0, 0), at((r0 + r1) / 2 + 0.04, wide), at((r0 + r1) / 2 + 0.04, -wide), i % 3 ? PALE : GOLD).leaf(at(r1, 0), at((r0 + r1) / 2 + 0.04, wide), at((r0 + r1) / 2 + 0.04, -wide), i % 3 ? PALE : GOLD);
      }
      const face = stage.add(dial, undefined, -2);
      // The shadow of the pointer, with the wake it drags
      const shade = new Sketch();
      const WAKE = 14;
      for (let i = 0; i < WAKE; i++) shade.arc([0, FLOOR + 0.008, 0], 0.1, R * 0.92, (i / WAKE) * 1.5, ((i + 1) / WAKE) * 1.5, 2, CYAN, [0.1, 0.55 * (1 - i / WAKE)]);
      const hand = (w: number, len: number, y: number, tone: string): void => { shade.leaf([len, y, 0], [0.1, y, w], [0.1, y, -w], tone).leaf([-0.14 - w * 0.3, y, 0], [0.1, y, w], [0.1, y, -w], tone); };
      hand(0.13, R * 0.99, FLOOR + 0.01, INK);
      hand(0.085, R * 0.92, FLOOR + 0.012, PALE);
      const pointer = stage.add(shade, undefined, -1);
      // The stroke of the hour: rings that leave and then hang in the air
      const rim = stage.add(fence(new Sketch(), stage.light ? 24 : 40, R + 0.08, 0.05, (n) => (n % 2 ? 0.2 : 0.5), [[VIOLET, 1, 0, 0.8, 0.05], [CYAN, 0.45, 0, 0.8, 0]]), undefined, 0);
      const bell = stage.add(new Sketch().arc([0, FLOOR + 0.014, 0], 0.8, 0.97, 0, Math.PI * 2, 40, CYAN, [0, 0.9]).arc([0, FLOOR + 0.016, 0], 0.97, 1.02, 0, Math.PI * 2, 40, PALE, [1, 1]), undefined, 1);
      // Grains of the hour, caught mid-fall
      const grains = Array.from({ length: stage.light ? 8 : 15 }, (_, i) => {
        const s = new Sketch();
        for (const [r, z, tone] of [[0.1, 0, INK], [0.068, 0.004, i % 3 ? GOLD : CYAN]] as const) s.leaf([-r * 0.62, 0, z], [r * 0.62, 0, z], [0, r, z], tone).leaf([-r * 0.62, 0, z], [r * 0.62, 0, z], [0, -r, z], tone);
        return stage.add(s, undefined, 4);
      });
      return (k) => {
        const open = rise(k, 0.08, 0.26);
        const stay = 1 - rise(k, 0.86, 1);
        const run = rise(k, 0.18, 0.5);
        const held = beat(k, 0.5, 0.56, 0.86, 0.98);
        for (const mesh of [face, pointer, rim, bell]) mesh.position.set(0, 0, CZ);
        face.scale.set(Math.max(0.001, open), 1, Math.max(0.001, open));
        face.rotation.y = (1 - open) * 1.6;
        face.material.opacity = stay * open;
        pointer.scale.copy(face.scale);
        pointer.rotation.y = -0.9 - run * Math.PI * 4 + Math.sin(k * 110) * 0.03 * beat(k, 0.5, 0.52, 0.54, 0.64);
        pointer.material.opacity = stay * open;
        rim.visible = held > 0;
        rim.scale.set(1, Math.max(0.001, pop(k, 0.5, 0.62)), 1);
        rim.material.opacity = held;
        const wave = rise(k, 0.5, 0.72);
        bell.visible = wave > 0 && wave < 1;
        bell.scale.set(0.4 + wave * 1.5, 1, 0.4 + wave * 1.5);
        bell.material.opacity = 1 - rise(wave, 0.55, 1);
        grains.forEach((mesh, i) => {
          const a = i * 2.4 + run * 2.2;
          const far = 0.75 + (i % 4) * 0.24;
          // They whirl while the shadow runs and stand still the moment it stops
          mesh.visible = open > 0.3;
          mesh.position.set(Math.cos(a) * far, 0.35 + ((i * 0.37) % 1) * 1.35 + 0.25 * (1 - run) - rise(k, 0.88, 1) * 0.5, CZ + Math.sin(a) * far * 0.8);
          mesh.rotation.z = (1 - run) * 6;
          mesh.scale.setScalar(0.8 + 0.5 * beat(k, 0.49, 0.53, 0.55, 0.7));
          mesh.material.opacity = beat(k, 0.12, 0.24, 0.88, 1);
        });
      };
    },
  },

  // Luva Quente: he lifts the oven mitt, a great one opens before the ally he looks after, takes the blow, gives a little and shakes the heat off
  forno: {
    pose(rig, k) {
      const plant = beat(k, 0, 0.1, 0.14, 0.24);
      const lift = beat(k, 0.12, 0.28, 0.72, 0.9);
      const blow = beat(k, 0.5, 0.53, 0.56, 0.72);
      const shake = beat(k, 0.7, 0.75, 0.86, 0.94);
      const paw = rig.legs?.[1];
      if (paw) {
        paw.rotation.x -= 1.5 * lift - 0.3 * blow;
        paw.rotation.z += 0.3 * lift + Math.sin(k * 90) * 0.24 * shake;
        paw.position.y += 0.06 * lift;
      }
      const [mitt] = rig.hands ?? [];
      if (mitt) mitt.scale.multiplyScalar(1 + 0.3 * lift + 0.12 * blow);
      rig.body.scale.y *= 1 - 0.09 * plant - 0.05 * blow;
      rig.body.rotation.x -= 0.1 * lift;
      rig.body.rotation.z += 0.07 * lift;
      rig.body.position.z += 0.03 * lift - 0.1 * blow;
      if (rig.head) {
        rig.head.rotation.x += 0.12 * plant + 0.12 * blow;
        rig.head.rotation.y += 0.22 * lift;
      }
      rig.ears?.forEach((ear) => (ear.rotation.x -= 0.4 * blow + 0.15 * plant));
      rig.tails?.forEach((tail) => (tail.rotation.z += Math.sin(k * 34) * 0.4 * lift));
    },
    build(stage) {
      const { x, z } = stage.reach;
      const [INK, DEEP, RED, PINK, GOLD, CREAM] = ['#260a3a', '#b3123a', '#f52a44', '#ff7186', '#ffc81c', '#fff3cc'];
      // The mitt, palm towards the blow: hand, thumb, quilting and cuff
      const glove = new Sketch();
      const pill = (from: Point, to: Point, r0: number, r1: number, grow: number, lift: number, tone: string): void => {
        const N = 8;
        for (let i = 0; i <= N; i++) { const f = i / N; glove.arc([lerp(from[0], to[0], f), lerp(from[1], to[1], f), lift], 0, lerp(r0, r1, f) + grow, 0, Math.PI * 2, 18, tone, [1, 1], false); }
      };
      const layers: readonly (readonly [number, number, string])[] = stage.light ? [[0.035, 0, INK], [0, 0.004, RED]] : [[0.035, 0, INK], [0, 0.004, DEEP], [-0.035, 0.006, RED]];
      for (const [grow, lift, tone] of layers) {
        pill([0, 0.42, 0], [0, 0.72, 0], 0.25, 0.32, grow, lift, tone);
        pill([-0.2, 0.42, 0], [-0.42, 0.62, 0], 0.13, 0.12, grow, lift, tone);
      }
      const seam = (a: readonly [number, number], b: readonly [number, number]): void => { glove.ribbon([[a[0], a[1], 0.01], [b[0], b[1], 0.01]], () => 0.011, [0.7, 0.7, 0], DEEP, () => 1); };
      for (const s of [-0.17, 0, 0.17]) { glove.ribbon([[s - 0.13, 0.42, 0.01], [s + 0.13, 0.92 - Math.abs(s) * 0.5, 0.01]], () => 0.011, [0.9, -0.4, 0], DEEP, () => 1); glove.ribbon([[s + 0.13, 0.42, 0.01], [s - 0.13, 0.92 - Math.abs(s) * 0.5, 0.01]], () => 0.011, [0.9, 0.4, 0], DEEP, () => 1); }
      if (!stage.light) seam([-0.44, 0.56], [-0.3, 0.68]);
      glove.arc([-0.13, 0.88, 0.012], 0, 0.045, 0, Math.PI * 2, 12, PINK, [1, 1], false);
      const slab = (w: number, y0: number, y1: number, lift: number, tone: string): void => { glove.leaf([-w, y0, lift], [w, y0, lift], [w, y1, lift], tone).leaf([-w, y0, lift], [w, y1, lift], [-w, y1, lift], tone); };
      slab(0.305, 0.07, 0.3, 0.012, INK);
      slab(0.275, 0.1, 0.27, 0.016, GOLD);
      slab(0.275, 0.21, 0.25, 0.02, CREAM);
      const mitt = stage.add(glove, undefined, 4);
      // What it stopped: a flat burst against the palm, then puffs of steam
      const jag = (i: number): number => (i % 2 ? 0.7 : 1);
      const burst = stage.add(star(star(star(new Sketch(), [0, 0, 0], 0.62, 0.22, 9, INK, 1, jag), [0, 0, 0.004], 0.54, 0.18, 9, '#ff8a2a', 1, jag), [0, 0, 0.008], 0.34, 0.13, 9, '#fff3b0', 1, jag), undefined, 5);
      const steam = Array.from({ length: stage.light ? 3 : 6 }, () => stage.add(cloudlet(new Sketch(), [0, 0, 0], 0.17, [[-0.5, 0, 0.55], [0.5, 0, 0.5], [0, 0.35, 0.62]], [stage.light ? '' : '#c98a7a', '#ffe9da', '#ffffff']), undefined, 6));
      const seal = stage.add(new Sketch().arc([0, FLOOR, 0], 0.22, 0.6, 0, Math.PI * 2, 30, '#ff8a2a', [0, 0.6]).arc([0, FLOOR + 0.002, 0], 0.6, 0.67, 0, Math.PI * 2, 30, GOLD, [1, 1]), undefined, -2);
      seal.position.set(x, 0, z);
      return (k) => {
        const open = pop(k, 0.24, 0.42);
        const gone = rise(k, 0.86, 0.98);
        const give = beat(k, 0.5, 0.53, 0.56, 0.74);
        const shake = beat(k, 0.7, 0.75, 0.84, 0.92);
        mitt.visible = k > 0.24 && gone < 1;
        mitt.position.set(x - give * 0.06, 0.28 - give * 0.05, z + 0.5 - give * 0.12);
        mitt.rotation.set(0, 0, -0.12 + give * 0.14 + Math.sin(k * 90) * 0.13 * shake);
        mitt.scale.set(Math.max(0.001, open * (1 + give * 0.14)), Math.max(0.001, open * (1 - give * 0.12)), 1);
        mitt.material.opacity = 1 - gone;
        burst.visible = k > 0.5 && k < 0.7;
        burst.position.set(x + 0.04, 0.98, z + 0.62);
        burst.rotation.z = k * 1.4;
        burst.scale.setScalar(Math.max(0.001, pop(k, 0.5, 0.57)));
        burst.material.opacity = 1 - rise(k, 0.58, 0.7);
        steam.forEach((mesh, i) => {
          const f = rise(k, 0.55 + i * 0.02, 0.84 + i * 0.02);
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(x + (i % 2 ? 1 : -1) * (0.16 + f * (0.2 + i * 0.06)), 0.95 + f * (0.55 + (i % 3) * 0.16), z + 0.6);
          mesh.scale.setScalar(0.5 + f * 0.8);
          mesh.material.opacity = 1 - rise(f, 0.5, 1);
        });
        seal.scale.setScalar(0.5 + rise(k, 0.2, 0.4) * 0.5 + give * 0.12);
        seal.material.opacity = beat(k, 0.2, 0.32, 0.84, 0.97);
      };
    },
  },

  // Repeteco: he dips the ladle by his pouch, serves it over the most hurt ally, and the ladle comes back for a second pour
  caldo: {
    pose(rig, k) {
      const dip = beat(k, 0, 0.12, 0.16, 0.28);
      const serve = beat(k, 0.22, 0.36, 0.78, 0.94);
      const pour = beat(k, 0.36, 0.42, 0.48, 0.56) + beat(k, 0.6, 0.65, 0.7, 0.78);
      const arm = rig.arms?.[1];
      if (arm) {
        arm.rotation.z += 1.15 * serve - 0.2 * dip;
        arm.rotation.x -= 0.5 * dip + 0.55 * serve;
      }
      if (rig.arms?.[0]) rig.arms[0].rotation.z -= 0.55 * serve + Math.sin(k * 40) * 0.1 * serve;
      const [ladle] = rig.hands ?? [];
      if (ladle) ladle.rotation.z -= 1.05 * serve + 0.5 * pour;
      if (rig.head) rig.head.rotation.x += 0.3 * dip - 0.12 * serve + 0.16 * pour;
      rig.ears?.forEach((ear) => (ear.rotation.x -= 0.25 * pour));
      rig.body.scale.y *= 1 - 0.08 * dip + 0.04 * serve;
      rig.body.rotation.z += 0.06 * serve;
      rig.tails?.forEach((tail) => (tail.rotation.y += Math.sin(k * 30) * 0.3 * serve));
    },
    build(stage) {
      const { x, z } = stage.reach;
      const [INK, NAVY, BLUE, GOLD, SOUP, GLOW] = ['#0b0f4a', '#1746d8', '#2f66ff', '#ffc81c', '#ff8a2a', '#ffd98a'];
      // Ladle seen from the side, hanging from its pivot at the bowl
      const spoon = new Sketch();
      const half = (r: number, y: number, lift: number, tone: string): void => { spoon.arc([0, y, lift], 0, r, Math.PI, Math.PI * 2, 18, tone, [1, 1], false); };
      const slab = (s: Sketch, x0: number, y0: number, x1: number, y1: number, lift: number, tone: string): void => { s.leaf([x0, y0, lift], [x1, y0, lift], [x1, y1, lift], tone).leaf([x0, y0, lift], [x1, y1, lift], [x0, y1, lift], tone); };
      half(0.335, 0.03, 0, INK);
      slab(spoon, -0.335, 0.02, 0.335, 0.09, 0, INK);
      slab(spoon, 0.2, 0, 0.32, 0.74, 0, INK);
      spoon.arc([0.26, 0.76, 0], 0, 0.105, 0, Math.PI * 2, 14, INK, [1, 1], false);
      half(0.3, 0.03, 0.004, NAVY);
      slab(spoon, 0.23, 0.03, 0.29, 0.74, 0.004, BLUE);
      spoon.arc([0.26, 0.76, 0.004], 0.035, 0.075, 0, Math.PI * 2, 14, BLUE, [1, 1], false);
      slab(spoon, -0.3, 0.015, 0.3, 0.065, 0.008, GOLD);
      const ladle = stage.add(spoon, undefined, 4);
      // The soup on its way down, and the splash of warmth it leaves
      const streams = [0, 1].map(() => stage.add(new Sketch().ribbon([[0, 0, 0], [0.03, -0.3, 0], [0.02, -0.62, 0], [0, -0.95, 0]], (f) => 0.085 - f * 0.025, [1, 0, 0], INK, () => 1).ribbon([[0, 0, 0.004], [0.03, -0.3, 0.004], [0.02, -0.62, 0.004], [0, -0.94, 0.004]], (f) => 0.058 - f * 0.02, [1, 0, 0], SOUP, () => 1).ribbon([[-0.02, -0.02, 0.008], [0.01, -0.3, 0.008], [0, -0.62, 0.008]], () => 0.013, [1, 0, 0], GLOW, () => 1), undefined, 3));
      const waves = [0, 1].map(() => stage.add(new Sketch().arc([0, FLOOR, 0], 0.18, 0.62, 0, Math.PI * 2, 30, SOUP, [0, 0.7]).arc([0, FLOOR + 0.002, 0], 0.62, 0.69, 0, Math.PI * 2, 30, GLOW, [1, 1]), undefined, -2));
      const plus = (): Sketch => {
        const s = new Sketch();
        for (const [w, lift, tone] of [[0.115, 0, INK], [0.085, 0.004, '#4ade80']] as const) { const r = w / 3; slab(s, -r, -w, r, w, lift, tone); slab(s, -w, -r, w, r, lift, tone); }
        return s;
      };
      const signs = Array.from({ length: stage.light ? 3 : 6 }, () => stage.add(plus(), undefined, 5));
      const steam = Array.from({ length: stage.light ? 2 : 5 }, () => stage.add(cloudlet(new Sketch(), [0, 0, 0], 0.15, [[-0.5, 0, 0.55], [0.5, 0, 0.5], [0, 0.35, 0.62]], ['', '#ffe6c4', '#ffffff']), undefined, 2));
      return (k) => {
        const come = pop(k, 0.2, 0.34);
        const gone = rise(k, 0.84, 0.96);
        const tip = beat(k, 0.34, 0.4, 0.5, 0.57) + beat(k, 0.58, 0.63, 0.7, 0.78);
        ladle.visible = k > 0.2 && gone < 1;
        ladle.position.set(x + 0.2, 1.62 + Math.sin(k * 20) * 0.02, z + 0.45);
        ladle.rotation.z = 0.62 * tip;
        ladle.scale.setScalar(Math.max(0.001, come * (1 - gone * 0.4)));
        ladle.material.opacity = 1 - gone;
        streams.forEach((mesh, i) => {
          const from = 0.38 + i * 0.23;
          const fall = rise(k, from, from + 0.07);
          const end = rise(k, from + 0.11, from + 0.18);
          mesh.visible = fall > 0 && end < 1;
          mesh.position.set(x - 0.09, 1.56 - end * 0.9, z + 0.4);
          mesh.scale.set(1, Math.max(0.001, fall * (1 - end)), 1);
          waves[i].visible = k > from + 0.05;
          waves[i].position.set(x, i * 0.004, z);
          waves[i].scale.setScalar(0.45 + rise(k, from + 0.05, from + 0.24) * 0.75);
          waves[i].material.opacity = beat(k, from + 0.05, from + 0.09, from + 0.13, from + 0.28);
        });
        signs.forEach((mesh, i) => {
          const f = rise(k, 0.44 + (i % 2) * 0.22 + i * 0.012, 0.7 + (i % 2) * 0.24 + i * 0.012);
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(x + (i - (signs.length - 1) / 2) * 0.24, 0.35 + f * 0.75 + (i % 3) * 0.1, z + 0.5);
          mesh.scale.setScalar(Math.min(1, f * 5));
          mesh.material.opacity = 1 - rise(f, 0.65, 1);
        });
        steam.forEach((mesh, i) => {
          const f = rise(k, 0.42 + i * 0.05, 0.72 + i * 0.05);
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(x + Math.sin(i * 2.3) * 0.35, 0.8 + f * 0.8, z + 0.3);
          mesh.scale.setScalar(0.6 + f * 0.7);
          mesh.material.opacity = 0.9 * (1 - rise(f, 0.4, 1));
        });
      };
    },
  },

  // Abre-alas: the fan snaps shut at his shoulder, opens wide and sweeps, and three curved gusts run out ahead with slips of paper
  leque: {
    pose(rig, k) {
      const plant = beat(k, 0, 0.1, 0.16, 0.28);
      const shut = beat(k, 0.04, 0.14, 0.26, 0.32);
      const back = beat(k, 0.1, 0.24, 0.32, 0.42);
      const sweep = beat(k, 0.36, 0.46, 0.64, 0.86);
      const arm = rig.arms?.[1];
      if (arm) {
        arm.rotation.y += 0.7 * back - 0.6 * sweep;
        arm.rotation.z += 0.5 * back + 0.35 * sweep;
      }
      const [fan] = rig.hands ?? [];
      if (fan) {
        const open = beat(k, 0.28, 0.36, 0.76, 0.92);
        fan.scale.x *= 1 - 0.82 * shut + 0.5 * open;
        fan.scale.y *= 1 + 0.5 * open;
        // The paper keeps facing out while the arm swings
        fan.rotation.y += 0.55 * sweep - 0.4 * back;
        fan.rotation.z -= 0.55 * open;
      }
      if (rig.arms?.[0]) rig.arms[0].rotation.z -= 0.5 * sweep;
      rig.body.rotation.y += 0.45 * back - 0.6 * sweep;
      rig.body.scale.y *= 1 - 0.1 * plant + 0.04 * sweep;
      if (rig.head) rig.head.rotation.y -= 0.3 * back - 0.35 * sweep;
      rig.ears?.forEach((ear) => (ear.rotation.x -= 0.5 * sweep - 0.25 * plant));
      rig.tails?.forEach((shell, i) => (shell.rotation.z += (i ? 1 : -1) * 0.35 * sweep));
    },
    build(stage) {
      const [INK, DEEP, JADE, MINT, PALE] = ['#0a3a34', '#0c9c74', '#17d392', '#9ff5d4', '#f2fff8'];
      // Three crescents of wind, each wider than the last, that open towards the enemies
      const N = 16;
      const crescent = (r: number): Sketch => {
        const s = new Sketch();
        const layer = (inner: number, outer: number, lift: number, tone: string): void => {
          for (let i = 0; i < N; i++) {
            const at = (step: number, out: number): Point => {
              const f = step / N;
              const a = Math.PI * (0.16 + 0.68 * f);
              const w = Math.sin(Math.PI * f) ** 0.7;
              const d = r + (out ? outer : -inner) * w;
              return [Math.cos(a) * d, lift, -Math.sin(a) * d];
            };
            s.leaf(at(i, 0), at(i, 1), at(i + 1, 1), tone).leaf(at(i, 0), at(i + 1, 1), at(i + 1, 0), tone);
          }
        };
        if (!stage.light) layer(0.17, 0.14, 0, INK);
        layer(0.13, 0.1, 0.006, DEEP);
        layer(0.04, 0.1, 0.012, JADE);
        layer(-0.03, 0.1, 0.018, MINT);
        return s;
      };
      const gusts = [0, 1, 2].map(() => stage.add(crescent(0.9), undefined, 2));
      // Tickets from the platform carried along
      const slips = Array.from({ length: stage.light ? 5 : 10 }, (_, i) => {
        const s = new Sketch();
        const box = (w: number, h: number, lift: number, tone: string): void => { s.leaf([-w, -h, lift], [w, -h, lift], [w, h, lift], tone).leaf([-w, -h, lift], [w, h, lift], [-w, h, lift], tone); };
        box(0.105, 0.065, 0, INK);
        box(0.085, 0.045, 0.004, i % 3 ? '#fff6d8' : '#ffc824');
        box(0.05, 0.008, 0.008, i % 3 ? '#e0703a' : '#8a5200');
        return stage.add(s, undefined, 4);
      });
      const ribs = stage.add((() => { const s = new Sketch(); for (let i = 0; i < 7; i++) { const a = Math.PI * (0.2 + i * 0.1); s.leaf([Math.cos(a - 0.03) * 0.42, FLOOR, -Math.sin(a - 0.03) * 0.42], [Math.cos(a + 0.03) * 0.42, FLOOR, -Math.sin(a + 0.03) * 0.42], [Math.cos(a) * 1.7, FLOOR, -Math.sin(a) * 1.7], PALE, [0.8, 0.8, 0]); } return s; })(), undefined, -2);
      return (k) => {
        gusts.forEach((mesh, i) => {
          const f = rise(k, 0.38 + i * 0.075, 0.74 + i * 0.09);
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(0, 0.5 + 0.08 * i, -f * 1.35);
          mesh.rotation.x = 0.32;
          mesh.scale.set(0.75 + f * 1.15, 1, 0.8 + f * 0.75);
          mesh.material.opacity = Math.min(1, f * 6) * (1 - rise(f, 0.62, 1));
        });
        slips.forEach((mesh, i) => {
          const f = rise(k, 0.4 + (i % 5) * 0.03, 0.8 + (i % 4) * 0.04);
          const a = Math.PI * (0.2 + (0.6 * i) / (slips.length - 1));
          const far = 0.5 + f * (1.5 + (i % 3) * 0.3);
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(Math.cos(a) * far, 0.55 + Math.sin(f * Math.PI) * (0.45 + (i % 3) * 0.15), -Math.sin(a) * far);
          mesh.rotation.set(f * 7 + i, f * 4, a + f * 5);
          mesh.material.opacity = 1 - rise(f, 0.75, 1);
        });
        ribs.scale.setScalar(0.5 + rise(k, 0.36, 0.6) * 0.7);
        ribs.material.opacity = beat(k, 0.36, 0.44, 0.62, 0.84);
      };
    },
  },

  // Pilha reserva: tail down, a hug, and a great battery stands in front of the party; the blow charges it bar by bar
  pino: {
    pose(rig, k) {
      const plant = beat(k, 0, 0.1, 0.18, 0.3);
      const hug = beat(k, 0.08, 0.2, 0.74, 0.92);
      const jolt = beat(k, 0.44, 0.48, 0.52, 0.64);
      rig.arms?.forEach((arm, i) => (arm.rotation.x -= 0.32 * hug * (i ? 1 : 0.9)));
      const [cell] = rig.hands ?? [];
      if (cell) {
        const glow = 1 + 0.12 * hug + 0.1 * jolt + (hug > 0.9 ? Math.sin(k * 60) * 0.02 : 0);
        cell.scale.multiplyScalar(glow);
        cell.rotation.z += Math.sin(k * 70) * 0.07 * jolt;
      }
      rig.tails?.forEach((tail) => (tail.rotation.x += 0.5 * plant - 0.18 * hug));
      rig.body.position.z += 0.1 * jolt;
      rig.body.scale.y *= 1 - 0.1 * plant - 0.05 * jolt + 0.03 * hug;
      if (rig.head) {
        rig.head.rotation.x += 0.18 * plant - 0.12 * hug;
        rig.head.rotation.z += 0.16 * beat(k, 0.82, 0.88, 0.93, 1);
      }
      rig.ears?.forEach((ear) => (ear.rotation.x -= 0.3 * jolt));
    },
    build(stage) {
      const [INK, GOLD, AMBER, CREAM, STEEL, LIT] = ['#1c0c3a', '#ffd01e', '#e08e06', '#fffbe2', '#cfdbec', '#6cf0a0'];
      const slab = (s: Sketch, x0: number, y0: number, x1: number, y1: number, z: number, tone: string): void => { s.leaf([x0, y0, z], [x1, y0, z], [x1, y1, z], tone).leaf([x0, y0, z], [x1, y1, z], [x0, y1, z], tone); };
      const bolt = (s: Sketch, g: number, z: number, tone: string): void => { s.leaf([0.1 + g, 0.36 + g, z], [-0.16 - g * 1.3, -0.05 - g, z], [0.06, -0.02, z], tone).leaf([-0.1 - g, -0.36 - g * 1.6, z], [0.16 + g * 1.3, 0.05 + g, z], [-0.06, 0.02, z], tone); };
      const shell = new Sketch();
      slab(shell, -0.17, 0.5, 0.17, 0.68, 0, INK);
      slab(shell, -0.41, -0.62, 0.41, 0.56, 0, INK);
      slab(shell, -0.13, 0.5, 0.13, 0.64, 0.004, STEEL);
      slab(shell, -0.37, -0.58, 0.37, 0.52, 0.004, GOLD);
      slab(shell, -0.37, 0.4, 0.37, 0.45, 0.008, AMBER);
      slab(shell, -0.37, -0.51, 0.37, -0.46, 0.008, AMBER);
      slab(shell, 0.22, -0.44, 0.33, 0.38, 0.008, AMBER);
      slab(shell, -0.3, -0.42, -0.24, 0.36, 0.008, '#fff08a');
      bolt(shell, 0.035, 0.012, AMBER);
      bolt(shell, 0, 0.016, CREAM);
      const cell = stage.add(shell, undefined, 4);
      // Four bars that fill as the blow is stored
      const bars = Array.from({ length: 4 }, () => { const s = new Sketch(); slab(s, -0.19, -0.05, 0.19, 0.05, 0, INK); slab(s, -0.165, -0.03, 0.165, 0.03, 0.004, LIT); return stage.add(s, undefined, 5); });
      const sparks = Array.from({ length: stage.light ? 4 : 8 }, () => { const s = new Sketch(); bolt(s, 0.05, 0, INK); bolt(s, 0, 0.004, GOLD); return stage.add(s, undefined, 5); });
      const waves = [0, 1].map((i) => stage.add(new Sketch().arc([0, FLOOR, 0], 0.7, 0.98, 0, Math.PI * 2, 36, i ? GOLD : LIT, [0, 0.55]).arc([0, FLOOR + 0.002, 0], 0.98, 1.05, 0, Math.PI * 2, 36, CREAM, [1, 1]), undefined, -2));
      return (k) => {
        const up = pop(k, 0.2, 0.36);
        const gone = rise(k, 0.84, 0.97);
        const jolt = beat(k, 0.45, 0.48, 0.5, 0.6);
        cell.visible = k > 0.2 && gone < 1;
        cell.position.set(Math.sin(k * 90) * 0.04 * jolt, 0.95 + gone * 0.2, -0.55);
        cell.rotation.x = -0.25;
        cell.scale.set(Math.max(0.001, 1.25 * up * (1 + 0.1 * jolt)), Math.max(0.001, 1.25 * up * (1 - 0.08 * jolt)), 1);
        cell.material.opacity = 1 - gone;
        bars.forEach((mesh, i) => {
          const f = pop(k, 0.46 + i * 0.05, 0.54 + i * 0.05);
          mesh.visible = k > 0.46 + i * 0.05 && gone < 1;
          mesh.position.set(0.78, 0.7 + i * 0.16 + gone * 0.2, -0.5);
          mesh.scale.setScalar(Math.max(0.001, f));
          mesh.material.opacity = 1 - gone;
        });
        sparks.forEach((mesh, i) => {
          const f = rise(k, 0.48 + (i % 3) * 0.02, 0.76 + (i % 3) * 0.04);
          const a = (i / sparks.length) * Math.PI * 2 + 0.3;
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(Math.cos(a) * (0.45 + f * 0.85), 0.95 + Math.sin(a) * (0.5 + f * 0.6), -0.45);
          mesh.rotation.z = a - Math.PI / 2;
          mesh.scale.setScalar(0.75 * Math.sin(Math.min(1, f * 1.4 + 0.15) * Math.PI * 0.75));
          mesh.material.opacity = 1 - rise(f, 0.6, 1);
        });
        waves.forEach((mesh, i) => {
          const f = rise(k, 0.22 + i * 0.28, 0.56 + i * 0.3);
          mesh.visible = f > 0 && f < 1;
          mesh.scale.setScalar(0.35 + f * 1.25);
          mesh.material.opacity = Math.min(1, f * 6) * (1 - rise(f, 0.55, 1));
        });
      };
    },
  },

  // Banho de chuva: the umbrella goes up and wide, a crown of drops falls on everyone near, and she tips the last water out
  garoa: {
    pose(rig, k) {
      const crouch = beat(k, 0, 0.1, 0.16, 0.28);
      const lift = beat(k, 0.12, 0.28, 0.74, 0.9);
      const tip = beat(k, 0.78, 0.85, 0.91, 1);
      const [umbrella] = rig.hands ?? [];
      if (umbrella) {
        const open = beat(k, 0.24, 0.34, 0.76, 0.92);
        const shut = beat(k, 0.04, 0.12, 0.22, 0.3);
        umbrella.scale.x *= 1 - 0.45 * shut + 0.3 * open;
        umbrella.scale.z *= 1 - 0.45 * shut + 0.3 * open;
        umbrella.position.y += 0.14 * lift;
        umbrella.rotation.z -= 0.75 * tip;
        umbrella.rotation.y += k * 5 * open;
      }
      if (rig.arms?.[1]) rig.arms[1].rotation.z += 0.14 * lift;
      if (rig.arms?.[0]) rig.arms[0].rotation.z -= 0.9 * lift + Math.sin(k * 34) * 0.12 * lift;
      rig.tails?.forEach((leg) => (leg.rotation.x -= 0.35 * lift));
      rig.body.scale.y *= 1 - 0.1 * crouch + 0.06 * lift;
      if (rig.head) {
        rig.head.rotation.x += 0.16 * crouch - 0.22 * lift;
        rig.head.rotation.z -= 0.12 * tip;
      }
    },
    build(stage) {
      const [INK, SKY, DEEP, PALE] = ['#1a0c3e', '#46d0ff', '#1590ea', '#d8f8ff'];
      const drop = (s: Sketch, r: number, z: number, tone: string): void => { s.arc([0, 0, z], 0, r, 0, Math.PI * 2, 14, tone, [1, 1], false).leaf([-r * 0.86, r * 0.5, z], [r * 0.86, r * 0.5, z], [0, r * 2.3, z], tone); };
      const drops = Array.from({ length: stage.light ? 9 : 20 }, (_, i) => {
        const s = new Sketch();
        const r = 0.055 + (i % 3) * 0.014;
        drop(s, r + 0.022, 0, INK);
        drop(s, r, 0.004, i % 3 ? SKY : PALE);
        return stage.add(s, undefined, 5);
      });
      const pools = [0, 1, 2].map((i) => stage.add(new Sketch().arc([0, FLOOR, 0], 0.55, 1.12, 0, Math.PI * 2, 40, i % 2 ? SKY : DEEP, [0, 0.55]).arc([0, FLOOR + 0.002, 0], 1.12, 1.19, 0, Math.PI * 2, 40, PALE, [1, 1]), undefined, -2));
      const plus = Array.from({ length: stage.light ? 3 : 6 }, () => {
        const s = new Sketch();
        const slab = (x0: number, y0: number, x1: number, y1: number, lift: number, tone: string): void => { s.leaf([x0, y0, lift], [x1, y0, lift], [x1, y1, lift], tone).leaf([x0, y0, lift], [x1, y1, lift], [x0, y1, lift], tone); };
        for (const [w, lift, tone] of [[0.115, 0, INK], [0.085, 0.004, '#4ade80']] as const) { slab(-w / 3, -w, w / 3, w, lift, tone); slab(-w, -w / 3, w, w / 3, lift, tone); }
        return stage.add(s, undefined, 5);
      });
      return (k) => {
        drops.forEach((mesh, i) => {
          // Out of the canopy in a crown, then straight down
          const f = rise(k, 0.32 + (i % 5) * 0.035, 0.6 + (i % 5) * 0.045);
          const a = (i / drops.length) * Math.PI * 2;
          const far = 0.45 + (i % 4) * 0.24 + f * 0.35;
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(0.3 * (1 - f) + Math.cos(a) * far, 1.75 + Math.sin(Math.min(1, f * 2.2) * Math.PI) * 0.22 - f * f * 1.65, Math.sin(a) * far * 0.8);
          mesh.scale.setScalar(Math.min(1, f * 6));
          mesh.material.opacity = 1 - rise(f, 0.86, 1);
        });
        pools.forEach((mesh, i) => {
          const f = rise(k, 0.44 + i * 0.1, 0.72 + i * 0.1);
          mesh.visible = f > 0 && f < 1;
          mesh.position.y = i * 0.004;
          mesh.scale.setScalar(0.4 + f * 1.05);
          mesh.material.opacity = Math.min(1, f * 6) * (1 - rise(f, 0.55, 1));
        });
        plus.forEach((mesh, i) => {
          const f = rise(k, 0.5 + i * 0.03, 0.8 + i * 0.03);
          const a = (i / plus.length) * Math.PI * 2 + 0.5;
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(Math.cos(a) * 1.05, 0.25 + f * 0.8, Math.sin(a) * 0.8);
          mesh.scale.setScalar(Math.min(1, f * 5));
          mesh.material.opacity = 1 - rise(f, 0.65, 1);
        });
      };
    },
  },

  // Lua de colo: she rocks the moon, lets it go, and it rocks under the most hurt ally like a cradle while the healing comes in waves
  soneca: {
    pose(rig, k) {
      const up = beat(k, 0, 0.14, 0.8, 0.96);
      const rock = beat(k, 0.06, 0.14, 0.24, 0.32);
      const give = beat(k, 0.26, 0.34, 0.46, 0.6);
      const yawn = beat(k, 0.84, 0.89, 0.94, 1);
      rig.body.position.y += 0.16 * up;
      rig.body.rotation.z += Math.sin(k * Math.PI * 14) * 0.12 * rock;
      const [moon] = rig.hands ?? [];
      if (moon) {
        // The pillow itself is away while its light follows the ally
        const away = rise(k, 0.28, 0.33) * (1 - rise(k, 0.86, 0.93));
        moon.rotation.z += Math.sin(k * Math.PI * 14) * 0.35 * rock;
        moon.scale.multiplyScalar(Math.max(0.001, 1 - away));
      }
      rig.arms?.forEach((arm, i) => {
        arm.rotation.x -= 0.7 * give + 0.5 * yawn;
        arm.rotation.z += (i ? 1 : -1) * (0.35 * give + 0.8 * yawn);
      });
      rig.tails?.forEach((fringe) => (fringe.rotation.x += 0.2 * up + Math.sin(k * 26) * 0.08 * up));
      if (rig.head) {
        rig.head.scale.y *= 1 + 0.06 * Math.sin(k * 26) * up + 0.08 * yawn;
        rig.head.rotation.x += 0.12 * rock - 0.2 * yawn;
      }
    },
    build(stage) {
      const { x, z } = stage.reach;
      const [INK, GOLD, PALE, LILAC, VIOLET] = ['#1c0c4a', '#ffd826', '#fff6a8', '#e2d0ff', '#9a6cff'];
      const crescent = (s: Sketch, grow: number, z: number, tone: string, from = 0, to = 14): void => {
        // Thick in the middle, two round tips, open to the upper left
        const at = (i: number, out: number): Point => {
          const f = i / 14;
          const a = -2.5 + 3.2 * f;
          const w = 0.03 + 0.125 * Math.sin(Math.PI * f) + grow;
          const r = 0.25 + (out ? w : -w);
          return [Math.cos(a) * r, Math.sin(a) * r, z];
        };
        for (let i = from; i < to; i++) s.leaf(at(i, 0), at(i, 1), at(i + 1, 1), tone).leaf(at(i, 0), at(i + 1, 1), at(i + 1, 0), tone);
      };
      const body = new Sketch();
      crescent(body, 0.03, 0, INK);
      crescent(body, 0, 0.004, GOLD);
      crescent(body, -0.06, 0.008, PALE, 5, 11);
      const moon = stage.add(body, undefined, 5);
      const halo = stage.add(new Sketch().arc([0, 0, 0], 0, 0.62, 0, Math.PI * 2, 30, PALE, [0.55, 0], false), undefined, 3);
      const waves = [0, 1, 2].map((i) => stage.add(new Sketch().arc([0, FLOOR, 0], 0.32, 0.66, 0, Math.PI * 2, 32, i % 2 ? VIOLET : LILAC, [0, 0.75]).arc([0, FLOOR + 0.002, 0], 0.66, 0.73, 0, Math.PI * 2, 32, PALE, [1, 1]), undefined, -2));
      // Little stars of sleep, four points each
      const stars = Array.from({ length: stage.light ? 4 : 8 }, (_, i) => {
        const s = new Sketch();
        for (const [r, lift, tone] of [[0.125, 0, INK], [0.09, 0.004, i % 2 ? GOLD : LILAC]] as const) for (let j = 0; j < 4; j++) {
          const a = (j * Math.PI) / 2;
          const q = r * 0.36;
          s.leaf([Math.cos(a) * r, Math.sin(a) * r, lift], [Math.cos(a + 0.785) * q, Math.sin(a + 0.785) * q, lift], [0, 0, lift], tone).leaf([Math.cos(a) * r, Math.sin(a) * r, lift], [Math.cos(a - 0.785) * q, Math.sin(a - 0.785) * q, lift], [0, 0, lift], tone);
        }
        return stage.add(s, undefined, 5);
      });
      return (k) => {
        const fly = rise(k, 0.3, 0.44);
        const home = rise(k, 0.8, 0.92);
        const f = fly * (1 - home);
        const here = k > 0.28 && k < 0.92;
        const sway = Math.sin(k * 30) * 0.22 * beat(k, 0.42, 0.48, 0.74, 0.82);
        moon.visible = halo.visible = here;
        moon.position.set(lerp(0.24, x, f) + sway * 0.4, lerp(0.6, 0.9, f) + Math.sin(f * Math.PI) * 0.35, lerp(0.4, z + 0.6, f));
        moon.rotation.z = sway - 0.67 * f;
        moon.scale.setScalar(1 + 0.45 * f);
        halo.position.copy(moon.position);
        halo.position.z -= 0.05;
        halo.scale.setScalar(0.6 + f * 0.7 + Math.sin(k * 40) * 0.06);
        halo.material.opacity = f;
        waves.forEach((mesh, i) => {
          const g = rise(k, 0.42 + i * 0.12, 0.64 + i * 0.12);
          mesh.visible = g > 0 && g < 1;
          mesh.position.set(x, i * 0.004, z);
          mesh.scale.setScalar(0.45 + g * 0.8);
          mesh.material.opacity = Math.min(1, g * 6) * (1 - rise(g, 0.55, 1));
        });
        stars.forEach((mesh, i) => {
          const g = rise(k, 0.42 + i * 0.035, 0.68 + i * 0.035);
          const a = i * 2.4 + g * 2;
          mesh.visible = g > 0 && g < 1;
          mesh.position.set(x + Math.cos(a) * 0.45, 0.3 + g * 1.15, z + 0.35 + Math.sin(a) * 0.15);
          mesh.rotation.z = g * 2 + i;
          mesh.scale.setScalar(Math.min(1, g * 5) * (0.8 + (i % 3) * 0.2));
          mesh.material.opacity = 1 - rise(g, 0.65, 1);
        });
      };
    },
  },

  // Lua de Ninar: she breathes six nightmares in through the trunk, and breathes out sleep for everyone
  mochi: {
    pose(rig, k) {
      const breath = beat(k, 0.04, 0.3, 0.42, 0.52);
      const out = beat(k, 0.46, 0.58, 0.78, 0.98);
      rockCradle(rig, breath * 0.22 - out * 0.16 + Math.sin(rise(k, 0.5, 1) * Math.PI * 3) * 0.1 * out);
      rig.body.scale.multiplyScalar(1 + breath * 0.05);
      rig.bubble?.scale.multiplyScalar(Math.max(0.001, 1 - rise(k, 0.04, 0.16) + pop(k, 0.48, 0.66) * (1 + out * 1.1)));
      rig.tails?.forEach((tail) => (tail.rotation.z += breath * 0.45 - out * 0.35));
      if (rig.head) rig.head.rotation.x += out * 0.08 - breath * 0.2;
      rig.ears?.forEach((ear, i) => (ear.rotation.z += (i === 0 ? 1 : -1) * (breath * 0.3 - out * 0.12)));
    },
    build(stage) {
      const INK = '#2a1758';
      const GOLD = '#ffc61c';
      const TRUNK: Point = [-0.53, 0.62, 0.22];
      // Six dark wisps with a pale rim, each with its tail behind, drawn towards the trunk along a spiral
      const wisp = (s: Sketch, i: number, k: number): void => {
        const go = rise(k, 0.06 + i * 0.03, 0.34 + i * 0.03);
        const at = (g: number): Point => {
          const [a, r] = [turn(i, 6) + 0.4 + g * 2.6, (1 - g) * 1.15];
          return [TRUNK[0] + Math.cos(a) * r + (1 - g) * 0.5, TRUNK[1] + Math.sin(a) * r * 0.62 + (1 - g) * 0.25, TRUNK[2] + 0.12];
        };
        const size = 0.115 * (1 - go * 0.6);
        const trail = Array.from({ length: 6 }, (_, j) => at(Math.max(0, go - (5 - j) * 0.05)));
        s.ribbon(trail, (f) => size * 0.75 * f, [0.5, 0.87, 0], '#8f5cf0', (f) => f * 0.8);
        const [x, y, z] = at(go);
        s.arc([x, y, z + 0.004], 0, size * 1.22, 0, Math.PI * 2, 12, '#d9c2ff', [1, 1], false).arc([x, y, z + 0.008], 0, size, 0, Math.PI * 2, 12, '#4a2a92', [1, 1], false);
        for (const side of [-1, 1]) s.arc([x + side * size * 0.36, y + size * 0.1, z + 0.012], 0, size * 0.17, 0, Math.PI * 2, 6, '#ffffff', [1, 1], false);
      };
      const nightmares = (k: number): Sketch => {
        const s = new Sketch();
        for (let i = 0; i < 6; i++) wisp(s, i, k);
        return s;
      };
      const dark = stage.add(nightmares(0), undefined, 3);
      // Sleep itself: three letters that grow as they rise
      const letter = (size: number): Sketch => {
        const s = new Sketch();
        const [w, h, t] = [size * 0.42, size * 0.5, size * 0.13];
        for (const [grow, z, color] of stage.light ? ([[0, 0.01, '#fff3cf']] as const) : ([[size * 0.09, 0, INK], [0, 0.01, '#fff3cf']] as const)) {
          s.ribbon([[-w - grow, h, z], [w + grow, h, z]], () => t + grow, [0, 1, 0], color, () => 1);
          s.ribbon([[w - t * 0.4, h, z], [-w + t * 0.4, -h, z]], () => t * 1.25 + grow, [0.9, -0.42, 0], color, () => 1);
          s.ribbon([[-w - grow, -h, z], [w + grow, -h, z]], () => t + grow, [0, 1, 0], color, () => 1);
        }
        return s;
      };
      const letters = [0.24, 0.32, 0.42].map((size, i) => stage.add(letter(size), undefined, 4 + i));
      // A crescent on the floor inside a ring of small stars, spreading like a blanket
      const night = new Sketch().arc([0, FLOOR, 0], 0.3, 1.08, 0, Math.PI * 2, 36, '#8f6cf0', [0, 0.55]).arc([0, FLOOR, 0], 1.08, 1.14, 0, Math.PI * 2, 36, GOLD, [1, 1]);
      if (!stage.light)
        for (let i = 0; i < 10; i++) {
          const [cx, cz] = [Math.cos(turn(i, 10)) * 0.9, Math.sin(turn(i, 10)) * 0.9];
          const tip = (n: number): Point => [cx + Math.cos((n * Math.PI) / 5) * (n % 2 ? 0.035 : 0.085), FLOOR, cz - Math.sin((n * Math.PI) / 5) * (n % 2 ? 0.035 : 0.085)];
          for (let n = 0; n < 10; n++) night.tri([cx, FLOOR, cz], tip(n), tip(n + 1), '#ffe9a3');
        }
      const blanket = stage.add(night, undefined, -2);
      return (k) => {
        nightmares(k).reshape(dark.geometry);
        dark.material.opacity = beat(k, 0.04, 0.1, 0.44, 0.52);
        dark.visible = k < 0.53;
        letters.forEach((one, i) => {
          const from = 0.5 + i * 0.07;
          const up = rise(k, from, from + 0.4);
          one.visible = k > from;
          one.position.set(-0.68 + i * 0.14 + Math.sin(up * 5 + i) * 0.07 - up * 0.12, 0.95 + i * 0.2 + up * (0.28 + i * 0.16), 0.36);
          one.rotation.z = Math.sin(up * 4 + i) * 0.16;
          one.scale.setScalar(Math.max(0.001, pop(k, from, from + 0.12)));
          one.material.opacity = beat(k, from, from + 0.05, 0.84, 0.98);
        });
        const open = rise(k, 0.46, 0.74);
        blanket.visible = k > 0.44;
        blanket.scale.setScalar(0.3 + open * 0.95);
        blanket.rotation.y = open * 0.7;
        blanket.material.opacity = beat(k, 0.45, 0.54, 0.78, 0.97);
      };
    },
  },

  // Postura da Forquilha: two great wing cases close behind him and call every blow, then the horn throws it all back
  rokuro: {
    pose(rig, k) {
      const brace = beat(k, 0.04, 0.2, 0.5, 0.58);
      const toss = beat(k, 0.56, 0.64, 0.76, 0.96);
      rig.body.rotation.y = brace * 0.22;
      rig.body.rotation.x += brace * 0.03 - toss * 0.16;
      rig.body.position.y += hop01(k, 0.54, 0.7) * 0.16;
      rig.body.scale.y *= 1 - brace * 0.09 - beat(k, 0.68, 0.71, 0.73, 0.82) * 0.07;
      rig.body.scale.x *= 1 + brace * 0.05;
      rig.arms?.forEach((arm, i) => (arm.rotation.z += (i === 0 ? -1 : 1) * (brace * 0.34 + toss * 0.95)));
      if (rig.head) rig.head.rotation.x -= brace * 0.06 + toss * 0.26;
    },
    build(stage) {
      const INK = '#201633';
      const GOLD = '#ffcc12';
      const HIGH = 2.05;
      // Half of the shell, from the middle seam outwards: ink, gold rim, night-blue lacquer and its gleam
      const half = (side: number): Sketch => {
        const s = new Sketch();
        const wide = (f: number, inset: number): number => 1.02 * Math.sqrt(Math.max(0, 1 - (2 * f - 0.92) ** 2 / 1.18)) - inset;
        const wall = (from: number, inset: number, low: number, z: number, color: string, alpha: number): void => {
          for (let i = 0; i < 12; i++) {
            const [f0, f1] = [low + (i / 12) * (1 - low * 2), low + ((i + 1) / 12) * (1 - low * 2)];
            const [w0, w1] = [f0, f1].map((f) => side * Math.max(from, wide(f, inset)));
            const [a, b, c, d]: Point[] = [[side * from, f0 * HIGH, z], [w0, f0 * HIGH, z], [w1, f1 * HIGH, z], [side * from, f1 * HIGH, z]];
            s.leaf(a, b, c, color, alpha).leaf(a, c, d, color, alpha);
          }
        };
        if (!stage.light) wall(0, -0.045, 0, 0, INK, 0.95);
        wall(0.012, 0, 0.02, 0.006, GOLD, 1);
        wall(0.05, 0.1, 0.07, 0.012, '#352b78', 1);
        s.leaf([side * 0.2, 1.62, 0.018], [side * 0.46, 1.5, 0.018], [side * 0.3, 1.02, 0.018], '#8f7cf0', 0.8);
        return s;
      };
      const shell = [-1, 1].map((side) => stage.add(half(side), undefined, 1));
      // On the floor, ruby arrows run in from every side: strike here
      const ground = new Sketch().arc([0, FLOOR, 0], 0.62, 1.06, 0, Math.PI * 2, 36, GOLD, [0, 0.6]).arc([0, FLOOR, 0], 1.06, 1.13, 0, Math.PI * 2, 36, '#fff3b0', [1, 1]);
      const floor = stage.add(ground, undefined, -2);
      const arrows = (r: number): Sketch => {
        const s = new Sketch();
        for (let i = 0; i < 8; i++) {
          const a = turn(i + 0.5, 8);
          const spot = (out: number, across: number): Point => [Math.cos(a) * out - Math.sin(a) * across, FLOOR + 0.004, Math.sin(a) * out + Math.cos(a) * across];
          s.leaf(spot(r, 0), spot(r + 0.24, 0.13), spot(r + 0.15, 0), '#e62a38').leaf(spot(r, 0), spot(r + 0.15, 0), spot(r + 0.24, -0.13), '#ff5a5f');
        }
        return s;
      };
      const taunt = stage.add(arrows(1.5), undefined, -1);
      // The charge jumps between the tips of the fork and leaves towards the rift
      const fork = lightning(new Sketch(), [[-0.44, 1.86, 0], [-0.24, 1.7, 0], [-0.08, 1.86, 0], [0.1, 1.68, 0], [0.26, 1.82, 0], [0.44, 1.86, 0]], 0.05, [0, 1, 0]);
      const spark = stage.add(fork, undefined, 4);
      const ray = new Sketch();
      for (const across of [[1, 0, 0], [0, 1, 0]] as const) lightning(ray, [[0, 1.75, -0.2], [0.13, 1.66, -0.75], [-0.1, 1.6, -1.2], [0.12, 1.5, -1.75], [0, 1.4, -2.6]], 0.12, across);
      const bolt = stage.add(ray, undefined, 3);
      const burst = stage.add(star(star(new Sketch(), [0, 0, 0], 0.6, 0.16, 8, GOLD, 0.95, (i) => (i % 2 ? 0.6 : 1)), [0, 0, 0.01], 0.36, 0.12, 8, '#fffde0', 1), undefined, 5);
      return (k) => {
        const shut = pop(k, 0.06, 0.24);
        const apart = rise(k, 0.56, 0.72);
        shell.forEach((one, i) => {
          one.position.set((i ? 1 : -1) * apart * 0.32, 0, -0.5 - apart * 0.1);
          one.scale.setScalar(Math.max(0.001, 0.4 + shut * 0.6));
          one.rotation.z = (i ? -1 : 1) * ((1 - Math.min(1, shut)) * 0.5 + apart * 0.42);
          one.material.opacity = beat(k, 0.05, 0.12, 0.64, 0.84) * 0.88;
        });
        const pull = rise(k, 0.1, 0.52);
        arrows(1.5 - ((pull * 2) % 1) * 0.72).reshape(taunt.geometry);
        taunt.material.opacity = beat(k, 0.08, 0.16, 0.48, 0.58) * (0.45 + 0.55 * Math.sin(((pull * 2) % 1) * Math.PI));
        floor.scale.setScalar(0.45 + pop(k, 0.05, 0.24) * 0.6 + apart * 0.25);
        floor.material.opacity = beat(k, 0.06, 0.16, 0.72, 0.96);
        spark.visible = k > 0.44 && k < 0.66;
        spark.scale.y = 1 + Math.sin(k * 90) * 0.05;
        spark.material.opacity = beat(k, 0.44, 0.48, 0.6, 0.66);
        bolt.visible = k > 0.58;
        bolt.material.opacity = beat(k, 0.58, 0.61, 0.68, 0.84);
        const bloom = pop(k, 0.56, 0.68);
        burst.visible = k > 0.55;
        burst.position.set(0, 1.74, -0.12);
        burst.scale.setScalar(Math.max(0.001, bloom * (1 - rise(k, 0.7, 0.88) * 0.8)));
        burst.material.opacity = beat(k, 0.55, 0.58, 0.72, 0.88);
      };
    },
  },

  // Tônico Vulcânico: shakes the flask until the cork flies, the tonic rains on the group and the rest erupts at the rift
  salamira: {
    pose(rig, k) {
      const shake = beat(k, 0.03, 0.1, 0.26, 0.34);
      const lift = beat(k, 0.3, 0.42, 0.72, 0.94);
      rig.body.rotation.z += Math.sin(k * 80) * 0.075 * shake;
      rig.body.rotation.x += beat(k, 0.03, 0.12, 0.26, 0.36) * 0.1 - lift * 0.1;
      rig.body.position.y += hop01(k, 0.32, 0.52) * 0.26;
      rig.body.scale.y *= 1 - shake * 0.05 - beat(k, 0.5, 0.54, 0.56, 0.66) * 0.12;
      rig.arms?.forEach((arm) => (arm.rotation.x -= shake * 0.1 + lift * 0.5));
      rig.tails?.forEach((tail) => (tail.rotation.z += Math.sin(k * 26) * 0.14 * (shake + lift * 0.6)));
      if (rig.head) rig.head.rotation.x -= lift * 0.12;
    },
    build(stage) {
      const FIRE = '#ff7d1a';
      const HOT = '#ffdf38';
      const PALE = '#fff6c8';
      const LEAF = '#55b527';
      const floor = stage.add(new Sketch().arc([0, FLOOR, 0], 0.5, 1.12, 0, Math.PI * 2, 36, FIRE, [0, 0.62]).arc([0, FLOOR, 0], 1.12, 1.2, 0, Math.PI * 2, 36, HOT, [1, 1]), undefined, -2);
      // The leaf cork spins away
      const cork = stage.add(new Sketch().leaf([0, 0, 0], [0.1, 0.05, 0], [0.2, 0.2, 0], LEAF).leaf([0, 0, 0], [0.2, 0.2, 0], [0.05, 0.12, 0], '#8fdc4a').leaf([0, 0, 0], [-0.05, 0.12, 0], [-0.2, 0.2, 0], '#8fdc4a').leaf([0, 0, 0], [-0.2, 0.2, 0], [-0.1, 0.05, 0], LEAF), undefined, 5);
      // The jet, and five arcs of tonic that come down around her
      const jet = new Sketch();
      for (const across of [[1, 0, 0], [0, 0, 1]] as const) {
        const line: Point[] = Array.from({ length: 9 }, (_, i) => [Math.sin(i * 0.9) * 0.025, i / 8, 0]);
        jet.ribbon(line, (f) => 0.09 + f * 0.07, across, FIRE, () => 0.95).ribbon(line.map(([x, y, z]): Point => [x, y, z + 0.004]), (f) => 0.04 + f * 0.04, across, PALE, () => 1);
      }
      const spout = stage.add(jet, undefined, 2);
      const ENDS = Array.from({ length: 5 }, (_, i): Point => [Math.cos(turn(i, 5) + 0.35) * 1.02, 0, Math.sin(turn(i, 5) + 0.35) * 0.86]);
      // It leaves sideways, so her face stays clear
      const TOP = 1.95;
      const SIDE = -0.78;
      const rain = (f: number): Sketch => {
        const s = new Sketch();
        for (const [x, , z] of ENDS) {
          const at = (q: number): Point => [SIDE + (x - SIDE) * q, TOP + 0.42 * Math.sin(q * Math.PI) * (1 - q * 0.4) - (TOP - 0.05) * q * q, z * q];
          const points = Array.from({ length: 7 }, (_, i) => at(Math.max(0, f - (1 - i / 6) * 0.3)));
          s.ribbon(points, (q) => 0.055 * q, [1, 0, 0], FIRE, (q) => q).ribbon(points.map(([a, b, c]): Point => [a, b, c + 0.004]), (q) => 0.026 * q, [1, 0, 0], PALE, (q) => q);
          const [a, b, c] = at(f);
          s.arc([a, b, c + 0.008], 0, 0.075, 0, Math.PI * 2, 10, FIRE, [1, 1], false).arc([a - 0.015, b + 0.015, c + 0.012], 0, 0.038, 0, Math.PI * 2, 8, PALE, [1, 1], false);
        }
        return s;
      };
      const drops = stage.add(rain(0.5), undefined, 3);
      // Where a drop lands, a small leaf-green cross says it heals
      const cure = new Sketch();
      for (const [x, , z] of ENDS) for (const [grow, up, color] of [[0.022, 0, '#ffffff'], [0, 0.004, '#5fd63a']] as const)
        for (const [w, h] of [[0.036 + grow, 0.11 + grow], [0.11 + grow, 0.036 + grow]]) cure.leaf([x - w, 0.2 - h, z + up], [x + w, 0.2 - h, z + up], [x + w, 0.2 + h, z + up], color).leaf([x - w, 0.2 - h, z + up], [x + w, 0.2 + h, z + up], [x - w, 0.2 + h, z + up], color);
      const heal = stage.add(cure, undefined, 4);
      // The eruption at the rift
      const blaze = new Sketch();
      for (const [x, z, w, h, lean] of [[-0.3, -0.12, 0.16, 0.72, -0.1], [0.32, -0.12, 0.17, 0.78, 0.12], [0, -0.06, 0.24, 1.15, 0.05], [-0.52, 0, 0.12, 0.44, -0.1], [0.55, 0, 0.12, 0.46, 0.1], [-0.2, 0.05, 0.13, 0.5, 0.06], [0.2, 0.06, 0.13, 0.46, -0.06]] as const) tongue(blaze, [x, 0, z], w, h, lean);
      const fire = stage.add(blaze, undefined, 1);
      return (k) => {
        floor.scale.setScalar(0.5 + pop(k, 0.48, 0.64) * 0.55);
        floor.material.opacity = beat(k, 0.04, 0.14, 0.76, 0.98) * (0.45 + 0.55 * rise(k, 0.46, 0.56));
        const fly = rise(k, 0.3, 0.72);
        cork.visible = k > 0.3;
        cork.position.set(-0.24 - fly * 0.8, 1.2 + Math.sin(fly * Math.PI * 0.75) * 1.05, 0.34);
        cork.rotation.z = fly * 9;
        cork.scale.setScalar(0.9 + fly * 0.5);
        cork.material.opacity = beat(k, 0.3, 0.32, 0.6, 0.74);
        spout.visible = k > 0.31 && k < 0.66;
        spout.position.set(-0.2, 1.12, 0.32);
        spout.rotation.z = 0.62;
        spout.scale.set(1 - rise(k, 0.54, 0.66) * 0.8, Math.max(0.001, rise(k, 0.31, 0.44) * 1.05), 1);
        spout.material.opacity = beat(k, 0.31, 0.34, 0.54, 0.66);
        const down = rise(k, 0.4, 0.66);
        drops.visible = k > 0.4 && k < 0.7;
        rain(down).reshape(drops.geometry);
        drops.material.opacity = beat(k, 0.4, 0.44, 0.65, 0.7);
        const well = pop(k, 0.62, 0.74);
        heal.visible = k > 0.62;
        heal.position.y = rise(k, 0.62, 0.98) * 0.42;
        heal.scale.setScalar(Math.max(0.001, 0.7 + well * 0.3));
        heal.material.opacity = beat(k, 0.62, 0.67, 0.84, 0.98);
        const burn = pop(k, 0.5, 0.64) * (1 - rise(k, 0.8, 0.98));
        fire.visible = k > 0.5;
        fire.position.set(0, FLOOR, -1.75);
        fire.scale.set(1.05 + Math.sin(k * 60) * 0.03, Math.max(0.001, burn * (1.15 + Math.sin(k * 75) * 0.07)), 1);
        fire.material.opacity = beat(k, 0.5, 0.54, 0.84, 0.98);
      };
    },
  },

  // Roda de Brasas: he spins like at the festival, the lantern leads three embers round him, and each flies off on its own
  kuro: {
    pose(rig, k) {
      const crouch = beat(k, 0, 0.07, 0.1, 0.17);
      const whirl = beat(k, 0.1, 0.2, 0.4, 0.54);
      rig.body.rotation.y += rise(k, 0.1, 0.5) * Math.PI * 4;
      rig.body.position.y += hop01(k, 0.1, 0.5) * 0.2;
      rig.body.scale.y *= 1 - crouch * 0.14 - beat(k, 0.49, 0.52, 0.53, 0.6) * 0.08;
      // The lantern swings out with the turn
      rig.tails?.forEach((tail) => (tail.rotation.z -= whirl * 0.3));
      if (rig.pendant) rig.pendant.rotation.z += whirl * 0.75;
      rig.arms?.forEach((arm, i) => (arm.rotation.z += (i ? 1 : -1) * whirl * 0.9));
      // One throw for each ember: left, right and both
      EMBERS_GO.forEach((go, n) => {
        const cast = beat(k, go - 0.05, go, go + 0.02, go + 0.08);
        rig.body.rotation.x -= cast * 0.16;
        rig.body.rotation.z += (n === 2 ? 0 : n ? -1 : 1) * cast * 0.1;
        rig.arms?.forEach((arm, i) => (n === 2 || n === i) && (arm.rotation.z += (i ? 1 : -1) * cast * 1.5));
      });
      if (rig.head) rig.head.rotation.x -= beat(k, 0.72, 0.8, 0.9, 1) * 0.14;
    },
    build(stage) {
      const DEEP = '#d8371c';
      const RED = '#ff7d1a';
      const HOT = '#ffdf38';
      const ENDS = [[-0.62, 0.3, -1.6], [0.62, 0.3, -1.6], [0, 0.34, -1.95]] as const;
      const FLY = 0.15;
      // The three commas of a festival drum, turning on the floor
      const crest = new Sketch().arc([0, FLOOR, 0], 0.4, 1.06, 0, Math.PI * 2, 36, RED, [0, 0.55]).arc([0, FLOOR, 0], 1.06, 1.14, 0, Math.PI * 2, 36, HOT, [1, 1]);
      for (let c = 0; c < 3; c++) {
        const from = turn(c, 3);
        crest.arc([Math.cos(from) * 0.6, FLOOR + 0.004, -Math.sin(from) * 0.6], 0, 0.2, 0, Math.PI * 2, 16, HOT, [1, 1]);
        for (let i = 0; i < 9; i++) {
          const w = 0.19 * (1 - i / 9);
          crest.arc([0, FLOOR + 0.004, 0], 0.6 + i * 0.03 - w, 0.6 + i * 0.03 + w * 0.6, from + i * 0.16, from + (i + 1) * 0.16, 1, HOT, [1, 1]);
        }
      }
      const drum = stage.add(crest, undefined, -2);
      const spot = (i: number, k: number): Point => {
        const orbit = (q: number): Point => {
          const a = turn(i, 3) + 0.6 - rise(q, 0.08, 0.66) * Math.PI * 4.6;
          const r = 0.35 + 0.67 * rise(q, 0.08, 0.26);
          return [Math.cos(a) * r, 0.6 + Math.sin(a * 2 + i) * 0.06, Math.sin(a) * r * 0.86];
        };
        const go = EMBERS_GO[i];
        if (k <= go) return orbit(k);
        const f = THREE.MathUtils.clamp((k - go) / FLY, 0, 1);
        const [x, y, z] = orbit(go);
        const [tx, ty, tz] = ENDS[i];
        return [lerp(x, tx, f), lerp(y, ty, f) + Math.sin(f * Math.PI) * 0.75, lerp(z, tz, f)];
      };
      const ember = (i: number, k: number): Sketch => {
        const s = new Sketch();
        const trail = Array.from({ length: 10 }, (_, n) => spot(i, Math.max(0.05, k - (1 - n / 9) * 0.085)));
        s.ribbon(trail, (f) => 0.15 * f, [0, 1, 0], DEEP, (f) => f * 0.85).ribbon(trail.map(([x, y, z]): Point => [x, y, z + 0.004]), (f) => 0.09 * f, [0, 1, 0], RED, (f) => f).ribbon(trail.map(([x, y, z]): Point => [x, y, z + 0.008]), (f) => 0.04 * f, [0, 1, 0], HOT, (f) => f);
        const [x, y, z] = trail[9];
        for (const [r, up, color] of [[0.17, 0.02, DEEP], [0.135, 0.026, RED], [0.08, 0.032, HOT]] as const) {
          s.arc([x, y, z + up], 0, r, 0, Math.PI * 2, 12, color, [1, 1], false);
          s.leaf([x - r * 0.93, y + r * 0.36, z + up], [x + r * 0.93, y + r * 0.36, z + up], [x + r * 0.35, y + r * 2.1, z + up], color);
        }
        return s;
      };
      const embers = EMBERS_GO.map((_, i) => stage.add(ember(i, 0.3), undefined, 3 + i));
      const blazes = ENDS.map(([x, , z], i) => {
        const s = new Sketch();
        for (const [dx, w, h, lean] of [[-0.2, 0.12, 0.5, -0.1], [0.2, 0.12, 0.54, 0.1], [0, 0.17, 0.95, i % 2 ? -0.05 : 0.05]] as const) tongue(s, [dx, 0, dx ? 0 : 0.02], w, h, lean);
        const mesh = stage.add(s, undefined, 1 - i * 0.1);
        mesh.position.set(x, FLOOR, z);
        return mesh;
      });
      return (k) => {
        drum.rotation.y = rise(k, 0.06, 0.7) * Math.PI * 1.6;
        drum.scale.setScalar(0.35 + pop(k, 0.05, 0.24) * 0.65);
        drum.material.opacity = beat(k, 0.04, 0.12, 0.7, 0.92);
        embers.forEach((mesh, i) => {
          const hit = EMBERS_GO[i] + FLY;
          mesh.visible = k > 0.07 && k < hit + 0.02;
          if (mesh.visible) ember(i, k).reshape(mesh.geometry);
          mesh.material.opacity = beat(k, 0.07, 0.13, hit, hit + 0.02);
          const blaze = blazes[i];
          const burn = pop(k, hit - 0.01, hit + 0.08) * (1 - rise(k, 0.86, 0.99));
          blaze.visible = k > hit - 0.01;
          blaze.scale.set(1.1 + Math.sin(k * 60 + i) * 0.03, Math.max(0.001, burn * (1.1 + Math.sin(k * 75 + i * 2) * 0.08)), 1);
          blaze.material.opacity = beat(k, hit - 0.01, hit + 0.02, 0.86, 0.99);
        });
      };
    },
  },

  // Sinal de Volta: the lights blink twice, two fireflies fly out along a trail of light, one to each side, and the group speeds up
  zizi: {
    pose(rig, k) {
      const dip = beat(k, 0, 0.09, 0.14, 0.24);
      const up = beat(k, 0.14, 0.27, 0.84, 1);
      const blink = hop01(k, 0.27, 0.36) + hop01(k, 0.38, 0.47);
      rig.body.position.y += up * 0.2 - dip * 0.05 + blink * 0.05;
      rig.body.rotation.x += dip * 0.12 - up * 0.06;
      const go = beat(k, 0.48, 0.56, 0.64, 0.8);
      rig.body.rotation.y += Math.sin(k * 22) * 0.16 * go;
      // The lantern comes up in front with each blink
      rig.arms?.forEach((arm) => (arm.rotation.x -= 0.4 * up + 0.45 * blink));
      rig.ears?.forEach((tip) => (tip.rotation.x += 0.22 * dip - 0.2 * blink - 0.16 * go));
      if (rig.head) rig.head.rotation.x -= 0.12 * up;
      const flap = (0.18 + Math.sin(k * 150) * 0.24) * up;
      if (rig.leftWing) rig.leftWing.rotation.y += flap;
      if (rig.rightWing) rig.rightWing.rotation.y -= flap;
    },
    build(stage) {
      const LIGHT = '#ffe01e';
      const PALE = '#fff9b8';
      const DEEP = '#f59f0c';
      const SIDES = [-1, 1] as const;
      // The two antenna lights and the lantern: a disc of glow and short rays
      const signal = new Sketch();
      for (const [x, y, z, r] of [[-0.48, 1.72, 0.36, 0.3], [0.48, 1.72, 0.36, 0.3], [0, 0.8, 0.64, 0.34]] as const) {
        signal.arc([x, y, z], 0.1, r, 0, Math.PI * 2, 24, '#ffc21a', [1, 0], false).arc([x, y, z + 0.004], 0.05, r * 0.62, 0, Math.PI * 2, 24, PALE, [1, 0.2], false);
        for (let i = 0; i < 8; i++) {
          const g = (i / 8) * Math.PI * 2 + 0.39;
          const [c, s] = [Math.cos(g), Math.sin(g)];
          signal.leaf([x + c * r * 0.78 - s * 0.034, y + s * r * 0.78 + c * 0.034, z], [x + c * r * 0.78 + s * 0.034, y + s * r * 0.78 - c * 0.034, z], [x + c * r * 1.4, y + s * r * 1.4, z], DEEP);
        }
      }
      const glow = stage.add(signal, undefined, 6);
      const way = (side: number): THREE.CatmullRomCurve3 => new THREE.CatmullRomCurve3([[0.48, 1.7, 0.3], [0.8, 2.04, 0.2], [1.14, 1.68, 0.1], [1.02, 1.08, 0.1], [0.7, 0.98, 0.3], [0.72, 0.6, 0.35], [0.9, 0.3, 0.2]].map(([x, y, z]) => new THREE.Vector3(x * side, y, z)));
      const STEPS = 30;
      const ways = SIDES.map(way);
      const trails = ways.map((curve) => {
        const points = curve.getPoints(STEPS).map((p): Point => [p.x, p.y, p.z]);
        const low = points.map(([x, y, z]): Point => [x, y, z - 0.004]);
        return [stage.add(new Sketch().ribbon(low, (f) => 0.034 + f * 0.034, [0.7, 0.7, 0], DEEP, () => 0.9), undefined, 2), stage.add(new Sketch().ribbon(points, (f) => 0.018 + f * 0.022, [0.7, 0.7, 0], LIGHT, () => 1), undefined, 3)];
      });
      const bug = new Sketch().arc([0, 0, 0], 0.05, 0.2, 0, Math.PI * 2, 18, LIGHT, [0.7, 0], false).arc([0, 0, 0.004], 0, 0.085, 0, Math.PI * 2, 16, stage.light ? DEEP : '#33284f', [1, 1], false).arc([0, 0, 0.008], 0, 0.066, 0, Math.PI * 2, 16, LIGHT, [1, 1], false).arc([-0.018, 0.02, 0.012], 0, 0.024, 0, Math.PI * 2, 10, '#ffffff', [1, 1], false);
      const bugs = SIDES.map((_, i) => stage.add(bug, undefined, 7 + i * 0.1));
      // Where they arrive: a ring on the floor and a cross of healing
      const landing = SIDES.map((side) => {
        const mesh = stage.add(new Sketch().arc([0, 0, 0], 0.08, 0.36, 0, Math.PI * 2, 24, LIGHT, [0.15, 0.7]).arc([0, 0.002, 0], 0.36, 0.41, 0, Math.PI * 2, 24, PALE, [1, 1]), undefined, -2);
        mesh.position.set(side * 0.9, FLOOR, 0.2);
        return mesh;
      });
      const plus = new Sketch();
      for (const [grow, z, color] of [[0.024, 0, stage.light ? '' : '#6a4200'], [0, 0.004, LIGHT]] as const) {
        if (color) for (const [w, h] of [[0.045, 0.13], [0.13, 0.045]] as const) plus.leaf([-w - grow, -h - grow, z], [w + grow, -h - grow, z], [w + grow, h + grow, z], color).leaf([-w - grow, -h - grow, z], [w + grow, h + grow, z], [-w - grow, h + grow, z], color);
      }
      const crosses = SIDES.map((_, i) => stage.add(plus, undefined, 8 + i * 0.1));
      // Speed: swept arcs that run around the group
      const run = new Sketch();
      for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) {
        const [a, b] = [(i / 4 + j / 44) * Math.PI * 2, (i / 4 + (j + 1) / 44) * Math.PI * 2];
        run.arc([0, 0, 0], 1.17 - j * 0.008, 1.17 + 0.012 * j, a, b, 1, j > 4 ? PALE : LIGHT, [0.2 + j * 0.11, 0.2 + j * 0.11]);
      }
      const speed = stage.add(run, undefined, -1.5);
      speed.position.y = FLOOR + 0.01;
      return (k) => {
        const blink = hop01(k, 0.27, 0.36) + hop01(k, 0.38, 0.47);
        glow.visible = blink > 0.01;
        glow.material.opacity = blink;
        const f = rise(k, 0.47, 0.72);
        const last = 1 - rise(k, 0.76, 0.92);
        const count = Math.round(f * STEPS) * 12;
        SIDES.forEach((side, i) => {
          for (const band of trails[i]) {
            band.visible = f > 0 && last > 0;
            band.geometry.setDrawRange(0, count);
            band.material.opacity = last;
          }
          const at = ways[i].getPoint(f);
          bugs[i].visible = k > 0.42 && k < 0.78;
          bugs[i].position.set(at.x, at.y, at.z + 0.03);
          bugs[i].scale.setScalar(Math.max(0.001, pop(k, 0.42, 0.5) * (1 - rise(k, 0.72, 0.78))));
          landing[i].visible = crosses[i].visible = k > 0.7;
          landing[i].scale.setScalar(0.35 + rise(k, 0.7, 0.86) * 0.85);
          landing[i].material.opacity = 1 - rise(k, 0.84, 0.99);
          crosses[i].position.set(side * 0.9, 0.35 + rise(k, 0.7, 0.98) * 0.45, 0.25);
          crosses[i].scale.setScalar(pop(k, 0.7, 0.8));
          crosses[i].material.opacity = 1 - rise(k, 0.88, 0.99);
        });
        speed.visible = k > 0.68;
        speed.rotation.y = rise(k, 0.68, 1) * 2.6;
        speed.scale.setScalar(0.8 + rise(k, 0.68, 0.84) * 0.25);
        speed.material.opacity = beat(k, 0.68, 0.76, 0.88, 1);
      };
    },
  },

  // Garoa de Algodão: she shakes her wool, a cotton cloud rises over the group and three drops fall, one at a time
  nimbus: {
    pose(rig, k) {
      const shake = beat(k, 0.02, 0.07, 0.2, 0.28);
      rig.body.rotation.z += Math.sin(k * 95) * 0.09 * shake;
      rig.body.scale.x *= 1 + 0.07 * shake;
      rig.body.position.y += hop01(k, 0.22, 0.38) * 0.24;
      const count = DROPS.reduce((sum, at) => sum + hop01(k, at + 0.12, at + 0.24), 0);
      rig.body.position.y += count * 0.09;
      rig.legs?.forEach((leg, i) => (leg.rotation.x += (i < 2 ? -0.5 : 0.5) * hop01(k, 0.22, 0.38)));
      const up = beat(k, 0.26, 0.36, 0.86, 1);
      if (rig.head) {
        rig.head.rotation.x -= up * 0.2;
        rig.head.rotation.z += Math.sin(k * 14) * 0.09 * up;
      }
      rig.ears?.forEach((ear, i) => (ear.rotation.z += (i ? 1 : -1) * (0.35 * shake + 0.3 * count)));
      rig.tails?.forEach((bell) => (bell.rotation.z += Math.sin(k * 60) * (0.5 * shake + 0.25 * up)));
    },
    build(stage) {
      const INKED = stage.light ? '' : '#0b5a45';
      const MINT = '#8ff0bd';
      const PALE = '#f2fff7';
      const cloud = stage.add(cloudlet(new Sketch(), [0, 0, 0], 0.86, [[-0.86, -0.02, 0.26], [0.86, -0.02, 0.26], [-0.48, 0.12, 0.36], [0.5, 0.1, 0.35], [0, 0.2, 0.44], [-0.2, -0.08, 0.26], [0.24, -0.08, 0.26]], [INKED, MINT, PALE]), undefined, 2);
      const SPOTS = [[-0.62, 0.28], [0.62, 0.28], [0, 0.62]] as const;
      const drops = SPOTS.map((_, i) => {
        const s = new Sketch();
        for (const [r, lift, color] of [[INKED ? 0.145 : 0, 0, INKED], [0.118, 0.004, '#4fdcc0']] as const) if (r) s.leaf([-r * 0.93, r * 0.36, lift], [r * 0.93, r * 0.36, lift], [0, r * 2.5, lift], color).arc([0, 0, lift], 0, r, 0, Math.PI * 2, 14, color, [1, 1], false);
        s.arc([-0.035, 0.01, 0.008], 0, 0.045, 0, Math.PI * 2, 8, PALE, [1, 1], false);
        return stage.add(s, undefined, 3 + i * 0.1);
      });
      // Where each drop lands: a ripple, and a ring of cotton that jumps up
      const ripple = new Sketch().arc([0, 0, 0], 0.1, 0.42, 0, Math.PI * 2, 24, MINT, [0.1, 0.75]).arc([0, 0.002, 0], 0.42, 0.48, 0, Math.PI * 2, 24, PALE, [1, 1]);
      const ripples = SPOTS.map(([x, z]) => {
        const mesh = stage.add(ripple, undefined, -2);
        mesh.position.set(x, FLOOR, z);
        return mesh;
      });
      const burst = new Sketch();
      for (let i = 0; i < 5; i++) { const g = Math.PI * (0.1 + i * 0.2); cloudlet(burst, [Math.cos(g) * 0.34, Math.sin(g) * 0.3, i * 0.012], 0.1 + (i % 2) * 0.03, [[-0.4, 0, 0.5], [0.4, 0, 0.5], [0, 0.3, 0.6]], ['', MINT, PALE]); }
      const bursts = SPOTS.map(([x, z], i) => {
        const mesh = stage.add(burst, undefined, 5 + i * 0.1);
        mesh.position.set(x, 0.05, z);
        return mesh;
      });
      return (k) => {
        const grown = pop(k, 0.22, 0.4);
        cloud.visible = k > 0.22;
        cloud.position.set(Math.sin(k * 9) * 0.05, 0.9 + rise(k, 0.22, 0.42) * 1.02, 0.05);
        // Squeezed a little by every drop it lets go
        const squeeze = DROPS.reduce((sum, at) => sum + hop01(k, at - 0.05, at + 0.07), 0);
        cloud.scale.set(Math.max(0.001, grown * (1 + squeeze * 0.06)), Math.max(0.001, grown * (1 - squeeze * 0.14)), 1);
        cloud.material.opacity = beat(k, 0.22, 0.27, 0.86, 0.99);
        drops.forEach((drop, i) => {
          const [x, z] = SPOTS[i];
          const at = DROPS[i];
          const fall = THREE.MathUtils.clamp((k - at) / 0.13, 0, 1);
          drop.visible = k > at - 0.04 && fall < 1;
          drop.position.set(x, 1.72 - fall * fall * 1.62, z);
          drop.scale.setScalar(pop(k, at - 0.04, at + 0.03));
          ripples[i].visible = bursts[i].visible = fall >= 1;
          ripples[i].scale.setScalar(0.4 + rise(k, at + 0.13, at + 0.3) * 0.75);
          ripples[i].material.opacity = 1 - rise(k, at + 0.2, at + 0.34);
          bursts[i].scale.setScalar(0.4 + rise(k, at + 0.13, at + 0.26) * 0.8);
          bursts[i].position.y = 0.05 + rise(k, at + 0.13, at + 0.3) * 0.16;
          bursts[i].material.opacity = 1 - rise(k, at + 0.19, at + 0.31);
        });
      };
    },
  },

  // Folha de Guarda: he stamps, three great leaves open like a fan over the group, and one turn with his own sends a gust back
  folhito: {
    pose(rig, k) {
      const leap = hop01(k, 0.02, 0.16);
      const brace = beat(k, 0.15, 0.19, 0.5, 0.58);
      rig.body.position.y += leap * 0.16;
      rig.body.scale.y *= 1 - brace * 0.09;
      rig.body.scale.x *= 1 + brace * 0.05;
      // One full turn: the leaf sweeps the air like a fan
      const whirl = beat(k, 0.52, 0.58, 0.72, 0.8);
      rig.body.rotation.y += rise(k, 0.54, 0.76) * Math.PI * 2;
      rig.body.rotation.z -= whirl * 0.1;
      rig.arms?.forEach((arm, i) => {
        arm.rotation.z += i ? -0.12 * brace - 0.3 * whirl : -0.9 * brace - 0.6 * whirl;
        if (i) arm.position.y += leap * 0.1;
      });
      rig.tails?.forEach((tail) => (tail.rotation.y += whirl * 0.35));
      if (rig.head) rig.head.rotation.x += 0.1 * brace - 0.12 * beat(k, 0.8, 0.86, 0.94, 1);
    },
    build(stage) {
      const LIME = '#c8f56a';
      const MINT = '#35d98a';
      const PALE = '#f1ffd9';
      const tones = ['#ffd23c', '#19b862', '#7ef0a0', LIME] as const;
      const BACK = -0.72;
      // The side leaves first, then the tall one in front of them
      const guards = [[-0.5, 0.62, 1.55], [0.5, -0.62, 1.55], [0, 0, 1.95]].map(([x, tilt, high], i) => {
        const mesh = stage.add(broadLeaf(new Sketch(), [0, 0, 0], high, high * 0.36, x ? -x * 0.3 : 0.08, tones, 0.86), undefined, -1 + i * 0.1);
        mesh.position.set(x * 0.5, FLOOR, BACK + i * 0.04);
        mesh.userData.tilt = tilt;
        return mesh;
      });
      const ring = stage.add(new Sketch().arc([0, FLOOR, 0], 0.4, 1.3, 0, Math.PI * 2, 32, MINT, [0, 0.6]).arc([0, FLOOR, 0], 1.3, 1.38, 0, Math.PI * 2, 32, PALE, [1, 1]), undefined, -3);
      // The gust: three crescents, one behind the other, and leaves carried by them
      const gust = (stage.light ? [0, 1] : [0, 1, 2]).map((n) => {
        const s = new Sketch();
        const curve = Array.from({ length: 13 }, (_, i): Point => { const a = -1.2 + (i / 12) * 2.4; return [Math.sin(a) * (1.05 - n * 0.14), 0, -Math.cos(a) * 0.5]; });
        for (const [w, lift, color] of [[0.27, 0, '#0fae6a'], [0.2, 0.006, MINT], [0.1, 0.012, PALE]] as const) s.ribbon(curve.map(([x, y, z]): Point => [x, y + lift, z]), (f) => w * Math.sin(Math.PI * f), [0, 0.75, 0.66], color, () => 0.95);
        return stage.add(s, undefined, 3 + n * 0.1);
      });
      // Three handfuls of leaves, each one a single drawing that spins as it flies
      const FLOCK = [[-0.45, 0.45, 0], [0.4, 0.62, 0.03], [0, 0.95, 0.06]] as const;
      const flock = FLOCK.slice(0, stage.light ? 2 : 3).map((_, n) => {
        const s = new Sketch();
        for (let i = 0; i < 4; i++) {
          const a = i * 1.7 + n;
          const [x, y, z] = [Math.cos(a) * (0.16 + i * 0.07), Math.sin(a) * (0.16 + i * 0.07), (i - 1.5) * 0.09];
          const r = 0.13 + ((i + n) % 3) * 0.035;
          const [c, d] = [Math.cos(a * 2) * r, Math.sin(a * 2) * r];
          s.leaf([x - c, y - d, z], [x - d * 0.45, y + c * 0.45, z], [x + c, y + d, z], i % 2 ? '#19b862' : MINT).leaf([x - c, y - d, z], [x + c, y + d, z], [x + d * 0.45, y - c * 0.45, z], i % 2 ? MINT : LIME);
        }
        return stage.add(s, undefined, 4 + n * 0.1);
      });
      return (k) => {
        guards.forEach((mesh, i) => {
          const from = i === 2 ? 0.14 : 0.2;
          const open = pop(k, from, from + 0.15);
          // They bow towards the enemies as the gust leaves
          const bow = beat(k, 0.58, 0.66, 0.78, 0.9);
          mesh.visible = k > from;
          mesh.scale.set(Math.max(0.001, open), Math.max(0.001, open), 1);
          mesh.rotation.set(-bow * 0.45, 0, mesh.userData.tilt * rise(k, from, from + 0.18) + Math.sin(k * 26 + i) * 0.012);
          mesh.material.opacity = beat(k, from, from + 0.05, 0.66, 0.84);
        });
        ring.scale.setScalar(0.3 + pop(k, 0.13, 0.34) * 0.7);
        ring.material.opacity = beat(k, 0.13, 0.18, 0.7, 0.92);
        gust.forEach((mesh, n) => {
          const go = rise(k, 0.58 + n * 0.05, 0.88 + n * 0.05);
          mesh.visible = go > 0 && go < 1;
          mesh.position.set(0, 0.45 + n * 0.16, -0.35 + go * (FAR - 0.1));
          mesh.scale.setScalar(0.6 + go * 0.55);
          mesh.material.opacity = beat(go, 0, 0.08, 0.86, 1);
        });
        flock.forEach((mesh, i) => {
          const [x, y, late] = FLOCK[i];
          const go = rise(k, 0.57 + late, 0.92 + late);
          mesh.visible = go > 0 && go < 1;
          mesh.position.set(x * (0.6 + go * 0.6), y + Math.sin(go * Math.PI) * 0.22, -0.2 + go * (FAR - 0.25));
          mesh.rotation.set(0, go * 1.2, go * 7 + i);
          mesh.scale.setScalar(0.7 + go * 0.6);
          mesh.material.opacity = beat(go, 0, 0.12, 0.8, 1);
        });
      };
    },
  },

  // Corte de Retorno: he skates a loop out to the enemies and back, strikes on the way in and on the way out, and the ice closes
  pinguito: {
    pose(rig, k) {
      const crouch = beat(k, 0, 0.06, 0.08, 0.15);
      const q = rise(k, 0.1, 0.7);
      const glide = beat(k, 0.1, 0.18, 0.62, 0.72);
      const [x, z] = LOOP(q);
      rig.body.position.x += x;
      rig.body.position.z += z;
      // Faces the way he goes, all along the loop, and leans into it
      rig.body.rotation.y = (rise(k, 0.05, 0.14) - rise(k, 0.68, 0.76)) * Math.PI * 0.5 + q * Math.PI * 2;
      rig.body.rotation.z -= glide * 0.2;
      rig.body.scale.y *= 1 - crouch * 0.13 - beat(k, 0.7, 0.74, 0.76, 0.84) * 0.09;
      const cut = STRIKES.reduce((sum, at) => sum + beat(k, at - 0.07, at, at + 0.02, at + 0.08), 0);
      rig.arms?.forEach((arm, i) => (arm.rotation.z += i ? glide * 0.7 : -glide * 0.35 - cut * 1.1));
      const proud = beat(k, 0.76, 0.83, 0.92, 1);
      if (rig.arms) rig.arms[0].rotation.z -= proud * 1.2;
      if (rig.head) rig.head.rotation.x -= proud * 0.12;
    },
    build(stage) {
      const DEEP = '#1c6fe0';
      const CYAN = '#29cfff';
      const PALE = '#e8fcff';
      const N = 30;
      // The line his skates leave on the floor, drawn as he goes
      const track = (k: number): Sketch => {
        const q = rise(k, 0.1, 0.7);
        const s = new Sketch();
        const line = Array.from({ length: N }, (_, i): Point => { const [x, z] = LOOP((q * i) / (N - 1)); return [x, 0, z]; });
        // Across the way he goes, so the band keeps its width in the curves
        for (const [w, y, color] of [[0.16, 0, CYAN], [0.085, 0.003, PALE]] as const)
          for (let i = 0; i < N - 1; i++) {
            const side = (n: number, d: number): Point => {
              const [a, b] = [line[Math.max(0, n - 1)], line[Math.min(N - 1, n + 1)]];
              const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
              return [line[n][0] - ((b[2] - a[2]) / l) * d, FLOOR + y, line[n][2] + ((b[0] - a[0]) / l) * d];
            };
            s.leaf(side(i, -w), side(i, w), side(i + 1, w), color, 0.92).leaf(side(i, -w), side(i + 1, w), side(i + 1, -w), color, 0.92);
          }
        return s;
      };
      const trail = stage.add(track(0.7), undefined, -2);
      // Two crossed crescents of cold light, one for each pass
      const cuts = STRIKES.map((_, n) => {
        const s = new Sketch();
        const curve = Array.from({ length: 13 }, (_, i): Point => { const a = -1.15 + (i / 12) * 2.3; return [Math.sin(a) * 0.95, Math.cos(a) * 0.42 - 0.24, 0]; });
        for (const [w, z, color] of [[0.17, 0, DEEP], [0.125, 0.006, CYAN], [0.055, 0.012, PALE]] as const) s.ribbon(curve.map(([x, y]): Point => [x, y, z]), (f) => w * Math.sin(Math.PI * f), [0, 1, 0], color, () => 1);
        const mesh = stage.add(s, undefined, 4 + n);
        mesh.position.set(0, 0.62, FAR + 0.35 + n * 0.03);
        mesh.rotation.z = n ? 0.62 : -0.62;
        return mesh;
      });
      // The ice that closes round the target
      const ICES = [[0, 0.02, 1.15, 0.19, 0], [-0.36, 0.12, 0.8, 0.15, -0.32], [0.38, 0.1, 0.84, 0.15, 0.3], [-0.56, 0.26, 0.36, 0.1, -0.5], [0.58, 0.26, 0.38, 0.1, 0.5]] as const;
      const ices = ICES.map(([x, z, high, r, lean], i) => {
        const s = new Sketch().solid([0, 0, 0], [[0, r * 0.8], [high * 0.62, r], [high, 0]], 6, ICE, { ink: stage.light ? '' : '#123a86', lean: [lean, 0], edge: 0.02, spin: 0.4 + i });
        const mesh = stage.add(s, undefined, 1 + i * 0.1);
        mesh.position.set(x, FLOOR, FAR + z);
        return mesh;
      });
      const frost = stage.add(new Sketch().arc([0, FLOOR, 0], 0.15, 0.82, 0, Math.PI * 2, 30, CYAN, [0.1, 0.7]).arc([0, FLOOR, 0], 0.82, 0.89, 0, Math.PI * 2, 30, PALE, [1, 1]), undefined, -3);
      frost.position.z = FAR;
      // Snow thrown up by the stop
      const spray = new Sketch();
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.08 + (i / 8) * 0.84);
        const far = 0.42 + (i % 3) * 0.14;
        const [cx, cy] = [Math.cos(a) * far, Math.sin(a) * far * 0.62];
        spray.leaf([cx * 0.5 - 0.03, cy * 0.4, 0], [cx * 0.5 + 0.03, cy * 0.4, 0], [cx, cy, 0], i % 2 ? CYAN : PALE).arc([cx * 1.12, cy * 1.12, 0.004], 0, 0.035, 0, Math.PI * 2, 6, PALE, [1, 1], false);
      }
      const snow = stage.add(spray, undefined, 6);
      snow.position.set(0, 0.04, 0.3);
      return (k) => {
        track(k).reshape(trail.geometry);
        trail.visible = k > 0.1;
        trail.material.opacity = beat(k, 0.1, 0.13, 0.82, 0.98);
        cuts.forEach((mesh, n) => {
          const at = STRIKES[n];
          mesh.visible = k > at - 0.03 && k < at + 0.2;
          mesh.scale.set((n ? -1 : 1) * (0.35 + pop(k, at - 0.03, at + 0.06) * 0.65), 1, 1);
          mesh.material.opacity = beat(k, at - 0.03, at, at + 0.09, at + 0.19);
        });
        const [, second] = STRIKES;
        ices.forEach((mesh, i) => {
          const from = second + 0.03 + i * 0.018;
          mesh.visible = k > from;
          mesh.scale.setScalar(Math.max(0.001, pop(k, from, from + 0.1)));
          mesh.material.opacity = beat(k, from, from + 0.02, 0.88, 0.99);
        });
        frost.scale.setScalar(0.3 + 0.7 * rise(k, STRIKES[0], second + 0.12));
        frost.material.opacity = beat(k, STRIKES[0], STRIKES[0] + 0.06, 0.86, 0.98);
        snow.visible = k > 0.69;
        snow.scale.setScalar(0.4 + pop(k, 0.69, 0.8) * 0.8);
        snow.material.opacity = beat(k, 0.69, 0.71, 0.8, 0.92);
      };
    },
  },

  // Entrega Expressa: gone before the wind notices, a letter handed over at the far end, and back in his place
  kaze: {
    pose(rig, k) {
      const crouch = beat(k, 0, 0.09, 0.12, 0.18);
      const away = beat(k, 0.12, 0.3, 0.46, 0.68);
      const speed = beat(k, 0.12, 0.17, 0.25, 0.32) + beat(k, 0.46, 0.52, 0.6, 0.7);
      const land = beat(k, 0.66, 0.72, 0.8, 0.98);
      rig.body.position.z -= away * 1.75;
      rig.body.position.x += Math.sin(away * Math.PI) * 0.22;
      rig.body.position.y += away * 0.34;
      rig.body.rotation.y = Math.sin(rise(k, 0.3, 0.46) * Math.PI) * 0.5;
      rig.body.rotation.x += (rise(k, 0.12, 0.2) - rise(k, 0.28, 0.36)) * -0.42 + beat(k, 0.46, 0.52, 0.6, 0.7) * 0.36;
      rig.body.scale.y *= 1 - crouch * 0.14 - beat(k, 0.66, 0.7, 0.72, 0.8) * 0.1;
      rig.body.scale.z *= 1 + speed * 0.14;
      if (rig.leftWing && rig.rightWing) {
        rig.leftWing.rotation.y += away * 0.5;
        rig.rightWing.rotation.y -= away * 0.5;
      }
      rig.arms?.forEach((arm, i) => (arm.rotation.z += (i === 0 ? -1 : 1) * (speed * 0.7 + (i === 1 ? land * 1.5 : 0))));
      rig.tails?.forEach((tail, i) => (tail.rotation.z += (i ? -0.18 : 0.3) * speed));
      if (rig.head) rig.head.rotation.x -= land * 0.1;
    },
    build(stage) {
      const LIME = '#c4f232';
      const GREEN = '#00a876';
      const WHITE = '#f6ffe0';
      // Three strands of wind over the way out and back, the middle one brightest
      const path = (bend: number, high: number): Point[] => Array.from({ length: 13 }, (_, i) => {
        const f = i / 12;
        return [Math.sin(f * Math.PI) * bend, high + f * 0.34 + Math.sin(f * 7 + bend * 9) * 0.05, 0.25 - f * 2.35];
      });
      const wind = new Sketch();
      for (const [bend, high, wide, color] of [[-0.34, 0.45, 0.06, GREEN], [0.52, 0.7, 0.07, GREEN], [0.16, 0.95, 0.1, LIME]] as const)
        for (const across of [[1, 0, 0], [0, 1, 0]] as const) {
          wind.ribbon(path(bend, high), (f) => wide * Math.sin(Math.PI * Math.min(1, f * 0.85 + 0.1)), across, color, (f) => 0.35 + f * 0.6);
          if (!stage.light) wind.ribbon(path(bend, high).map(([x, y, z]): Point => [x, y + 0.004, z + 0.004]), (f) => wide * 0.36 * Math.sin(Math.PI * Math.min(1, f * 0.85 + 0.1)), across, WHITE, (f) => f);
        }
      const trail = stage.add(wind, undefined, 1);
      // The letter: ink edge, cream paper, folds and a lime seal
      const paper = new Sketch();
      const sheet = (w: number, h: number, z: number, color: string): void => void paper.leaf([-w, -h, z], [w, -h, z], [w, h, z], color).leaf([-w, -h, z], [w, h, z], [-w, h, z], color);
      if (!stage.light) sheet(0.27, 0.195, 0, '#201633');
      sheet(0.24, 0.165, 0.004, '#fff3dc');
      paper.leaf([-0.24, 0.165, 0.008], [0.24, 0.165, 0.008], [0, -0.03, 0.008], '#f0d6a4').arc([0, 0, 0.012], 0, 0.062, 0, Math.PI * 2, 14, '#00805f', [1, 1], false).arc([0, 0, 0.016], 0, 0.042, 0, Math.PI * 2, 14, LIME, [1, 1], false);
      const letter = stage.add(paper, undefined, 5);
      const burst = stage.add(star(star(new Sketch(), [0, 0, 0], 0.62, 0.12, 4, LIME, 0.95), [0, 0, 0.01], 0.36, 0.09, 4, '#ffffff', 1), undefined, 4);
      // Three arrows on the floor show the way, one after the other
      const arrows = [0, 1, 2].map((i) => {
        const s = new Sketch();
        const z = -0.42 - i * 0.5;
        for (const [grow, y, color] of [[0.035, 0, '#07604c'], [0, 0.004, i === 2 ? '#ffc31c' : LIME]] as const)
          for (const side of [-1, 1]) s.leaf([0, FLOOR + y, z - 0.2 - grow], [side * (0.34 + grow), FLOOR + y, z + 0.1 + grow], [0, FLOOR + y, z - 0.02 + grow], color);
        return stage.add(s, undefined, -1);
      });
      const floor = stage.add(new Sketch().arc([0, FLOOR, 0], 0.42, 0.82, 0, Math.PI * 2, 30, GREEN, [0, 0.6]).arc([0, FLOOR, 0], 0.82, 0.88, 0, Math.PI * 2, 30, LIME, [1, 1]), undefined, -2);
      return (k) => {
        arrows.forEach((one, i) => (one.material.opacity = beat(k, 0.02 + i * 0.05, 0.08 + i * 0.05, 0.4 + i * 0.05, 0.6 + i * 0.05)));
        const out = rise(k, 0.13, 0.3);
        trail.scale.set(1, 1, Math.max(0.001, out));
        trail.visible = k > 0.13;
        trail.material.opacity = beat(k, 0.13, 0.18, 0.56, 0.8) * 0.9;
        const hand = rise(k, 0.3, 0.44);
        letter.visible = k > 0.28;
        letter.position.set(0.1 - hand * 0.1, 1.3 + Math.sin(hand * Math.PI) * 0.35 + rise(k, 0.44, 0.8) * 0.25, -1.75 - hand * 0.5);
        letter.rotation.z = (1 - hand) * -2.4 + Math.sin(k * 22) * 0.06;
        letter.scale.setScalar(Math.max(0.001, pop(k, 0.28, 0.42) * 1.25));
        letter.material.opacity = beat(k, 0.28, 0.32, 0.7, 0.86);
        burst.visible = k > 0.4;
        burst.position.set(0, 1.3, -2.32);
        burst.scale.setScalar(Math.max(0.001, pop(k, 0.4, 0.52) * (1 - rise(k, 0.6, 0.8) * 0.7)));
        burst.rotation.z = k * 1.6;
        burst.material.opacity = beat(k, 0.4, 0.44, 0.6, 0.8);
        // He lands where he left, and the wind catches up
        floor.scale.setScalar(0.5 + rise(k, 0, 0.12) * 0.3 + rise(k, 0.66, 0.84) * 0.5);
        floor.material.opacity = beat(k, 0, 0.06, 0.12, 0.26) + beat(k, 0.66, 0.7, 0.78, 0.96);
      };
    },
  },

  // Paralaxe: scattered stars slide until, from where he stands, they fall into one line, and light runs along it
  noctis: {
    pose(rig, k) {
      const aim = beat(k, 0.06, 0.26, 0.74, 0.94);
      const kick = beat(k, 0.54, 0.57, 0.6, 0.78);
      // Turns towards the rift, still showing the face
      rig.body.rotation.y = aim * 0.62;
      rig.body.position.y += beat(k, 0, 0.1, 0.12, 0.24) * 0.1 - aim * 0.03;
      rig.body.position.z += kick * 0.14;
      rig.body.rotation.x += kick * 0.14 - aim * 0.05;
      rig.body.scale.y *= 1 - kick * 0.05;
      rig.arms?.forEach((arm) => {
        arm.rotation.z += aim * 0.3 + kick * 0.12;
        arm.position.y += aim * 0.05;
      });
      for (const wing of [rig.leftWing, rig.rightWing]) if (wing) wing.rotation.y += (wing === rig.leftWing ? 1 : -1) * (aim * 0.08 + kick * 0.24);
      if (rig.head) {
        rig.head.rotation.y = -aim * 0.3;
        rig.head.rotation.z += aim * 0.14;
      }
    },
    build(stage) {
      const NIGHT = '#1d1250';
      const GOLD = '#ffc014';
      // Where each star floats at first, and its place on the line towards the rift
      const SKY: readonly (readonly [Point, Point, number])[] = [
        [[-0.95, 0.62, 0.15], [0, 1.2, -0.45], 0.13],
        [[-0.62, 1.62, -0.1], [0, 1.24, -0.95], 0.17],
        [[0.12, 1.98, -0.2], [0, 1.28, -1.45], 0.14],
        [[0.78, 1.5, -0.05], [0, 1.32, -1.95], 0.19],
        [[1.02, 0.78, 0.15], [0, 1.36, -2.45], 0.15],
      ];
      const sky = (line: number): Sketch => {
        const s = new Sketch();
        const spots = SKY.map(([from, to]): Point => [lerp(from[0], to[0], line), lerp(from[1], to[1], line), lerp(from[2], to[2], line)]);
        // Links stay readable whichever way they run: as wide sideways as upwards
        if (!stage.light) s.ribbon(spots, () => 0.026, [0.7, 0.7, 0], NIGHT, () => 0.8);
        s.ribbon(spots.map(([x, y, z]): Point => [x, y, z + 0.004]), () => 0.012, [0.7, 0.7, 0], '#ffe9a3', () => 1);
        [...spots.keys()].sort((a, b) => spots[a][2] - spots[b][2]).forEach((i) => {
          const [[x, y, z], size] = [spots[i], SKY[i][2]];
          if (!stage.light) star(s, [x, y, z + 0.008], size * 1.4, size * 0.5, 4, NIGHT, 0.95);
          star(s, [x, y, z + 0.012], size, size * 0.3, 4, GOLD, 1);
          star(s, [x, y, z + 0.016], size * 0.5, size * 0.18, 4, '#fffbe6', 1);
        });
        return s;
      };
      const chart = stage.add(sky(0), undefined, 2);
      // The light that runs along the line, seen from above and from the side
      const ray = new Sketch();
      const path: readonly Point[] = [[0, 1.14, -0.2], [0, 1.24, -1.3], [0, 1.38, -2.7]];
      for (const across of [[1, 0, 0], [0, 1, 0]] as const) {
        ray.ribbon(path, (f) => 0.07 + f * 0.13, across, '#25ccff', (f) => 0.75 - f * 0.45);
        ray.ribbon(path, (f) => 0.03 + f * 0.06, across, '#f4feff', (f) => 1 - f * 0.4);
      }
      const beam = stage.add(ray, undefined, 1);
      const burst = stage.add(star(star(new Sketch(), [0, 0, 0], 0.62, 0.1, 8, '#25ccff', 0.85, (i) => (i % 2 ? 0.55 : 1)), [0, 0, 0.01], 0.4, 0.09, 4, '#fffbe6', 1), undefined, 3);
      // A star chart on the floor, with a mark for each hour
      const dial = new Sketch().arc([0, FLOOR, 0], 0.5, 1, 0, Math.PI * 2, 32, '#4637a6', [0, 0.5]).arc([0, FLOOR, 0], 1, 1.05, 0, Math.PI * 2, 32, GOLD, [1, 1]);
      if (!stage.light) for (let i = 0; i < 12; i++) dial.arc([0, FLOOR, 0], i % 3 ? 0.9 : 0.78, 1, turn(i, 12) - 0.025, turn(i, 12) + 0.025, 1, '#ffe9a3', [1, 1]);
      const floor = stage.add(dial, undefined, -2);
      return (k) => {
        const line = rise(k, 0.3, 0.52);
        sky(line).reshape(chart.geometry);
        chart.material.opacity = beat(k, 0.06, 0.2, 0.7, 0.86);
        beam.visible = k > 0.5;
        beam.scale.set(1 - rise(k, 0.62, 0.84) * 0.8, 1, 1);
        beam.material.opacity = beat(k, 0.52, 0.56, 0.62, 0.84);
        const bloom = pop(k, 0.53, 0.66);
        burst.visible = k > 0.52;
        burst.position.set(0, 1.2, -0.3);
        burst.scale.setScalar(Math.max(0.001, bloom * (1 - rise(k, 0.68, 0.86) * 0.7)));
        burst.rotation.z = k * 1.4;
        burst.material.opacity = beat(k, 0.52, 0.56, 0.68, 0.86);
        floor.scale.setScalar(0.4 + pop(k, 0.06, 0.3) * 0.65);
        floor.rotation.y = line * 1.2;
        floor.material.opacity = beat(k, 0.06, 0.18, 0.76, 0.96);
      };
    },
  },

  // Dança das Nove Brasas: one full turn with the tails open, nine embers circling her
  kitsune_sol: {
    pose(rig, k) {
      const open = beat(k, 0.05, 0.35, 0.72, 1);
      rig.body.rotation.y = rise(k, 0.16, 0.5) * Math.PI * 2;
      rig.body.position.y += beat(k, 0.14, 0.34, 0.6, 0.8) * 0.3 - beat(k, 0, 0.12, 0.14, 0.26) * 0.05;
      rig.body.rotation.x -= open * 0.06;
      rig.tails?.forEach((tail, i) => {
        const side = [-1, 1, 0][i] ?? 0;
        tail.rotation.z = tail.rotation.z * (1 - open) + side * open * 0.95;
        tail.rotation.x = open * 0.42;
        tail.scale.multiplyScalar(1 + open * 0.2);
      });
      if (rig.head) rig.head.rotation.x = -open * 0.12;
    },
    build(stage) {
      const embers = new Sketch();
      const order = Array.from({ length: 9 }, (_, i) => turn(i, 9)).sort((a, b) => Math.sin(a) - Math.sin(b));
      for (const a of order) flame(embers, [Math.cos(a), 0.05 + Math.sin(a * 3) * 0.14, Math.sin(a)], 1.2, !stage.light);
      const ring = stage.add(embers, undefined, 1);
      // A fan of tails behind her, with a gap between each golden tip and the next
      const fan = new Sketch();
      for (const lean of [-1.12, 1.12, -0.56, 0.56, 0]) {
        const path = Array.from({ length: 10 }, (_, i): Point => {
          const f = i / 9;
          const a = lean * (0.72 + f * 0.36);
          return [Math.sin(a) * f * 1.3, Math.cos(a) * f * 1.3, 0];
        });
        const across: Point = [Math.cos(lean), -Math.sin(lean), 0];
        const plump = (f: number) => 0.03 + 0.135 * Math.sin(Math.PI * Math.min(1, f ** 1.7)) ** 0.75;
        const nearer = (points: Point[], z: number) => points.map(([x, y]): Point => [x, y, z]);
        if (!stage.light) fan.ribbon([...path, [path[9][0] * 1.05, path[9][1] * 1.05, 0]], (f) => (f === 1 ? 0 : plump((f * 10) / 9) + 0.028), across, '#5c1420', () => 1);
        fan.ribbon(nearer(path, 0.004), plump, across, '#f4622c', () => 1);
        fan.ribbon(nearer(path.slice(5), 0.008), (f) => (f === 1 ? 0.012 : plump((5 + f * 4) / 9)), across, '#ffd84a', () => 1);
      }
      const tails = stage.add(fan);
      const trail = stage.light ? null : stage.add(new Sketch()
        .arc([0, FLOOR, 0], 0.6, 0.98, 0, Math.PI * 2, 30, '#ff9a2e', [0, 0.5])
        .arc([0, FLOOR, 0], 0.98, 1.1, 0, Math.PI * 2, 30, '#ff6a1f', [0.55, 0]), undefined, -1);
      return (k) => {
        const out = pop(k, 0.12, 0.45);
        ring.rotation.y = -k * 5.2;
        ring.position.y = 0.12 + rise(k, 0.2, 0.9) * 0.5;
        ring.scale.set(0.35 + out * 0.55, 0.2 + out * 0.8, 0.35 + out * 0.55);
        ring.material.opacity = beat(k, 0.08, 0.2, 0.78, 1);
        const spread = pop(k, 0.36, 0.56) * (1 - rise(k, 0.74, 0.92));
        tails.position.set(0, 0.42, -0.34);
        tails.scale.set(spread, Math.max(0.001, spread), 1);
        tails.visible = k > 0.36 && spread > 0;
        if (!trail) return;
        trail.scale.setScalar(0.3 + out * 0.75);
        trail.material.opacity = beat(k, 0.15, 0.35, 0.65, 0.95);
      };
    },
  },

  // Égide do Glaciar: a stomp, and a wall of crystal grows between him and the enemies
  glacius: {
    pose(rig, k) {
      const up = beat(k, 0, 0.16, 0.2, 0.3);
      const planted = beat(k, 0.27, 0.34, 0.7, 0.95);
      rig.body.position.y = up * 0.26;
      rig.body.scale.y *= 1 + up * 0.05 - planted * 0.09 - beat(k, 0.27, 0.32, 0.34, 0.5) * 0.09;
      rig.body.scale.x *= 1 + planted * 0.05;
      rig.body.rotation.x = planted * 0.1 - up * 0.12;
      if (rig.head) rig.head.rotation.x = planted * 0.08;
    },
    build(stage) {
      const crystal = (s: Sketch, x: number, z: number, high: number, wide: number, lean: number) =>
        s.solid([x, -0.02, z], [[0, wide * 0.8], [high * 0.72, wide], [high, 0]], 6, ICE, { ink: stage.light ? '' : '#123a86', edge: 0.022, lean: [lean, -0.05], alpha: 0.88 });
      // From the middle outwards, each step a mirrored pair, curving round his sides
      const steps = [[[0, -0.72, 1.2, 0.22, 0]], [[0.42, -0.68, 1.12, 0.2, 0.06]], [[0.78, -0.54, 0.95, 0.18, 0.14], [0.62, -0.46, 0.45, 0.12, 0.2]], [[1.04, -0.26, 0.7, 0.15, 0.24], [1.16, -0.02, 0.38, 0.11, 0.36]]];
      const wall = steps.map((step, i) => {
        const s = new Sketch();
        for (const [x, z, high, wide, lean] of step) for (const side of x ? [-1, 1] : [1]) crystal(s, side * x, z, high, wide, side * lean);
        return stage.add(s, undefined, i);
      });
      const frost = new Sketch().arc([0, FLOOR, 0], 0.2, 1.35, 0, Math.PI * 2, 26, '#c9f5ff', [0.75, 0]);
      for (let i = 0; i < 9; i++) {
        const [a, far] = [turn(i, 9) + 0.2, 1.2 + (i % 3) * 0.16];
        const spot = (angle: number, r: number): Point => [Math.cos(angle) * r, FLOOR, Math.sin(angle) * r];
        frost.tri(spot(a - 0.09, 0.5), spot(a, far), spot(a + 0.09, 0.5), '#ffffff', [0.9, 0.2, 0.9]);
      }
      const floor = stage.light ? null : stage.add(frost, undefined, -1);
      return (k) => {
        wall.forEach((piece, i) => {
          const from = 0.29 + i * 0.055;
          const back = 1 - rise(k, 0.78 + (3 - i) * 0.03, 0.97);
          piece.scale.y = Math.max(0.001, k < from ? 0 : pop(k, from, from + 0.17) * back);
          piece.material.opacity = Math.min(1, back * 1.6);
          piece.visible = k > from && back > 0;
        });
        if (!floor) return;
        floor.scale.setScalar(0.3 + rise(k, 0.28, 0.5) * 0.7);
        floor.material.opacity = beat(k, 0.28, 0.34, 0.6, 0.95);
      };
    },
  },

  // Égide dos Seis Tambores: the six drums light up one by one, then beat together
  raijin_kiba: {
    pose(rig, k) {
      const chest = beat(k, 0.02, 0.2, 0.55, 0.66);
      const beatAll = beat(k, 0.6, 0.67, 0.72, 0.95);
      // A small nod to each drum
      const tap = k < 0.6 ? Math.abs(Math.sin((k / 0.6) * Math.PI * 6)) : 0;
      rig.body.position.y = chest * 0.1 + tap * 0.03;
      rig.body.rotation.x = -chest * 0.13 + beatAll * 0.2;
      rig.body.scale.y *= 1 - beatAll * 0.07;
      if (rig.head) rig.head.rotation.x = -chest * 0.16 + beatAll * 0.14;
      if (rig.halo) {
        rig.halo.rotation.z = 0;
        rig.halo.scale.multiplyScalar(1 + chest * 0.06 + beatAll * 0.2);
        rig.halo.position.y += chest * 0.06;
      }
      rig.ears?.forEach((ear, i) => (ear.rotation.z += (i === 0 ? 1 : -1) * beatAll * 0.35));
    },
    build(stage, rig) {
      const R = 0.5;
      // Clockwise from the lower right, as the player sees them
      const spots = [-33, 0, 34, 146, 180, 213].map((deg): Point => [R * Math.cos((deg * Math.PI) / 180), R * Math.sin((deg * Math.PI) / 180), 0.085]);
      const lit = new Sketch();
      for (const at of spots) {
        lit.arc(at, 0.1, 0.25, 0, Math.PI * 2, 14, '#5ef0ff', [0.85, 0], false);
        lit.arc([at[0], at[1], at[2] + 0.004], 0, 0.115, 0, Math.PI * 2, 14, '#fff27a', [1, 1], false);
        const [x, y, z] = [at[0], at[1], at[2] + 0.008];
        lit.tri([x + 0.02, y + 0.085, z], [x - 0.05, y - 0.012, z], [x + 0.012, y - 0.012, z], '#ff9d00').tri([x - 0.02, y - 0.085, z], [x + 0.05, y + 0.012, z], [x - 0.012, y + 0.012, z], '#ff9d00');
      }
      const drums = stage.add(lit, rig.halo, 1);
      const each = drums.geometry.attributes.position.count / spots.length;

      const wave = new Sketch().arc([0, 0, 0], 0.72, 0.9, 0, Math.PI * 2, 32, '#ffc400', [0, 1]).arc([0, 0, 0], 0.9, 1, 0, Math.PI * 2, 32, '#12b5e6', [1, 0.7]);
      const shield = stage.add(wave, undefined, -1);
      const sparks = stage.light ? null : stage.add([-0.15, 0.45, 1, 2.14, 2.69, 3.29].reduce((s, a) => {
        const path = [0, 1, 2, 3].map((i): Point => {
          const [r, off] = [0.72 + i * 0.2, i % 2 ? 0.12 : -0.07];
          return [Math.cos(a) * r - Math.sin(a) * off, 1 + Math.sin(a) * r * 0.9 + Math.cos(a) * off, 0.3];
        });
        return lightning(s, path, 0.07, [-Math.sin(a), Math.cos(a), 0], { ink: '#1b2350', edge: 2.4, heart: 0.6 });
      }, new Sketch()));
      return (k) => {
        const count = Math.max(0, Math.min(6, Math.floor((k - 0.06) / 0.085) + 1));
        drums.geometry.setDrawRange(0, count * each);
        drums.material.opacity = beat(k, 0.04, 0.08, 0.8, 1);
        shield.position.y = 0.03;
        shield.scale.setScalar(0.5 + rise(k, 0.58, 0.85) * 1.05);
        shield.material.opacity = beat(k, 0.58, 0.64, 0.8, 0.97);
        if (!sparks) return;
        sparks.scale.setScalar(0.9 + rise(k, 0.6, 0.8) * 0.2);
        sparks.material.opacity = beat(k, 0.6, 0.64, 0.78, 0.92);
      };
    },
  },

  // Maré da Lua Cheia: the crescent rises, fills up, and the tide rolls out from her feet
  tsukimi: {
    pose(rig, k) {
      const lift = beat(k, 0.05, 0.4, 0.7, 1);
      rig.body.position.y += lift * 0.2;
      rig.body.rotation.x = -lift * 0.1;
      if (rig.head) rig.head.rotation.x = -lift * 0.2;
      rig.ears?.forEach((ear, i) => {
        ear.rotation.z += (i === 0 ? 1 : -1) * lift * 0.28;
        ear.rotation.x = -lift * 0.2;
      });
      if (rig.halo) {
        rig.halo.position.y += lift * 0.42;
        rig.halo.rotation.z *= 1 - lift;
        rig.halo.scale.multiplyScalar(1 + lift * 0.25);
      }
      if (rig.orbiters) {
        rig.orbiters.rotation.y += rise(k, 0.1, 0.95) * Math.PI * 2;
        rig.orbiters.scale.multiplyScalar(1 + lift * 0.3);
      }
    },
    build(stage, rig) {
      const moon = new Sketch()
        .arc([0, 0, -0.1], 0.46, 0.68, 0, Math.PI * 2, 30, '#8ea2ff', [0.7, 0], false)
        .arc([0, 0, -0.095], 0, 0.5, 0, Math.PI * 2, 30, '#5a62c9', [1, 1], false)
        .arc([0, 0, -0.09], 0, 0.475, 0, Math.PI * 2, 30, MOON[1], [1, 1], false);
      for (const [x, y, r] of [[-0.18, 0.2, 0.09], [0.2, 0.24, 0.06], [0.06, 0.34, 0.045], [0.25, -0.05, 0.08], [-0.28, -0.02, 0.05]]) moon.arc([x, y, -0.085], 0, r, 0, Math.PI * 2, 12, '#c3cbfa', [1, 1], false);
      const disc = stage.add(moon, rig.halo, -2);

      // Two rolling crests, as a low wall of water around her
      const crest = (count: number, high: number, tones: readonly [string, string]) => {
        const s = new Sketch();
        const spot = (i: number, r: number, y: number): Point => [Math.cos(turn(i, count)) * r, y, Math.sin(turn(i, count)) * r];
        const spans = Array.from({ length: count }, (_, i) => i).sort((a, b) => Math.sin(turn(a + 0.5, count)) - Math.sin(turn(b + 0.5, count)));
        for (const i of spans) {
          const tall = (n: number) => high * (0.75 + 0.25 * Math.sin(turn(n, count) * 6));
          const [a, b, c, d] = [spot(i, 1, 0.01), spot(i + 1, 1, 0.01), spot(i + 1, 1.05, tall(i + 1)), spot(i, 1.05, tall(i))];
          s.leaf(a, b, c, tones[0], [0.15, 0.15, 0.85]).leaf(a, c, d, tones[0], [0.15, 0.85, 0.85]);
          const [e, f] = [spot(i + 1, 1.12, tall(i + 1) * 1.02), spot(i, 1.12, tall(i) * 1.02)];
          s.leaf(d, c, e, tones[1], 0.95).leaf(d, e, f, tones[1], 0.95);
        }
        return s;
      };
      const waves = [stage.add(crest(36, 0.32, ['#5b8cff', '#f4f8ff']))];
      if (!stage.light) waves.push(stage.add(crest(28, 0.22, ['#7c6cf0', '#dfe6ff']), undefined, -1));
      return (k) => {
        disc.scale.setScalar(0.55 + pop(k, 0.12, 0.42) * 0.45);
        disc.material.opacity = beat(k, 0.1, 0.32, 0.76, 1);
        waves.forEach((wave, i) => {
          const from = 0.3 + i * 0.13;
          const out = rise(k, from, from + 0.5);
          wave.scale.set(0.45 + out * 0.8, 1 - out * 0.35, 0.45 + out * 0.8);
          wave.material.opacity = beat(k, from, from + 0.08, from + 0.26, from + 0.5);
        });
      };
    },
  },

  // Presas do Relâmpago: a zigzag dash towards the enemies, and two rows of electric teeth close like a bite
  voltlynx: {
    pose(rig, k) {
      const crouch = beat(k, 0, 0.16, 0.18, 0.28);
      const out = beat(k, 0.2, 0.42, 0.62, 0.92);
      rig.body.scale.y *= 1 - crouch * 0.14 + beat(k, 0.22, 0.32, 0.36, 0.5) * 0.08;
      rig.body.position.z = -out * 0.62;
      rig.body.position.x = Math.sin(rise(k, 0.2, 0.44) * Math.PI * 2) * 0.34;
      rig.body.position.y = beat(k, 0.22, 0.32, 0.34, 0.46) * 0.16;
      rig.body.rotation.z = -Math.sin(rise(k, 0.2, 0.44) * Math.PI * 2) * 0.24;
      rig.body.rotation.x = crouch * 0.16 - out * 0.16;
      if (rig.head) rig.head.rotation.x = -beat(k, 0.38, 0.46, 0.48, 0.56) * 0.3;
      rig.ears?.forEach((ear, i) => (ear.rotation.z += (i === 0 ? 1 : -1) * out * 0.3));
      if (rig.tails) for (const tail of rig.tails) tail.rotation.z += out * 0.5;
    },
    build(stage) {
      const path: Point[] = [[0.1, 0.1, 0.55], [0.62, 0.24, 0.3], [-0.05, 0.2, 0.16], [-0.66, 0.34, -0.12], [0.02, 0.3, -0.26], [0.42, 0.4, -0.5], [0, 0.45, -0.7]];
      const streak = stage.add(lightning(new Sketch(), path, 0.055, [0.25, 1, 0]), undefined, 1);
      // Each jaw is one zigzag bolt on an arc, its inner corners being the teeth
      const jaws = [1, -1].map((side) => {
        const teeth = Array.from({ length: 11 }, (_, i): Point => {
          const a = side * (0.16 + (i / 10) * 0.9) * Math.PI * 0.82;
          const r = i % 2 ? 0.74 : 1.06;
          return [Math.cos(a) * r, Math.sin(a) * r * 0.86, 0];
        });
        return { side, jaw: stage.add(lightning(new Sketch(), teeth, 0.06, [0.5, 0.86, 0]), undefined, 2) };
      });
      const flash = stage.light ? null : stage.add(new Sketch().arc([0, FLOOR, -0.1], 0.35, 1.15, 0, Math.PI * 2, 24, '#ffe23d', [0.7, 0]), undefined, -1);
      return (k) => {
        const drawn = rise(k, 0.2, 0.44);
        streak.scale.setScalar(0.85 + drawn * 0.15);
        streak.material.opacity = beat(k, 0.22, 0.3, 0.38, 0.52);
        const bite = pop(k, 0.36, 0.5) - rise(k, 0.66, 0.9);
        for (const { side, jaw } of jaws) {
          jaw.position.set(0, 0.86 + side * (1 - bite) * 0.42, -0.3);
          jaw.material.opacity = beat(k, 0.32, 0.42, 0.66, 0.86);
        }
        if (!flash) return;
        flash.scale.setScalar(0.4 + rise(k, 0.42, 0.62) * 0.7);
        flash.material.opacity = beat(k, 0.42, 0.47, 0.55, 0.8);
      };
    },
  },

  // Sinfonia da Brisa Alta: she rises conducting the wind, which climbs around her carrying notes and leaves
  zephyra: {
    pose(rig, k) {
      const lift = beat(k, 0.08, 0.42, 0.66, 1);
      rig.body.position.y += lift * 0.42;
      rig.body.rotation.z = Math.sin(k * Math.PI * 4) * 0.16 * lift;
      rig.body.rotation.y = Math.sin(k * Math.PI * 2) * 0.5 * lift;
      rig.body.rotation.x = -lift * 0.1;
      if (rig.head) rig.head.rotation.x = -lift * 0.14;
      if (rig.leftWing && rig.rightWing) {
        const open = lift * (0.35 + Math.sin(k * Math.PI * 9) * 0.35);
        rig.leftWing.rotation.y += open;
        rig.rightWing.rotation.y -= open;
        for (const wing of [rig.leftWing, rig.rightWing]) wing.scale.multiplyScalar(1 + lift * 0.4);
      }
      rig.ears?.forEach((plume, i) => (plume.rotation.z += (i === 0 ? 1 : -1) * lift * 0.25));
    },
    build(stage) {
      const wind = new Sketch();
      for (let r = 0; r < (stage.light ? 2 : 3); r++) {
        const points = Array.from({ length: 23 }, (_, i): Point => {
          const a = turn(r, 3) + (i / 22) * 4.4;
          const wide = 0.62 + (i / 22) * 0.42;
          return [Math.cos(a) * wide, 0.06 + (i / 22) * 1.5, Math.sin(a) * wide];
        });
        wind.ribbon(points, (f) => 0.03 + Math.sin(f * Math.PI) * 0.125, [0, 1, 0], '#0e8f62', (f) => Math.min(1, Math.sin(f * Math.PI) * 1.6));
        wind.ribbon(points.map(([x, y, z]): Point => [x * 1.01, y + 0.015, z * 1.01]), (f) => 0.01 + Math.sin(f * Math.PI) * 0.09, [0, 1, 0], '#b8ffdc', (f) => Math.min(1, Math.sin(f * Math.PI) * 1.8));
      }
      const swirl = stage.add(wind);
      // Eighth notes, always facing the player
      const note = (s: Sketch, x: number, y: number, z: number, size: number): void => {
        for (const [grow, color, lift] of [[0.028, '#0b5a3c', 0], [0, '#ffd84a', 0.004]] as const) {
          const [g, zz] = [grow, z + lift];
          s.arc([x, y, zz], 0, 0.075 * size + g, 0, Math.PI * 2, 10, color, [1, 1], false);
          const [l, r, low, high] = [x + 0.045 * size - g, x + 0.075 * size + g, y - g, y + 0.3 * size + g];
          s.tri([l, low, zz], [r, low, zz], [r, high, zz], color).tri([l, low, zz], [r, high, zz], [l, high, zz], color);
          s.tri([r - 0.02, high, zz], [l, high - 0.1 * size - g * 2, zz], [r + 0.13 * size + g, high - 0.16 * size - g, zz], color);
        }
      };
      const tune = new Sketch();
      note(tune, -0.9, 0.55, 0.3, 1.5);
      note(tune, 0.82, 0.95, 0.3, 1.6);
      if (!stage.light) {
        note(tune, -0.66, 1.25, 0.2, 1.2);
        note(tune, 0.7, 0.2, 0.5, 1.2);
      }
      const notes = stage.add(tune, undefined, 1);
      const breeze = stage.light ? null : stage.add(new Sketch().arc([0, FLOOR, 0], 0.55, 1.05, 0.2, 2.6, 16, '#8ff0c4', [0, 0.65]).arc([0, FLOOR, 0], 0.55, 1.05, 3.3, 5.8, 16, '#8ff0c4', [0, 0.65]), undefined, -1);
      return (k) => {
        const grow = pop(k, 0.12, 0.5);
        swirl.rotation.y = -k * 6;
        swirl.scale.set(0.5 + grow * 0.5, Math.max(0.01, grow), 0.5 + grow * 0.5);
        swirl.material.opacity = beat(k, 0.12, 0.3, 0.7, 0.96);
        notes.position.set(Math.sin(k * Math.PI * 4) * 0.05, -0.2 + rise(k, 0.2, 0.95) * 0.45, 0);
        notes.material.opacity = beat(k, 0.26, 0.4, 0.72, 0.94);
        if (!breeze) return;
        breeze.rotation.y = -k * 5;
        breeze.scale.setScalar(0.6 + grow * 0.5);
        breeze.material.opacity = beat(k, 0.12, 0.3, 0.6, 0.9);
      };
    },
  },

  // Chama da Coroa Imperial: a closed crown of fire with eight points rises around him, wings wide open
  ignis_rex: {
    pose(rig, k) {
      const crouch = beat(k, 0, 0.13, 0.17, 0.28);
      const proud = beat(k, 0.2, 0.42, 0.72, 0.98);
      rig.body.scale.y *= 1 - crouch * 0.12 + beat(k, 0.2, 0.3, 0.34, 0.5) * 0.07;
      rig.body.position.y += proud * 0.16;
      rig.body.rotation.x = crouch * 0.16 - proud * 0.1;
      if (rig.head) rig.head.rotation.x = crouch * 0.2 - proud * 0.16;
      spread(rig, proud * 0.3, 1 + proud * 0.4);
      if (rig.halo) {
        rig.halo.scale.multiplyScalar(1 + proud * 0.45);
        rig.halo.position.y += proud * 0.12;
      }
    },
    build(stage) {
      const points = 8;
      const top = (n: number) => 0.3 + [0, 0.12, 0.6, 0.12][n % 4];
      const layers: FenceLayer[] = [['#e02a1f', 1, 0, 0.75, 0.95], ['#ff7a1a', 0.76, 0, 0.8, 0.95], ['#ffd23c', 0.46, 0, 0.9, 0.9]];
      if (!stage.light) layers.unshift(['#5a0d12', 1, 0.06, 0.6, 0.95]);
      const s = new Sketch();
      fence(s, points * 4, 0.92, 0.2, top, layers, (n) => {
        if (n % 4 !== 2) return;
        // A golden bead on every point
        const [a, r] = [turn(n, points * 4), 0.92 * (1 + 0.2 * top(n))];
        const at: Point = [Math.cos(a) * r, top(n), Math.sin(a) * r + 0.02];
        s.arc(at, 0, 0.09, 0, Math.PI * 2, 8, '#5a0d12', [1, 1], false).arc([at[0], at[1], at[2] + 0.004], 0, 0.062, 0, Math.PI * 2, 8, '#ffe066', [1, 1], false);
      });
      const crown = stage.add(s);
      const glow = stage.light ? null : stage.add(new Sketch().arc([0, FLOOR, 0], 0.5, 1.3, 0, Math.PI * 2, 28, '#ff5a1f', [0.65, 0]), undefined, -1);
      return (k) => {
        const up = pop(k, 0.2, 0.46);
        const sink = rise(k, 0.76, 0.97);
        crown.scale.set(0.72 + up * 0.28, Math.max(0.001, up * (1 - sink * 0.8)), 0.72 + up * 0.28);
        crown.rotation.y = Math.PI / 8 + rise(k, 0.15, 0.9) * 0.4;
        crown.material.opacity = beat(k, 0.18, 0.27, 0.78, 0.97);
        if (!glow) return;
        glow.scale.setScalar(0.5 + up * 0.5);
        glow.material.opacity = beat(k, 0.18, 0.32, 0.7, 0.95);
      };
    },
  },

  // Latido da Forja Ardente: a deep breath and two barks, each one a jagged burst with sound waves
  pyropup: {
    pose(rig, k) {
      const breath = beat(k, 0.02, 0.2, 0.26, 0.33);
      const bark = barks(k);
      rig.body.scale.x *= 1 + breath * 0.1;
      rig.body.scale.y *= 1 + breath * 0.04 - bark * 0.08;
      rig.body.position.y += bark * 0.16 - breath * 0.03;
      rig.body.position.z = bark * 0.1 - breath * 0.08;
      rig.body.rotation.x = bark * 0.14 - breath * 0.16;
      if (rig.head) rig.head.rotation.x = -breath * 0.2 - bark * 0.24;
      rig.ears?.forEach((ear, i) => (ear.rotation.z += (i === 0 ? 1 : -1) * (bark * 0.95 - breath * 0.1)));
      if (rig.tails) for (const tail of rig.tails) tail.rotation.z += Math.sin(k * Math.PI * 12) * 0.35 * beat(k, 0.3, 0.4, 0.75, 1);
    },
    build(stage) {
      const at: Point = [0, 0.82, -0.32];
      const s = new Sketch();
      const jag = (i: number) => [1, 0.82, 0.94, 0.78, 1.04, 0.84][i % 6];
      if (!stage.light) star(s, at, 1.13, 0.76, 12, '#6b1a10', 0.95, jag);
      star(s, [at[0], at[1], at[2] + 0.004], 1.05, 0.68, 12, '#ff7a14', 0.95, jag);
      star(s, [at[0], at[1], at[2] + 0.008], 0.84, 0.54, 12, '#ffc928', 0.95, jag);
      star(s, [at[0], at[1], at[2] + 0.012], 0.6, 0.4, 12, '#fff6c2', 0.95, jag);
      const burst = stage.add(s);
      const waves = [0.32, 0.54].map((from) => {
        const sound = new Sketch();
        for (const middle of [0, Math.PI]) {
          for (const [r, half] of stage.light ? [[1, 0.42]] : [[0.86, 0.36], [1.08, 0.42]]) {
            if (!stage.light) sound.arc([0, 0, 0], r - 0.03, r + 0.12, middle - half - 0.03, middle + half + 0.03, 9, '#6b1a10', [0.9, 0.9], false);
            sound.arc([0, 0, 0.004], r, r + 0.09, middle - half, middle + half, 9, '#ffd84a', [1, 1], false);
          }
        }
        const mesh = stage.add(sound, undefined, 1);
        mesh.position.set(0, 0.78, 0.2);
        return { from, mesh };
      });
      return (k) => {
        const bark = barks(k);
        burst.position.set(at[0] * (1 - bark), at[1] * (1 - bark) * 0.5, 0);
        burst.scale.set(0.5 + bark * 0.5, 0.5 + bark * 0.5, 1);
        burst.material.opacity = Math.min(1, bark * 1.5);
        burst.visible = bark > 0;
        for (const { from, mesh } of waves) {
          const out = rise(k, from, from + 0.28);
          mesh.scale.setScalar(0.62 + out * 0.5);
          mesh.material.opacity = beat(k, from, from + 0.04, from + 0.14, from + 0.3);
        }
      };
    },
  },

  // Coroa dos Recifes: a reef grows in a ring around her while bubbles rise
  coralli: {
    pose(rig, k) {
      const hop = beat(k, 0.12, 0.28, 0.32, 0.46);
      const open = beat(k, 0.14, 0.4, 0.72, 0.98);
      rig.body.position.y += hop * 0.3 + open * 0.06;
      rig.body.scale.y *= 1 - beat(k, 0, 0.09, 0.11, 0.18) * 0.1 - beat(k, 0.44, 0.48, 0.5, 0.6) * 0.07;
      rig.body.rotation.z = Math.sin(k * Math.PI * 4) * 0.1 * open;
      if (rig.head) rig.head.rotation.x = -open * 0.14;
      spread(rig, open * 0.4, 1 + open * 0.45);
      if (rig.tails) for (const tail of rig.tails) {
        tail.rotation.z += Math.sin(k * Math.PI * 8) * 0.4 * open;
        tail.scale.multiplyScalar(1 + open * 0.3);
      }
      rig.ears?.forEach((fin, i) => (fin.rotation.z += (i === 0 ? 1 : -1) * open * 0.3));
    },
    build(stage) {
      const reef = new Sketch();
      // A branch is a trunk and arms with round ends, drawn flat towards the player: [from x, y, to x, y, thickness]
      const arms = [[0, 0, 0, 0.62, 0.075], [0, 0.2, -0.24, 0.44, 0.058], [0, 0.26, 0.24, 0.54, 0.058], [-0.12, 0.32, -0.13, 0.6, 0.046], [0.13, 0.4, 0.33, 0.36, 0.042]];
      const limb = ([x0, y0, x1, y1, w]: number[], [ox, z]: readonly [number, number], size: number, grow: number, lift: number, color: string): void => {
        const long = Math.hypot(x1 - x0, y1 - y0);
        const [nx, ny, half] = [-(y1 - y0) / long, (x1 - x0) / long, w * size + grow];
        const spot = (x: number, y: number, side: number): Point => [ox + x * size + nx * half * side, y * size + ny * half * side, z + lift];
        const [a, b, c, d] = [spot(x0, y0, -1), spot(x0, y0, 1), spot(x1, y1, 1), spot(x1, y1, -1)];
        reef.tri(a, c, b, color).tri(a, d, c, color).arc([ox + x1 * size, y1 * size, z + lift], 0, half * 1.18, 0, Math.PI * 2, 8, color, [1, 1], false);
      };
      const count = 7;
      const spots = Array.from({ length: count }, (_, i) => ({ a: turn(i, count) + Math.PI / 2 - Math.PI / count, i })).sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
      for (const { a, i } of spots) {
        const at = [Math.cos(a) * 1.02, Math.sin(a) * 1.02] as const;
        // Lower in front, where it would cover her
        const size = 0.98 - Math.sin(a) * 0.24;
        const [color, tip] = i % 3 === 1 ? ['#ffb52e', '#fff0b0'] : ['#ff5f7c', '#ffd0d4'];
        if (!stage.light) for (const arm of arms) limb(arm, at, size, 0.03, 0, '#5a1440');
        for (const arm of arms) limb(arm, at, size, 0, 0.004, color);
        if (!stage.light) for (const [, , x, y, w] of arms) reef.arc([at[0] + x * size, y * size + 0.01, at[1] + 0.008], 0, w * size * 0.62, 0, Math.PI * 2, 6, tip, [1, 1], false);
      }
      const ring = stage.add(reef);
      const bubbles = new Sketch();
      const places = [[-0.8, 0.5, 1], [0.86, 0.72, 1.25], [-0.62, 1.12, 0.8], [0.6, 1.36, 0.75], [-1, 0.94, 0.65], [0.98, 1.15, 0.6], [0.36, 0.2, 0.7]];
      for (const [x, y, size] of stage.light ? places.slice(0, 4) : places) {
        const r = 0.12 * size;
        bubbles.arc([x, y, 0.35], 0, r, 0, Math.PI * 2, 12, '#7fdcff', [0.35, 0.75], false).arc([x, y, 0.352], r * 0.84, r * 1.12, 0, Math.PI * 2, 12, '#0c5fb8', [1, 1], false);
        bubbles.arc([x - r * 0.34, y + r * 0.36, 0.354], 0, r * 0.26, 0, Math.PI * 2, 6, '#ffffff', [1, 1], false);
      }
      const rising = stage.add(bubbles, undefined, 1);
      const pool = stage.light ? null : stage.add(new Sketch()
        .arc([0, FLOOR, 0], 0.3, 1.16, 0, Math.PI * 2, 28, '#19a8f2', [0.25, 0.7])
        .arc([0, FLOOR + 0.002, 0], 1.16, 1.24, 0, Math.PI * 2, 28, '#e6fbff', [0.95, 0.5])
        .arc([0, FLOOR + 0.002, 0], 0.62, 0.7, 0.3, 2.4, 12, '#e6fbff', [0.8, 0.3])
        .arc([0, FLOOR + 0.002, 0], 0.62, 0.7, 3.4, 5.5, 12, '#e6fbff', [0.8, 0.3]), undefined, -1);
      return (k) => {
        const grow = pop(k, 0.24, 0.5);
        ring.scale.set(0.8 + grow * 0.2, Math.max(0.001, grow * (1 - rise(k, 0.78, 0.98))), 0.8 + grow * 0.2);
        ring.material.opacity = beat(k, 0.22, 0.3, 0.84, 0.98);
        rising.position.y = -0.3 + rise(k, 0.2, 1) * 0.55;
        rising.material.opacity = beat(k, 0.22, 0.36, 0.72, 0.95);
        if (!pool) return;
        pool.scale.setScalar(0.35 + rise(k, 0.08, 0.4) * 0.65);
        pool.rotation.y = -k * 2.4;
        pool.material.opacity = beat(k, 0.06, 0.22, 0.7, 0.96);
      };
    },
  },

  // Astrolábio das Estrelas: a great graduated ring turns behind her and a constellation lights up around it
  lumina: {
    pose(rig, k) {
      const lift = beat(k, 0.06, 0.38, 0.7, 1);
      rig.body.position.y += lift * 0.3;
      rig.body.rotation.x = -lift * 0.08;
      rig.body.rotation.y = Math.sin(k * Math.PI * 2) * 0.3 * lift;
      if (rig.head) rig.head.rotation.x = -lift * 0.16;
      spread(rig, lift * (0.3 + Math.sin(k * Math.PI * 6) * 0.15), 1 + lift * 0.4);
      if (rig.halo) {
        rig.halo.position.y += lift * 0.1;
        rig.halo.rotation.y += rise(k, 0.1, 0.9) * Math.PI * 2;
      }
    },
    build(stage) {
      const NIGHT = '#132a6b';
      const dial = new Sketch();
      const around = [0, Math.PI * 2] as const;
      if (!stage.light) dial.arc([0, 0, 0], 0.83, 1.03, ...around, 36, NIGHT, [0.95, 0.95], false);
      dial.arc([0, 0, 0.004], 0.86, 1, ...around, 36, '#ffc62e', [1, 1], false);
      for (let i = 0; i < 24; i++) {
        const [a, long] = [turn(i, 24), i % 6 === 0];
        const spot = (r: number, side: number): Point => [Math.cos(a) * r - Math.sin(a) * side, Math.sin(a) * r + Math.cos(a) * side, 0.008];
        const [low, w] = long ? [0.74, 0.026] : [0.9, 0.012];
        const color = long ? '#ffe98a' : NIGHT;
        dial.tri(spot(low, -w), spot(1, -w), spot(1, w), color).tri(spot(low, -w), spot(1, w), spot(low, w), color);
      }
      dial.arc([0, 0, 0.004], 0.6, 0.64, ...around, 30, '#5fd4ff', [0.95, 0.95], false);
      const ring = stage.add(dial);

      const sky = new Sketch();
      const stars: [number, number, number][] = [[-1.06, 0.62, 1], [-0.84, 1.3, 1.3], [-0.24, 1.74, 0.95], [0.42, 1.62, 1.25], [1, 1.12, 1], [0.98, 0.46, 1.2]];
      const shown = stage.light ? stars.filter((_, i) => i % 2) : stars;
      if (!stage.light) {
        const path = stars.map(([x, y]): Point => [x, y, 0.1]);
        sky.ribbon(path, () => 0.026, [0.5, 0.86, 0], NIGHT, () => 0.8).ribbon(path.map(([x, y, z]): Point => [x, y, z + 0.004]), () => 0.012, [0.5, 0.86, 0], '#c9f3ff', () => 1);
      }
      for (const [x, y, size] of shown) {
        if (!stage.light) star(sky, [x, y, 0.108], 0.2 * size, 0.1 * size, 5, NIGHT, 1);
        star(sky, [x, y, 0.112], 0.155 * size, 0.068 * size, 5, '#fff2a8', 1);
      }
      const constellation = stage.add(sky, undefined, 1);
      const orbit = stage.light ? null : stage.add(new Sketch()
        .arc([0, FLOOR, 0], 0.98, 1.06, ...around, 36, NIGHT, [0.8, 0.8])
        .arc([0, FLOOR + 0.002, 0], 0.9, 1, ...around, 36, '#5fd4ff', [0.1, 0.9]), undefined, -1);
      return (k) => {
        const out = pop(k, 0.12, 0.42);
        ring.position.set(0, 0.92 + beat(k, 0.06, 0.38, 0.7, 1) * 0.12, -0.36);
        ring.scale.set(0.4 + out * 0.6, 0.4 + out * 0.6, 1);
        ring.rotation.z = rise(k, 0.1, 1) * 2.6;
        ring.material.opacity = beat(k, 0.1, 0.24, 0.76, 0.98);
        constellation.scale.setScalar(0.92 + rise(k, 0.3, 0.6) * 0.08);
        constellation.material.opacity = beat(k, 0.3, 0.48, 0.76, 0.96);
        if (!orbit) return;
        orbit.scale.setScalar(0.5 + out * 0.6);
        orbit.material.opacity = beat(k, 0.12, 0.3, 0.7, 0.95);
      };
    },
  },
};

/** How long a guardian's entrance lasts, in seconds of battle time */
export const ARRIVAL = 1.5;

/** The two guardians never cast: their moment is stepping out of the portal */
const ARRIVALS: Partial<Record<CreatureVisualId | ComingHero, Move>> = {
  // Alba surfaces, the lamp comes on, and its beam goes once round the group. The light it leaves on the floor is the shield.
  alba: {
    pose(rig, k) {
      const under = 1 - rise(k, 0, 0.26);
      const settle = Math.sin(rise(k, 0.2, 0.62) * Math.PI * 2) * (1 - rise(k, 0.3, 0.7));
      rig.body.position.y += -0.34 * under + 0.12 * settle + 0.1 * beat(k, 0.3, 0.42, 0.72, 0.95);
      rig.body.rotation.x -= 0.42 * hop01(k, 0, 0.36) - 0.12 * hop01(k, 0.36, 0.56);
      const open = beat(k, 0.14, 0.32, 0.7, 0.95);
      rig.arms?.forEach((fin, i) => (fin.rotation.z += (i ? 1 : -1) * (0.62 * open + 0.16 * Math.sin(k * 26) * open)));
      rig.tails?.forEach((tail) => (tail.rotation.x += 0.5 * hop01(k, 0.1, 0.32) - 0.4 * hop01(k, 0.32, 0.5)));
    },
    build(stage) {
      const [PALE, AQUA, INK] = ['#fffbe0', '#35d8ff', '#0a2a7a'];
      const LAMP = 1.27;
      const beam = new Sketch();
      // Two beams back to back, wide and fading, each a flat fan and an upright one so it is there from any side
      for (const side of [1, -1]) for (const [wide, color, a] of [[0.5, '#ffe27a', 0.55], [0.24, PALE, 0.9]] as const) {
        beam.leaf([side * 0.12, 0, 0], [side * 2.3, -0.62, wide], [side * 2.3, -0.62, -wide], color, [a, 0, 0]);
        beam.leaf([side * 0.12, 0, 0], [side * 2.3, -0.62 + wide * 0.6, 0], [side * 2.3, -0.62 - wide * 0.6, 0], color, [a, 0, 0]);
      }
      const light = stage.add(beam, undefined, 3);
      const halo = new Sketch().arc([0, 0, 0], 0, 0.62, 0, Math.PI * 2, 26, '#ffe27a', [0.95, 0], false);
      star(halo, [0, 0, 0.004], 0.5, 0.1, 8, PALE, 0.9, (i) => (i % 2 ? 0.6 : 1));
      const glow = stage.add(halo, undefined, 4);
      // The wave she comes up with, and the pool of light that stays
      const wave = stage.add(fence(new Sketch(), stage.light ? 20 : 32, 0.72, 0.5, (n) => (n % 2 ? 0.2 : 0.36), [['#1a6cf0', 1, 0, 0.85, 0.2], ['#d8f8ff', 0.5, 0, 0.8, 0]]), undefined, 1);
      const pool = stage.add(new Sketch().arc([0, FLOOR, 0], 0, 1.1, 0, Math.PI * 2, 36, '#ffe89a', [0.75, 0.3]).arc([0, FLOOR + 0.002, 0], 1.1, 1.17, 0, Math.PI * 2, 36, AQUA, [1, 1]).arc([0, FLOOR + 0.001, 0], 1.17, 1.21, 0, Math.PI * 2, 36, INK, [0.7, 0.7]), undefined, -2);
      const guard = stage.add(fence(new Sketch(), stage.light ? 20 : 32, 1.12, 0.08, (n) => (n % 2 ? 0.42 : 0.56), [[AQUA, 1, 0, 0.55, 0.06], [PALE, 0.45, 0, 0.7, 0]]), undefined, 0);
      return (k) => {
        const splash = rise(k, 0.02, 0.4);
        wave.visible = splash < 1;
        wave.scale.set(0.6 + splash * 1.2, Math.max(0.001, Math.sin(splash * Math.PI) * 1.3), 0.6 + splash * 1.2);
        wave.material.opacity = 1 - rise(splash, 0.6, 1);
        const lit = beat(k, 0.3, 0.4, 0.82, 0.97);
        const float = 0.12 * beat(k, 0.3, 0.42, 0.72, 0.95) + 0.05;
        for (const mesh of [light, glow]) {
          mesh.visible = lit > 0;
          mesh.material.opacity = lit;
        }
        light.position.set(0, LAMP + float, -0.08);
        light.rotation.y = 0.5 - rise(k, 0.34, 0.86) * Math.PI * 1.5;
        glow.position.set(0, LAMP + float, 0.1);
        glow.scale.setScalar(0.7 + 0.4 * pop(k, 0.3, 0.42) + 0.06 * Math.sin(k * 40));
        glow.rotation.z = k * 1.4;
        const spread = rise(k, 0.4, 0.68);
        const stay = beat(k, 0.4, 0.5, 0.84, 0.99);
        for (const mesh of [pool, guard]) {
          mesh.visible = stay > 0;
          mesh.material.opacity = stay;
          mesh.scale.set(0.5 + spread * 0.72, Math.max(0.001, pop(k, 0.42, 0.6)), 0.5 + spread * 0.72);
        }
      };
    },
  },

  // Vulco calls the fire in: every ember flies to his brow, he rears with the trunk high, and as he lands the old sun of that night rises behind him
  vulco: {
    pose(rig, k) {
      const gather = beat(k, 0.06, 0.2, 0.32, 0.42);
      const up = beat(k, 0.34, 0.46, 0.5, 0.56);
      const hit = beat(k, 0.54, 0.57, 0.59, 0.7);
      const proud = beat(k, 0.56, 0.66, 0.84, 0.98);
      rear(rig, up * 0.4 - gather * 0.05);
      rig.body.scale.y *= 1 - 0.12 * hit - 0.05 * gather;
      rig.body.scale.x *= 1 + 0.06 * hit;
      rig.legs?.forEach((leg, i) => (leg.rotation.z += (i % 2 ? 1 : -1) * 0.12 * (hit + proud)));
      if (rig.head) rig.head.rotation.x += 0.24 * gather - 0.22 * up - 0.16 * proud;
      rig.ears?.forEach((ear, i) => (ear.rotation.y += (i ? 1 : -1) * (0.5 * gather - 0.45 * (up + proud) + Math.sin(k * 40) * 0.08 * proud)));
      const [flame, trunk] = rig.hands ?? [];
      if (flame) {
        const big = 1 + 0.35 * gather + 0.75 * up + 0.55 * proud;
        flame.scale.set(1 + (big - 1) * 0.55, big * (1 + Math.sin(k * 60) * 0.05), 1 + (big - 1) * 0.55);
      }
      if (trunk) {
        trunk.rotation.x += 0.3 * gather - 0.3 * (up + proud);
        trunk.rotation.z += Math.sin(k * 44) * 0.07 * proud;
      }
    },
    build(stage) {
      const [INK, RED, HOT, GOLD, PALE] = ['#3a0a16', '#d92a18', '#ff7a14', '#ffc81c', '#fff3b0'];
      const BROW: Point = [0.03, 1.32, 0.34];
      const embers = Array.from({ length: stage.light ? 8 : 16 }, (_, i) => stage.add(new Sketch().leaf([-0.075, 0, 0], [0.075, 0, 0], [0, 0.24, 0], i % 2 ? RED : HOT).arc([0, 0, 0], 0, 0.076, Math.PI, Math.PI * 2, 8, i % 2 ? RED : HOT, [1, 1], false).leaf([-0.038, 0.004, 0.004], [0.038, 0.004, 0.004], [0, 0.14, 0.004], GOLD), undefined, 6));
      // The half sun of the furnace, as large as he is
      const sunrise = new Sketch();
      const RAYS = 11;
      for (const [reach, wide, z, tone] of [[1.98, 0.125, 0, INK], [1.88, 0.1, 0.004, GOLD]] as const) for (let i = 0; i < RAYS; i++) {
        const a = ((i + 0.5) / RAYS) * Math.PI;
        const far = reach * (i % 2 ? 1 : 0.84);
        sunrise.leaf([Math.cos(a - wide) * 1.1, Math.sin(a - wide) * 1.1, z], [Math.cos(a + wide) * 1.1, Math.sin(a + wide) * 1.1, z], [Math.cos(a) * far, Math.sin(a) * far, z], tone);
      }
      sunrise.arc([0, 0, 0.008], 0, 1.26, 0, Math.PI, 36, INK, [1, 1], false).arc([0, 0, 0.012], 0, 1.21, 0, Math.PI, 36, HOT, [1, 1], false).arc([0, 0, 0.016], 0, 1.0, 0, Math.PI, 36, GOLD, [1, 1], false).arc([0, 0, 0.02], 0, 0.78, 0, Math.PI, 36, PALE, [1, 0.9], false);
      const sun = stage.add(sunrise, undefined, -1);
      // The blast that runs out, and the warmth that stays around the team
      const wave = stage.add(fence(new Sketch(), stage.light ? 20 : 34, 0.8, 0.35, (n) => (n % 2 ? 0.34 : 0.62), [[RED, 1, 0, 0.95, 0.1], [GOLD, 0.55, 0, 0.95, 0]]), undefined, 1);
      const pool = stage.add(new Sketch().arc([0, FLOOR, 0], 0, 1.1, 0, Math.PI * 2, 36, HOT, [0.7, 0.3]).arc([0, FLOOR + 0.002, 0], 1.1, 1.18, 0, Math.PI * 2, 36, GOLD, [1, 1]).arc([0, FLOOR + 0.001, 0], 1.18, 1.22, 0, Math.PI * 2, 36, INK, [0.7, 0.7]), undefined, -2);
      const flash = stage.add(star(star(new Sketch(), [0, 0, 0], 0.62, 0.17, 8, HOT, 1, (i) => (i % 2 ? 0.6 : 1)), [0, 0, 0.004], 0.42, 0.12, 8, PALE, 1, (i) => (i % 2 ? 0.6 : 1)), undefined, 5);
      return (k) => {
        embers.forEach((mesh, i) => {
          const f = rise(k, 0.04 + (i % 5) * 0.025, 0.32 + (i % 5) * 0.03);
          const a = i * 2.4 + f * 2.4;
          const far = 1.75 * (1 - f);
          const y = 0.3 + (i % 4) * 0.35;
          mesh.visible = f > 0 && f < 1;
          mesh.position.set(BROW[0] + Math.cos(a) * far, y + (BROW[1] - y) * f + Math.sin(f * Math.PI) * 0.25, BROW[2] + Math.sin(a) * far * 0.5);
          mesh.rotation.z = Math.cos(a) * 0.9 * (1 - f);
          mesh.scale.setScalar(0.7 + 0.5 * Math.sin(f * Math.PI));
          mesh.material.opacity = Math.min(1, f * 5);
        });
        const lit = beat(k, 0.3, 0.38, 0.5, 0.6);
        flash.visible = lit > 0;
        flash.position.set(BROW[0], BROW[1] + 0.42, BROW[2] + 0.1);
        flash.scale.setScalar(Math.max(0.001, lit * (0.72 + 0.1 * Math.sin(k * 70))));
        flash.rotation.z = k * 2;
        flash.material.opacity = lit;
        const dawn = beat(k, 0.54, 0.58, 0.86, 0.98);
        sun.visible = dawn > 0;
        sun.position.set(0, 0.42 - 0.5 * (1 - rise(k, 0.54, 0.68)), -0.72);
        sun.scale.setScalar(Math.max(0.001, 0.55 + 0.42 * pop(k, 0.54, 0.7)));
        sun.material.opacity = dawn;
        const run = rise(k, 0.55, 0.84);
        wave.visible = run > 0 && run < 1;
        wave.scale.set(0.7 + run * 1.1, Math.max(0.001, Math.sin(run * Math.PI) * 1.2), 0.7 + run * 1.1);
        wave.material.opacity = 1 - rise(run, 0.6, 1);
        const stay = beat(k, 0.55, 0.62, 0.86, 0.99);
        pool.visible = stay > 0;
        pool.scale.set(0.5 + rise(k, 0.55, 0.74) * 0.75, 1, 0.5 + rise(k, 0.55, 0.74) * 0.75);
        pool.material.opacity = stay;
      };
    },
  },

  // Kirion rears up, drives his hooves into the floor, and lightning branches out into a grove around the enemies.
  // What it takes from their guard comes back as a cold light around the team.
  kirion: {
    pose(rig, k) {
      const up = beat(k, 0.04, 0.24, 0.3, 0.38);
      const planted = beat(k, 0.34, 0.39, 0.66, 0.9);
      const hit = beat(k, 0.35, 0.38, 0.4, 0.52);
      rear(rig, up * 0.52 - planted * 0.12);
      rig.body.scale.y *= 1 - hit * 0.1;
      rig.body.scale.x *= 1 + hit * 0.05;
      // Braced wide once planted, antlers low and pointed at them
      rig.legs?.forEach((leg, i) => (leg.rotation.z += (i % 2 ? 1 : -1) * planted * 0.16));
      if (rig.head) rig.head.rotation.x += -up * 0.1 + planted * 0.26 - beat(k, 0.72, 0.84, 0.9, 1) * 0.18;
      rig.ears?.forEach((ear) => (ear.rotation.x -= (up + planted) * 0.3));
      rig.tails?.forEach((tail) => tail.scale.multiplyScalar(1 + planted * 0.12 + hit * 0.1));
    },
    build(stage, rig) {
      const LIT = { ink: '#2a1650', color: '#ffdf2e', edge: 1.9, heart: 0.62 };
      // The roots: jagged branches on the floor, from his hooves to the foot of each tree
      const trees = stage.light
        ? ([[-0.95, -0.75, 1.15], [0.95, -0.75, 1.15], [0, -1.3, 1.3]] as const)
        : ([[0, -1.45, 1.35], [-0.72, -1.2, 1.12], [0.72, -1.2, 1.12], [-1.2, -0.6, 0.98], [1.2, -0.6, 0.98]] as const);
      const roots = new Sketch();
      for (const [x, z] of trees) {
        const far = Math.hypot(x, z);
        const across: Point = [-z / far, 0, x / far];
        const path = [0, 1, 2, 3, 4].map((i): Point => {
          const off = i === 0 || i === 4 ? 0 : i % 2 ? 0.11 : -0.09;
          return [(x * i) / 4 + across[0] * off, FLOOR, 0.1 + ((z - 0.1) * i) / 4 + across[2] * off];
        });
        const lifted = (y: number) => path.map(([a, , c]): Point => [a, y, c]);
        const wide = (scale: number) => (f: number) => 0.075 * scale * (1.1 - f * 0.45);
        if (!stage.light) roots.ribbon(path, wide(1.8), across, LIT.ink, () => 0.9);
        roots.ribbon(lifted(FLOOR + 0.004), wide(1.25), across, LIT.color, () => 1).ribbon(lifted(FLOOR + 0.008), wide(0.45), across, '#fffde0', () => 1);
      }
      const floor = stage.add(roots, undefined, -2);

      // Each tree is a bolt that grew upwards, forked like his antlers
      const grove = trees.map(([x, z, high], i) => {
        const s = new Sketch();
        const lean = x === 0 ? 0.04 : Math.sign(x) * 0.12;
        const at = (px: number, py: number): Point => [(px + lean * py) * high, py * high, 0];
        const limb = (points: Point[], width: number) => lightning(s, points, width, [1, 0.25, 0], LIT);
        limb([at(0.02, 0.34), at(0.2, 0.5), at(0.16, 0.6), at(0.36, 0.84)], 0.062);
        limb([at(-0.02, 0.24), at(-0.2, 0.42), at(-0.15, 0.5), at(-0.32, 0.72)], 0.062);
        limb([at(0, 0), at(-0.07, 0.26), at(0.05, 0.38), at(-0.05, 0.64), at(0.04, 0.72), at(0, 1.08)], 0.096);
        const mesh = stage.add(s, undefined, -1 + i * 0.1);
        mesh.position.set(x, 0, z);
        return mesh;
      });

      // The charge between the antlers
      const charge = new Sketch();
      if (!stage.light) charge.arc([0, 0, 0], 0, 0.42, 0, Math.PI * 2, 22, '#29e4ff', [0.75, 0], false);
      star(charge, [0, 0, 0.004], 0.36, 0.07, 4, '#ffffff', 0.95);
      const spark = stage.add(charge, rig.head, 2);

      // The team's protection, opening towards them
      const guard = stage.add(fence(new Sketch(), stage.light ? 20 : 32, 1, 0.1, (n) => (n % 2 ? 0.34 : 0.5), [['#0f9fdc', 1, 0, 0.7, 0.1], ['#b8f7ff', 0.45, 0, 0.8, 0]]), undefined, 1);
      const seal = stage.add(new Sketch().arc([0, FLOOR, 0], 0.86, 1, 0, Math.PI * 2, 32, '#29e4ff', [0, 0.85]).arc([0, FLOOR, 0], 1, 1.05, 0, Math.PI * 2, 32, '#201633', [0.8, 0.8]), undefined, -3);
      return (k) => {
        const run = rise(k, 0.37, 0.52);
        floor.scale.set(run, 1, run);
        floor.material.opacity = beat(k, 0.37, 0.4, 0.68, 0.86);
        grove.forEach((tree, i) => {
          const from = 0.44 + i * 0.03;
          const grown = k < from ? 0 : pop(k, from, from + 0.13);
          tree.scale.set(0.5 + grown * 0.5, Math.max(0.001, grown), 1);
          // Lightning never burns evenly
          tree.material.opacity = beat(k, from, from + 0.03, 0.7 + i * 0.02, 0.88) * (0.84 + 0.16 * Math.sin(k * 95 + i * 2.1));
          tree.visible = grown > 0;
        });
        const lit = beat(k, 0.08, 0.26, 0.38, 0.5);
        spark.position.set(0, 0.44, 0.02);
        spark.scale.setScalar(Math.max(0.001, 0.3 + lit * 0.9));
        spark.rotation.z = k * 5;
        spark.material.opacity = lit;
        const open = rise(k, 0.56, 0.84);
        for (const mesh of [guard, seal]) {
          mesh.position.z = open * 0.12;
          mesh.scale.set(0.55 + open * 0.75, 1, 0.55 + open * 0.75);
          mesh.material.opacity = beat(k, 0.56, 0.64, 0.8, 0.99);
        }
        guard.scale.y = Math.max(0.001, pop(k, 0.56, 0.74));
      };
    },
  },

  // Aurelion comes down with the sun rising behind him, and dawn spreads over the floor when he lands
  aurelion: {
    pose(rig, k) {
      const high = 1 - rise(k, 0.1, 0.42);
      const land = beat(k, 0.38, 0.44, 0.47, 0.6);
      const open = beat(k, 0.08, 0.26, 0.74, 1);
      rig.body.position.y += high * high * 0.85;
      rig.body.scale.multiplyScalar(1 - high * 0.25);
      rig.body.scale.y *= 1 - land * 0.13;
      rig.body.scale.x *= 1 + land * 0.06;
      rig.body.rotation.x = high * 0.12 + land * 0.1 - beat(k, 0.5, 0.62, 0.76, 1) * 0.12;
      if (rig.head) rig.head.rotation.x = land * 0.16 - beat(k, 0.5, 0.62, 0.76, 1) * 0.16;
      spread(rig, open * 0.35, 1 + open * 0.45);
      if (rig.halo) {
        rig.halo.scale.multiplyScalar(1 + open * 0.3);
        rig.halo.rotation.z += rise(k, 0.05, 1) * Math.PI;
      }
    },
    build(stage) {
      const around = [0, Math.PI * 2] as const;
      const EMBER = '#a63a0a';
      const rays = new Sketch();
      for (let i = 0; i < 16; i++) {
        const [a, far] = [turn(i, 16), i % 2 ? 1.12 : 1.42];
        const spot = (r: number, side: number, z: number): Point => [Math.cos(a) * r - Math.sin(a) * side, Math.sin(a) * r + Math.cos(a) * side, z];
        if (!stage.light) rays.tri(spot(0.72, -0.17, 0), spot(far + 0.09, 0, 0), spot(0.72, 0.17, 0), EMBER, 0.8);
        rays.tri(spot(0.72, -0.14, 0.004), spot(far, 0, 0.004), spot(0.72, 0.14, 0.004), i % 2 ? '#ff9f1f' : '#ffd23c', 0.92);
      }
      const crownOfRays = stage.add(rays, undefined, -1);
      const disc = new Sketch();
      if (!stage.light) disc.arc([0, 0, 0.006], 0.7, 0.83, ...around, 36, EMBER, [0.85, 0.85], false);
      disc.arc([0, 0, 0.01], 0, 0.79, ...around, 36, '#ffc22e', [0.92, 0.92], false).arc([0, 0, 0.014], 0, 0.62, ...around, 32, '#fff3b8', [0.95, 0.85], false);
      const sun = stage.add(disc);
      const dawn = stage.light ? null : stage.add(fence(new Sketch(), 40, 1, 0.16, (n) => 0.62 + 0.2 * Math.sin(turn(n, 40) * 5), [['#ff8a3c', 1, 0, 0.75, 0], ['#ffe07a', 0.55, 0, 0.8, 0]]), undefined, 1);
      const floor = stage.add(new Sketch()
        .arc([0, FLOOR, 0], 0.2, 0.9, ...around, 32, '#ffd23c', [0, 0.6])
        .arc([0, FLOOR, 0], 0.9, 1, ...around, 32, '#fff6cf', [1, 1])
        .arc([0, FLOOR, 0], 1, 1.06, ...around, 32, '#0b3272', [0.9, 0.9]), undefined, -2);
      return (k) => {
        const up = pop(k, 0.06, 0.4);
        const seen = beat(k, 0.03, 0.14, 0.74, 0.98);
        for (const mesh of [crownOfRays, sun]) {
          mesh.position.set(0, 0.3 + up * 0.72, -0.5);
          mesh.material.opacity = seen;
        }
        const size = 0.45 + up * 0.55 - rise(k, 0.76, 1) * 0.2;
        sun.scale.set(size, size, 1);
        const ray = size * (0.75 + rise(k, 0.3, 0.5) * 0.25);
        crownOfRays.scale.set(ray, ray, 1);
        crownOfRays.rotation.z = k * 1.1;
        const out = rise(k, 0.42, 0.85);
        floor.scale.setScalar(0.45 + out * 1.1);
        floor.material.opacity = beat(k, 0.4, 0.46, 0.68, 0.96);
        if (!dawn) return;
        dawn.scale.set(0.5 + out * 0.95, Math.max(0.001, pop(k, 0.4, 0.56) * (1 - out * 0.45)), 0.5 + out * 0.95);
        dawn.material.opacity = beat(k, 0.4, 0.47, 0.6, 0.92);
      };
    },
  },

  // Sylphina arrives inside a giant bud, which opens into a flower while she twirls out among its petals
  sylphina: {
    pose(rig, k) {
      const open = rise(k, 0.22, 0.46);
      const lift = beat(k, 0.26, 0.48, 0.7, 1);
      rig.body.scale.multiplyScalar(0.72 + open * 0.28);
      rig.body.position.y += lift * 0.4;
      rig.body.rotation.y = rise(k, 0.2, 0.56) * Math.PI * 2;
      rig.body.rotation.x = -lift * 0.08;
      if (rig.head) rig.head.rotation.x = (1 - open) * 0.25 - lift * 0.14;
      spread(rig, lift * (0.3 + Math.sin(k * Math.PI * 9) * 0.2), 0.5 + open * 0.5 + lift * 0.45);
      if (rig.halo) rig.halo.scale.multiplyScalar(0.4 + open * 0.6 + lift * 0.2);
      if (rig.orbiters) {
        rig.orbiters.rotation.y += k * 6;
        rig.orbiters.scale.multiplyScalar(0.5 + open * 0.5 + lift * 0.35);
      }
    },
    build(stage) {
      const flower = stage.add(petals(0, 0, stage.light));
      const cyclone = new Sketch();
      const blown = Array.from({ length: stage.light ? 8 : 15 }, (_, i) => {
        const f = (i + 0.5) / (stage.light ? 8 : 15);
        const [a, r] = [f * Math.PI * 6, 0.75 + f * 0.4];
        return { a, r, y: 0.12 + f * 1.5, color: i % 2 ? '#ffd24d' : '#fffdf4' };
      }).sort((p, q) => Math.sin(p.a) * p.r - Math.sin(q.a) * q.r);
      for (const { a, r, y, color } of blown) {
        const along = (step: number, up: number, grow: number): Point => [Math.cos(a + step) * (r + grow), y + up, Math.sin(a + step) * (r + grow)];
        for (const [size, paint, out] of stage.light ? [[1, color, 0]] as const : [[1.25, '#0a5a40', 0], [1, color, 0.006]] as const) {
          const rim = [along(-0.17 * size, -0.03, out), along(-0.08 * size, 0.07 * size, out), along(0.08 * size, 0.09 * size, out), along(0.18 * size, 0.03, out), along(0.09 * size, -0.05 * size, out), along(-0.08 * size, -0.075 * size, out)];
          for (let n = 1; n < 5; n++) cyclone.leaf(rim[0], rim[n], rim[n + 1], paint);
        }
      }
      const swirl = stage.add(cyclone, undefined, 2);
      const breeze = stage.light ? null : (() => {
        const s = new Sketch();
        for (let r = 0; r < 2; r++) {
          const points = Array.from({ length: 21 }, (_, i): Point => {
            const [a, wide] = [turn(r, 2) + (i / 20) * 5, 0.8 + (i / 20) * 0.42];
            return [Math.cos(a) * wide, 0.05 + (i / 20) * 1.55, Math.sin(a) * wide];
          });
          s.ribbon(points, (f) => Math.sin(f * Math.PI) * 0.07, [0, 1, 0], '#0f9a6a', (f) => Math.sin(f * Math.PI) * 0.8).ribbon(points, (f) => Math.sin(f * Math.PI) * 0.035, [0, 1, 0], '#fff2b8', (f) => Math.sin(f * Math.PI));
        }
        return stage.add(s, undefined, 1);
      })();
      return (k) => {
        const spin = (1 - rise(k, 0, 0.5)) * -3 + k * 0.4;
        petals(pop(k, 0.22, 0.5), spin, stage.light).reshape(flower.geometry);
        const grow = 0.55 + rise(k, 0, 0.16) * 0.45;
        flower.scale.setScalar(grow * (1 - rise(k, 0.78, 1) * 0.3));
        flower.material.opacity = beat(k, 0, 0.07, 0.74, 0.97);
        swirl.rotation.y = -k * 7;
        const wide = 0.6 + rise(k, 0.26, 0.6) * 0.5;
        swirl.scale.set(wide, 0.5 + rise(k, 0.26, 0.6) * 0.6, wide);
        swirl.material.opacity = beat(k, 0.26, 0.38, 0.74, 0.98);
        if (!breeze) return;
        breeze.rotation.y = -k * 6;
        breeze.scale.copy(swirl.scale);
        breeze.material.opacity = beat(k, 0.24, 0.36, 0.68, 0.92);
      };
    },
  },
};

/** The effect at its fullest, held still for reduced motion */
const HIGH_POINT = 0.56;

/** One technique, or one entrance, being played: lives from the first frame of the gesture to the last. */
export class SkillMove {
  private readonly home: { node: THREE.Object3D; position: THREE.Vector3; rotation: THREE.Euler; scale: THREE.Vector3 }[];
  private readonly stage: Stage;
  private readonly show: (k: number) => void;
  private readonly move: Move;
  private readonly rig: AnimatedRig;

  /** `ally` is the place in the world of whoever the technique is for */
  static for(id: CreatureVisualId | ComingHero, rig: AnimatedRig, light: boolean, ally?: THREE.Vector3): SkillMove | null {
    const move = MOVES[id];
    return move && rig.baked ? new SkillMove(move, rig, light, ally) : null;
  }

  /** A guardian stepping out of the portal, to be played along `ARRIVAL` */
  static arriving(id: CreatureVisualId | ComingHero, rig: AnimatedRig, light: boolean): SkillMove | null {
    const move = ARRIVALS[id];
    return move && rig.baked ? new SkillMove(move, rig, light) : null;
  }

  private constructor(move: Move, rig: AnimatedRig, light: boolean, ally?: THREE.Vector3) {
    this.move = move;
    this.rig = rig;
    const moving = [rig.body, rig.head, rig.leftWing, rig.rightWing, rig.halo, rig.orbiters, ...(rig.tails ?? []), ...(rig.ears ?? []), ...(rig.legs ?? []), ...(rig.arms ?? []), ...(rig.hands ?? [])];
    this.home = moving.filter((node) => node !== undefined).map((node) => ({ node, position: node.position.clone(), rotation: node.rotation.clone(), scale: node.scale.clone() }));
    rig.root.updateMatrixWorld();
    this.stage = new Stage(light, ally && rig.root.worldToLocal(ally.clone()).divide(rig.body.scale).setY(0));
    this.stage.root.scale.copy(rig.body.scale);
    rig.root.add(this.stage.root);
    this.show = move.build(this.stage, rig);
  }

  /** Undoes the gesture, so the resting motion starts from the figure as it was built */
  rest(): void {
    for (const { node, position, rotation, scale } of this.home) {
      node.position.copy(position);
      node.rotation.copy(rotation);
      node.scale.copy(scale);
    }
  }

  /** `k` runs from 0 to 1. Call after the resting motion of the same frame. */
  play(k: number, still: boolean): void {
    if (still) this.stage.unfade();
    else this.move.pose(this.rig, k);
    this.show(still ? HIGH_POINT : k);
    if (still) this.stage.fade(beat(k, 0, 0.12, 0.85, 1));
  }

  dispose(): void {
    this.rest();
    this.stage.dispose();
  }
}

/** How long a technique takes in battle */
const TECHNIQUE = 0.9;

/**
 * Plays a creature's unique technique, or a guardian's entrance, on a figure outside the battle.
 * Every frame goes through `frame`, which needs the resting motion to happen in between.
 */
export class TechniqueShow {
  private move: SkillMove | null = null;
  private k = 0;
  private readonly id: CreatureVisualId;
  private readonly rig: AnimatedRig;
  private readonly light: boolean;

  constructor(id: CreatureVisualId, rig: AnimatedRig, light = false) {
    this.id = id;
    this.rig = rig;
    this.light = light;
  }

  get playing(): boolean {
    return this.move !== null;
  }

  /** Starts it. False while one is already playing, or when this figure has none (the older models). */
  play(): boolean {
    if (this.move) return false;
    this.move = SkillMove.arriving(this.id, this.rig, this.light) ?? SkillMove.for(this.id, this.rig, this.light);
    this.k = 0;
    return this.playing;
  }

  /** `resting` is the screen's own `animateRig3D` call */
  frame(dt: number, resting: () => void, still: boolean): void {
    this.move?.rest();
    resting();
    if (!this.move) return;
    this.k += dt / (this.id in ARRIVALS ? ARRIVAL : TECHNIQUE);
    if (this.k < 1) this.move.play(this.k, still);
    else this.dispose();
  }

  /** The effects are made to be seen from the front: while one plays, turns `yaw` to the nearest front */
  face(yaw: number, dt: number): number {
    if (!this.move) return yaw;
    const front = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2;
    return front + (yaw - front) * Math.exp(-dt * 12);
  }

  dispose(): void {
    this.move?.dispose();
    this.move = null;
  }
}
