import * as THREE from 'three';
import type { AnimatedRig } from './models3d';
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

  constructor(light: boolean) {
    this.light = light;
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

const MOVES: Partial<Record<CreatureVisualId, Move>> = {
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
const ARRIVALS: Partial<Record<CreatureVisualId, Move>> = {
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

  static for(id: CreatureVisualId, rig: AnimatedRig, light: boolean): SkillMove | null {
    const move = MOVES[id];
    return move && rig.baked ? new SkillMove(move, rig, light) : null;
  }

  /** A guardian stepping out of the portal, to be played along `ARRIVAL` */
  static arriving(id: CreatureVisualId, rig: AnimatedRig, light: boolean): SkillMove | null {
    const move = ARRIVALS[id];
    return move && rig.baked ? new SkillMove(move, rig, light) : null;
  }

  private constructor(move: Move, rig: AnimatedRig, light: boolean) {
    this.move = move;
    this.rig = rig;
    const moving = [rig.body, rig.head, rig.leftWing, rig.rightWing, rig.halo, rig.orbiters, ...(rig.tails ?? []), ...(rig.ears ?? [])];
    this.home = moving.filter((node) => node !== undefined).map((node) => ({ node, position: node.position.clone(), rotation: node.rotation.clone(), scale: node.scale.clone() }));
    this.stage = new Stage(light);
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
    if (!still) this.move.pose(this.rig, k);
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
