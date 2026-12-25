import * as THREE from 'three';
import { getCreaturePortrait as getFallback2DPortrait } from './creatureArt';
import type { MeshId } from './creatureMeshes';
import { CREATURES, ELEMENT_META } from './data';
import type { CreatureVisualId, EnemyArchetype, ExpressionStyle } from './types';
import { readyPortraits } from './heroPortraits';

export interface AnimatedRig {
  root: THREE.Group;
  body: THREE.Group;
  head?: THREE.Object3D;
  leftWing?: THREE.Object3D;
  rightWing?: THREE.Object3D;
  tails?: THREE.Object3D[];
  ears?: THREE.Object3D[];
  halo?: THREE.Object3D;
  /** Swing in radians for halos with an up side, such as a crescent; without it the halo spins all the way round */
  haloSway?: number;
  orbiters?: THREE.Object3D;
  weapon?: THREE.Object3D;
  /** Violet mark of the rift: hide it once the creature is freed */
  crack?: THREE.Object3D;
  /** Hidden extras of the armored and explosive mob variants */
  armor?: THREE.Object3D;
  embers?: THREE.Object3D;
  /** Bosses breathe and flap slowly, so the figure keeps its weight */
  boss?: boolean;
  /** Eyes in battle, and the ones that replace them after the rescue */
  gaze?: THREE.Object3D;
  calm?: THREE.Object3D;
  /** An open hand on the right arm, shown and waved once its boss is free */
  palm?: THREE.Group;
  /** Pieces of a hero's head that change with the face shown */
  faces?: { mesh: THREE.Mesh; by: Record<HeroFace, THREE.BufferGeometry> }[];
  /** Extra branches of the crack, shown in the fury phase */
  deepCrack?: THREE.Object3D;
  /** Crown lights, and a loose piece that hovers beside the boss */
  lights?: THREE.Object3D;
  drifter?: THREE.Object3D;
  /** Fists that float beside the body, left first */
  hands?: THREE.Object3D[];
  /** Turn at the shoulder, left first */
  arms?: THREE.Object3D[];
  /** The four legs of a hero that walks on all fours: front pair first, left before right */
  legs?: THREE.Object3D[];
  /** The dream of a hero asleep in a crescent moon: it breathes, and the moon rocks */
  bubble?: THREE.Object3D;
  /** Hangs from the tip of the first tail and swings a little late */
  pendant?: THREE.Object3D;
  /** Stands on the floor: the body never bobs or lunges, only the head strikes */
  rooted?: boolean;
  /** Heroes without legs: gliding on one foot, hopping inside something that stands, or afloat */
  gait?: 'glide' | 'nest' | 'float';
  /** The wings are one cloth with the hood: they only sway, or the cloth would tear at the seam */
  drape?: boolean;
  /** The second arm holds something as big as the head: it pushes it ahead instead of swinging it over the face */
  shield?: boolean;
  riftMaterial?: THREE.MeshBasicMaterial;
  materials: THREE.Material[];
  baseColors: Map<THREE.Material, THREE.Color>;
  emissiveMaterials: THREE.MeshStandardMaterial[];
  /** Geometry comes from the baked cache, which outlives this copy */
  baked?: boolean;
  /** Set by shareLook: materials belong to every mob with the same look, so states swap them instead of recoloring */
  look?: { shared: SharedLook; skin: (readonly [THREE.Mesh, number])[]; state: LookState };
}

/** Eyes of the ten heroes: in battle, celebrating and knocked out */
export type HeroFace = 'gaze' | 'glad' | 'dizzy' | 'tired';
const OTHER_FACES = ['glad', 'dizzy', 'tired'] as const;

type LookState = 'plain' | 'hit' | 'frozen';
export type SharedLook = { plain: THREE.Material[] } & Partial<Record<LookState, THREE.Material[]>>;

// Shared 4-band crisp anime cel-shading ramp texture
let toonGradientTex: THREE.DataTexture | null = null;
function getToonGradient(): THREE.DataTexture {
  if (toonGradientTex) return toonGradientTex;
  const data = new Uint8Array([
    130, 130, 145, 255,
    185, 185, 195, 255,
    235, 235, 240, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  toonGradientTex = tex;
  return tex;
}

function toonMat(color: string | number, emissive?: string | number, emissiveIntensity = 0): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    color: new THREE.Color(color),
    gradientMap: getToonGradient(),
    emissive: emissive ? new THREE.Color(emissive) : new THREE.Color(0x000000),
    emissiveIntensity,
  });
}

function gemMat(color: string | number, emissiveIntensity = 0.45): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    emissive: new THREE.Color(color),
    emissiveIntensity,
    roughness: 0.15,
    metalness: 0.25,
  });
}

function goldMat(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.18,
    roughness: 0.28,
    metalness: 0.72,
  });
}

function inkOutlineMat(): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color: 0x16233b,
    side: THREE.BackSide,
  });
}

const faceTexCache = new Map<string, THREE.CanvasTexture>();

/**
 * Generates an expressive high-resolution anime face texture mapped onto the front of the character's head,
 * with 4 distinct anime personality archetypes (cheerful, serene, cool, imperial) plus fierce boss eyes.
 */
