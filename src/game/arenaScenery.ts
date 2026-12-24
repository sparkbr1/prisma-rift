import * as THREE from 'three';
import { loadArenaMesh, type ArenaTheme } from './arenaMeshes';
import { buildSceneryProps, type SceneryProps } from './models3d';
import { reducedMotion } from './settings';

/**
 * Battle scenery: a calm painted floor, a painted horizon and the props modeled in 3D Builds from art/arenas.
 * Everything tall stands behind z = FLOOR_BACK, so nothing ever covers a creature or a danger area.
 */
const FLOOR_BACK = -8.7;
const FLOOR_FRONT = 11;
const FLOOR_HALF = 8;

type Paint = (hex: string, alpha?: number) => string;
/** Recolors one linear color in place; `up` is how much the surface faces the sky (0..1) */
type Mood = (color: THREE.Color, up: number) => void;

const toward = (hex: string, amount: number, snow = 0): Mood => {
  const target = new THREE.Color(hex);
  const white = new THREE.Color('#f4fbff');
  return (color, up) => {
    color.lerp(target, amount);
    if (up > 0.6) color.lerp(white, snow);
  };
};
const dim = (r: number, g: number, b: number, lift: string, amount: number): Mood => {
  const target = new THREE.Color(lift);
  return (color) => {
    color.setRGB(color.r * r, color.g * g, color.b * b).lerp(target, amount);
  };
};

/** Keeps light and dark, trades most of the hue for `hex`: a scene remembered rather than seen */
const memory = (hex: string, amount: number, dark: number): Mood => {
  const hue = new THREE.Color(hex);
  const target = new THREE.Color();
  return (color) => {
    const light = 0.3 * color.r + 0.55 * color.g + 0.15 * color.b;
    color.lerp(target.copy(hue).multiplyScalar(light), amount).multiplyScalar(dark);
  };
};

interface StageLook {
  mood?: Mood;
  /** The floor only, when it needs its own balance against the creatures */
  floor?: Mood;
  /** Light over the creatures: they must stay readable, so it only leans toward the mood */
  light?: { sky: number; ground: number; sun: number; power: number };
  drift?: string;
}
/** Chapters 2 and 3 replay the three arenas under another light, keyed by StageDef.id */
const STAGE_LOOKS: Record<number, StageLook> = {
  4: { mood: toward('#a4d0f0', 0.2, 0.5), floor: toward('#a3d0f0', 0.88, 0.1), light: { sky: 0xf2faff, ground: 0x9fd0f0, sun: 0xf4fbff, power: 1 }, drift: '#ffffff' },
  5: { mood: dim(0.2, 0.26, 0.4, '#1b2a63', 0.12), floor: dim(0.5, 0.5, 0.62, '#5c74a8', 0.12), light: { sky: 0xdce8ff, ground: 0x4a6ad8, sun: 0xe4f0ff, power: 0.94 }, drift: '#7ff5ea' },
  6: { mood: dim(0.36, 0.38, 0.46, '#4a4f78', 0.16), floor: dim(0.58, 0.49, 0.53, '#4a4f78', 0.16), light: { sky: 0xe4e8ff, ground: 0x6470b8, sun: 0xfff6d8, power: 0.96 }, drift: '#ffe98a' },
  7: { mood: memory('#a874ff', 0.86, 0.95), light: { sky: 0xf2e8ff, ground: 0x9a6cf0, sun: 0xf8ecff, power: 0.98 }, drift: '#d8b4fe' },
  8: { mood: dim(0.5, 0.34, 0.68, '#6d44c8', 0.2), floor: dim(0.8, 0.44, 0.78, '#6d44c8', 0.2), light: { sky: 0xf2e8ff, ground: 0x9a6cf0, sun: 0xf8ecff, power: 0.98 }, drift: '#d8b4fe' },
  9: { mood: memory('#9a6cff', 0.56, 0.62), light: { sky: 0xf2e8ff, ground: 0x9a6cf0, sun: 0xf8ecff, power: 0.98 }, drift: '#d8b4fe' },
};

/** Repeatable noise, so an arena looks the same every time it opens */
const dice = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

type Ctx = CanvasRenderingContext2D;
const canvas = (w: number, h: number, draw: (ctx: Ctx) => void): THREE.CanvasTexture => {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  draw(el.getContext('2d')!);
  const texture = new THREE.CanvasTexture(el);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};
