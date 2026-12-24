import * as THREE from 'three';
import { Sketch, lightning, moveInk, star } from './skillMoves';
import type { ElementType } from './types';

// Shots, contact sparks, shield shards and loose glitter. Each kind is one instanced mesh, so a full screen of them
// costs a handful of draw calls.

type Spot = readonly [number, number];
type Outline = readonly Spot[];

interface Tones {
  ink: string;
  body: string;
  heart: string;
  trail: string;
  /** Pale line outside the dark one, only on shots to run from */
  rim?: string;
}

const TONES: Record<ElementType, Tones> = {
  chama: { ink: '#7a1a12', body: '#ff7a1a', heart: '#ffe88a', trail: '#ffb52e' },
  mare: { ink: '#0b3a86', body: '#22b8f5', heart: '#e6fbff', trail: '#7fdcff' },
  brisa: { ink: '#0a5a40', body: '#2fd07c', heart: '#e2ffd0', trail: '#9af0bf' },
  faisca: { ink: '#5a3a00', body: '#ffd21f', heart: '#fffde0', trail: '#ffe96b' },
  eter: { ink: '#5b2a91', body: '#ffc93a', heart: '#fffbe6', trail: '#d9b8ff' },
};
/** Same shapes, always red: the color says run, the shape says what */
const HOSTILE: Tones = { ink: '#6b0718', body: '#ff3148', heart: '#ffd9d6', trail: '#ff6b6b', rim: '#ffffff' };

const mirrored = (half: Outline): Outline => [...half, ...half.filter(([, y]) => y !== 0).map(([x, y]): Spot => [x, -y]).reverse()];
const EMBER: Outline = [[0.95, 0], [0.72, 0.6], [0, 0.86], [-0.95, 0.78], [-0.6, 0.36], [-1.9, 0.32], [-1.15, -0.06], [-2.05, -0.46], [-0.66, -0.46], [-0.85, -0.86], [0, -0.86], [0.72, -0.6]];
const DROP: Outline = mirrored([[1, 0], [0.82, 0.54], [0.32, 0.84], [-0.3, 0.8], [-1, 0.44], [-2, 0]]);
const BOLT: Outline = [[1.95, 0.05], [-0.3, 0.84], [-0.08, 0.16], [-1.95, -0.05], [0.3, -0.84], [0.08, -0.16]];
const LEAF: Outline = mirrored([[1.45, 0], [0.8, 0.5], [0.05, 0.72], [-0.7, 0.52], [-1.3, 0]]);

/** Fills an outline seen from its middle, `grow` wider all round, turned by `angle` and moved to `at` */
function fill(s: Sketch, outline: Outline, color: string, z: number, { grow = 0, size = 1, angle = 0, at = [0, 0] }: { grow?: number; size?: number; angle?: number; at?: Spot } = {}): void {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const spots = outline.map(([x, y]): [number, number, number] => {
    const far = Math.hypot(x, y);
    const [px, py] = [x * size * (1 + grow / (far * size)), y * size * (1 + grow / (far * size))];
    return [at[0] + px * cos - py * sin, at[1] + px * sin + py * cos, z];
  });
  spots.forEach((spot, i) => s.tri([at[0], at[1], z], spot, spots[(i + 1) % spots.length], color));
}

const inked = (s: Sketch, outline: Outline, tones: Tones, place: { size?: number; angle?: number; at?: Spot } = {}, line = 0.17): void => {
  if (tones.rim) fill(s, outline, tones.rim, 0, { ...place, grow: line * 2 });
  fill(s, outline, tones.ink, 0.004, { ...place, grow: line });
  fill(s, outline, tones.body, 0.008, place);
};