function getAnimeFaceTexture(
  skinColor: string,
  eyeColor: string,
  fierce = false,
  expression: ExpressionStyle = 'cheerful',
  blushColor = '#fda4af'
): THREE.CanvasTexture {
  const key = `${skinColor}_${eyeColor}_${fierce ? 'f' : expression}`;
  const cached = faceTexCache.get(key);
  if (cached) return cached;

  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  // Base face fill
  ctx.fillStyle = skinColor;
  ctx.fillRect(0, 0, size, size);

  // Subtle warm shading on top forehead
  const topGrad = ctx.createLinearGradient(0, 0, 0, size * 0.45);
  topGrad.addColorStop(0, 'rgba(22, 35, 59, 0.08)');
  topGrad.addColorStop(1, 'rgba(22, 35, 59, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, size, size * 0.45);

  const cx = size * 0.5;
  const cy = size * 0.52;

  if (!fierce) {
    // Soft rosy anime cheeks (stronger on cheerful/serene)
    const blushAlpha = expression === 'cheerful' ? 'cc' : expression === 'serene' ? '99' : '55';
    for (const side of [-1, 1]) {
      const g = ctx.createRadialGradient(cx + side * 46, cy + 20, 2, cx + side * 46, cy + 20, 20);
      g.addColorStop(0, blushColor + blushAlpha);
      g.addColorStop(1, blushColor + '00');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx + side * 46, cy + 20, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distinct anime eyes per personality!
    for (const side of [-1, 1]) {
      const ex = cx + side * 34;
      const ey = cy - 4;
      const eyeH = expression === 'cheerful' ? 22 : expression === 'serene' ? 16 : 18;
      const eyeW = expression === 'imperial' ? 19 : 17;

      // White sclera
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, ey, eyeW, eyeH, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rich gradient iris
      const irisG = ctx.createLinearGradient(ex, ey - eyeH, ex, ey + eyeH);
      irisG.addColorStop(0, '#16233b');
      irisG.addColorStop(0.42, expression === 'imperial' ? '#f59e0b' : eyeColor);
      irisG.addColorStop(1, '#fef9c3');
      ctx.fillStyle = irisG;
      ctx.beginPath();
      ctx.ellipse(ex, ey + 1, eyeW * 0.76, eyeH * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pupil (slit-like vertical heroic glow on imperial, deep round on others)
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(ex, ey + 1, expression === 'imperial' ? 4.5 : 6.5, expression === 'imperial' ? 11 : 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Double anime specular highlights (star sparkle on serene!)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 5, ey - 6, expression === 'cheerful' ? 6 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + 5, ey + 6, 2.7, 0, Math.PI * 2);
      ctx.fill();

      // Upper eyelash
      ctx.strokeStyle = '#16233b';
      ctx.lineWidth = expression === 'imperial' ? 7 : 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (expression === 'cool' || expression === 'imperial') {
        ctx.moveTo(ex - side * 18, ey - eyeH * 0.55);
        ctx.quadraticCurveTo(ex, ey - eyeH - 2, ex + side * 20, ey - eyeH * 0.85);
      } else {
        ctx.arc(ex, ey + 2, eyeW + 1, Math.PI * 1.12, Math.PI * 1.88);
      }
      ctx.stroke();

      // Expressive anime eyebrow
      ctx.strokeStyle = '#16233b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      if (expression === 'cheerful') {
        ctx.arc(ex, ey - 20, 12, Math.PI * 1.18, Math.PI * 1.82);
      } else if (expression === 'serene') {
        ctx.moveTo(ex - 11, ey - 25);
        ctx.quadraticCurveTo(ex, ey - 29, ex + 11, ey - 24);
      } else {
        // Confident angled brow for cool & imperial heroes
        ctx.moveTo(ex - side * 14, ey - 22);
        ctx.lineTo(ex + side * 12, ey - 28);
      }
      ctx.stroke();
    }

    // Imperial legend golden cheek/forehead rune mark
    if (expression === 'imperial') {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 34);
      ctx.lineTo(cx + 6, cy - 26);
      ctx.lineTo(cx, cy - 18);
      ctx.lineTo(cx - 6, cy - 26);
      ctx.closePath();
      ctx.fill();
    }

    // Personality-specific mouth!
    ctx.strokeStyle = '#16233b';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    if (expression === 'cheerful') {
      // Bright open anime smile
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(cx, cy + 20, 10, 0.08, Math.PI - 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (expression === 'cool' || expression === 'imperial') {
      // Confident protagonist smirk
      ctx.beginPath();
      ctx.moveTo(cx - 9, cy + 24);
      ctx.quadraticCurveTo(cx + 2, cy + 26, cx + 11, cy + 19);
      ctx.stroke();
    } else {
      // Serene gentle smile
      ctx.beginPath();
      ctx.arc(cx, cy + 19, 8, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }
  } else {
    // Fierce glowing boss/monster eyes
    for (const side of [-1, 1]) {
      const ex = cx + side * 36;
      const ey = cy - 4;
      ctx.fillStyle = '#16233b';
      ctx.beginPath();
      ctx.moveTo(ex - side * 22, ey - 4);
      ctx.lineTo(ex + side * 20, ey - 18);
      ctx.lineTo(ex + side * 14, ey + 12);
      ctx.lineTo(ex - side * 16, ey + 10);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.moveTo(ex - side * 15, ey - 2);
      ctx.lineTo(ex + side * 14, ey - 11);
      ctx.lineTo(ex + side * 10, ey + 7);
      ctx.lineTo(ex - side * 11, ey + 5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, ey - 2, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  faceTexCache.set(key, tex);
  return tex;
}

function createWingGroup(
  side: -1 | 1,
  colorA: string | number,
  colorB: string | number,
  layers = 3,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  const matA = toonMat(colorA);
  const matB = toonMat(colorB, colorB, 0.12);

  for (let i = 0; i < layers; i++) {
    const len = (0.78 - i * 0.14) * scale;
    const w = (0.28 - i * 0.04) * scale;
    const geo = new THREE.ConeGeometry(w, len, 5);
    geo.scale(1, 1, 0.3);
    const feather = new THREE.Mesh(geo, i % 2 === 0 ? matA : matB);
    feather.position.set(side * (0.22 + len * 0.42), (0.16 - i * 0.15) * scale, -0.05 - i * 0.04);
    feather.rotation.z = side * (-Math.PI * 0.42 - i * 0.22);
    feather.rotation.y = side * -0.25;
    g.add(feather);
  }
  return g;
}

type LoftStation = readonly [x: number, y: number, z: number, radius: number];

/**
 * Joins tapered, flat-shaded tubes into one geometry, so a multi-pointed shape costs a single draw call.
 * `grow` inflates the radii to build a matching inverted-hull ink outline.
 */
function facetedLoft(paths: LoftStation[][], sides = 6, grow = 0): THREE.BufferGeometry {
  const positions: number[] = [];
  for (const path of paths) {
    const points = path.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const rings = path.map(([, , , radius], i) => {
      const tangent = points[Math.min(i + 1, points.length - 1)].clone().sub(points[Math.max(i - 1, 0)]).normalize();
      const u = new THREE.Vector3(1, 0, 0).addScaledVector(tangent, -tangent.x).normalize();
      const v = tangent.clone().cross(u);
      const center = points[i].clone();
      if (i === path.length - 1) center.addScaledVector(tangent, grow * 2);
      const r = radius > 0 ? radius + grow : 0;
      return Array.from({ length: sides }, (_, k) => {
        const a = (k / sides) * Math.PI * 2;
        return center.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(v, Math.sin(a) * r);
      });
    });
    for (let i = 0; i < rings.length - 1; i++) {
      for (let k = 0; k < sides; k++) {
        const n = (k + 1) % sides;
        const a = rings[i][k];
        const b = rings[i][n];
        const c = rings[i + 1][n];
        const d = rings[i + 1][k];
        positions.push(...a, ...b, ...c);
        if (path[i + 1][3] > 0) positions.push(...a, ...c, ...d);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

function collectRigMaterials(rig: AnimatedRig): void {
  rig.root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m.side === THREE.BackSide) continue; // keep anime cel-ink outlines crisp #16233b!
        if (!rig.materials.includes(m)) {
          rig.materials.push(m);
          if ('color' in m && m.color instanceof THREE.Color) {
            rig.baseColors.set(m, m.color.clone());
          }
          if (m instanceof THREE.MeshStandardMaterial) {
            rig.emissiveMaterials.push(m);
          }
        }
      }
    }
  });
}

// --- SCULPTED CREATURES: parts modeled in 3D Builds from art/<id>/v1.png, baked by art/kitsune_sol/3d/montar.mjs ---
/** Base color plus either an unlit fill (flat) or a two-tone ramp: `shade` is the dark tone, covering `shadeSteps` of 8 */
/** With `core`, an unlit round thing glows from the middle, wherever the camera is: center tone, middle tone, then its own color */
type CreatureLayer = { color: string } & ({ flat: true; core?: readonly [string, string] } | { shade: number; shadeSteps: number; glow: number });
type CreaturePart = {
  pivot: readonly [number, number, number];
  role?: 'head' | 'ear' | 'wing' | 'tail' | 'halo' | 'orbiters' | 'crack' | 'armor' | 'embers' | 'gaze' | 'calm' | 'deepCrack' | 'lights' | 'drifter' | 'hand' | 'arm' | 'leg' | 'bubble' | 'pendant' | 'palm';
  /** Drawn as part of the head, only while it shows this face: no extra draw calls. Shares the pivot of the head */
  face?: HeroFace;
  /** Follows the head instead of the body */
  onHead?: boolean;
  /** Follows this other part, listed before it: a pinwheel on its arm, a chick's head on the chick */
  on?: string;
  /** Also placed mirrored, as a second moving part on the left */
  twin?: boolean;
  /** Modeled facing forward around its own origin, then set down here and turned (radians): a figure lying across its perch */
  place?: readonly [number, number, number];
  turn?: number;
};
export interface CreatureMesh {
  size: number;
  ink: string;
  haloSway?: number;
  boss?: boolean;
  rooted?: boolean;
  gait?: 'glide' | 'nest' | 'float';
  drape?: boolean;
  /** The second arm holds something as big as the head: it pushes it ahead instead of swinging it over the face */
  shield?: boolean;
  layers: Record<string, CreatureLayer>;
  /** Moving parts, head before ears. Pivots are in body space and positions are stored relative to them */
  parts: Record<string, CreaturePart>;
  /** Int16 steps per game unit */
  scale: number;
  /** [part, layer, painted color, ink outline thickness, vertices, indices, 1 if mirrored inside the part] */
  chunks: readonly (readonly [string, string, string, number, number, number, number])[];
  /** Base64 of Int16 positions, then Uint16 index codes, then Int8 normals, each in chunk order */
  data: string;
}

const sculptedMeshes = new Map<MeshId, CreatureMesh>();
/** Creatures without a registered mesh fall back to their older primitive-based model. */
export function registerCreatureMesh(id: MeshId, mesh: CreatureMesh): void {
  sculptedMeshes.set(id, mesh);
  refreshPortrait(id);
}

const missingMeshes = new Set<MeshId>();
/** The file is not coming: from here on the older model stands in, portraits included. */
export function giveUpOnMesh(id: MeshId): void {
  missingMeshes.add(id);
  refreshPortrait(id);
}

const INK_LAYER = 'ink';
/** The same contour without the small pieces (eyes, claws, studs), for the light quality */
const LIGHT_INK = 'lightInk';
/** In game units: pieces whose longest side is shorter have no contour in the light quality */
const LIGHT_INK_MIN = 0.55;
const RIFT_LAYER = 'rift';
type PartGeometries = Map<string, THREE.BufferGeometry>;
/** Longest stretch of decoding between two frames */
const WARM_SLICE_MS = 6;
const sculptedGeometries = new Map<CreatureMesh, Map<string, PartGeometries>>();

/** Decoded once and shared by every copy on screen; dispose() only frees the GPU copy, so reuse is safe. */
function getSculptedGeometries(mesh: CreatureMesh): Map<string, PartGeometries> {
  const cached = sculptedGeometries.get(mesh);
  if (cached) return cached;
  const work = sculptGeometries(mesh);
  for (;;) {
    const { done, value } = work.next();
    if (done) return value;
  }
}

/** Decodes a baked mesh ahead of its first use, the slow part of building it, a little at a time so the screen never stops */
export async function warmMesh(mesh: CreatureMesh): Promise<void> {
  if (sculptedGeometries.has(mesh)) return;
  const work = sculptGeometries(mesh);
  let start = performance.now();
  while (!work.next().done) {
    if (performance.now() - start < WARM_SLICE_MS) continue;
    await new Promise((next) => setTimeout(next));
    if (sculptedGeometries.has(mesh)) return; // someone needed it at once
    start = performance.now();
  }
}

export async function warmCreature(id: CreatureVisualId | EnemyArchetype): Promise<void> {
  const mesh = sculptedMeshes.get(id);
  if (mesh) await warmMesh(mesh);
}

/** Pauses between pieces, for whoever wants to share the work among frames */
function* sculptGeometries(mesh: CreatureMesh): Generator<void, Map<string, PartGeometries>> {
  const bytes = Uint8Array.from(atob(mesh.data), (ch) => ch.charCodeAt(0));
  const vertexTotal = mesh.chunks.reduce((sum, chunk) => sum + chunk[4], 0);
  const indexTotal = mesh.chunks.reduce((sum, chunk) => sum + chunk[5], 0);
  const steps = new Int16Array(bytes.buffer, 0, vertexTotal * 3);
  const codes = new Uint16Array(bytes.buffer, steps.byteLength, indexTotal);
  const directions = new Int8Array(bytes.buffer, steps.byteLength + codes.byteLength, vertexTotal * 3);

  type Buffers = { position: number[]; normal: number[]; color: number[]; index: number[]; light?: number[]; faces?: Partial<Record<HeroFace, number[]>> };
  const buffers = new Map<string, Map<string, Buffers>>();
  const bufferFor = (part: string, layer: string): Buffers => {
    const layers = buffers.get(part) ?? new Map<string, Buffers>();
    buffers.set(part, layers);
    const found = layers.get(layer) ?? { position: [], normal: [], color: [], index: [] };
    layers.set(layer, found);
    return found;
  };

  const head = Object.keys(mesh.parts).find((name) => mesh.parts[name].role === 'head');
  const indexFor = (target: Buffers, face?: HeroFace): number[] => (face ? ((target.faces ??= {})[face] ??= []) : target.index);

  const corners = new Map<string, { hull: Buffers; slot: number; push: THREE.Vector3; ink: number }>();
  let v0 = 0;
  let i0 = 0;
  for (const [name, layer, color, ink, vertexCount, indexCount, pair] of mesh.chunks) {
    yield;
    const { face } = mesh.parts[name];
    const part = face && head ? head : name;
    // Each code counts back from the next vertex not used yet
    let next = 0;
    const indices = Array.from(codes.subarray(i0, i0 + indexCount), (code) => (code === 0 ? next++ : next - code));
    // Stored relative to the layer base, so hit-flash and freeze tints still reach painted areas
    const tint = new THREE.Color(color);
    const base = new THREE.Color(mesh.layers[layer].color);
    const target = bufferFor(part, layer);
    const reach = [0, 1, 2].map((axis) => {
      let [low, high] = [Infinity, -Infinity];
      for (let v = v0 * 3 + axis; v < (v0 + vertexCount) * 3; v += 3) [low, high] = [Math.min(low, steps[v]), Math.max(high, steps[v])];
      return high - low;
    });
    const large = (Math.max(...reach) / mesh.scale) * mesh.size >= LIGHT_INK_MIN;
    for (const side of pair ? [1, -1] : [1]) {
      const wound = side === 1 ? indices : indices.slice().reverse();
      const first = target.position.length / 3;
      for (let v = v0 * 3; v < (v0 + vertexCount) * 3; v += 3) {
        target.position.push((side * steps[v]) / mesh.scale, steps[v + 1] / mesh.scale, steps[v + 2] / mesh.scale);
        target.normal.push((side * directions[v]) / 127, directions[v + 1] / 127, directions[v + 2] / 127);
        target.color.push(tint.r / base.r, tint.g / base.g, tint.b / base.b);
      }
      const drawn = indexFor(target, face);
      for (const i of wound) drawn.push(first + i);
      if (ink === 0) continue;

      // Inverted hull: vertices that share a place move together, so the contour stays closed at hard edges
      const hull = bufferFor(part, INK_LAYER);
      const slots: number[] = [];
      for (let v = v0 * 3; v < (v0 + vertexCount) * 3; v += 3) {
        const [x, y, z] = [side * steps[v], steps[v + 1], steps[v + 2]];
        const key = `${name},${x},${y},${z}`;
        let corner = corners.get(key);
        if (!corner) {
          corner = { hull, slot: hull.position.length / 3, push: new THREE.Vector3(), ink };
          corners.set(key, corner);
          hull.position.push(x / mesh.scale, y / mesh.scale, z / mesh.scale);
        }
        corner.push.add(new THREE.Vector3(side * directions[v], directions[v + 1], directions[v + 2]));
        slots.push(corner.slot);
      }
      const outlined = indexFor(hull, face);
      for (const i of wound) outlined.push(slots[i]);
      if (large) for (const i of wound) (hull.light ??= []).push(slots[i]);
    }
    v0 += vertexCount;
    i0 += indexCount;
  }
  for (const { hull, slot, push, ink } of corners.values()) {
    push.normalize().multiplyScalar(ink);
    push.toArray([0, 0, 0]).forEach((offset, axis) => (hull.position[slot * 3 + axis] += offset));
  }
  yield;

  const result = new Map<string, PartGeometries>();
  for (const [part, layers] of buffers) {
    yield;
    const geometries: PartGeometries = new Map();
    for (const [layer, data] of layers) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(data.position, 3));
      if (layer !== INK_LAYER) {
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(data.normal, 3));
        geo.setAttribute('color', new THREE.Float32BufferAttribute(data.color, 3));
      }
      const { index, faces } = data;
      geo.setIndex(faces ? [...index, ...(faces.gaze ?? [])] : index);
      geometries.set(layer, geo);
      if (faces) {
        // Same vertices, another list of triangles
        const by: Partial<Record<HeroFace, THREE.BufferGeometry>> = { gaze: geo };
        for (const face of OTHER_FACES) {
          const other = new THREE.BufferGeometry();
          for (const [key, attribute] of Object.entries(geo.attributes)) other.setAttribute(key, attribute);
          other.setIndex([...index, ...(faces[face] ?? [])]);
          by[face] = other;
        }
        geo.userData.faces = by;
      }
      if (layer !== INK_LAYER) continue;
      const light = new THREE.BufferGeometry();
      light.setAttribute('position', geo.attributes.position);
      light.setIndex(data.light ?? []);
      geometries.set(LIGHT_INK, light);
    }
    result.set(part, geometries);
  }
  sculptedGeometries.set(mesh, result);
  return result;
}

// Two flat tones with a hard terminator, as painted on the reference sheets
const shadeRamps = new Map<string, THREE.DataTexture>();
function getShadeRamp(shade: number, shadeSteps: number): THREE.DataTexture {
  const key = `${shade}_${shadeSteps}`;
  const cached = shadeRamps.get(key);
  if (cached) return cached;
  const data = new Uint8Array(Array.from({ length: 8 }, (_, i) => (i < shadeSteps ? shade : 255)).flatMap((t) => [t, t, t, 255]));
  const ramp = new THREE.DataTexture(data, 8, 1, THREE.RGBAFormat);
  ramp.minFilter = THREE.NearestFilter;
  ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  shadeRamps.set(key, ramp);
  return ramp;
}

const glowFromVertices: THREE.Material['onBeforeCompile'] = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= vColor.rgb;');
};

/**
 * Lets a frozen figure turn blue whatever its own color, which a tint cannot do: the painted tones become tones of ice,
 * and shaded layers also get a pale rim, like a thin shell. Mobs have their violet crack among the unlit details, so
 * violet there stays as it is. The amount lives in `userData.frost`. The ice of tall figures is deeper towards the floor,
 * which may be ice as well.
 */
function addFrost(material: THREE.Material, glow: boolean, tall: boolean, core?: readonly [string, string]): void {
  const rim = material instanceof THREE.MeshToonMaterial;
  material.userData.frost = { value: 0 };
  // Clones share this function but have their own data, so it reads them from the material being compiled
  material.onBeforeCompile = function (this: THREE.Material, shader, renderer) {
    if (glow) glowFromVertices.call(this, shader, renderer);
    shader.uniforms.frost = this.userData.frost;
    if (core) {
      shader.uniforms.core = { value: core.map((tone) => new THREE.Color(tone)) };
      shader.vertexShader = `varying vec3 coreNormal;\nvarying vec3 coreEye;\n${shader.vertexShader}`.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\ncoreNormal = normalMatrix * normal;\ncoreEye = -mvPosition.xyz;'
      );
      shader.fragmentShader = `uniform vec3 core[2];\nvarying vec3 coreNormal;\nvarying vec3 coreEye;\n${shader.fragmentShader}`.replace(
        '#include <opaque_fragment>',
        `float facing = dot(normalize(coreNormal), normalize(coreEye));
        float away = sqrt(max(0.0, 1.0 - facing * facing));
        outgoingLight = mix(outgoingLight, core[1] * diffuse, 1.0 - smoothstep(0.62, 0.74, away));
        outgoingLight = mix(outgoingLight, core[0] * diffuse, 1.0 - smoothstep(0.26, 0.4, away));
        #include <opaque_fragment>`
      );
    }
    if (tall) {
      shader.vertexShader = `varying float frostHeight;\n${shader.vertexShader}`.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nfrostHeight = (modelMatrix * vec4(transformed, 1.0)).y;'
      );
    }
    shader.fragmentShader = `uniform float frost;\n${tall ? 'varying float frostHeight;\n' : ''}${shader.fragmentShader}`.replace(
      '#include <opaque_fragment>',
      `float tone = clamp(dot(outgoingLight, vec3(0.3, 0.55, 0.15)) * 1.25, 0.0, 1.0);
      vec3 ice = mix(vec3(0.01, 0.13, 0.55), vec3(0.36, 0.82, 1.0), pow(tone, 0.8));
      ${rim ? 'ice = mix(ice, vec3(0.85, 0.98, 1.0), smoothstep(0.5, 0.8, 1.0 - abs(dot(normal, normalize(vViewPosition)))));' : ''}
      ${tall ? 'ice *= mix(vec3(0.2, 0.42, 0.72), vec3(1.0), smoothstep(0.3, 2.9, frostHeight));' : ''}
      ${rim ? 'float cover = frost;' : 'float cover = outgoingLight.g < 0.6 * min(outgoingLight.r, outgoingLight.b) ? 0.0 : frost;'}
      outgoingLight = mix(outgoingLight, ice, cover);
      #include <opaque_fragment>`
    );
  };
  material.customProgramCacheKey = () => `frost ${rim} ${glow} ${tall} ${core ?? ''}`;
}
/** How much of the figure's own color the ice hides */
const FROST_COVER = 0.86;

