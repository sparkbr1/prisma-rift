import * as THREE from 'three';
import { getCreaturePortrait as getFallback2DPortrait } from './creatureArt';
import { CREATURES, ELEMENT_META } from './data';
import type { CreatureVisualId, EnemyArchetype, ExpressionStyle } from './types';

export interface AnimatedRig {
  root: THREE.Group;
  body: THREE.Group;
  head?: THREE.Object3D;
  leftWing?: THREE.Object3D;
  rightWing?: THREE.Object3D;
  tails?: THREE.Object3D[];
  halo?: THREE.Object3D;
  orbiters?: THREE.Object3D;
  weapon?: THREE.Object3D;
  materials: THREE.Material[];
  baseColors: Map<THREE.Material, THREE.Color>;
  emissiveMaterials: THREE.MeshStandardMaterial[];
}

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

/**
 * Builds an articulated, stylized cel-shaded 3D anime character rig for any of the 12 collectible creatures.
 */
export function buildCreatureModel3D(id: CreatureVisualId): AnimatedRig {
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

  if (rig.head) {
    rig.head.rotation.z = Math.sin(phase * 0.7) * 0.06;
  }
  if (rig.leftWing && rig.rightWing) {
    const flap = Math.sin(phase * 1.9) * 0.38 + lunge * 0.55;
    rig.leftWing.rotation.y = 0.25 + flap;
    rig.rightWing.rotation.y = -0.25 - flap;
  }
  if (rig.tails) {
    rig.tails.forEach((t, i) => {
      t.rotation.z = Math.sin(phase * 1.5 + i * 0.9) * 0.22;
    });
  }
  if (rig.halo) {
    rig.halo.rotation.z = phase * 0.45;
  }
  if (rig.orbiters) {
    rig.orbiters.rotation.y = phase * 0.95;
  }
  if (rig.weapon) {
    rig.weapon.rotation.y = phase * 0.75;
    rig.weapon.rotation.x = Math.sin(phase * 1.3) * 0.14 - lunge * 1.1;
  }

  // Hit-flash / Freeze tint
  for (const m of rig.materials) {
    const base = rig.baseColors.get(m);
    if (!base || !('color' in m) || !(m.color instanceof THREE.Color)) continue;
    if (hitFlash) {
      m.color.setHex(0xffffff);
    } else if (frozen) {
      m.color.copy(base).lerp(new THREE.Color(0x7dd3fc), 0.55);
    } else {
      m.color.copy(base);
    }
  }
}

// --- 3D STUDIO PORTRAIT SNAPSHOT GENERATOR FOR UI CARDS ---
const portrait3DCache = new Map<string, string>();
let studioRenderer: THREE.WebGLRenderer | null = null;
let studioFailed = false;

function getStudioRenderer(): THREE.WebGLRenderer | null {
  if (studioFailed) return null;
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
  const cached = portrait3DCache.get(id);
  if (cached) return cached;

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
  rig.root.rotation.y = -0.18;
  scene.add(rig.root);

  renderer.clear();
  renderer.render(scene, camera);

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
  rig.root.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
    }
  });

  const dataUrl = out.toDataURL('image/png');
  portrait3DCache.set(id, dataUrl);
  return dataUrl;
}

/**
 * Interactive 3D Three.js Gacha Rift-Tear Ritual:
 * A gleaming faceted 3D Prism Crystal spins inside twin golden astrolabe rings & starfield,
 * then splits and shatters into 24 flying 3D crystal shards on swipe or tap!
 */
