import * as THREE from 'three';
import type { ArenaScenery } from './arenaScenery';
import { ARENA_H, cutLines, cutsEnemy, type BattleEngine } from './engine';
import type { FloorMark } from './types';

type Ctx = CanvasRenderingContext2D;
type Decal = FloorMark['kind'] | 'stamp' | 'thread' | 'both' | 'rainbow' | 'cut' | 'dot' | 'landing' | 'step' | 'stepOn' | 'glass' | 'prey';

const SIZE = 256, MID = SIZE / 2;
/** The crack is a strip across the arena, four times as long as it is wide */
const STRIP = SIZE * 4;
/** Where the strip runs, in the engine's arena: its harm has no end up or down */
const STRIP_TOP = 178, STRIP_END = ARENA_H - 40;
/** Where Cora's three lights wait, between the roots: x, y and z in the world */
const LIGHT_SPOTS = [[-4.6, 1.35, -9.2], [-3.7, 2.2, -9.2], [-2.6, 2.75, -9.2]] as const;
/** Half the width of the folding screen as modeled */
const SCREEN_HALF = 1.45;
/** What a shadow's picture covers, in world units: the renderer takes it, the standing figure shows it */
export const SHADE_SIZE = { w: 3, h: 3.4, foot: 0.12 };
/** Where the symbol sits along a violet band, in the engine's arena */
const SIGNS = [290, 508];
const disc = (ctx: Ctx, color: string, r: number, x = MID, y = MID): void => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
};
const ring = (ctx: Ctx, color: string, r: number, wide: number, dash: number[] = []): void => {
  ctx.strokeStyle = color;
  ctx.lineWidth = wide;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.arc(MID, MID, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
};
/** A spill: round enough to show its reach, uneven enough to look poured */
const spill = (ctx: Ctx, color: string, r: number): void => {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const d = r * (0.94 + 0.045 * Math.sin(a * 5 + 0.7) + 0.03 * Math.sin(a * 9 + 2));
    ctx.lineTo(MID + Math.cos(a) * d, MID + Math.sin(a) * d);
  }
  ctx.fill();
};
const cross = (ctx: Ctx, color: string, x: number, y: number, r: number): void => {
  ctx.fillStyle = color;
  ctx.fillRect(x - r, y - r * 0.34, r * 2, r * 0.68);
  ctx.fillRect(x - r * 0.34, y - r, r * 0.68, r * 2);
};
const star = (ctx: Ctx, color: string, r: number): void => {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    ctx.lineTo(MID + Math.cos(a) * r * (i % 2 ? 0.45 : 1), MID + Math.sin(a) * r * (i % 2 ? 0.45 : 1));
  }
  ctx.fill();
};

/** An arrow to the right, from `from` to `to` */
const arrow = (ctx: Ctx, from: number, to: number, half: number): void => {
  const neck = to - half * 1.05;
  ctx.beginPath();
  for (const [x, y] of [[from, -half * 0.42], [neck, -half * 0.42], [neck, -half], [to, 0], [neck, half], [neck, half * 0.42], [from, half * 0.42]]) ctx.lineTo(x, MID + y);
  ctx.closePath();
};
const DARK = '#2a1408';
/** A bare left foot: sole, heel and five toes; filled once an ally takes the place */
const foot = (ctx: Ctx, fill: string): void => {
  const shape = (grow: number, color: string): void => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(120, 118, 48 + grow, 44 + grow, 0, 0, Math.PI * 2);
    ctx.ellipse(130, 186, 34 + grow, 48 + grow, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const [x, y, r] of [[170, 58, 21], [134, 44, 15], [106, 48, 13], [82, 60, 11.5], [64, 78, 10]]) disc(ctx, color, r + grow, x, y);
  };
  shape(16, DARK);
  shape(8, '#fff6d0');
  shape(-3, fill);
};