const ON_HEAD = new Set<CreaturePart['role']>(['ear', 'gaze', 'calm', 'lights']);

function buildSculptedCreature(mesh: CreatureMesh): AnimatedRig {
  const materials = new Map<string, THREE.Material>();
  for (const [name, layer] of Object.entries(mesh.layers)) {
    materials.set(
      name,
      'flat' in layer
        ? new THREE.MeshBasicMaterial({ color: layer.color, vertexColors: true })
        : new THREE.MeshToonMaterial({
            color: layer.color,
            gradientMap: getShadeRamp(layer.shade, layer.shadeSteps),
            vertexColors: true,
            emissive: layer.color,
            emissiveIntensity: layer.glow,
          })
    );
  }
  // On a white base every hue lives in the vertices, so the glow has to follow them too. The violet crack never freezes.
  for (const [name, layer] of Object.entries(mesh.layers)) {
    if (name !== RIFT_LAYER) addFrost(materials.get(name)!, !('flat' in layer) && layer.color === '#ffffff', mesh.boss === true, 'flat' in layer ? layer.core : undefined);
  }
  // Pushed slightly back in depth, so the hull never surfaces as hairlines where two parts touch
  const ink = new THREE.MeshBasicMaterial({ color: mesh.ink, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: 60 });
  materials.set(INK_LAYER, ink);

  const root = new THREE.Group();
  const body = new THREE.Group();
  body.scale.setScalar(mesh.size);
  root.add(body);
  const rig: AnimatedRig = { root, body, haloSway: mesh.haloSway, boss: mesh.boss, rooted: mesh.rooted, gait: mesh.gait, drape: mesh.drape, shield: mesh.shield, materials: [], baseColors: new Map(), emissiveMaterials: [], baked: true };

  const geometries = getSculptedGeometries(mesh);
  const carriers = new Map<string, { group: THREE.Group; at: THREE.Vector3 }>();
  for (const [name, { pivot, role, twin, onHead, on, face, place, turn = 0 }] of Object.entries(mesh.parts)) {
    if (face) continue;
    const carrier = on ? carriers.get(on) : undefined;
    const parent = carrier ? carrier.group : rig.head && (onHead || (role && ON_HEAD.has(role))) ? rig.head : role === 'pendant' ? (rig.tails?.[0] ?? body) : body;
    for (const side of twin ? [-1, 1] : [1]) {
      const group = new THREE.Group();
      group.position.set(side * pivot[0], pivot[1], pivot[2]).sub(carrier ? carrier.at : parent.position);
      carriers.set(name, { group, at: new THREE.Vector3(side * pivot[0], pivot[1], pivot[2]) });
      group.scale.x = side; // three flips the winding of mirrored parts by itself
      const layers: PartGeometries = geometries.get(name) ?? new Map();
      for (const [layer, geo] of layers) {
        if (layer === LIGHT_INK) continue;
        const piece = new THREE.Mesh(geo, materials.get(layer));
        if (layer === INK_LAYER) piece.userData.ink = { full: geo, light: layers.get(LIGHT_INK) };
        if (geo.userData.faces) (rig.faces ??= []).push({ mesh: piece, by: geo.userData.faces });
        group.add(piece);
      }
      let holder = parent;
      if (place) {
        holder = new THREE.Group();
        holder.position.fromArray(place);
        holder.rotation.y = turn;
        parent.add(holder);
      }
      holder.add(group);
      if (role === 'ear') (rig.ears ??= []).push(group);
      else if (role === 'tail') (rig.tails ??= []).push(group);
      else if (role === 'hand') (rig.hands ??= []).push(group);
      else if (role === 'arm') (rig.arms ??= []).push(group);
      else if (role === 'leg') (rig.legs ??= []).push(group);
      else if (role === 'wing') rig[side < 0 ? 'leftWing' : 'rightWing'] = group;
      else if (role) rig[role] = group;
      // Orbiters show once animateRig3D sets them in motion; armor and embers only on their mob variant
      if (role === 'orbiters' || role === 'armor' || role === 'embers' || role === 'calm' || role === 'deepCrack' || role === 'palm') group.visible = false;
    }
  }
  collectRigMaterials(rig);
  const rift = materials.get(RIFT_LAYER);
  if (rift instanceof THREE.MeshBasicMaterial) {
    rig.riftMaterial = rift;
    rift.userData.neverFreezes = true;
  }
  return rig;
}

/** Swaps the eyes of a hero; the older models and everyone else keep the only face they have */
export function setFace(rig: AnimatedRig, face: HeroFace): void {
  for (const { mesh, by } of rig.faces ?? []) {
    const { ink } = mesh.userData;
    if (!ink || mesh.geometry === ink.full) mesh.geometry = by[face];
    if (ink) ink.full = by[face];
  }
}

/** Light quality: only the large pieces keep their contour */
export function setLightInk(rig: AnimatedRig, light: boolean): void {
  rig.root.traverse((o) => {
    if (o instanceof THREE.Mesh && o.userData.ink) o.geometry = light ? o.userData.ink.light : o.userData.ink.full;
  });
}

/** Gives the rig the materials of the first one with the same key, tints included. Whoever owns `looks` disposes them. */
export function shareLook(rig: AnimatedRig, key: string, looks: Map<string, SharedLook>): void {
  const own: THREE.Material[] = [];
  const skin: [THREE.Mesh, number][] = [];
  rig.root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    if (!own.includes(o.material)) own.push(o.material);
    skin.push([o, own.indexOf(o.material)]);
  });
  let shared = looks.get(key);
  if (shared) own.forEach((m) => m.dispose());
  else {
    for (const [m, base] of rig.baseColors) (m as THREE.MeshBasicMaterial).color.copy(base);
    shared = { plain: own };
    looks.set(key, shared);
  }
  for (const [mesh, i] of skin) mesh.material = shared.plain[i];
  rig.look = { shared, skin, state: 'plain' };
  rig.materials = [];
  rig.baseColors.clear();
}

export function disposeLooks(looks: Map<string, SharedLook>): void {
  for (const look of looks.values()) for (const list of Object.values(look)) list.forEach((m) => m.dispose());
  looks.clear();
}