const shape = (ctx: Ctx, fill: string, points: number[][]): void => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.fill();
};
const oval = (ctx: Ctx, fill: string | CanvasGradient, x: number, y: number, rx: number, ry: number): void => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
};
const gradient = (ctx: Ctx, h: number, stops: [number, string][]): CanvasGradient => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
};
const soft = (ctx: Ctx, x: number, y: number, rx: number, ry: number, inner: string, outer: string): void => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
  ctx.restore();
};

// --- Painted horizon: 32 x 10 world units, of which the camera shows the middle 23 x 6 ---
const SKY_W = 1280;
const SKY_H = 400;
const ridge = (ctx: Ctx, tone: string, lit: string, base: number, peaks: [number, number, number][], snow?: string): void => {
  for (const [x, w, h] of peaks) {
    const top = base - h;
    shape(ctx, tone, [[x - w, base + 60], [x - w * 0.42, top + h * 0.42], [x, top], [x + w * 0.5, top + h * 0.5], [x + w, base + 60]]);
    shape(ctx, lit, [[x, top], [x + w * 0.5, top + h * 0.5], [x + w, base + 60], [x + w * 0.2, base + 60], [x - w * 0.06, top + h * 0.5]]);
    if (snow) shape(ctx, snow, [[x, top], [x + w * 0.3, top + h * 0.3], [x + w * 0.14, top + h * 0.27], [x + w * 0.04, top + h * 0.4], [x - w * 0.1, top + h * 0.26], [x - w * 0.27, top + h * 0.29]]);
  }
};
const HORIZON: Record<ArenaTheme, (ctx: Ctx, c: Paint) => void> = {
  meadow(ctx, c) {
    ctx.fillStyle = gradient(ctx, SKY_H, [[0, c('#2f8fe6')], [0.45, c('#8fd2fa')], [0.7, c('#d8f3ff')]]);
    ctx.fillRect(0, 0, SKY_W, SKY_H);
    ridge(ctx, c('#6fa2dc'), c('#94c2ee'), 260, [[210, 150, 92], [430, 120, 60], [860, 170, 78], [1090, 130, 104]]);
    for (const [x, y, rx, ry, tone] of [[160, 330, 300, 78, '#7cbf5a'], [980, 336, 330, 84, '#7cbf5a'], [560, 340, 330, 66, '#95d060'], [1240, 350, 240, 78, '#69b352']] as const) oval(ctx, c(tone), x, y, rx, ry);
  },
  crystal(ctx, c) {
    ctx.fillStyle = gradient(ctx, SKY_H, [[0, c('#2b86dc')], [0.5, c('#8cd2f8')], [0.75, c('#dcf5ff')]]);
    ctx.fillRect(0, 0, SKY_W, SKY_H);
    ridge(ctx, c('#7fb0e0'), c('#a6cff0'), 250, [[120, 170, 120], [520, 190, 134], [800, 150, 92], [1180, 190, 130]], c('#f4fcff'));
    ridge(ctx, c('#4a78bc'), c('#6e9dd6'), 300, [[300, 190, 140], [680, 160, 96], [980, 210, 156]], c('#ffffff'));
  },
  altar(ctx, c) {
    ctx.fillStyle = gradient(ctx, SKY_H, [[0, c('#8c1f45')], [0.3, c('#d8433f')], [0.55, c('#ff9544')], [0.72, c('#ffd273')]]);
    ctx.fillRect(0, 0, SKY_W, SKY_H);
    soft(ctx, 400, 205, 230, 230, c('#ffe98a', 0.75), c('#ffb347', 0));
    oval(ctx, c('#ffe76a'), 400, 205, 78, 78);
    ridge(ctx, c('#8a3a6a'), c('#b0506e'), 270, [[130, 170, 120], [560, 160, 80], [900, 170, 100], [1160, 190, 150]]);
    ridge(ctx, c('#542a5c'), c('#713a68'), 310, [[290, 150, 90], [740, 150, 60], [1040, 170, 110]]);
  },
};
const CLOUD_TONES: Record<ArenaTheme, [string, string]> = { meadow: ['#ffffff', '#c4e4fa'], crystal: ['#ffffff', '#c8e6fa'], altar: ['#ff9a5c', '#c23a4c'] };