export function create3DGachaRitual(
  canvas: HTMLCanvasElement,
  topRarity: 3 | 4 | 5,
  onTearStart: () => void,
  onTearComplete: () => void
): { dispose: () => void } | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = 320;
  const H = 290;
  renderer.setPixelRatio(dpr);
  renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const bgHex = topRarity === 5 ? 0x1e293b : topRarity === 4 ? 0x0c4a6e : 0x064e3b;
  const mainHex = topRarity === 5 ? 0xfbbf24 : topRarity === 4 ? 0x38bdf8 : 0x34d399;
  const glowHex = topRarity === 5 ? 0xfef08a : topRarity === 4 ? 0xbae6fd : 0xa7f3d0;
  scene.background = new THREE.Color(bgHex);

  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 40);
  camera.position.set(0, 0.35, 5.8);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, bgHex, 1.3));
  const key = new THREE.DirectionalLight(0xffffff, 1.8);
  key.position.set(3, 5, 5);
  scene.add(key);
  const rim = new THREE.PointLight(mainHex, 4.5, 16);
  rim.position.set(-2, -1, 3);
  scene.add(rim);

  // Floating 3D starfield background
  const starGroup = new THREE.Group();
  const starGeo = new THREE.OctahedronGeometry(0.06, 0);
  const starMat = new THREE.MeshBasicMaterial({ color: glowHex });
  for (let i = 0; i < 42; i++) {
    const s = new THREE.Mesh(starGeo, starMat);
    const r = 2.2 + Math.random() * 4.5;
    const th = Math.random() * Math.PI * 2;
    s.position.set(Math.cos(th) * r, (Math.random() - 0.5) * 5.2, -2.5 - Math.random() * 4);
    starGroup.add(s);
  }
  scene.add(starGroup);

  // Twin spinning golden astrolabe rings around the Prism Crystal
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.04, 10, 48), goldMat());
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.03, 8, 48), gemMat(mainHex, 0.75));
  ring1.rotation.x = 0.65;
  ring2.rotation.y = 0.7;
  scene.add(ring1, ring2);

  // Split-ready 3D Prism Crystal (left + right faceted halves + radiant core)
  const crystalGroup = new THREE.Group();
  const crystalMat = new THREE.MeshStandardMaterial({
    color: mainHex,
    emissive: mainHex,
    emissiveIntensity: 0.42,
    roughness: 0.1,
    metalness: 0.35,
  });
  const halfGeo = new THREE.OctahedronGeometry(1.02, 0);
  halfGeo.scale(0.55, 1.48, 0.78);
  const leftHalf = new THREE.Mesh(halfGeo, crystalMat);
  leftHalf.position.x = -0.24;
  const rightHalf = new THREE.Mesh(halfGeo, crystalMat);
  rightHalf.position.x = 0.24;
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.52, 0), gemMat(0xffffff, 0.95));
  crystalGroup.add(leftHalf, rightHalf, core);
  scene.add(crystalGroup);

  // 24 3D crystal shards prepared for explosive shatter!
  const shardGeo = new THREE.OctahedronGeometry(0.18, 0);
  const shardMat = gemMat(glowHex, 0.8);
  const shards: { mesh: THREE.Mesh; vel: THREE.Vector3; spin: THREE.Vector3 }[] = [];
  for (let i = 0; i < 24; i++) {
    const mesh = new THREE.Mesh(shardGeo, shardMat);
    mesh.scale.set(0.6 + Math.random() * 0.7, 1.1 + Math.random() * 0.8, 0.6);
    mesh.visible = false;
    scene.add(mesh);
    const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, (Math.random() - 0.3) * 0.9).normalize();
    shards.push({
      mesh,
      vel: dir.multiplyScalar(3.2 + Math.random() * 4.4),
      spin: new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8),
    });
  }

  // Expanding flash shockwave sphere
  const shockMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
  const shockSphere = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), shockMat);
  scene.add(shockSphere);

  let disposed = false;
  let torn = false;
  let tearTime = 0;
  let dragging = false;
  let downX = 0;
  let downY = 0;
  let rafId = 0;
  let timeoutId: number | undefined;
  let lastMs = performance.now();

  const triggerTear = () => {
    if (torn || disposed) return;
    torn = true;
    onTearStart();
    for (const sh of shards) {
      sh.mesh.visible = true;
      sh.mesh.position.set((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.4, 0);
    }
    timeoutId = window.setTimeout(() => {
      if (!disposed) onTearComplete();
    }, 640);
  };

  const onDown = (e: PointerEvent) => {
    dragging = true;
    downX = e.clientX;
    downY = e.clientY;
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging || torn) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 48) {
      triggerTear();
    }
  };
  const onUp = () => {
    if (dragging && !torn) triggerTear();
    dragging = false;
  };

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);

  const tick = (now: number) => {
    if (disposed) return;
    const dt = Math.min(0.05, (now - lastMs) / 1000);
    lastMs = now;
    const t = now * 0.001;

    starGroup.rotation.z = t * 0.12;
    ring1.rotation.z = t * (torn ? 5.2 : 1.1);
    ring2.rotation.x = t * (torn ? -4.4 : -0.85);
    ring2.rotation.z = t * 0.7;

    if (!torn) {
      crystalGroup.rotation.y = t * 1.45;
      crystalGroup.position.y = Math.sin(t * 3.2) * 0.14;
      core.scale.setScalar(0.92 + Math.sin(t * 7) * 0.12);
    } else {
      tearTime += dt;
      const p = Math.min(1, tearTime / 0.62);
      leftHalf.position.x = -0.24 - p * 2.6;
      leftHalf.rotation.z = p * 1.4;
      rightHalf.position.x = 0.24 + p * 2.6;
      rightHalf.rotation.z = -p * 1.4;
      core.scale.setScalar(1 + p * 4.5);
      camera.position.z = 5.8 - p * 1.1;

      for (const sh of shards) {
        sh.mesh.position.addScaledVector(sh.vel, dt);
        sh.mesh.rotation.x += sh.spin.x * dt;
        sh.mesh.rotation.y += sh.spin.y * dt;
      }

      shockSphere.scale.setScalar(0.4 + p * 5.2);
      shockMat.opacity = p < 0.7 ? p * 0.85 : Math.min(0.95, 0.6 + (p - 0.7) * 1.2);
    }

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return {
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}

/**
 * Interactive 360-degree 3D Creature Turntable Stage:
 * Lets players drag to spin ANY creature (even locked 5★ Banner legendaries!),
 * admire animated wings, floating weapons, and tap to trigger an anime attack pose!
 */
export function create3DTurntableViewer(
  canvas: HTMLCanvasElement,
  id: CreatureVisualId
): { dispose: () => void; triggerPose: () => void } | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const def = CREATURES[id];
  const el = ELEMENT_META[def.element];
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = 320;
  const H = 235;
  renderer.setPixelRatio(dpr);
  renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(def.rarity === 5 ? 0xfffbeb : def.rarity === 4 ? 0xe0f2fe : 0xf0f9ff);

  const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 40);
  camera.position.set(0, 1.56, 4.75);
  camera.lookAt(0, 0.82, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, new THREE.Color(el.color), 1.3));
  const key = new THREE.DirectionalLight(0xfffbeb, 1.65);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(new THREE.Color(def.accentColor), 0.95);
  rim.position.set(-3, 2, -3);
  scene.add(rim);

  // Sunlit Sanctuary Pedestal + Rotating Elemental Rune Ring
  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(1.12, 1.32, 0.24, 24),
    new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: getToonGradient() })
  );
  ped.position.y = -0.14;
  scene.add(ped);

  const pedRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.16, 0.045, 8, 36),
    def.rarity === 5 ? goldMat() : gemMat(el.color, 0.55)
  );
  pedRim.rotation.x = Math.PI / 2;
  pedRim.position.y = -0.02;
  scene.add(pedRim);

  const runeRing = new THREE.Mesh(
    new THREE.RingGeometry(1.32, 1.44, 36),
    new THREE.MeshBasicMaterial({ color: el.color, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
  );
  runeRing.rotation.x = -Math.PI / 2;
  runeRing.position.y = -0.01;
  scene.add(runeRing);

  const rig = buildCreatureModel3D(id);
  rig.root.scale.setScalar(1.22);
  scene.add(rig.root);

  let disposed = false;
  let yaw = -0.25;
  let dragging = false;
  let lastX = 0;
  let movedDist = 0;
  let attackAnim = 0;
  let phase = 0;
  let rafId = 0;
  let lastMs = performance.now();

  const onDown = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    movedDist = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    movedDist += Math.abs(dx);
    yaw += dx * 0.014;
  };
  const onUp = () => {
    if (dragging && movedDist < 8) {
      attackAnim = 1; // Tap creature to trigger heroic anime pose!
    }
    dragging = false;
  };

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  const tick = (now: number) => {
    if (disposed) return;
    const dt = Math.min(0.05, (now - lastMs) / 1000);
    lastMs = now;
    phase += dt * 3.8;
    if (attackAnim > 0) attackAnim = Math.max(0, attackAnim - dt * 2.4);
    if (!dragging) yaw += dt * 0.48;

    rig.root.rotation.y = yaw;
    runeRing.rotation.z = phase * 0.35;
    animateRig3D(rig, phase, attackAnim, false, false, false);

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return {
    triggerPose: () => {
      attackAnim = 1;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}