/** A shot flying towards +X, about 1 in radius, with its short trail behind */
function drawShot(element: ElementType, tones: Tones): Sketch {
  const s = new Sketch();
  s.tri([-0.2, 0.62, -0.004], [-3.6, 0, -0.004], [-0.2, -0.62, -0.004], tones.trail, [0.75, 0, 0.75]);
  switch (element) {
    case 'chama':
      inked(s, EMBER, tones);
      fill(s, EMBER, tones.heart, 0.012, { size: 0.52, at: [0.16, 0] });
      break;
    case 'mare':
      inked(s, DROP, tones);
      fill(s, DROP, tones.heart, 0.012, { size: 0.3, at: [0.42, 0.28] });
      inked(s, DROP, tones, { size: 0.24, at: [-2.7, 0.24] }, 0.12);
      break;
    case 'brisa':
      inked(s, LEAF, tones, { angle: 0.3 });
      s.ribbon([[-1.75, -0.56, 0.012], [-0.2, -0.06, 0.012], [1.05, 0.33, 0.012]], () => 0.09, [-0.3, 0.95, 0], tones.heart, () => 1);
      break;
    case 'faisca':
      inked(s, BOLT, tones, {}, 0.2);
      fill(s, BOLT, tones.heart, 0.012, { size: 0.5 });
      break;
    case 'eter':
      if (tones.rim) star(s, [0, 0, 0], 1.95, 0.86, 4, tones.rim, 1);
      star(s, [0, 0, 0.004], 1.68, 0.68, 4, tones.ink, 1);
      star(s, [0, 0, 0.008], 1.32, 0.48, 4, tones.body, 1);
      star(s, [0, 0, 0.012], 0.72, 0.3, 4, tones.heart, 1);
      star(s, [-2.2, 0.3, 0.008], 0.55, 0.2, 4, tones.body, 1);
      break;
  }
  return s;
}

/** The burst left on the body, radius about 1 */
function drawSpark(element: ElementType, tones: Tones): Sketch {
  const s = new Sketch();
  const petals = (count: number, draw: (angle: number, long: boolean) => void): void => {
    for (let i = 0; i < count; i++) draw((i / count) * Math.PI * 2 + 0.3, i % 2 === 0);
  };
  switch (element) {
    case 'chama': {
      // Tongues that all curl the same way
      const curl: Outline = Array.from({ length: 21 }, (_, i): Spot => {
        const [a, r] = [(i / 21) * Math.PI * 2 + (i % 3 === 1 ? 0.2 : 0), [0.5, i % 2 ? 1 : 0.84, 0.56][i % 3]];
        return [Math.cos(a) * r, Math.sin(a) * r];
      });
      fill(s, curl, tones.ink, 0, { grow: 0.09 });
      fill(s, curl, tones.body, 0.004);
      fill(s, curl, tones.trail, 0.008, { size: 0.74 });
      fill(s, curl, '#fffbe0', 0.012, { size: 0.46 });
      break;
    }
    case 'mare':
      s.arc([0, 0, 0], 0.3, 0.52, 0, Math.PI * 2, 18, tones.ink, [1, 1], false).arc([0, 0, 0.004], 0.34, 0.47, 0, Math.PI * 2, 18, tones.heart, [1, 1], false);
      petals(8, (angle, long) => {
        const far = long ? 0.82 : 0.68;
        inked(s, DROP, tones, { size: long ? 0.18 : 0.12, angle, at: [Math.cos(angle) * far, Math.sin(angle) * far] }, 0.05);
      });
      break;
    case 'brisa':
      petals(6, (angle, long) => {
        const far = long ? 0.66 : 0.54;
        inked(s, LEAF, tones, { size: long ? 0.29 : 0.21, angle: angle + 0.55, at: [Math.cos(angle) * far, Math.sin(angle) * far] }, 0.06);
      });
      star(s, [0, 0, 0.012], 0.4, 0.18, 6, tones.heart, 1);
      break;
    case 'faisca':
      petals(6, (angle, long) => {
        const [cos, sin, far] = [Math.cos(angle), Math.sin(angle), long ? 1 : 0.76];
        const bolt = [[0.12, 0], [0.42, 0.13], [0.5, -0.1], [1, 0.02]].map(([x, y]) => [(x * cos - y * sin) * far, (x * sin + y * cos) * far, 0] as const);
        lightning(s, bolt, 0.075, [-sin, cos, 0], { ink: tones.ink, color: tones.body, edge: 2.3, heart: 0.6 });
      });
      star(s, [0, 0, 0.012], 0.42, 0.24, 6, tones.heart, 1);
      break;
    case 'eter':
      star(s, [0, 0, 0], 1.08, 0.36, 8, tones.ink, 1, (i) => (i % 2 ? 0.7 : 1));
      star(s, [0, 0, 0.004], 0.96, 0.29, 8, tones.body, 1, (i) => (i % 2 ? 0.66 : 1));
      star(s, [0, 0, 0.008], 0.5, 0.2, 8, tones.heart, 1);
      break;
  }
  return s;
}