/** Frees what belongs only to this copy; baked geometry and shared looks stay for the others. */
export function disposeRig(rig: AnimatedRig): void {
  rig.root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    if (!rig.look) for (const m of [o.material].flat()) m.dispose();
    if (!rig.baked) o.geometry.dispose();
  });
}

export interface SceneryProps {
  root: THREE.Group;
  /** Moving pieces by name; `userData.y` keeps their resting height */
  parts: Map<string, THREE.Group>;
  dispose(): void;
}

/** Arena props: same baked format as the creatures, but unlit. `mood` recolors each linear vertex color in place, except in the parts named in `plain`. */
export function buildSceneryProps(mesh: CreatureMesh, mood?: (color: THREE.Color, up: number) => void, plain: string[] = []): SceneryProps {
  const paint = new THREE.MeshBasicMaterial({ vertexColors: true });
  const inkColor = new THREE.Color(mesh.ink);
  mood?.(inkColor, 0);
  const ink = new THREE.MeshBasicMaterial({ color: inkColor, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: 60 });
  const root = new THREE.Group();
  root.scale.setScalar(mesh.size);
  const parts = new Map<string, THREE.Group>();
  const used: THREE.BufferGeometry[] = [];
  const color = new THREE.Color();
  for (const [name, layers] of getSculptedGeometries(mesh)) {
    const group = new THREE.Group();
    group.position.fromArray(mesh.parts[name].pivot);
    group.userData.y = group.position.y;
    for (const [layer, shared] of layers) {
      if (layer === LIGHT_INK) continue;
      let geo = shared;
      if (mood && layer !== INK_LAYER && !plain.includes(name)) {
        geo = shared.clone();
        const { color: colors, normal } = geo.attributes;
        for (let i = 0; i < colors.count; i++) {
          color.fromBufferAttribute(colors, i);
          mood(color, normal.getY(i));
          colors.setXYZ(i, color.r, color.g, color.b);
        }
      }
      used.push(geo);
      group.add(new THREE.Mesh(geo, layer === INK_LAYER ? ink : paint));
    }
    root.add(group);
    parts.set(name, group);
  }
  return { root, parts, dispose: () => [paint, ink, ...used].forEach((item) => item.dispose()) };
}

/**
 * Builds an articulated, stylized cel-shaded 3D anime character rig for any of the 12 collectible creatures.
 */