const DRAW: Record<Decal, (ctx: Ctx) => void> = {
  // Danger: dark, with a pale rim that stands out on the slate floor
  ink(ctx) {
    spill(ctx, '#f0e4ff', 126);
    spill(ctx, '#3b1a86', 118);
    spill(ctx, '#6a35d8', 104);
    for (const [x, y, r] of [[92, 88, 17], [118, 76, 7], [168, 158, 11], [84, 164, 8]]) disc(ctx, '#a987ff', r, x, y);
    for (const [x, y, r] of [[150, 98, 13], [112, 146, 15], [176, 122, 7]]) disc(ctx, '#4a22a8', r, x, y);
  },
  // The same spill turned to healing: light, and full of crosses
  cure(ctx) {
    spill(ctx, '#ffffff', 126);
    spill(ctx, '#0b8f6a', 118);
    spill(ctx, '#2fd39a', 106);
    cross(ctx, '#ffffff', MID, MID, 34);
    for (const [x, y] of [[74, 90], [182, 90], [74, 172], [182, 172]]) cross(ctx, '#d6fff0', x, y, 15);
  },
  lever(ctx) {
    disc(ctx, 'rgba(255, 190, 60, 0.3)', 120);
    ring(ctx, '#2a1c3e', 116, 18);
    ring(ctx, '#ffc93c', 116, 10, [42, 19]);
  },
  leverOn(ctx) {
    disc(ctx, 'rgba(60, 220, 160, 0.34)', 120);
    ring(ctx, '#123f38', 116, 18);
    ring(ctx, '#4fe6ac', 116, 10);
  },
  decoy(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(MID, MID, 108, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(140, 225, 255, 0.6)';
    ctx.lineWidth = 13;
    for (let x = -SIZE; x < SIZE; x += 34) {
      ctx.beginPath();
      ctx.moveTo(x, SIZE);
      ctx.lineTo(x + SIZE, 0);
      ctx.stroke();
    }
    ctx.restore();
    ring(ctx, '#173a5c', 114, 16);
    ring(ctx, '#bdf0ff', 114, 8);
  },
  // Violet, never red: red on the floor means run, and this one has to be carried to a foe
  stamp(ctx) {
    ring(ctx, '#ffffff', 112, 26);
    ring(ctx, '#7c3aed', 112, 17);
    ring(ctx, '#7c3aed', 88, 7, [15, 9]);
    disc(ctx, 'rgba(237, 233, 254, 0.6)', 80);
    star(ctx, '#7c3aed', 66);
  },
  // The follow spot: bright all over, so that whoever stands inside shows
  light(ctx) {
    const glow = ctx.createRadialGradient(MID, MID, 0, MID, MID, 122);
    glow.addColorStop(0, 'rgba(255, 244, 190, 0.72)');
    glow.addColorStop(0.75, 'rgba(255, 214, 90, 0.5)');
    glow.addColorStop(1, 'rgba(255, 190, 50, 0.62)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.globalCompositeOperation = 'destination-in';
    disc(ctx, '#000000', 120);
    ctx.globalCompositeOperation = 'source-over';
    ring(ctx, '#3a2410', 118, 9);
    ring(ctx, '#ffe45c', 117, 5);
  },
  // The calm side of the folding screen: strongest at its foot, gone a step away
  screen(ctx) {
    const calm = ctx.createLinearGradient(0, 20, 0, 236);
    calm.addColorStop(0, 'rgba(94, 234, 212, 0.75)');
    calm.addColorStop(1, 'rgba(94, 234, 212, 0)');
    ctx.fillStyle = calm;
    ctx.beginPath();
    for (const [x, y] of [[18, 20], [238, 20], [254, 236], [2, 236]]) ctx.lineTo(x, y);
    ctx.fill();
  },
  shade(ctx) {
    disc(ctx, 'rgba(20, 8, 44, 0.72)', 104);
    ring(ctx, '#ecd9ff', 108, 14, [24, 18]);
  },
  // What ties each shadow to its ally
  thread(ctx) {
    for (const [color, wide] of [['#1a0b36', 74], ['#e0c4ff', 40]] as const) {
      ctx.fillStyle = color;
      ctx.fillRect(MID - wide / 2, 0, wide, SIZE);
    }
  },
  // On the violet bands: out, both ways, the ally and the shadow stuck to its feet. The opposite of the footprints of stage 50
  both(ctx) {
    const figure = (x: number, y: number, k: number, grow: number, color: string): void => {
      disc(ctx, color, 21 * k + grow, x, y);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y + 60 * k, 31 * k + grow, Math.PI, 0);
      ctx.lineTo(x + 20 * k + grow, y + 104 * k + grow);
      ctx.lineTo(x - 20 * k - grow, y + 104 * k + grow);
      ctx.fill();
    };
    for (const [x, y, k, color, rim] of [[146, 58, 0.92, '#2a0f58', '#e2c8ff'], [112, 74, 1, '#ffffff', '#1a0b36']] as const) {
      figure(x, y, k, 9, rim);
      figure(x, y, k, 0, color);
    }
    ctx.lineJoin = 'round';
    for (const way of [-1, 1]) {
      ctx.save();
      ctx.translate(MID, 0);
      ctx.scale(way, 1);
      ctx.translate(way < 0 ? 0 : 4, 0);
      arrow(ctx, 62, 118, 44);
      ctx.strokeStyle = '#1a0b36';
      ctx.lineWidth = 18;
      ctx.stroke();
      ctx.fillStyle = '#ffe14a';
      ctx.fill();
      ctx.restore();
    }
  },
  // The split bark with the sap alight inside, and the two margins to be joined by a drag
  crack(ctx) {
    ctx.fillStyle = 'rgba(255, 120, 30, 0.3)';
    ctx.fillRect(16, 0, SIZE - 32, STRIP);
    const zig = Array.from({ length: 17 }, (_, i) => [MID + (i % 2 ? 1 : -1) * (16 + ((i * 37) % 23)), (i / 16) * STRIP]);
    for (const [color, wide] of [['#2a0f1e', 58], ['#e85a10', 42], ['#ffb528', 26], ['#fff3b8', 9]] as const) {
      ctx.fillStyle = color;
      ctx.beginPath();
      zig.forEach(([x, y], i) => ctx.lineTo(x - wide * (0.72 + (i % 3) * 0.2), y));
      [...zig].reverse().forEach(([x, y], i) => ctx.lineTo(x + wide * (0.72 + (i % 3) * 0.2), y));
      ctx.fill();
    }
    for (const x of [14, SIZE - 14]) for (let y = 14; y < STRIP; y += 64) {
      ctx.fillStyle = '#2a0f1e';
      ctx.fillRect(x - 13, y - 5, 26, 46);
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(x - 8, y, 16, 36);
    }
  },
  drop(ctx) {
    disc(ctx, 'rgba(60, 200, 255, 0.3)', 120);
    ring(ctx, '#0b2a4a', 114, 20);
    ring(ctx, '#7ce8ff', 114, 11);
    ring(ctx, 'rgba(200, 248, 255, 0.75)', 74, 6);
  },
  dropOn(ctx) {
    disc(ctx, 'rgba(255, 224, 90, 0.5)', 120);
    ring(ctx, '#3a2410', 114, 22);
    ring(ctx, '#ffe45c', 114, 13);
    star(ctx, '#ffffff', 70);
  },
  root(ctx) {
    disc(ctx, 'rgba(30, 12, 24, 0.5)', 118);
    ring(ctx, '#2a0f1e', 112, 24);
    ring(ctx, '#f0a050', 112, 12, [34, 13]);
  },
  // Shelter: warm all over, with a whole border to stand inside
  sprout(ctx) {
    disc(ctx, 'rgba(255, 196, 60, 0.42)', 120);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.fillStyle = 'rgba(255, 246, 190, 0.6)';
      ctx.beginPath();
      ctx.moveTo(MID + Math.cos(a) * 106, MID + Math.sin(a) * 106);
      ctx.lineTo(MID + Math.cos(a + 0.16) * 44, MID + Math.sin(a + 0.16) * 44);
      ctx.lineTo(MID + Math.cos(a - 0.16) * 44, MID + Math.sin(a - 0.16) * 44);
      ctx.fill();
    }
    ring(ctx, '#3a2410', 118, 13);
    ring(ctx, '#fff0a0', 118, 7);
  },
  // Chapter 10. The free side: a hollow arrow that asks for somebody
  pincer(ctx) {
    disc(ctx, 'rgba(255, 190, 30, 0.72)', 116);
    ring(ctx, DARK, 113, 26);
    ring(ctx, '#fff3a8', 113, 14, [34, 20]);
    ctx.lineJoin = 'round';
    arrow(ctx, 58, 204, 66);
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 24;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  },
  // The foe to be caught between the two arrows
  prey(ctx) {
    ring(ctx, DARK, 106, 34);
    ring(ctx, '#ffc21c', 106, 20);
    ring(ctx, '#fff6c8', 106, 6);
  },
  // The side already taken: the same arrow, full
  pincerOn(ctx) {
    ctx.lineJoin = 'round';
    arrow(ctx, 26, 230, 88);
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 24;
    ctx.stroke();
    ctx.fillStyle = '#ffb51c';
    ctx.fill();
    ctx.strokeStyle = '#fff0b0';
    ctx.lineWidth = 8;
    ctx.stroke();
  },
  // Almost nothing inside: every warning still has to read through it
  bubble(ctx) {
    const film = ctx.createRadialGradient(MID, MID, 84, MID, MID, 126);
    film.addColorStop(0, 'rgba(255, 150, 214, 0)');
    film.addColorStop(1, 'rgba(255, 150, 214, 0.3)');
    ctx.fillStyle = film;
    ctx.beginPath();
    ctx.arc(MID, MID, 125, 0, Math.PI * 2);
    ctx.fill();
    ring(ctx, '#ffd6ee', 124, 2.5);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    for (const [from, to] of [[3.5, 4.1], [4.3, 4.42], [0.5, 0.8]]) {
      ctx.beginPath();
      ctx.arc(MID, MID, 115, from, to);
      ctx.stroke();
    }
  },
  // Beside each slowed shot
  glass(ctx) {
    for (const [grow, wood, sand] of [[12, '#1c1230', '#1c1230'], [0, '#ffc93c', '#ffe9f6']] as const) {
      ctx.fillStyle = sand;
      ctx.beginPath();
      for (const [x, y] of [[76 - grow, 60], [180 + grow, 60], [138 + grow, MID], [180 + grow, 196], [76 - grow, 196], [118 - grow, MID]]) ctx.lineTo(x, y);
      ctx.fill();
      ctx.fillStyle = wood;
      for (const y of [38, 196]) ctx.fillRect(60 - grow, y - grow, 136 + grow * 2, 22 + grow * 2);
    }
    ctx.fillStyle = '#ff6fbe';
    ctx.beginPath();
    for (const [x, y] of [[100, 92], [156, 92], [128, 124]]) ctx.lineTo(x, y);
    ctx.fill();
    ctx.fillRect(92, 172, 72, 24);
  },
  // An elastic band between two pegs, drawn back, and the way it will throw
  sling(ctx) {
    disc(ctx, 'rgba(249, 115, 22, 0.28)', 118);
    ring(ctx, DARK, 116, 20);
    ring(ctx, '#ffb067', 116, 11);
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const [color, wide] of [[DARK, 28], ['#ff5a4e', 15]] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = wide;
      ctx.beginPath();
      for (const [x, y] of [[112, 46], [52, MID], [112, 210]]) ctx.lineTo(x, y);
      ctx.stroke();
    }
    for (const y of [46, 210]) {
      disc(ctx, DARK, 21, 112, y);
      disc(ctx, '#ffe0a0', 13, 112, y);
    }
    arrow(ctx, 92, 222, 46);
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.fillStyle = '#fff3dc';
    ctx.fill();
  },
  dot(ctx) {
    disc(ctx, DARK, 112);
    disc(ctx, '#ffc890', 80);
  },
  landing(ctx) {
    ring(ctx, DARK, 104, 36);
    ring(ctx, '#ffb067', 104, 19);
    disc(ctx, DARK, 44);
    disc(ctx, '#fff3dc', 31);
  },
  // The Elo stretched from edge to edge, as the light the stained glass lets through
  rainbow(ctx) {
    const colors = ['#ff5a7a', '#ff9f3c', '#ffe04a', '#5ee88a', '#48c8ff', '#b070ff'];
    ctx.fillStyle = '#160c2c';
    ctx.fillRect(18, 0, SIZE - 36, SIZE);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(38, 0, SIZE - 76, SIZE);
    colors.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(50 + i * 26, 0, 27, SIZE);
    });
  },
  // Who the line will cut: a saw-toothed rim
  cut(ctx) {
    const teeth = (outer: number, inner: number, color: string): void => {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        ctx.lineTo(MID + Math.cos(a) * (i % 2 ? inner : outer), MID + Math.sin(a) * (i % 2 ? inner : outer));
      }
      ctx.closePath();
      ctx.arc(MID, MID, 80, 0, Math.PI * 2, true);
      ctx.fill();
    };
    teeth(127, 100, '#160c2c');
    teeth(117, 92, '#ffffff');
    ring(ctx, '#ff5ac8', 84, 7);
  },
  step: (ctx) => foot(ctx, '#7a4410'),
  stepOn: (ctx) => foot(ctx, '#3fdc8a'),
};