// --- Painted floor: FLOOR_HALF * 2 wide, 64 px per world unit. Low contrast on purpose ---
const PX = 64;
const FLOORS: Record<ArenaTheme, { back: number; paint: (ctx: Ctx, w: number, h: number, c: Paint) => void }> = {
  meadow: {
    back: -14.6,
    paint(ctx, w, h, c) {
      ctx.fillStyle = c('#dcebb4');
      ctx.fillRect(0, 0, w, h);
      const rnd = dice(41);
      // Broad brush strokes, all leaning the same way
      for (let i = 0; i < 150; i++) {
        const x = rnd() * w, y = rnd() * h, long = 90 + rnd() * 210, wide = 12 + rnd() * 26;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.62);
        oval(ctx, rnd() > 0.5 ? c('#e6f2c4', 0.5) : c('#d0e4a2', 0.42), 0, 0, long, wide);
        ctx.restore();
      }
      // The grass thickens toward the fences and the sides
      const edge = (FLOOR_BACK + 14.6) * PX;
      ctx.fillStyle = gradient(ctx, edge + 90, [[0, c('#8fce4e')], [0.8, c('#93d052')], [1, c('#93d052', 0)]]);
      ctx.fillRect(0, 0, w, edge + 90);
      for (let i = 0; i < 70; i++) oval(ctx, c('#93d052', 0.75), rnd() * w, edge + 40 + rnd() * 34, 26 + rnd() * 50, 9 + rnd() * 12);
      for (const side of [0, w]) soft(ctx, side, h * 0.62, 190, h * 0.6, c('#7fc048', 0.62), c('#7fc048', 0));
    },
  },
  crystal: {
    back: FLOOR_BACK,
    paint(ctx, w, h, c) {
      ctx.fillStyle = c('#b7d8eb');
      ctx.fillRect(0, 0, w, h);
      const rnd = dice(17);
      // Wide ice facets
      const cols = 5, rows = 7, at: number[][] = [];
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) at.push([((i + (j % 2) * 0.5 - 0.25 + (rnd() - 0.5) * 0.5) / (cols - 0.5)) * w, ((j + (rnd() - 0.5) * 0.5) / rows) * h * 1.04 - 20]);
      const tones = ['#bcdcee', '#b5d6ea', '#afd2e7', '#c3e1f1'];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = j * (cols + 1) + i, a = at[k], b = at[k + 1], d = at[k + cols + 1], e = at[k + cols + 2];
        for (const tri of j % 2 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]]) {
          shape(ctx, c(tones[Math.floor(rnd() * 4)]), tri);
          ctx.strokeStyle = c('#e2f4fc', 0.55);
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      ctx.fillStyle = gradient(ctx, 110, [[0, c('#ffffff')], [0.35, c('#e9f6fd', 0.85)], [1, c('#d4ebf7', 0)]]);
      ctx.fillRect(0, 0, w, 110);
      for (const side of [0, w]) soft(ctx, side, h * 0.6, 170, h * 0.6, c('#6fb4de', 0.6), c('#6fb4de', 0));
    },
  },
  altar: {
    back: -10.4,
    paint(ctx, w, h, c) {
      ctx.fillStyle = c('#f1e5d3');
      ctx.fillRect(0, 0, w, h);
      const rnd = dice(23), row = 150;
      // Large slabs with faint joints
      for (let j = 0; j * row < h; j++) for (let x = -(j % 2) * 128; x < w; x += 256) {
        ctx.fillStyle = c(['#f7ecdd', '#f4e8d7', '#f6eada', '#f2e5d3'][Math.floor(rnd() * 4)]);
        ctx.fillRect(x + 3, j * row + 3, 250, row - 6);
        ctx.fillStyle = c('#fbf3e7', 0.5);
        ctx.fillRect(x + 3, j * row + 3, 250, 4);
      }
      ctx.fillStyle = gradient(ctx, 190, [[0, c('#a8705e')], [0.5, c('#d8a888', 0.7)], [1, c('#f0cfa8', 0)]]);
      ctx.fillRect(0, 0, w, 190);
      for (const side of [0, w]) soft(ctx, side, h * 0.6, 180, h * 0.6, c('#c9a08e', 0.4), c('#c9a08e', 0));
    },
  },
};