/** A splinter of shield, seen from both sides */
function drawShard(): Sketch {
  const edge = [[0, 1.2], [0.62, 0.1], [0.14, -1], [-0.55, -0.24]] as const;
  const s = new Sketch();
  for (const [size, colors, z] of [[1.28, ['#0b3a86', '#0b3a86'], 0], [1, ['#8fe6ff', '#38bdf8'], 0.01]] as const) {
    const [a, b, c, d] = edge.map(([x, y]) => [x * size, y * size, z] as const);
    const [e, f, g, h] = edge.map(([x, y]) => [x * size, y * size, -z] as const);
    s.tri(a, d, b, colors[0]).tri(d, c, b, colors[1]).tri(e, f, h, colors[0]).tri(h, f, g, colors[1]);
  }
  return s;
}

/** Instances of one drawing: filled again every frame */
class Crowd {
  readonly mesh: THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private readonly capacity: number;

  constructor(sketch: Sketch, material: THREE.MeshBasicMaterial, capacity: number, order: number) {
    this.capacity = capacity;
    this.mesh = new THREE.InstancedMesh(sketch.geometry(), material, capacity);
    // Every crowd carries colors, even the ones that keep them white, so all of them share one GPU program
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3).fill(1), 3);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.renderOrder = order;
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
  }

  put(matrix: THREE.Matrix4, color?: THREE.Color): void {
    if (this.mesh.count >= this.capacity) return;
    if (color) this.mesh.setColorAt(this.mesh.count, color);
    this.mesh.setMatrixAt(this.mesh.count++, matrix);
  }

  finish(): void {
    const { mesh } = this;
    mesh.visible = mesh.count > 0;
    if (!mesh.visible) return;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.dispose();
  }
}

interface Spark {
  element: ElementType;
  at: THREE.Vector3;
  size: number;
  spin: number;
  age: number;
}

interface Shard {
  at: THREE.Vector3;
  speed: THREE.Vector3;
  turn: THREE.Euler;
  size: number;
  age: number;
}

const SPARK_S = 0.2;
const SHARD_S = 0.75;
const GRAVITY = 15;
const { smoothstep } = THREE.MathUtils;

export class ImpactFx {
  readonly group = new THREE.Group();
  private readonly paint = moveInk();
  private readonly shots = new Map<string, Crowd>();
  private readonly bursts = new Map<ElementType, Crowd>();
  private readonly splinters: Crowd;
  private readonly dots: Crowd;
  private sparks: Spark[] = [];
  private shards: Shard[] = [];
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly front = new THREE.Vector3();
  private readonly matrix = new THREE.Matrix4();
  private readonly x = new THREE.Vector3();
  private readonly y = new THREE.Vector3();
  private readonly z = new THREE.Vector3();
  private readonly tint = new THREE.Color();
  private warmed = false;

  constructor() {
    for (const element of Object.keys(TONES) as ElementType[]) {
      this.shots.set(`${element}/ally`, this.crowd(drawShot(element, TONES[element]), 32, 1.2));
      this.shots.set(`${element}/foe`, this.crowd(drawShot(element, HOSTILE), 24, 1.3));
      this.bursts.set(element, this.crowd(drawSpark(element, TONES[element]), 24, 1.4));
    }
    this.splinters = this.crowd(drawShard(), 48, 1.25);
    this.dots = this.crowd(new Sketch().arc([0, 0, 0], 0, 1, 0, Math.PI * 2, 9, '#ffffff', [1, 0.85], false), 160, 1.1);
  }

  private crowd(sketch: Sketch, capacity: number, order: number): Crowd {
    const crowd = new Crowd(sketch, this.paint, capacity, order);
    this.group.add(crowd.mesh);
    return crowd;
  }

  private all(): Crowd[] {
    return [...this.shots.values(), ...this.bursts.values(), this.splinters, this.dots];
  }

  /** Call first, with the camera already in place */
  begin(camera: THREE.Camera): void {
    camera.updateMatrixWorld();
    camera.matrixWorld.extractBasis(this.right, this.up, this.front);
    for (const crowd of this.all()) crowd.mesh.count = 0;
  }