interface Placed {
  kind: Decal;
  x: number;
  z: number;
  /** In world units */
  radius: number;
  /** Half its length, for the strip */
  long?: number;
  opacity: number;
  spin: number;
  /** Over the danger areas, which the renderer paints up to 0.06 */
  lift?: number;
}

/** What chapters 7 and 8 leave on the floor of the battle: ink, seals, levers, plates and the paper copy; the crack, drops, roots, the sprout and Cora's lights; the spotlight, the folding screen and the shadows of chapter 9; the arrows, the bubble, the elastic band, the cutting line and the footprints of chapter 10 */
export class FloorMarks {
  public readonly group = new THREE.Group();
  private readonly plane = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  private readonly maps = new Map<Decal, THREE.Texture>();
  private readonly pool: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[] = [];
  /** 1 with the plates down, 0 once they are lifted */
  private plates = 0;
  private readonly pulled = [0, 0];
  /** How far each of Cora's lights is lit */
  private readonly lit = [0, 0, 0];
  private cone?: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>;
  private readonly figures = new Map<string, THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>>();
  /** How much of each ally's shadow shows, by uid */
  private readonly shown = new Map<string, number>();
  private dark?: THREE.Material;
  private readonly awake = new WeakMap<THREE.Mesh, THREE.Material>();
  private last = 0;