export function buildCreatureModel3D(id: CreatureVisualId): AnimatedRig {
  const sculpted = sculptedMeshes.get(id);
  if (sculpted) return buildSculptedCreature(sculpted);

  const def = CREATURES[id];
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const primary = toonMat(def.primaryColor);
  const secondary = toonMat(def.secondaryColor);
  const accent = toonMat(def.accentColor, def.accentColor, 0.14);
  const crystal = gemMat(def.accentColor, 0.55);
  const gold = goldMat();
  const outline = inkOutlineMat();

  // Expressive anime face front plate + sculpted chibi-heroic head
  const head = new THREE.Group();
  head.position.set(0, 0.92, 0.05);
  head.rotation.x = -0.18;
  body.add(head);

  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), secondary);
  headSphere.scale.set(1.04, 0.96, 0.98);
  head.add(headSphere);

  // Inverted-hull anime cel-ink outline around head
  const headOutline = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 14), outline);
  headOutline.scale.set(1.09, 1.01, 1.03);
  head.add(headOutline);

  // Curved anime face plane sitting flush on front of head (+Z faces enemies or camera!)
  const faceTex = getAnimeFaceTexture(def.secondaryColor, def.primaryColor, false, def.expression);
  const faceMat = new THREE.MeshToonMaterial({ map: faceTex, gradientMap: getToonGradient() });
  const facePlate = new THREE.Mesh(
    new THREE.SphereGeometry(0.468, 20, 14, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.24, Math.PI * 0.54),
    faceMat
  );
  facePlate.rotation.y = Math.PI * 0.5; // align center of partial sphere to +Z!
  head.add(facePlate);

  // Stylized anime hair cap / hood over top & back of head
  const hood = new THREE.Mesh(
    new THREE.SphereGeometry(0.485, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.54),
    primary
  );
  hood.rotation.x = -0.32;
  hood.position.set(0, 0.04, -0.04);
  head.add(hood);

  // Cute anime bangs tuft on forehead
  const bang = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 6), primary);
  bang.position.set(0, 0.26, 0.42);
  bang.rotation.x = Math.PI * 0.78;
  head.add(bang);

  // Sculpted Heroic Torso + Cel Outline + Flowing Scarf + Chest Prism Gem
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.34, 8, 16), primary);
  torso.position.set(0, 0.42, 0);
  body.add(torso);

  const torsoOutline = new THREE.Mesh(new THREE.CapsuleGeometry(0.345, 0.36, 8, 14), outline);
  torsoOutline.position.set(0, 0.42, 0);
  body.add(torsoOutline);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), secondary);
  belly.position.set(0, 0.4, 0.14);
  belly.scale.set(0.95, 1.08, 0.75);
  body.add(belly);

  // Collar / Anime Scarf Ring + Chest Gem
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.095, 10, 20), accent);
  scarf.position.set(0, 0.62, 0.02);
  scarf.rotation.x = Math.PI / 2;
  body.add(scarf);

  const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), crystal);
  chestGem.position.set(0, 0.6, 0.34);
  body.add(chestGem);

  // Cute articulated arms & grounded paws/boots
  for (const side of [-1, 1]) {
    const paw = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.14, 6, 10), secondary);
    paw.position.set(side * 0.2, 0.13, 0.04);
    body.add(paw);

    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.18, 6, 10), primary);
    arm.position.set(side * 0.37, 0.46, 0.08);
    arm.rotation.z = side * 0.55;
    arm.rotation.x = -0.3;
    body.add(arm);
  }

  let leftWing: THREE.Object3D | undefined;
  let rightWing: THREE.Object3D | undefined;
  const tails: THREE.Object3D[] = [];
  let halo: THREE.Object3D | undefined;
  let orbiters: THREE.Object3D | undefined;

  // --- SPECIES-SPECIFIC SCULPTED DETAILS ---
  if (id === 'kitsune_sol') {
    const mirrored = (path: LoftStation[]): LoftStation[][] =>
      [-1, 1].map((side) => path.map(([x, y, z, r]): LoftStation => [x * side, y, z, r]));

    // Tall coral fox ears, gold inner ears set proud of the front, cream cheek tufts
    const earPaths = mirrored([[0.25, 0.24, -0.02, 0.18], [0.34, 0.46, -0.04, 0.13], [0.41, 0.72, -0.08, 0]]);
    const innerEarPaths = mirrored([[0.26, 0.32, 0.08, 0.11], [0.34, 0.46, 0.045, 0.085], [0.39, 0.64, -0.005, 0]]);
    const cheekPaths = mirrored([[0.38, -0.12, 0.06, 0.12], [0.5, -0.18, 0.03, 0.07], [0.6, -0.22, -0.01, 0]]);
    head.add(
      new THREE.Mesh(facetedLoft(earPaths, 5), primary),
      new THREE.Mesh(facetedLoft(innerEarPaths, 5), accent),
      new THREE.Mesh(facetedLoft(cheekPaths, 5), secondary),
      new THREE.Mesh(facetedLoft([...earPaths, ...cheekPaths], 5, 0.022), outline)
    );

    // Matte toon gold: the metallic gold reads as mustard without an environment map
    const flameMat = toonMat(def.accentColor, '#f59e0b', 0.28);

    // Eight-ray sun medallion framing the chest gem
    const sunShape = new THREE.Shape(
      Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        const r = i % 2 === 0 ? 0.18 : 0.105;
        return new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r);
      })
    );
    const sun = new THREE.Mesh(new THREE.ExtrudeGeometry(sunShape, { depth: 0.03, bevelEnabled: false }), flameMat);
    sun.position.set(0, 0.56, 0.4);
    body.add(sun);
    chestGem.position.set(0, 0.56, 0.43);
    chestGem.scale.set(0.8, 0.8, 0.5);

    // Three fanned tails: coral brush, cream band, faceted three-tongued golden flame
    const brush: LoftStation[] = [
      [0, 0, 0.06, 0.06], [0, 0.02, -0.2, 0.12], [0, 0.17, -0.38, 0.165], [0, 0.4, -0.45, 0.165],
    ];
    const band: LoftStation[] = [[0, 0.4, -0.45, 0.165], [0, 0.47, -0.45, 0.185], [0, 0.55, -0.44, 0.165]];
    const flame: LoftStation[] = [
      [0, 0.55, -0.44, 0.165], [0, 0.66, -0.42, 0.15], [0, 0.85, -0.35, 0.085], [0, 1.08, -0.31, 0],
    ];
    const tongues = mirrored([[0.08, 0.54, -0.44, 0.09], [0.17, 0.68, -0.44, 0.065], [0.21, 0.87, -0.4, 0]]);
    const brushGeo = facetedLoft([brush], 7);
    const bandGeo = facetedLoft([band], 7);
    const flameGeo = facetedLoft([flame, ...tongues], 5);
    const tailOutlineGeo = facetedLoft([[...brush, band[1], ...flame], ...tongues], 7, 0.022);
    for (let tIdx = -1; tIdx <= 1; tIdx++) {
      const tailGroup = new THREE.Group();
      tailGroup.position.set(tIdx * 0.12, 0.28, -0.24);
      // animateRig3D owns tailGroup.rotation.z, so the resting fan angle lives on an inner pivot
      const fan = new THREE.Group();
      fan.rotation.z = tIdx * -0.7;
      fan.add(
        new THREE.Mesh(brushGeo, primary),
        new THREE.Mesh(bandGeo, secondary),
        new THREE.Mesh(flameGeo, flameMat),
        new THREE.Mesh(tailOutlineGeo, outline)
      );
      tailGroup.add(fan);
      body.add(tailGroup);
      tails.push(tailGroup);
    }
  } else if (id === 'zephyra') {
    // Feathered emerald sylph crest + sweeping wings
    for (const side of [-1, 1]) {
      const plume = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.42, 5), accent);
      plume.position.set(side * 0.26, 0.44, -0.04);
      plume.rotation.z = side * -0.5;
      plume.rotation.x = -0.3;
      head.add(plume);
    }
    leftWing = createWingGroup(-1, '#10b981', '#a7f3d0', 3, 1.05);
    rightWing = createWingGroup(1, '#10b981', '#a7f3d0', 3, 1.05);
    leftWing.position.set(-0.22, 0.56, -0.18);
    rightWing.position.set(0.22, 0.56, -0.18);
    body.add(leftWing, rightWing);
  } else if (id === 'glacius') {
    // Crystalline sapphire shell with 5 translucent ice spires on back + orbiting frost shards
    const shell = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), toonMat('#0284c7'));
    shell.position.set(0, 0.46, -0.28);
    shell.scale.set(1.15, 1.05, 0.85);
    body.add(shell);

    const iceCrystalMat = gemMat('#67e8f9', 0.42);
    for (let i = -2; i <= 2; i++) {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46 - Math.abs(i) * 0.06, 5), iceCrystalMat);
      spire.position.set(i * 0.16, 0.82 - Math.abs(i) * 0.08, -0.34);
      spire.rotation.z = -i * 0.22;
      spire.rotation.x = -0.35;
      body.add(spire);
    }
    const orb = new THREE.Group();
    orb.position.set(0, 0.65, 0);
    for (let i = 0; i < 3; i++) {
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), iceCrystalMat);
      const a = (i / 3) * Math.PI * 2;
      shard.position.set(Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72);
      orb.add(shard);
    }
    body.add(orb);
    orbiters = orb;
  } else if (id === 'voltlynx') {
    // Tall lynx ears + electric mane + jagged bolt tail
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 4), primary);
      ear.position.set(side * 0.28, 0.44, 0);
      ear.rotation.z = side * -0.25;
      head.add(ear);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 4), gemMat('#fde047', 0.45));
      spike.position.set(Math.cos(a) * 0.42, 0.64, Math.sin(a) * 0.36);
      spike.rotation.z = -Math.cos(a) * 0.8;
      spike.rotation.x = Math.sin(a) * 0.8;
      body.add(spike);
    }
    const boltTail = new THREE.Group();
    boltTail.position.set(0, 0.32, -0.3);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.1), gemMat('#38bdf8', 0.6));
    b1.position.set(0, 0.16, -0.1);
    b1.rotation.x = -0.6;
    const b2 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 4), gemMat('#fde047', 0.65));
    b2.position.set(0, 0.42, -0.22);
    b2.rotation.x = 0.25;
    boltTail.add(b1, b2);
    body.add(boltTail);
    tails.push(boltTail);
  } else if (id === 'aurelion') {
    // Majestic Sky-Dragon Guardian: sweeping gold wings, royal horns, star crown, tail
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.56, 6), gold);
      horn.position.set(side * 0.26, 0.44, -0.06);
      horn.rotation.z = side * -0.45;
      horn.rotation.x = -0.38;
      head.add(horn);
    }
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), gemMat('#38bdf8', 0.75));
    crown.position.set(0, 0.56, 0.12);
    head.add(crown);

    leftWing = createWingGroup(-1, '#f59e0b', '#fef3c7', 4, 1.38);
    rightWing = createWingGroup(1, '#f59e0b', '#fef3c7', 4, 1.38);
    leftWing.position.set(-0.24, 0.62, -0.18);
    rightWing.position.set(0.24, 0.62, -0.18);
    body.add(leftWing, rightWing);

    const hRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 8, 28), gold);
    hRing.position.set(0, 0.86, -0.34);
    body.add(hRing);
    halo = hRing;
  } else if (id === 'ignis_rex') {
    // 5* Imperial Phoenix-Dragon: blazing wings, sun halo, crown horns, fire orbs
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.54, 5), gold);
      horn.position.set(side * 0.27, 0.46, -0.02);
      horn.rotation.z = side * -0.35;
      horn.rotation.x = -0.25;
      head.add(horn);
    }
    leftWing = createWingGroup(-1, '#dc2626', '#fbbf24', 4, 1.25);
    rightWing = createWingGroup(1, '#dc2626', '#fbbf24', 4, 1.25);
    leftWing.position.set(-0.22, 0.58, -0.16);
    rightWing.position.set(0.22, 0.58, -0.16);
    body.add(leftWing, rightWing);

    const sunRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.045, 8, 24), gemMat('#f97316', 0.75));
    sunRing.position.set(0, 0.85, -0.32);
    body.add(sunRing);
    halo = sunRing;
  } else if (id === 'tsukimi') {
    // 5* Lunar Sapphire Rabbit: tall curved rabbit ears, golden crescent moon behind her, sapphire orbs
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.44, 6, 10), secondary);
      ear.position.set(side * 0.24, 0.54, -0.02);
      ear.rotation.z = side * -0.22;
      ear.rotation.x = -0.12;
      head.add(ear);

      const earTip = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 10), gemMat('#67e8f9', 0.5));
      earTip.position.set(side * 0.3, 0.78, -0.05);
      head.add(earTip);
    }
    // Floating Golden Crescent Moon
    const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 8, 24, Math.PI * 1.25), gold);
    crescent.position.set(0, 0.92, -0.34);
    crescent.rotation.z = Math.PI * 0.35;
    body.add(crescent);
    halo = crescent;

    const orb = new THREE.Group();
    orb.position.set(0, 0.62, 0);
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), gemMat('#38bdf8', 0.65));
      const a = (i / 4) * Math.PI * 2;
      p.position.set(Math.cos(a) * 0.68, Math.sin(a * 2) * 0.1, Math.sin(a) * 0.68);
      orb.add(p);
    }
    body.add(orb);
    orbiters = orb;
  } else if (id === 'raijin_kiba') {
    // 5* Samurai Thunder Wolf: armored pauldrons, wolf ears, Raijin 6-orb thunder ring!
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.46, 5), primary);
      ear.position.set(side * 0.28, 0.44, 0);
      ear.rotation.z = side * -0.26;
      head.add(ear);

      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), toonMat('#1e3a5f'));
      pauldron.scale.set(1.2, 0.7, 1.0);
      pauldron.position.set(side * 0.42, 0.58, 0);
      body.add(pauldron);
    }
    const drumRing = new THREE.Group();
    drumRing.position.set(0, 0.88, -0.34);
    const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.032, 8, 24), gold);
    drumRing.add(ringMesh);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const drum = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), gemMat('#fde047', 0.65));
      drum.position.set(Math.cos(a) * 0.54, Math.sin(a) * 0.54, 0);
      drumRing.add(drum);
    }
    body.add(drumRing);
    halo = drumRing;
  } else if (id === 'sylphina') {
    // 5* Storm Valkyrie Guardian: triple emerald-gold wings + luminous halo + orbiting wind blades
    leftWing = createWingGroup(-1, '#059669', '#a3e635', 4, 1.42);
    rightWing = createWingGroup(1, '#059669', '#a3e635', 4, 1.42);
    leftWing.position.set(-0.24, 0.62, -0.16);
    rightWing.position.set(0.24, 0.62, -0.16);
    body.add(leftWing, rightWing);

    const hRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 8, 24), gold);
    hRing.position.set(0, 1.52, 0);
    hRing.rotation.x = Math.PI / 2;
    body.add(hRing);
    halo = hRing;

    const orb = new THREE.Group();
    orb.position.set(0, 0.65, 0);
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 4), gemMat('#a3e635', 0.6));
      const a = (i / 4) * Math.PI * 2;
      blade.position.set(Math.cos(a) * 0.82, 0, Math.sin(a) * 0.82);
      blade.rotation.z = Math.PI / 2;
      orb.add(blade);
    }
    body.add(orb);
    orbiters = orb;
  } else if (id === 'pyropup') {
    // Cute volcanic pup: floppy ears, ember tail
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.22, 6, 8), primary);
      ear.position.set(side * 0.44, 0.08, 0.04);
      ear.rotation.z = side * 0.35;
      head.add(ear);
    }
    const tail = new THREE.Group();
    tail.position.set(0, 0.28, -0.3);
    const tMesh = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), gemMat('#facc15', 0.55));
    tMesh.position.set(0, 0.2, -0.12);
    tMesh.rotation.x = -0.5;
    tail.add(tMesh);
    body.add(tail);
    tails.push(tail);
  } else if (id === 'coralli') {
    // Reef Sea-Dragon: fanned coral wing-fins + pearl tiara
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), gemMat('#fef3c7', 0.5));
    pearl.position.set(0, 0.46, 0.22);
    head.add(pearl);

    leftWing = createWingGroup(-1, '#fb7185', '#38bdf8', 3, 0.95);
    rightWing = createWingGroup(1, '#fb7185', '#38bdf8', 3, 0.95);
    leftWing.position.set(-0.22, 0.54, -0.14);
    rightWing.position.set(0.22, 0.54, -0.14);
    body.add(leftWing, rightWing);
  } else if (id === 'lumina') {
    // Starlight Oracle: golden wings + twin astrolabe halo rings!
    leftWing = createWingGroup(-1, '#f59e0b', '#fef9c3', 3, 1.05);
    rightWing = createWingGroup(1, '#f59e0b', '#fef9c3', 3, 1.05);
    leftWing.position.set(-0.22, 0.58, -0.16);
    rightWing.position.set(0.22, 0.58, -0.16);
    body.add(leftWing, rightWing);

    const astrolabe = new THREE.Group();
    astrolabe.position.set(0, 1.48, 0);
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 8, 24), gold);
    r1.rotation.x = Math.PI / 2;
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 20), gemMat('#38bdf8', 0.65));
    r2.rotation.x = Math.PI / 3;
    astrolabe.add(r1, r2);
    body.add(astrolabe);
    halo = astrolabe;
  }

  // --- FLOATING ROLE-SPECIFIC MAGICAL WEAPON / ACCESSORY ---
  const weaponGroup = new THREE.Group();
  const elColor = ELEMENT_META[def.element].color;
  const weaponGem = gemMat(elColor, 0.7);
  if (def.role === 'cacador') {
    // Floating Elemental Prism Lance / Staff
    weaponGroup.position.set(0.62, 0.72, 0.18);
    weaponGroup.rotation.z = -0.22;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 1.05, 8), gold);
    weaponGroup.add(shaft);
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), weaponGem);
    tip.scale.set(0.75, 1.55, 0.75);
    tip.position.y = 0.6;
    weaponGroup.add(tip);
    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 6, 16), gold);
    guard.position.y = 0.44;
    guard.rotation.x = Math.PI / 2;
    weaponGroup.add(guard);
  } else if (def.role === 'bastiao') {
    // Floating Hexagonal Aegis Prism Shield
    weaponGroup.position.set(-0.6, 0.62, 0.34);
    weaponGroup.rotation.y = 0.45;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.07, 6), toonMat(def.primaryColor));
    plate.rotation.x = Math.PI / 2;
    weaponGroup.add(plate);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.035, 6, 6), gold);
    weaponGroup.add(rim);
    const boss = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), weaponGem);
    boss.position.z = 0.06;
    weaponGroup.add(boss);
  } else if (def.role === 'tecelao') {
    // Floating Celestial Prism Orb & Astrolabe Ring
    weaponGroup.position.set(0.58, 0.86, 0.18);
    const orbCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), weaponGem);
    weaponGroup.add(orbCore);
    const orbRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.024, 6, 20), gold);
    orbRing.rotation.x = Math.PI / 3;
    weaponGroup.add(orbRing);
  } else {
    // Guardian: Floating Imperial Radiant Greatsword!
    weaponGroup.position.set(0.76, 0.9, 0.12);
    weaponGroup.rotation.z = -0.28;
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.15, 4), weaponGem);
    blade.scale.set(1.0, 1.0, 0.35);
    blade.position.y = 0.34;
    weaponGroup.add(blade);
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.32, 6), gold);
    hilt.position.y = -0.34;
    weaponGroup.add(hilt);
    const crossguard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.09), gold);
    crossguard.position.y = -0.18;
    weaponGroup.add(crossguard);
  }
  body.add(weaponGroup);

  const rig: AnimatedRig = {
    root,
    body,
    head,
    leftWing,
    rightWing,
    tails: tails.length > 0 ? tails : undefined,
    halo,
    orbiters,
    weapon: weaponGroup,
    materials: [],
    baseColors: new Map(),
    emissiveMaterials: [],
  };
  collectRigMaterials(rig);
  return rig;
}

/**
 * Builds articulated 3D enemies and imposing 3D bosses!
 */