const DRIFT: Record<ArenaTheme, string> = { meadow: '#ffd0e0', crystal: '#ffffff', altar: '#ffb347' };
const DRIFTERS = 16;

export class ArenaScenery {
  public readonly group = new THREE.Group();
  public readonly sky: THREE.Color;
  public readonly light: StageLook['light'];
  private readonly mood: Mood;
  private readonly paint: Paint;
  private readonly floorPaint: Paint;
  private readonly trash: { dispose(): void }[] = [];
  private readonly clouds: THREE.Texture;
  private water: THREE.Texture | null = null;
  private fall: THREE.Texture | null = null;
  private readonly drift: THREE.Points;
  private readonly glows: THREE.Sprite[] = [];
  private props: SceneryProps | null = null;
  private oldGems: THREE.Object3D[] = [];
  private disposed = false;

  private readonly theme: ArenaTheme;
  private readonly stageId: number;

  constructor(theme: ArenaTheme, stageId: number) {
    this.theme = theme;
    this.stageId = stageId;
    const look = STAGE_LOOKS[stageId] ?? {};
    this.light = look.light;
    this.mood = look.mood ?? (() => {});
    const scratch = new THREE.Color();
    const painter = (up: number, mood: Mood): Paint => (hex, alpha = 1) => {
      mood(scratch.set(hex), up);
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(`#${scratch.getHexString()}`.slice(i, i + 2), 16));
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };
    this.paint = painter(0, this.mood);
    this.floorPaint = painter(1, look.floor ?? this.mood);
    this.sky = new THREE.Color({ meadow: '#5fb0f0', crystal: '#5aaeec', altar: '#b8324a' }[theme]);
    this.mood(this.sky, 0);

    const horizon = this.keep(canvas(SKY_W, SKY_H, (ctx) => {
      HORIZON[theme](ctx, this.paint);
      if (stageId === 6) this.paintStorm(ctx);
      if (stageId >= 7 && stageId <= 9) this.paintRift(ctx);
    }));
    this.panel(horizon, 32, 10, [0, -3, -34]);

    const [puff, belly] = CLOUD_TONES[theme];
    this.clouds = this.keep(canvas(1024, 160, (ctx) => {
      const rnd = dice(theme === 'altar' ? 5 : 9);
      for (let i = 0; i < 5; i++) {
        const x = 100 + i * 205, y = 84 + rnd() * 34, size = 0.7 + rnd() * 0.6;
        for (const [tone, drop] of [[belly, 7], [puff, 0]] as const) for (let k = -3; k <= 3; k++) {
          const r = (theme === 'altar' ? 15 : 34 - Math.abs(k) * 7) * size;
          oval(ctx, this.paint(tone), x + k * 25 * size, y + drop - r * 0.55, r * 1.25, r * (theme === 'altar' ? 0.5 : 1));
        }
      }
    }));
    this.clouds.wrapS = THREE.RepeatWrapping;
    this.panel(this.clouds, 32, 5, [0, -1.6, -33], true);

    this.addFloor();
    if (theme === 'crystal') this.addWater();
    this.drift = this.addDrift(look.drift ?? DRIFT[theme]);