  /** `spot` turns a point of the engine's arena into the world; `portrait` gives the outline of an ally, for its shadow */
  update(engine: BattleEngine, scenery: ArenaScenery | null, spot: (x: number, y: number) => { x: number; z: number }, t: number, still: boolean, portrait?: (uid: string) => THREE.Texture | null): void {
    const dt = Math.min(0.1, Math.max(0, t - this.last));
    this.last = t;
    const wave = (speed: number, by = 0): number => (still ? 0 : Math.sin(t * speed + by));
    const seen: Placed[] = [];
    scenery?.hide('alavancaA', 'alavancaB', 'caboA', 'caboB', 'copia', 'chapa', 'gotinha', 'abrigo', 'laco', 'luzinha', 'biombo');
    if (this.cone) this.cone.visible = false;
    for (const figure of this.figures.values()) figure.visible = false;
    let lever = 0, drops = 0, roots = 0;
    for (const m of engine.floor) {
      const { x, z } = spot(m.x, m.y);
      const fade = Math.min(1, m.life / 0.6);
      const kind = m.kind;
      if (kind === 'crack') {
        const [top, end] = [spot(m.x, STRIP_TOP).z, spot(m.x, STRIP_END).z];
        seen.push({ kind, x, z: (top + end) / 2, radius: Math.abs(spot(m.x + m.radius, m.y).x - x), long: (end - top) / 2, opacity: fade * (0.92 + wave(4) * 0.08), spin: 0 });
        continue;
      }
      if (kind === 'screen') {
        const r = Math.abs(spot(m.x + m.radius, m.y).x - x);
        seen.push({ kind, x, z: z + r * 0.55, radius: r, long: r * 0.55, opacity: 0.8, spin: 0 });
        // Low enough to see who stands behind it
        const size = r / SCREEN_HALF;
        const folds = scenery?.place('biombo', x, 0.02, z, size);
        folds?.scale.setY(size * 0.8);
        continue;
      }
      if (kind === 'shade') {
        this.placeShade(seen, engine, m, spot, portrait, wave, still ? 1 : dt * 6);
        continue;
      }
      if (kind === 'pincer' || kind === 'pincerOn') {
        // Both point at the foe between them, and the free one keeps nudging that way
        const other = engine.floor.find((o) => o !== m && (o.kind === 'pincer' || o.kind === 'pincerOn'));
        const way = other && other.x < m.x ? -1 : 1;
        const free = kind === 'pincer';
        const r = Math.abs(spot(m.x + m.radius, m.y).x - x);
        seen.push({ kind, x: x + way * (free ? wave(6) * 0.09 : r * 0.75), z, radius: r * (free ? 1 + wave(6) * 0.04 : 1.2), opacity: 1, spin: way < 0 ? Math.PI : 0, lift: 0.05 });
        if (free && other) {
          const foe = spot((m.x + other.x) / 2, m.y - 12);
          seen.push({ kind: 'prey', x: foe.x, z: foe.z, radius: Math.abs(foe.x - x) * 0.62 * (1 + wave(6) * 0.06), opacity: 1, spin: 0, lift: 0.04 });
        }
        continue;
      }
      if (kind === 'bubble') {
        const r = Math.abs(spot(m.x + m.radius, m.y).x - x);
        seen.push({ kind, x, z, radius: r, opacity: Math.min(0.8, m.life * 2), spin: still ? 0 : t * 0.25 });
        const slowed = engine.projectiles.filter((p) => !p.fromAlly).slice(0, 6);
        for (const [i, p] of slowed.entries()) {
          const at = spot(p.x, p.y);
          // Turns over once, then waits, like somebody checking the time
          const turn = still ? 0 : Math.min(1, ((t * 0.9 + i * 0.13) % 1) * 2.2) * Math.PI;
          seen.push({ kind: 'glass', x: at.x + 0.42, z: at.z, radius: 0.3, opacity: Math.min(1, m.life * 3), spin: turn, lift: 0.04 });
        }
        continue;
      }
      if (kind === 'sling') {
        const r = Math.abs(spot(m.x + m.radius, m.y).x - x);
        const to = m.x2 !== undefined && m.y2 !== undefined ? spot(m.x2, m.y2) : { x: x > 0 ? -1 : 1, z };
        const [dx, dz] = [to.x - x, to.z - z];
        const far = Math.hypot(dx, dz) || 1;
        // Swells under the finger: let go now and the ally flies
        const armed = engine.dragMode === 'unit' && engine.onSling();
        if (armed) seen.push({ kind: 'prey', x, z, radius: r * 1.45 * (1 + wave(14) * 0.05), opacity: 1, spin: 0 });
        seen.push({ kind, x, z, radius: r * (armed ? 1.15 : 1) * (1 + wave(5) * 0.03), opacity: 1, spin: -Math.atan2(dz, dx) });
        if (m.x2 === undefined) continue;
        // The dots walk the way the ally will fly
        const step = 0.62;
        const run = still ? 0 : (t * 1.5) % step;
        for (let d = r + 0.2 + run; d < far - 0.5; d += step) seen.push({ kind: 'dot', x: x + (dx / far) * d, z: z + (dz / far) * d, radius: 0.12, opacity: 0.95, spin: 0, lift: 0.02 });
        seen.push({ kind: 'landing', x: to.x, z: to.z, radius: 0.46 * (1 + wave(5) * 0.08), opacity: 1, spin: 0, lift: 0.02 });
        continue;
      }
      const pour = kind === 'ink' || kind === 'cure' ? 1 + wave(2, m.x) * 0.015 : 1;
      seen.push({ kind, x, z, radius: (Math.abs(spot(m.x + m.radius, m.y).x - x)) * pour, opacity: fade * (kind === 'ink' || kind === 'cure' ? 0.94 : 1), spin: kind === 'decoy' && !still ? t * 0.4 : 0 });
      if (kind === 'lever' || kind === 'leverOn') {
        const name = lever ? 'B' : 'A';
        const goal = kind === 'leverOn' ? 1 : 0;
        const k = (this.pulled[lever] = still ? goal : THREE.MathUtils.clamp(this.pulled[lever] + (goal ? 1 : -1) * dt * 5, 0, 1));
        // On the inner side: the edge of the screen cuts the outer half of these marks
        const side = lever ? 1 : -1;
        scenery?.place(`alavanca${name}`, x - side * 0.34, 0.02, z + 0.12, 0.85);
        scenery?.place(`cabo${name}`, x - side * 0.34, 0.41, z + 0.12, 0.85)?.rotation.set(0, 0, side * (0.7 - k * 1.4) + (goal ? 0 : wave(3, lever) * 0.05));
        lever++;
      } else if (kind === 'light') {
        const cone = (this.cone ??= this.newCone());
        const r = Math.abs(spot(m.x + m.radius, m.y).x - x);
        cone.visible = true;
        cone.position.set(x, 3.5, z);
        cone.scale.set(r, 7, r);
      } else if (kind === 'decoy') {
        // A sheet of paper: it stands, but any draught bends it
        const born = still ? 1 : Math.min(1, (3.5 - m.life) * 5);
        const doll = scenery?.place('copia', x, 0.03, z, Math.max(0.01, 0.86 * born * Math.min(1, m.life * 4)));
        doll?.rotation.set(-0.12 + wave(2.6) * 0.05, wave(1.7) * 0.3, wave(3.1) * 0.05);
      } else if (kind === 'drop' || kind === 'dropOn') {
        // Touched, it jumps higher and stays there until the third one
        const on = kind === 'dropOn';
        const name = drops++;
        scenery?.place(name ? `gotinha#${name}` : 'gotinha', x, (on ? 0.95 : 0.4) + wave(on ? 7 : 2.4, name * 1.4) * 0.12, z, (on ? 1.1 : 0.85) * fade);
      } else if (kind === 'root') {
        const name = roots++;
        const grown = still ? 1 : Math.min(1, (5 - m.life) * 4);
        scenery?.place(name ? `laco#${name}` : 'laco', x, 0.02 - (1 - grown) * 0.5, z, 0.95)?.rotation.set(0, m.x * 0.1 + wave(9) * 0.03, 0);
      } else if (kind === 'sprout') {
        // Bent by the wind it shelters from
        const grown = still ? 1 : Math.min(1, (6.5 - m.life) * 2.5);
        scenery?.place('abrigo', x, 0.02, z, Math.max(0.01, 0.95 * grown * Math.min(1, m.life * 2)))?.rotation.set(0, 0, wave(5) * 0.09);
      }
    }
    this.plates = still ? Number(engine.platesDown) : THREE.MathUtils.clamp(this.plates + (engine.platesDown ? 1 : -1) * dt * 2.6, 0, 1);
    this.placePlates(scenery);
    this.placeLights(engine, scenery, dt, still, wave);
    const marked = engine.stamp && engine.units.find((u) => u.uid === engine.stamp?.uid && u.alive);
    if (engine.stamp && marked) {
      const { x, z } = spot(marked.x, marked.y);
      // Beats faster as the ink runs out
      const hurry = engine.stamp.left < 2 ? 11 : 5;
      seen.push({ kind: 'stamp', x, z, radius: 0.98 * (1 + wave(hurry) * 0.06), opacity: 1, spin: 0 });
    }
    for (const band of engine.telegraphs) if (band.shade) for (const y of SIGNS) {
      const { x, z } = spot(band.x, y);
      const hurry = band.duration - band.elapsed < 1 ? 13 : 5;
      seen.push({ kind: 'both', x, z, radius: 1.2 * (1 + wave(hurry) * 0.07), long: 1.05, opacity: 1, spin: 0, lift: 0.04 });
    }
    // Two places to fill, in front of the ones standing there: their bodies rise away from this side
    for (const tel of engine.telegraphs) if (tel.pair) {
      const { x, z } = spot(tel.x, tel.y);
      const r = Math.abs(spot(tel.x + tel.radius, tel.y).x - x);
      const inside = engine.pairCount(tel);
      for (const i of [0, 1]) {
        const on = inside > i;
        const size = r * 0.3 * (1 + (on ? 0 : wave(tel.duration - tel.elapsed < 1 ? 13 : 5, i) * 0.09));
        // The drawing is a left foot; the other one is its mirror
        seen.push({ kind: on ? 'stepOn' : 'step', x: x + (i ? 1 : -1) * r * 0.5, z: z + r * 0.55, radius: i ? -size : size, long: size, opacity: 1, spin: 0, lift: 0.05 });
      }
    }
    if (engine.stage.rule?.cutLine && engine.linkedUnits.length > 1 && !engine.dragMoves()) {
      const lines = cutLines(engine.linkedUnits);
      for (const [x1, y1, x2, y2] of lines) {
        const [a, b] = [spot(x1, y1), spot(x2, y2)];
        const [dx, dz] = [b.x - a.x, b.z - a.z];
        seen.push({ kind: 'rainbow', x: a.x + dx / 2, z: a.z + dz / 2, radius: 0.24 * (1 + wave(8) * 0.08), long: Math.hypot(dx, dz) / 2, opacity: 0.95, spin: Math.atan2(dx, dz), lift: 0.03 });
      }
      for (const e of engine.enemies) if (e.hp > 0 && cutsEnemy(lines, e)) {
        const { x, z } = spot(e.x, e.y);
        seen.push({ kind: 'cut', x, z, radius: Math.abs(spot(e.x + e.radius + 14, e.y).x - x), opacity: 1, spin: still ? 0 : t * 0.9, lift: 0.04 });
      }
    }
    seen.forEach((mark, i) => this.lay(mark, i));
    for (let i = seen.length; i < this.pool.length; i++) this.pool[i].visible = false;
  }