export function buildEnemyModel3D(archetype: EnemyArchetype): AnimatedRig {
  const sculpted = sculptedMeshes.get(archetype);
  if (sculpted) return buildSculptedCreature(sculpted);

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  let leftWing: THREE.Object3D | undefined;
  let rightWing: THREE.Object3D | undefined;
  let halo: THREE.Object3D | undefined;
  let orbiters: THREE.Object3D | undefined;
  let weapon: THREE.Object3D | undefined;
  let head: THREE.Object3D | undefined;

  if (archetype === 'boss_solar_dragon') {
    const darkArmor = toonMat('#334155');
    const lava = gemMat('#f97316', 0.75);
    const gold = goldMat();

    const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 1), darkArmor);
    torso.position.set(0, 0.95, 0);
    torso.scale.set(1.1, 1.0, 1.25);
    body.add(torso);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), lava);
    core.position.set(0, 0.98, 0.78);
    body.add(core);

    const dragonHead = new THREE.Group();
    dragonHead.position.set(0, 1.62, 0.56);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 14), darkArmor);
    skull.scale.set(1.05, 0.85, 1.22);
    dragonHead.add(skull);

    const faceTex = getAnimeFaceTexture('#334155', '#fbbf24', true);
    const face = new THREE.Mesh(
      new THREE.SphereGeometry(0.515, 16, 12, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.25, Math.PI * 0.5),
      new THREE.MeshToonMaterial({ map: faceTex, gradientMap: getToonGradient() })
    );
    face.rotation.y = Math.PI * 0.5;
    face.scale.set(1.05, 0.85, 1.22);
    dragonHead.add(face);

    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.75, 5), gold);
      horn.position.set(side * 0.36, 0.42, -0.12);
      horn.rotation.z = side * -0.42;
      horn.rotation.x = -0.5;
      dragonHead.add(horn);
    }
    body.add(dragonHead);
    head = dragonHead;

    leftWing = createWingGroup(-1, '#dc2626', '#f97316', 4, 2.0);
    rightWing = createWingGroup(1, '#dc2626', '#f97316', 4, 2.0);
    leftWing.position.set(-0.55, 1.2, -0.1);
    rightWing.position.set(0.55, 1.2, -0.1);
    body.add(leftWing, rightWing);
  } else if (archetype === 'boss_crystal_archon') {
    // NEW 3D BOSS: Crystalline Celestial Archon with floating diamond body & rotating halo rings!
    const sapphire = toonMat('#0284c7');
    const ice = gemMat('#67e8f9', 0.65);
    const gold = goldMat();

    const torso = new THREE.Mesh(new THREE.OctahedronGeometry(0.78, 0), sapphire);
    torso.scale.set(0.95, 1.35, 0.82);
    torso.position.set(0, 1.05, 0);
    body.add(torso);

    const chestCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), ice);
    chestCrystal.position.set(0, 1.05, 0.56);
    body.add(chestCrystal);

    const aHead = new THREE.Group();
    aHead.position.set(0, 1.95, 0.14);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 14), toonMat('#e0f2fe'));
    aHead.add(skull);

    const faceTex = getAnimeFaceTexture('#e0f2fe', '#0284c7', true);
    const face = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 16, 12, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.25, Math.PI * 0.5),
      new THREE.MeshToonMaterial({ map: faceTex, gradientMap: getToonGradient() })
    );
    face.rotation.y = Math.PI * 0.5;
    aHead.add(face);

    // Three-point crystalline tiara crown
    for (const i of [-1, 0, 1]) {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.11, i === 0 ? 0.66 : 0.45, 4), ice);
      spire.position.set(i * 0.26, 0.48, 0);
      spire.rotation.z = -i * 0.3;
      aHead.add(spire);
    }
    body.add(aHead);
    head = aHead;

    leftWing = createWingGroup(-1, '#0284c7', '#67e8f9', 4, 1.85);
    rightWing = createWingGroup(1, '#0284c7', '#67e8f9', 4, 1.85);
    leftWing.position.set(-0.48, 1.25, -0.12);
    rightWing.position.set(0.48, 1.25, -0.12);
    body.add(leftWing, rightWing);

    // Rotating geometric halo behind Archon
    const archHalo = new THREE.Group();
    archHalo.position.set(0, 1.38, -0.45);
    archHalo.add(new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.055, 8, 6), gold));
    archHalo.add(new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.04, 8, 24), ice));
    body.add(archHalo);
    halo = archHalo;

    // 4 Orbiting Frost Prism Shards
    const orb = new THREE.Group();
    orb.position.set(0, 1.05, 0);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), ice);
      sh.scale.set(0.7, 1.5, 0.7);
      sh.position.set(Math.cos(a) * 1.15, Math.sin(a * 2) * 0.2, Math.sin(a) * 1.15);
      orb.add(sh);
    }
    body.add(orb);
    orbiters = orb;
  } else if (archetype === 'boss_storm_sovereign') {
    // NEW 3D BOSS: Thunder Colossus Sovereign with Lightning Spear & Storm Halo!
    const navy = toonMat('#1e3a5f');
    const bolt = gemMat('#fde047', 0.8);
    const skyBolt = gemMat('#38bdf8', 0.75);
    const gold = goldMat();

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.48, 1.25, 8), navy);
    torso.position.set(0, 1.05, 0);
    body.add(torso);

    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), gold);
      pauldron.position.set(side * 0.75, 1.48, 0);
      body.add(pauldron);
    }

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), bolt);
    core.position.set(0, 1.12, 0.56);
    body.add(core);

    const sHead = new THREE.Group();
    sHead.position.set(0, 1.92, 0.08);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), navy);
    sHead.add(helm);
    const faceTex = getAnimeFaceTexture('#1e3a5f', '#fde047', true);
    const face = new THREE.Mesh(
      new THREE.SphereGeometry(0.47, 16, 12, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.25, Math.PI * 0.5),
      new THREE.MeshToonMaterial({ map: faceTex, gradientMap: getToonGradient() })
    );
    face.rotation.y = Math.PI * 0.5;
    sHead.add(face);

    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.78, 4), bolt);
      horn.position.set(side * 0.34, 0.44, 0);
      horn.rotation.z = side * -0.45;
      sHead.add(horn);
    }
    body.add(sHead);
    head = sHead;

    leftWing = createWingGroup(-1, '#eab308', '#38bdf8', 4, 1.9);
    rightWing = createWingGroup(1, '#eab308', '#38bdf8', 4, 1.9);
    leftWing.position.set(-0.52, 1.32, -0.15);
    rightWing.position.set(0.52, 1.32, -0.15);
    body.add(leftWing, rightWing);

    // Floating Storm Spear weapon beside Sovereign!
    const spear = new THREE.Group();
    spear.position.set(1.05, 1.25, 0.25);
    spear.rotation.z = -0.18;
    spear.add(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 2.1, 8), gold));
    const spearHead = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.78, 4), bolt);
    spearHead.position.y = 1.22;
    spear.add(spearHead);
    const spearRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.04, 6, 16), skyBolt);
    spearRing.position.y = 0.85;
    spearRing.rotation.x = Math.PI / 2;
    spear.add(spearRing);
    body.add(spear);
    weapon = spear;

    // Electric Ring behind shoulders
    const stormHalo = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.05, 8, 24), skyBolt);
    stormHalo.position.set(0, 1.48, -0.42);
    body.add(stormHalo);
    halo = stormHalo;
  } else if (archetype === 'crystal_totem') {
    // Healing Crystal Obelisk summoned by Crystal Archon
    const emerald = gemMat('#10b981', 0.8);
    const cyan = gemMat('#67e8f9', 0.7);
    const obelisk = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), emerald);
    obelisk.scale.set(0.75, 1.85, 0.75);
    obelisk.position.set(0, 0.95, 0);
    body.add(obelisk);

    const orb = new THREE.Group();
    orb.position.set(0, 0.95, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), cyan);
      shard.position.set(Math.cos(a) * 0.65, Math.sin(a) * 0.15, Math.sin(a) * 0.65);
      orb.add(shard);
    }
    body.add(orb);
    orbiters = orb;
  } else if (archetype === 'serpent_frost') {
    const ice = toonMat('#0ea5e9');
    const crystal = gemMat('#bae6fd', 0.55);
    // Coiled towering frost serpent
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.62 - i * 0.07, 16, 14), i % 2 === 0 ? ice : toonMat('#0284c7'));
      seg.position.set(Math.sin(i * 1.1) * 0.28, 0.45 + i * 0.42, -i * 0.14 + 0.2);
      body.add(seg);
    }
    const sHead = new THREE.Group();
    sHead.position.set(0, 1.75, 0.25);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), ice);
    sHead.add(skull);
    const faceTex = getAnimeFaceTexture('#0ea5e9', '#fef08a', true);
    const face = new THREE.Mesh(
      new THREE.SphereGeometry(0.47, 16, 12, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.24, Math.PI * 0.52),
      new THREE.MeshToonMaterial({ map: faceTex, gradientMap: getToonGradient() })
    );
    face.rotation.y = Math.PI * 0.5;
    sHead.add(face);
    for (const side of [-1, 1]) {
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.6, 4), crystal);
      fin.position.set(side * 0.46, 0.1, -0.05);
      fin.rotation.z = side * -1.1;
      sHead.add(fin);
    }
    body.add(sHead);
    head = sHead;
  } else if (archetype === 'golem_moss') {
    const stone = toonMat('#64748b');
    const moss = toonMat('#22c55e');
    const core = gemMat('#4ade80', 0.7);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.32, 0.96), stone);
    torso.position.set(0, 0.85, 0);
    body.add(torso);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.32, 1.02), moss);
    cap.position.set(0, 1.54, 0);
    body.add(cap);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), core);
    gem.position.set(0, 0.96, 0.5);
    body.add(gem);
    // Floating boulder fists
    const fists = new THREE.Group();
    fists.position.set(0, 0.78, 0.25);
    for (const side of [-1, 1]) {
      const f = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), stone);
      f.position.set(side * 0.95, 0, 0.15);
      fists.add(f);
    }
    body.add(fists);
    orbiters = fists;
  } else if (archetype === 'slime_moss') {
    const jelly = toonMat('#4ade80', '#22c55e', 0.12);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 14), jelly);
    dome.scale.set(1.15, 0.88, 1.15);
    dome.position.set(0, 0.42, 0);
    body.add(dome);
    const faceTex = getAnimeFaceTexture('#4ade80', '#fef08a', true);
    const face = new THREE.Mesh(
      new THREE.SphereGeometry(0.51, 16, 12, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.25, Math.PI * 0.5),
      new THREE.MeshToonMaterial({ map: faceTex, gradientMap: getToonGradient() })
    );
    face.rotation.y = Math.PI * 0.5;
    face.scale.set(1.15, 0.88, 1.15);
    face.position.set(0, 0.42, 0);
    body.add(face);
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 5), toonMat('#15803d'));
    leaf.position.set(0, 0.96, 0);
    body.add(leaf);
  } else if (archetype === 'crab_frost') {
    const shell = toonMat('#38bdf8');
    const clawMat = toonMat('#0284c7');
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 12), shell);
    dome.scale.set(1.25, 0.72, 1.05);
    dome.position.set(0, 0.44, 0);
    body.add(dome);
    for (const side of [-1, 1]) {
      const claw = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), clawMat);
      claw.position.set(side * 0.64, 0.44, 0.38);
      body.add(claw);
    }
    const faceTex = getAnimeFaceTexture('#38bdf8', '#fef08a', true);
    const face = new THREE.Mesh(
      new THREE.SphereGeometry(0.53, 14, 10, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.26, Math.PI * 0.48),
      new THREE.MeshToonMaterial({ map: faceTex, gradientMap: getToonGradient() })
    );
    face.rotation.y = Math.PI * 0.5;
    face.scale.set(1.25, 0.72, 1.05);
    face.position.set(0, 0.44, 0);
    body.add(face);
  } else if (archetype === 'wisp_storm') {
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), gemMat('#facc15', 0.75));
    core.position.set(0, 0.82, 0);
    body.add(core);
    const ring = new THREE.Group();
    ring.position.set(0, 0.82, 0);
    const t1 = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.045, 8, 20), gemMat('#38bdf8', 0.65));
    t1.rotation.x = Math.PI / 3;
    ring.add(t1);
    body.add(ring);
    orbiters = ring;
  } else {
    // wolf_ember & drake_ash
    const mainCol = archetype === 'drake_ash' ? '#dc2626' : '#f97316';
    const bodyMat = toonMat(mainCol);
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 14), bodyMat);
    torso.position.set(0, 0.55, 0);
    torso.scale.set(0.95, 0.9, 1.25);
    body.add(torso);
    const faceTex = getAnimeFaceTexture(mainCol, '#fef08a', true);
    const face = new THREE.Mesh(
      new THREE.SphereGeometry(0.49, 16, 12, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.25, Math.PI * 0.5),
      new THREE.MeshToonMaterial({ map: faceTex, gradientMap: getToonGradient() })
    );
    face.rotation.y = Math.PI * 0.5;
    face.scale.set(0.95, 0.9, 1.25);
    face.position.set(0, 0.55, 0);
    body.add(face);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 4), toonMat('#1e293b'));
      ear.position.set(side * 0.26, 0.98, 0.14);
      ear.rotation.z = side * -0.3;
      body.add(ear);
    }
    if (archetype === 'drake_ash') {
      leftWing = createWingGroup(-1, '#991b1b', '#f97316', 3, 0.95);
      rightWing = createWingGroup(1, '#991b1b', '#f97316', 3, 0.95);
      leftWing.position.set(-0.34, 0.68, -0.05);
      rightWing.position.set(0.34, 0.68, -0.05);
      body.add(leftWing, rightWing);
    }
  }

  const rig: AnimatedRig = {
    root,
    body,
    head,
    leftWing,
    rightWing,
    halo,
    orbiters,
    weapon,
    materials: [],
    baseColors: new Map(),
    emissiveMaterials: [],
  };
  collectRigMaterials(rig);
  return rig;
}