    void loadArenaMesh(theme).then((mesh) => {
      if (this.disposed) return;
      if (!mesh) return this.addOldGems();
      this.props = buildSceneryProps(mesh, look.mood);
      this.group.add(this.props.root);
      if (theme === 'altar') this.addGlows();
    });
  }

  private keep<T extends { dispose(): void }>(item: T): T {
    this.trash.push(item);
    return item;
  }

  private panel(map: THREE.Texture, w: number, h: number, at: [number, number, number], see = false): THREE.Mesh {
    const material = this.keep(new THREE.MeshBasicMaterial({ map, transparent: see, depthWrite: !see }));
    const mesh = new THREE.Mesh(this.keep(new THREE.PlaneGeometry(w, h)), material);
    mesh.position.set(...at);
    this.group.add(mesh);
    return mesh;
  }

  private addFloor(): void {
    const { back, paint } = FLOORS[this.theme];
    const w = FLOOR_HALF * 2 * PX, h = Math.round((FLOOR_FRONT - back) * PX);
    const map = this.keep(canvas(w, h, (ctx) => paint(ctx, w, h, this.floorPaint)));
    map.anisotropy = 4;
    // The lake shore is broken ice; the other two floors run on under the props
    const rnd = dice(77), steps = 18;
    const rim = Array.from({ length: steps + 1 }, (_, i) => {
      const x = FLOOR_HALF - (i / steps) * FLOOR_HALF * 2;
      return new THREE.Vector2(x, -back - (this.theme === 'crystal' ? rnd() * 0.42 : 0));
    });
    const geo = this.keep(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-FLOOR_HALF, -FLOOR_FRONT), new THREE.Vector2(FLOOR_HALF, -FLOOR_FRONT), ...rim])));
    const p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (FLOOR_HALF * 2) + 0.5, (p.getY(i) + FLOOR_FRONT) / (FLOOR_FRONT - back));
    const floor = new THREE.Mesh(geo, this.keep(new THREE.MeshBasicMaterial({ map })));
    floor.rotation.x = -Math.PI / 2;
    this.group.add(floor);
  }

  private addWater(): void {
    const c = this.paint;
    this.water = this.keep(canvas(512, 256, (ctx) => {
      ctx.fillStyle = gradient(ctx, 256, [[0, c('#3a9ad8')], [1, c('#1769b9')]]);
      ctx.fillRect(0, 0, 512, 256);
      const rnd = dice(3);
      for (let i = 0; i < 26; i++) oval(ctx, c(i % 3 ? '#4fb0e6' : '#a6e2fa', 0.6), 40 + rnd() * 432, rnd() * 256, 14 + rnd() * 26, 1.5 + rnd() * 2);
    }));
    this.water.wrapS = THREE.RepeatWrapping;
    const lake = this.panel(this.water, 22, 9, [0, -0.5, -12.6]);
    lake.rotation.x = -Math.PI / 2;

    this.fall = this.keep(canvas(64, 128, (ctx) => {
      ctx.fillStyle = c('#8fdcf8');
      ctx.fillRect(0, 0, 64, 128);
      const rnd = dice(8);
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = c(i % 2 ? '#e8fbff' : '#5cc0ee');
        const x = rnd() * 60, y = rnd() * 128, long = 30 + rnd() * 50;
        for (const wrap of [0, -128]) ctx.fillRect(x, y + wrap, 2 + rnd() * 5, long);
      }
    }));
    this.fall.wrapT = THREE.RepeatWrapping;
    this.panel(this.fall, 1.5, 2.1, [-1.55, 0.45, -15.05]);
  }

  private paintStorm(ctx: Ctx): void {
    for (const x of [330, 826]) {
      ctx.strokeStyle = '#fff3b0';
      ctx.lineWidth = 5;
      ctx.beginPath();
      [[0, 90], [-20, 150], [8, 156], [-14, 220], [8, 224], [-8, 290]].forEach(([dx, y], i) => (i ? ctx.lineTo(x + dx, y) : ctx.moveTo(x + dx, y)));
      ctx.stroke();
    }
  }

  /** The violet crack of chapter 3, in the piece of sky each arena leaves open */
  private paintRift(ctx: Ctx): void {
    const x0 = { meadow: 556, crystal: 826, altar: 1030 }[this.theme];
    const spine = [[4, 130], [-10, 168], [14, 190], [-6, 226], [8, 246], [-4, 286]].map(([x, y]) => [x + x0, y]);
    soft(ctx, x0, 206, 110, 130, 'rgba(216, 160, 255, 0.55)', 'rgba(168, 85, 247, 0)');
    for (const [tone, wide] of [['#a855f7', 11], ['#f5e1ff', 5]] as const) {
      const widths = spine.map((_, i) => wide * Math.sin(((i + 0.25) / 5.5) * Math.PI));
      shape(ctx, tone, [...spine.map(([x, y], i) => [x - widths[i], y]), ...spine.map(([x, y], i) => [x + widths[i], y]).reverse()]);
    }
  }

  /** Petals, snow or embers, always behind the fighting area */
  private addDrift(color: string): THREE.Points {
    const rnd = dice(31), at: number[] = [];
    for (let i = 0; i < DRIFTERS; i++) at.push((rnd() - 0.5) * 14, rnd() * 4, -9.4 - rnd() * 4);
    const geo = this.keep(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    const points = new THREE.Points(geo, this.keep(new THREE.PointsMaterial({ color, size: 0.13, transparent: true, opacity: 0.9, depthWrite: false })));
    points.frustumCulled = false;
    this.group.add(points);
    return points;
  }

  private addGlows(): void {
    const map = this.keep(canvas(64, 64, (ctx) => soft(ctx, 32, 32, 32, 32, 'rgba(255, 190, 90, 0.8)', 'rgba(255, 120, 40, 0)')));
    for (const x of [-2.9, 2.9]) {
      const glow = new THREE.Sprite(this.keep(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
      glow.position.set(x, 2.1, -9.9);
      this.glows.push(glow);
      this.group.add(glow);
    }
  }

  /** Reserve for when the arena file does not arrive: the floating prisms this game had before */
  private addOldGems(): void {
    const color = { meadow: 0x10b981, crystal: 0x0ea5e9, altar: 0xf59e0b }[this.theme];
    const gemGeo = this.keep(new THREE.OctahedronGeometry(0.55, 0));
    const baseGeo = this.keep(new THREE.CylinderGeometry(0.45, 0.62, 0.6, 6));
    const gemMat = this.keep(new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, roughness: 0.2, metalness: 0.3 }));
    const baseMat = this.keep(new THREE.MeshToonMaterial({ color: 0xf8fafc }));
    for (const [x, z] of [[-5.9, -8.6], [5.9, -8.6], [-5.9, 7.7], [5.9, 7.7]]) {
      const gem = new THREE.Mesh(gemGeo, gemMat);
      gem.scale.set(0.75, 1.65, 0.75);
      gem.position.set(x, 1.35, z);
      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.set(x, 0.3, z);
      this.oldGems.push(gem);
      this.group.add(gem, base);
    }
  }

  /** With reduced motion the scenery holds still; the battle on top of it does not change */
  public update(now: number): void {
    const t = reducedMotion() ? 0 : now;
    this.clouds.offset.x = t * 0.0035;
    if (this.water) this.water.offset.x = Math.sin(t * 0.18) * 0.04;
    if (this.fall) this.fall.offset.y = (t * 0.55) % 1;

    const at = this.drift.geometry.attributes.position;
    const fall = this.theme === 'altar' ? 0.35 : -0.3;
    for (let i = 0; i < DRIFTERS; i++) {
      at.setX(i, ((((i * 4.7 + t * (0.18 + (i % 4) * 0.06)) % 14) + 14) % 14) - 7);
      at.setY(i, (((i * 1.37 + t * fall * (1 + (i % 3) * 0.3)) % 4.4) + 4.4) % 4.4);
    }
    at.needsUpdate = true;

    this.oldGems.forEach((gem, i) => {
      gem.position.y = 1.35 + Math.sin(t * 1.8 + i) * 0.22;
      gem.rotation.y = t * 0.9 + i;
    });
    this.glows.forEach((glow, i) => glow.scale.setScalar(2 + Math.sin(t * 6 + i * 2) * 0.12));
    if (!this.props) return;
    const part = (name: string) => this.props!.parts.get(name);
    const rotor = part('rotor');
    if (rotor) rotor.rotation.z = -t * (this.stageId === 6 ? 1.2 : 0.42);
    const crown = part('crown');
    if (crown) crown.rotation.z = Math.sin(t * 1.1) * 0.022 + Math.sin(t * 2.3) * 0.008;
    ['floesA', 'floesB'].forEach((name, i) => {
      const group = part(name);
      if (group) group.position.y = group.userData.y + Math.sin(t * (0.9 + i * 0.15) + i * 2) * 0.005;
    });
    ['flameL', 'flameR'].forEach((name, i) => part(name)?.scale.set(1 + Math.sin(t * 7.3 + i) * 0.06, 1 + Math.sin(t * 9.1 + i * 2.4) * 0.13 + Math.sin(t * 5.7 + i) * 0.07, 1));
  }

  /** Light quality: half of the petals, snow or embers */
  public setLight(light: boolean): void {
    this.drift.geometry.setDrawRange(0, light ? DRIFTERS / 2 : DRIFTERS);
  }

  public dispose(): void {
    this.disposed = true;
    this.props?.dispose();
    for (const item of this.trash) item.dispose();
  }
}