  /** Lays a flat drawing towards the camera, turned by `angle` on the screen */
  private facing(at: THREE.Vector3, angle: number, size: number): THREE.Matrix4 {
    const [cos, sin] = [Math.cos(angle) * size, Math.sin(angle) * size];
    this.x.copy(this.right).multiplyScalar(cos).addScaledVector(this.up, sin);
    this.y.copy(this.right).multiplyScalar(-sin).addScaledVector(this.up, cos);
    this.z.copy(this.front).multiplyScalar(size);
    return this.matrix.makeBasis(this.x, this.y, this.z).setPosition(at);
  }

  /** `vx` and `vz` say where it flies, along the floor */
  shot(element: ElementType, hostile: boolean, at: THREE.Vector3, vx: number, vz: number, radius: number): void {
    const angle = Math.atan2(vx * this.up.x + vz * this.up.z, vx * this.right.x + vz * this.right.z);
    this.shots.get(`${element}/${hostile ? 'foe' : 'ally'}`)?.put(this.facing(at, angle, radius));
  }

  dot(at: THREE.Vector3, size: number, color: string): void {
    this.dots.put(this.facing(at, 0, size), this.tint.set(color));
  }

  spark(element: ElementType, at: THREE.Vector3, size: number): void {
    // Nearer to the camera along its own line: same place on the screen, and the floor does not cut its lower half
    this.sparks.push({ element, at: at.clone().addScaledVector(this.front, size), size, spin: Math.random() * 6, age: 0 });
  }

  shatter(at: THREE.Vector3, reach: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const fast = 2.4 + Math.random() * 2.6;
      this.shards.push({
        at: at.clone().addScaledVector(this.right, Math.cos(a) * reach * 0.6).addScaledVector(this.up, Math.sin(a) * reach * 0.6),
        speed: new THREE.Vector3(Math.cos(a) * fast, 2.6 + Math.sin(a) * fast * 0.8, 1.2 + Math.random() * 1.6),
        turn: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        size: reach * (0.15 + Math.random() * 0.16),
        age: 0,
      });
    }
  }

  /** Call last. Sparks run on real time, so they burst while the fight holds its breath. */
  finish(dt: number, still: boolean): void {
    this.sparks = this.sparks.filter((spark) => {
      const p = spark.age / SPARK_S;
      if (p >= 1) return false;
      const size = still ? 0.8 : (0.85 + 0.3 * (1 - (1 - p) ** 3)) * (1 - smoothstep(p, 0.35, 1));
      this.bursts.get(spark.element)?.put(this.facing(spark.at, spark.spin + (still ? 0 : p * 0.5), spark.size * size));
      spark.age += dt;
      return true;
    });
    this.shards = this.shards.filter((shard) => {
      const p = shard.age / SHARD_S;
      if (p >= 1 || still) return false;
      this.matrix.makeRotationFromEuler(shard.turn).scale(this.x.setScalar(shard.size * (1 - smoothstep(p, 0.6, 1)))).setPosition(shard.at);
      this.splinters.put(this.matrix);
      shard.speed.y -= GRAVITY * dt;
      shard.at.addScaledVector(shard.speed, dt);
      if (shard.at.y < 0.1) {
        shard.at.y = 0.1;
        shard.speed.set(shard.speed.x * 0.5, Math.abs(shard.speed.y) * 0.35, shard.speed.z * 0.5);
      }
      shard.turn.x += dt * 9;
      shard.turn.z += dt * 6;
      shard.age += dt;
      return true;
    });
    for (const crowd of this.all()) crowd.finish();
    // One empty pass, so the first shot does not stop to compile
    if (!this.warmed) this.dots.mesh.visible = this.warmed = true;
  }

  dispose(): void {
    this.group.removeFromParent();
    for (const crowd of this.all()) crowd.dispose();
    this.paint.dispose();
  }
}

/** The element whose shot, spell or color comes closest to `color` */
export function elementLike(color: string): ElementType {
  const wanted = new THREE.Color(color).getHSL({ h: 0, s: 0, l: 0 }).h;
  let [best, gap]: [ElementType, number] = ['eter', Infinity];
  for (const [element, hue] of [['chama', 0.05], ['faisca', 0.13], ['brisa', 0.42], ['mare', 0.55], ['eter', 0.78]] as const) {
    const off = Math.min(Math.abs(hue - wanted), 1 - Math.abs(hue - wanted));
    if (off < gap) [best, gap] = [element, off];
  }
  return best;
}