  /** One second late: a flat figure standing on its mark, tied by the feet to the ally it copies */
  private placeShade(seen: Placed[], engine: BattleEngine, m: FloorMark, spot: (x: number, y: number) => { x: number; z: number }, portrait: ((uid: string) => THREE.Texture | null) | undefined, wave: (speed: number, by?: number) => number, step: number): void {
    // Only the ones that matter now: whose ally is under the finger, and those a violet band would catch, by the engine's own margin
    const uid = m.uid ?? '';
    const wanted = (engine.dragMode === 'unit' && engine.dragUnit?.uid === uid) || engine.telegraphs.some((band) => band.shade && Math.abs(m.x - band.x) <= (band.width ?? 0) / 2 + 12);
    const k = THREE.MathUtils.clamp((this.shown.get(uid) ?? 0) + (wanted ? step : -step), 0, 1);
    this.shown.set(uid, k);
    if (k === 0) return;
    const { x, z } = spot(m.x, m.y);
    const owner = engine.units.find((u) => u.uid === uid);
    if (owner) {
      const at = spot(owner.x, owner.y);
      const [dx, dz] = [at.x - x, at.z - z];
      const far = Math.hypot(dx, dz);
      if (far > 0.25) seen.push({ kind: 'thread', x: x + dx / 2, z: z + dz / 2, radius: 0.32, long: far / 2, opacity: 0.9 * k, spin: Math.atan2(dx, dz) });
    }
    seen.push({ kind: 'shade', x, z, radius: 0.74, opacity: k, spin: 0 });
    const map = portrait?.(uid);
    if (!map) return;
    let figure = this.figures.get(uid);
    if (!figure) this.figures.set(uid, (figure = this.newFigure()));
    figure.visible = true;
    figure.material.uniforms.map.value = map;
    figure.material.uniforms.shown.value = k;
    // Just behind its own mark, so that an ally standing still covers its shadow
    figure.position.set(x + wave(2.2, m.x) * 0.03, (SHADE_SIZE.h / 2 - SHADE_SIZE.foot) * 0.86, z - 0.15);
  }