/** Scales a model for a framed view, shrinking only those tall enough for ears or halo to leave the frame. */
function fitHeight(rig: AnimatedRig, scale: number, tallest: number): void {
  const { max } = new THREE.Box3().setFromObject(rig.root);
  rig.root.scale.setScalar(Math.min(scale, tallest / max.y));
}

/** Outer radius of the moon Mochi sleeps in; its lowest point is the origin of the body */
const CRADLE_R = 0.724;
/** Rolls the moon by `angle` along the floor, instead of turning it through it */
export function rockCradle({ body }: AnimatedRig, angle: number): void {
  const r = CRADLE_R * body.scale.y;
  body.rotation.z += angle;
  body.position.x += r * Math.sin(angle) - r * angle;
  body.position.y += r * (1 - Math.cos(angle));
}

/**
 * Updates breathing, wing flapping, tail wagging, halo rotation, weapon float, attack lunge, hit-flash, and freeze tint.
 */
export function animateRig3D(
  rig: AnimatedRig,
  phase: number,
  attackAnim: number,
  hitFlash: boolean,
  frozen = false,
  isEnemy = false
): void {
  const bob = Math.sin(phase) * 0.08;
  const lunge = Math.sin(attackAnim * Math.PI) * 0.36;
  rig.body.position.y = Math.max(0, bob) + lunge * 0.25;
  rig.body.position.z = isEnemy ? lunge : -lunge;
  rig.body.rotation.x = isEnemy ? lunge * 0.28 : -lunge * 0.28;

  if (rig.gait) {
    // The spool of the first one turns, the chick of the second one hops, the third one rides a slow swell
    const part = rig.hands?.[0];
    if (rig.gait === 'glide') {
      rig.body.position.y = lunge * 0.12;
      rig.body.scale.y = rig.body.scale.x * (1 + Math.sin(phase) * 0.018);
      if (part) part.rotation.y = Math.sin(phase * 0.5) * 0.16 + lunge * 2;
    } else if (rig.gait === 'nest') {
      rig.body.position.y = 0;
      if (part) part.position.y = (part.userData.y ??= part.position.y) + Math.max(0, Math.sin(phase * 1.7)) * 0.07 + lunge * 0.4;
    } else rig.body.position.y = 0.05 + bob * 0.7 + lunge * 0.25;
  }
  if (rig.head) {
    rig.head.rotation.z = Math.sin(phase * 0.7) * 0.06;
  }
  if (rig.leftWing && rig.rightWing) {
    const flap = rig.drape ? Math.sin(phase * 1.2) * 0.05 + lunge * 0.14 : rig.boss ? Math.sin(phase * 0.8) * 0.06 + lunge * 0.9 : 0.25 + Math.sin(phase * 1.9) * 0.38 + lunge * 0.55;
    rig.leftWing.rotation.y = flap;
    rig.rightWing.rotation.y = -flap;
  }
  if (rig.drape) {
    // A dancer: the arms breathe with the cloth, go up with each attack and jump when hit
    rig.arms?.forEach((arm, i) => {
      // One arm alone is a pair of hands on the same thing: it only tilts
      if (rig.arms?.length === 1) arm.rotation.z = Math.sin(phase * 1.2 - 0.7) * 0.03 + lunge * 0.9 + (hitFlash ? 0.16 : 0);
      else if (rig.shield && i === 1) {
        arm.rotation.z = Math.sin(phase * 1.2 - 0.7) * 0.05 - lunge * 0.12;
        arm.rotation.x = lunge * 0.75 - (hitFlash ? 0.16 : 0);
      } else arm.rotation.z = (i === 0 ? -1 : 1) * (Math.sin(phase * 1.2 - 0.7) * 0.09 + lunge * 2.1 + (hitFlash ? 0.4 : 0));
    });
  }
  if (rig.tails) {
    rig.tails.forEach((t, i) => {
      t.rotation.z = Math.sin(phase * 1.5 + i * 0.9) * 0.22;
    });
  }
  // Stays upright while the tail tilts, and arrives late at each end
  if (rig.pendant) rig.pendant.rotation.z = Math.sin(phase * 1.5 - 1.2) * 0.14 - Math.sin(phase * 1.5) * 0.18;
  if (rig.ears) {
    rig.ears.forEach((ear, i) => {
      ear.rotation.z = (i === 0 ? 1 : -1) * (Math.sin(phase * 1.1) * 0.05 + lunge * 0.4);
    });
  }
  if (rig.halo) {
    rig.halo.rotation.z = rig.haloSway ? Math.sin(phase * 0.45) * rig.haloSway : phase * 0.45;
  }
  if (rig.orbiters) {
    rig.orbiters.visible = true;
    rig.orbiters.rotation.y = phase * 0.95;
  }
  if (rig.bubble) {
    // One slow breath: the dream grows out of the trunk as the head sinks
    rig.body.position.x = 0;
    rig.body.rotation.z = 0;
    rockCradle(rig, Math.sin(phase * 0.55) * 0.055 + lunge * 0.5 + (hitFlash ? 0.1 : 0));
    rig.bubble.scale.setScalar(0.9 + Math.sin(phase * 0.55 + 0.6) * 0.16 + lunge * 0.8);
  }
  if (rig.embers) rig.embers.rotation.y = phase * 0.8;
  if (rig.weapon) {
    rig.weapon.rotation.y = phase * 0.75;
    rig.weapon.rotation.x = Math.sin(phase * 1.3) * 0.14 - lunge * 1.1;
  }

  const state: LookState = hitFlash ? 'hit' : frozen ? 'frozen' : 'plain';
  if (rig.look) {
    wearLook(rig.look, state);
    return;
  }
  for (const m of rig.materials) {
    const base = rig.baseColors.get(m);
    if (base && 'color' in m && m.color instanceof THREE.Color) paintState(m as THREE.MeshBasicMaterial, base, state);
  }
}

const FROZEN_TINT = new THREE.Color(0x7dd3fc);

function paintState(material: THREE.MeshBasicMaterial, base: THREE.Color, state: LookState): void {
  const { color, userData } = material;
  // A white base keeps its hues in the vertices: only going past white makes it flash
  if (state === 'hit') color.setScalar(Math.min(base.r, base.g, base.b) > 0.5 ? 4 : 1);
  else color.copy(base);
  if (userData.frost) userData.frost.value = state === 'frozen' ? FROST_COVER : 0;
  else if (state === 'frozen' && !userData.neverFreezes) color.lerp(FROZEN_TINT, 0.55);
}

function wearLook(look: NonNullable<AnimatedRig['look']>, state: LookState): void {
  if (look.state === state) return;
  look.state = state;
  const set = (look.shared[state] ??= look.shared.plain.map((plain) => {
    const m = plain.clone() as THREE.MeshBasicMaterial;
    m.onBeforeCompile = plain.onBeforeCompile; // clone() leaves these two out
    m.customProgramCacheKey = plain.customProgramCacheKey;
    if (m.side !== THREE.BackSide) paintState(m, (plain as THREE.MeshBasicMaterial).color, state);
    return m;
  }));
  for (const [mesh, i] of look.skin) mesh.material = set[i];
}

export interface BossMood {
  /** 0 to 1 */
  health: number;
  enraged: boolean;
  /** Guard broken: the head drops */
  staggered: boolean;
  /** 1 right after a healing pulse, fading to 0 */
  healing?: number;
}

const FURY_EASE = 0.06;

/** Runs after animateRig3D: wound, fury and guard break on top of the shared motion */
export function animateBoss3D(rig: AnimatedRig, phase: number, mood: BossMood, still: boolean): void {
  if (!rig.riftMaterial) return;
  const lunge = rig.body.position.z;
  if (rig.rooted) {
    rig.body.position.set(0, 0, 0);
    rig.body.rotation.x = 0;
  } else if (still) rig.body.position.y = lunge * 0.25;
  const goal = mood.enraged ? 1 : 0;
  const fury = (rig.root.userData.fury = THREE.MathUtils.lerp(rig.root.userData.fury ?? goal, goal, FURY_EASE));
  // Its own clock, because fury makes it run faster
  const { userData } = rig.root;
  const breath = (userData.breath = (userData.breath ?? phase) + Math.max(0, phase - (userData.phase ?? phase)) * (1 + fury * 1.1));
  userData.phase = phase;
  const pulse = still ? 0.5 : 0.5 + 0.5 * Math.sin(breath * 1.6);
  const wound = 1 - mood.health;

  if (rig.boss) rig.body.scale.y = rig.body.scale.x * (1 + (still ? 0 : Math.sin(breath * 0.9) * (0.012 + fury * 0.016)));
  if (rig.head) rig.head.rotation.x = Math.sin(phase * 0.9 + 0.6) * 0.03 + (mood.staggered ? 0.26 : rig.rooted ? lunge * 1.1 - fury * 0.1 : fury * 0.06);
  if (rig.head && !rig.boss) {
    // The healing crystal: only the prism moves, straight up and down
    const home: THREE.Vector3 = (rig.head.userData.home ??= rig.head.position.clone());
    rig.head.rotation.set(0, 0, 0);
    rig.head.position.y = home.y + (still ? 0 : Math.sin(phase * 0.8) * 0.03) + (still ? 0 : (mood.healing ?? 0) * 0.12);
  }
  rig.hands?.forEach((hand, i) => {
    const home: THREE.Vector3 = (hand.userData.home ??= hand.position.clone());
    // One fist after the other, both up for the blow
    hand.position.y = home.y + (still ? 0 : Math.sin(breath * 0.8 + i * 2.1) * 0.05) + lunge * 0.8;
    hand.position.z = home.z + lunge * 0.5;
  });
  if (rig.leftWing && rig.rightWing) {
    rig.leftWing.rotation.y += fury * 0.42;
    rig.rightWing.rotation.y -= fury * 0.42;
  }
  if (rig.orbiters) rig.orbiters.rotation.y = phase * (still ? 0.1 : 0.35);
  if (rig.halo) rig.halo.rotation.z = 0;
  if (rig.lights) rig.lights.scale.setScalar(1 + (still ? 0 : (rig.boss ? fury * 0.1 : 0.05) * pulse) + (mood.healing ?? 0) * 0.3);
  if (rig.drifter) {
    rig.drifter.userData.y ??= rig.drifter.position.y;
    rig.drifter.position.y = rig.drifter.userData.y + (still ? 0 : Math.sin(phase * 0.8) * 0.06);
    if (rig.boss) rig.drifter.rotation.z = Math.sin(phase * 0.6) * 0.08 - fury * 0.3;
  }
  if (rig.crack) rig.crack.scale.set(1, 1, 1 + wound * 0.06);
  if (rig.deepCrack) rig.deepCrack.visible = mood.health <= 0.5;
  // Dim at full health, past white as the wound opens
  rig.riftMaterial?.color.setScalar(0.74 + wound * 0.3 + pulse * (0.08 + wound * 0.26 + fury * 0.55));
}