  private newFigure(): THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
    const material = new THREE.ShaderMaterial({
      uniforms: { map: { value: null }, shown: { value: 1 } },
      vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      // Only the outline of the picture is used: dark inside, a pale rim around it
      fragmentShader: `uniform sampler2D map; uniform float shown; varying vec2 at;
        void main() {
          float body = texture2D(map, at).a, rim = body;
          for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854; rim = max(rim, texture2D(map, at + vec2(cos(a) * 0.032, sin(a) * 0.0282)).a); }
          gl_FragColor = vec4(mix(vec3(0.93, 0.84, 1.0), vec3(0.075, 0.03, 0.17), body), shown * rim * mix(1.0, 0.66, body));
          if (rim < 0.02) discard;
        }`,
      transparent: true,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(SHADE_SIZE.w, SHADE_SIZE.h), material);
    // Smaller than the ally, so that four of them never hide the fight
    mesh.scale.setScalar(0.86);
    this.group.add(mesh);
    return mesh;
  }

  /** The beam that comes down on whoever has the light */
  private newCone(): THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial> {
    const el = document.createElement('canvas');
    el.width = 4;
    el.height = 64;
    const ctx = el.getContext('2d')!;
    const fade = ctx.createLinearGradient(0, 0, 0, 64);
    fade.addColorStop(0, 'rgba(255, 220, 110, 0.7)');
    fade.addColorStop(1, 'rgba(255, 200, 70, 0.12)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 4, 64);
    const map = new THREE.CanvasTexture(el);
    map.colorSpace = THREE.SRGBColorSpace;
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 1, 1, 28, 1, true), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.5, depthWrite: false }));
    this.group.add(cone);
    return cone;
  }

  /** Two heavy slabs behind the foes; they go up and out of the way when both levers are pulled */
  private placePlates(scenery: ArenaScenery | null): void {
    const k = this.plates;
    if (k <= 0) return;
    const rise = (1 - k) * (1 - k) * 3.4;
    for (const [name, x] of [['chapa', -1.9], ['chapa#1', 1.9]] as const) scenery?.place(name, x, rise, -7.9, 1);
  }

  /** Every Elo against Cora wakes one of them for good; the ones still asleep stay small and dark */
  private placeLights(engine: BattleEngine, scenery: ArenaScenery | null, dt: number, still: boolean, wave: (speed: number, by?: number) => number): void {
    if (!engine.stage.rule?.threeLights || !(engine.lights > 0 || engine.enemies.some((e) => e.archetype === 'boss_cora'))) return void this.lit.fill(0);
    LIGHT_SPOTS.forEach(([x, y, z], i) => {
      const on = i < engine.lights;
      const k = (this.lit[i] = still ? Number(on) : THREE.MathUtils.clamp(this.lit[i] + (on ? 1 : -1) * dt * 2, 0, 1));
      const orb = scenery?.place(i ? `luzinha#${i}` : 'luzinha', x, y + (on ? wave(1.8, i * 1.3) * 0.1 : 0), z, 1 + 0.6 * k + 0.7 * Math.sin(Math.PI * k));
      if (!orb) return;
      orb.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return;
        // The outline is dark already
        const own = this.awake.get(node) ?? (node.material as THREE.Material);
        this.awake.set(node, own);
        node.material = k > 0 || !own.vertexColors ? own : (this.dark ??= this.dim(own));
      });
    });
  }

  private dim(own: THREE.Material): THREE.Material {
    const dark = own.clone();
    if ('color' in dark) (dark.color as THREE.Color).set('#56618c');
    return dark;
  }

  private lay({ kind, x, z, radius, long = radius, opacity, spin, lift = 0 }: Placed, i: number): void {
    const mesh = (this.pool[i] ??= this.newSheet());
    mesh.visible = true;
    mesh.material.map = this.map(kind);
    mesh.material.opacity = opacity;
    mesh.position.set(x, 0.05 + lift + i * 0.002, z);
    // The raised ones are read over the danger areas
    mesh.renderOrder = lift > 0 ? 1 : 0;
    mesh.rotation.y = spin;
    mesh.scale.set(radius, 1, long);
  }

  private newSheet(): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> {
    const mesh = new THREE.Mesh(this.plane, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: this.map('ink') }));
    this.group.add(mesh);
    return mesh;
  }

  private map(kind: Decal): THREE.Texture {
    let map = this.maps.get(kind);
    if (!map) {
      const el = document.createElement('canvas');
      el.width = SIZE;
      el.height = kind === 'crack' ? STRIP : SIZE;
      DRAW[kind](el.getContext('2d')!);
      map = new THREE.CanvasTexture(el);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      this.maps.set(kind, map);
    }
    return map;
  }

  dispose(): void {
    this.plane.dispose();
    this.dark?.dispose();
    for (const figure of this.figures.values()) {
      figure.geometry.dispose();
      figure.material.dispose();
    }
    this.cone?.geometry.dispose();
    this.cone?.material.map?.dispose();
    this.cone?.material.dispose();
    for (const map of this.maps.values()) map.dispose();
    for (const { material } of this.pool) material.dispose();
  }
}