/** `t` in seconds since the boss was beaten: the crack comes off, then the eyes soften */
export function animateRescue3D(rig: AnimatedRig, t: number, still: boolean): void {
  if (!rig.riftMaterial) return;
  // One worn on the face is gone before the calm eyes open, or it would drift across them
  const onFace = !!rig.crack && rig.crack.parent === rig.head;
  // The victory beat is much shorter with reduced motion
  const loose = still ? THREE.MathUtils.smoothstep(t, 0, 0.2) : THREE.MathUtils.smoothstep(t, onFace ? 0.02 : 0.12, onFace ? 0.34 : 0.75);
  for (const piece of [rig.crack, rig.deepCrack]) {
    if (!piece) continue;
    const home: THREE.Vector3 = (piece.userData.home ??= piece.position.clone());
    piece.position.set(home.x, home.y + loose * (still ? 0 : 0.35), home.z + loose * (still ? 0 : 0.7));
    piece.rotation.z = still ? 0 : loose * 0.5;
    piece.scale.setScalar(1 + (still ? 0 : loose * 0.35));
    if (loose === 1) piece.visible = false;
  }
  if (rig.riftMaterial) {
    rig.riftMaterial.transparent = true;
    rig.riftMaterial.opacity = 1 - loose * loose;
    rig.riftMaterial.color.setScalar(1.4);
  }
  const free = t > (still ? 0.1 : 0.34);
  if (rig.gaze) rig.gaze.visible = !free;
  if (rig.calm) rig.calm.visible = free;
  // The arm that holds the open hand goes up and waves it
  const waving = rig.palm && rig.arms?.[1];
  if (rig.palm && waving) {
    const up = still ? Number(free) : THREE.MathUtils.smoothstep(t, 0.34, 0.95);
    rig.palm.visible = up > 0.15;
    waving.rotation.set(0, 0, up * 2.2 + (still ? 0 : Math.sin(t * 6.5) * 0.17 * up));
  }
  // A short jolt, then the figure settles
  const jolt = still ? 0 : Math.max(0, 1 - t / 0.34);
  rig.body.position.set(Math.sin(t * 70) * 0.05 * jolt, 0, 0);
  rig.body.rotation.x = 0;
  if (rig.head) rig.head.rotation.set(0.2 * THREE.MathUtils.smoothstep(t, 0, 0.2) * (1 - THREE.MathUtils.smoothstep(t, 0.3, 0.7)), 0, 0);
}

// --- 3D STUDIO PORTRAIT SNAPSHOT GENERATOR FOR UI CARDS ---
const portrait3DCache = new Map<string, string>();

// A photograph that does not arrive gives way to the drawing. Errors of images do not bubble, so they are caught on the way down.
if (typeof window !== 'undefined') {
  window.addEventListener(
    'error',
    ({ target }) => {
      if (!(target instanceof HTMLImageElement)) return;
      const lost = [...readyPortraits].find(([, url]) => target.src === new URL(url, document.baseURI).href);
      if (!lost) return;
      const [id] = lost;
      readyPortraits.delete(id);
      for (const img of document.querySelectorAll('img')) if (img.src === target.src && img !== target) img.src = getCreaturePortraitSoon(id);
      target.src = getCreaturePortraitSoon(id);
    },
    true
  );
}

/** Stands in for a portrait while the creature's mesh is on its way: a crystal in the colour of its element */
function waitingPortrait(id: CreatureVisualId): string {
  const { color } = ELEMENT_META[CREATURES[id].element];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" id="${id}" width="256" height="256" viewBox="0 0 32 32"><g fill="${color}"><path opacity=".5" d="M16 7l6 9-6 9-6-9z"/><path opacity=".35" d="M16 7l6 9H10z"/></g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Portraits already on screen change as soon as the mesh arrives; the others are drawn when asked for. */
function refreshPortrait(id: MeshId): void {
  if (!(id in CREATURES)) return;
  const creature = id as CreatureVisualId;
  const outdated = portrait3DCache.get(creature) ?? waitingPortrait(creature);
  portrait3DCache.delete(creature);
  for (const img of document.querySelectorAll('img')) {
    if (img.src === outdated) img.src = getCreaturePortrait3D(creature);
  }
}

const portraitQueue = new Set<CreatureVisualId>();

/** For lists of many heroes: the crystal goes on screen now and the portraits are drawn one at a time, so opening the page never freezes. */
export function getCreaturePortraitSoon(id: CreatureVisualId): string {
  const cached = readyPortraits.get(id) ?? portrait3DCache.get(id);
  if (cached) return cached;
  if (portraitQueue.size === 0) window.setTimeout(drawNextPortrait, 60);
  portraitQueue.add(id);
  return waitingPortrait(id);
}

function drawNextPortrait(): void {
  const [id] = portraitQueue;
  if (!id) return;
  portraitQueue.delete(id);
  // Without its mesh yet, refreshPortrait draws it on arrival
  const portrait = getCreaturePortrait3D(id);
  const waiting = waitingPortrait(id);
  for (const img of document.querySelectorAll('img')) {
    if (img.src === waiting) img.src = portrait;
  }
  if (portraitQueue.size > 0) window.setTimeout(drawNextPortrait, 16);
}

let studioRenderer: THREE.WebGLRenderer | null = null;
let studioFailed = false;
let studioTimer = 0;
/** Portraits come in bursts. After one, the studio gives its context back: phones allow only a few at a time. */
const STUDIO_IDLE_MS = 4000;

function closeStudio(): void {
  window.clearTimeout(studioTimer);
  studioRenderer?.dispose();
  if (!studioRenderer?.getContext().isContextLost()) studioRenderer?.forceContextLoss();
  studioRenderer = null;
}

function getStudioRenderer(): THREE.WebGLRenderer | null {
  if (studioFailed) return null;
  // A studio lost in the background would hand out empty portraits, and they are kept for the whole visit
  if (studioRenderer?.getContext().isContextLost()) closeStudio();
  window.clearTimeout(studioTimer);
  studioTimer = window.setTimeout(closeStudio, STUDIO_IDLE_MS);
  if (studioRenderer) return studioRenderer;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 192;
    canvas.height = 192;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(192, 192, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    studioRenderer = renderer;
    return renderer;
  } catch {
    studioFailed = true;
    return null;
  }
}

/**
 * Renders a crisp high-resolution 3D studio portrait of any creature for Gacha, Banner, and Team cards.
 */
export function getCreaturePortrait3D(id: CreatureVisualId): string {
  const cached = readyPortraits.get(id) ?? portrait3DCache.get(id);
  if (cached) return cached;
  if (!sculptedMeshes.has(id) && !missingMeshes.has(id)) return waitingPortrait(id);

  const renderer = getStudioRenderer();
  if (!renderer) {
    return getFallback2DPortrait(id, 128);
  }

  const def = CREATURES[id];
  const el = ELEMENT_META[def.element];

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
  camera.position.set(0.38, 1.32, 3.25);
  camera.lookAt(0, 0.72, 0);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x93c5fd, 1.25);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfffbeb, 1.6);
  key.position.set(2.5, 4.5, 4.0);
  scene.add(key);
  const rim = new THREE.DirectionalLight(new THREE.Color(def.accentColor), 0.9);
  rim.position.set(-3, 2, -2.5);
  scene.add(rim);

  const rig = buildCreatureModel3D(id);
  fitHeight(rig, 1, 1.62);
  rig.root.rotation.y = -0.18;
  scene.add(rig.root);

  renderer.clear();
  renderer.render(scene, camera);
  if (renderer.getContext().isContextLost()) return waitingPortrait(id);

  // Composite onto a vibrant rarity-graded anime cel-shaded card backdrop
  const out = document.createElement('canvas');
  out.width = 192;
  out.height = 192;
  const ctx = out.getContext('2d')!;
  const grad = ctx.createRadialGradient(96, 72, 14, 96, 96, 122);
  if (def.rarity === 5) {
    grad.addColorStop(0, '#fffbeb');
    grad.addColorStop(0.45, '#fde68a');
    grad.addColorStop(0.8, def.primaryColor + '88');
    grad.addColorStop(1, '#f59e0b');
  } else if (def.rarity === 4) {
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.5, '#bae6fd');
    grad.addColorStop(1, def.primaryColor + '88');
  } else {
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.55, el.bg);
    grad.addColorStop(1, def.primaryColor + '66');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 192, 192);

  // Anime sunburst rays for 4★ and 5★ characters!
  if (def.rarity >= 4) {
    ctx.save();
    ctx.translate(96, 96);
    const rays = def.rarity === 5 ? 16 : 10;
    for (let i = 0; i < rays; i++) {
      ctx.rotate((Math.PI * 2) / rays);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-9, -128);
      ctx.lineTo(9, -128);
      ctx.closePath();
      ctx.fillStyle = def.rarity === 5 ? 'rgba(255, 255, 255, 0.28)' : 'rgba(255, 255, 255, 0.2)';
      ctx.fill();
    }
    ctx.restore();
  }

  // Sunburst ring
  ctx.beginPath();
  ctx.arc(96, 102, 70, 0, Math.PI * 2);
  ctx.strokeStyle = def.rarity === 5 ? 'rgba(255, 255, 255, 0.85)' : def.primaryColor + '44';
  ctx.lineWidth = def.rarity === 5 ? 5 : 4;
  ctx.stroke();

  ctx.drawImage(renderer.domElement, 0, 0, 192, 192);

  // 5★ Legendary four-point sparkles in corners
  if (def.rarity === 5) {
    const drawStar = (sx: number, sy: number, r: number) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(sx, sy - r);
      ctx.quadraticCurveTo(sx, sy, sx + r, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy + r);
      ctx.quadraticCurveTo(sx, sy, sx - r, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy - r);
      ctx.fill();
    };
    drawStar(28, 30, 11);
    drawStar(164, 34, 9);
    drawStar(158, 152, 8);
  }

  // Clean up studio geometries/materials to avoid GPU leaks
  // Materials stay: freeing the last one would compile the programs again for the next portrait
  rig.root.traverse((o) => {
    if (o instanceof THREE.Mesh) o.geometry.dispose();
  });

  const dataUrl = out.toDataURL('image/png');
  portrait3DCache.set(id, dataUrl);
  return dataUrl;
}
