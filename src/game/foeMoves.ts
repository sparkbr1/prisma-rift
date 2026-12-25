import * as THREE from 'three';
import { ARENA_W } from './engine';
import type { AnimatedRig } from './models3d';
import { Sketch, Stage, beat, lightning, rise, star } from './skillMoves';
import type { BattleEnemy, EnemyArchetype, TelegraphZone } from './types';

// How each enemy prepares and lands the blows the floor warns about. Same space as the techniques: feet at 0,
// +Z towards the player. Nothing here decides anything: the warning's own clock drives the body.

/** Where the body is in a blow */
interface Beat {
  /** Preparation: grows with the warning, 0 again once the blow falls */
  up: number;
  /** The blow: 1 in the frame it lands, then the way back to 0 */
  blow: number;
  /** Seconds of battle, for trembling and flickering */
  t: number;
  /** Where the blow falls as we see it: -1 left, 1 right, 0 in the middle or everywhere */
  side: number;
  /** Cora only: how far the lit answers hold her wings open, 0 to 1 */
  open: number;
}
type ReadyBeat = { ready: number; hit: number };

interface FoeGesture {
  /** Bosses only: half the width of the figure, for the fume of its fury */
  wide?: number;
  /** On top of the resting motion; skipped with reduced motion */
  pose(rig: AnimatedRig, b: Beat): void;
  build?(stage: Stage, rig: AnimatedRig): (b: Beat) => void;
}

/** How fast the engine advances an enemy's `bobPhase`, per second */
const PACE = 3.5;
/** Share of the warning after which the body starts to come down, so that it arrives together with the blow */
const SWING = 0.92;
const BACK_S = 0.5;
/** Share of the way back after which the body may already turn to the next blow */
const BACK_EASE = 1;
/** Minibosses act like the mob they are, only bigger and heavier: the engine's times stay, the body uses more of them */
interface Weight {
  swing: number;
  back: number;
  ready: number;
  reach: number;
}
const HEAVY: Weight = { swing: 0.85, back: 0.8, ready: 0.5, reach: 1.45 };
const NIMBLE: Weight = { swing: SWING, back: BACK_S, ready: 0.3, reach: 1 };
const ROAR_S = 1.1;
/** How big the everyday attack of a mob is next to a warned blow */
const LESSER = 0.62;
/** How fast a gesture may change when a warning does not explain it, per second */
const CATCH_UP = 9;

const FROST = ['#2b9fe0', '#74d8f7', '#dcfaff'] as const;
const STONE = ['#5b5a5f', '#7f7d80', '#a9a7a3'] as const;
const RIFT = '#b64dff';

const sides = (parts: THREE.Object3D[] | undefined, move: (part: THREE.Object3D, side: number) => void): void => parts?.forEach((part, i) => move(part, i === 0 ? -1 : 1));
const wings = (rig: AnimatedRig, open: number, size: number): void =>
  sides(rig.leftWing && rig.rightWing && [rig.leftWing, rig.rightWing], (wing, side) => {
    wing.rotation.y -= side * open;
    wing.scale.multiplyScalar(size);
  });
/** Strain at the end of the preparation */
const tremble = ({ up, t }: Beat): number => Math.sin(t * 46) * Math.max(0, up - 0.7) * 0.05;

/** Dona Nani and her printed copies: the two curled arms go up and come down as a pair of stamps */
const pressDown: FoeGesture['pose'] = (rig, b) => {
  const { up, blow, side } = b;
  sides(rig.leftWing && rig.rightWing && [rig.leftWing, rig.rightWing], (arm, s) => {
    const k = side === 0 || s === side ? 1 : 0.55;
    // Spread wide: raised straight up they would frame the head like ears
    arm.rotation.z += s * (0.1 * up - 0.7 * blow) * k + tremble(b);
    arm.position.x += s * (0.15 * up + 0.05 * blow) * k;
    arm.scale.multiplyScalar(1 + 0.2 * up * k);
    arm.rotation.x += (0.5 * blow - 0.12 * up) * k;
    arm.position.y += (0.05 * up - 0.06 * blow) * k;
    arm.position.z += 0.2 * blow * k;
  });
  sides(rig.arms, (leg, s) => (leg.rotation.y -= s * 0.12 * blow));
  rig.body.scale.y *= 1 + 0.07 * up - 0.15 * blow;
  rig.body.scale.x *= 1 - 0.03 * up + 0.07 * blow;
  rig.body.position.z += 0.14 * blow - 0.06 * up;
  rig.body.rotation.z += side * (0.05 * blow - 0.05 * up);
  if (rig.head) {
    rig.head.rotation.x += 0.24 * blow - 0.14 * up;
    rig.head.rotation.y += side * 0.16 * (up + blow);
  }
};

const GESTURES: Partial<Record<EnemyArchetype, FoeGesture>> = {
  // Lifts both fists over its shoulders and brings them down on the floor
  golem_moss: {
    wide: 0.78,
    pose(rig, b) {
      sides(rig.hands, (hand, side) => {
        hand.position.x += side * (0.1 * b.up - 0.16 * b.blow) + tremble(b);
        hand.position.y += 0.9 * b.up - 0.3 * b.blow;
        hand.position.z += 0.06 * b.up + 0.5 * b.blow;
        hand.rotation.x -= 0.5 * b.up - 0.5 * b.blow;
      });
      rig.body.rotation.x += 0.22 * b.blow - 0.1 * b.up;
      rig.body.position.y += 0.05 * b.up;
      if (rig.head) rig.head.rotation.x += 0.12 * b.blow - 0.16 * b.up;
    },
    build(stage) {
      const pebbles = new Sketch();
      for (const [x, z, r] of [[-0.5, -0.24, 0.07], [0.62, -0.2, 0.06], [-0.78, 0.1, 0.055], [0.84, 0.16, 0.07], [-0.36, 0.42, 0.05], [0.44, 0.46, 0.055]]) {
        pebbles.solid([x, 0, z], [[0, r * 0.6], [r * 0.7, r], [r * 1.5, 0]], 5, STONE, { ink: stage.light ? '' : '#2a2430', edge: 0.014, spin: x * 5 });
      }
      const loose = stage.add(pebbles, undefined, 1);
      const dust = new Sketch().arc([0, 0.014, 0.52], 0.3, 0.62, 0, Math.PI * 2, 18, '#a87a45', [0, 0.8]).arc([0, 0.016, 0.52], 0.62, 0.8, 0, Math.PI * 2, 18, '#f3dca8', [0.95, 0.1]);
      const ring = stage.add(dust);
      return ({ up, blow, t }) => {
        loose.position.y = 0.2 * up + 0.42 * Math.sin(Math.PI * blow) + Math.sin(t * 9) * 0.015 * up;
        loose.scale.set(1 + 0.25 * (1 - blow) * (up > 0 ? 0 : 1), 1, 1);
        loose.material.opacity = Math.min(1, (up + blow) * 3);
        ring.scale.set(1.5 - 0.7 * blow, 1, 1.5 - 0.7 * blow);
        ring.position.z = 0.52 * (1 - ring.scale.z);
        ring.material.opacity = blow;
      };
    },
  },

  // Rears back with the hood open while the cold gathers at its mouth, then snaps forward and breathes out
  serpent_frost: {
    wide: 0.62,
    pose(rig, b) {
      if (!rig.head) return;
      rig.head.rotation.x += 0.52 * b.blow - 0.36 * b.up;
      rig.head.rotation.z += tremble(b);
      rig.head.scale.x *= 1 + 0.14 * b.up - 0.06 * b.blow;
      rig.head.scale.y *= 1 + 0.07 * b.up;
      rig.head.position.z += 0.12 * b.blow - 0.06 * b.up;
    },
    build(stage) {
      const flakes = new Sketch();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        star(flakes, [Math.cos(a) * 0.3, Math.sin(a) * 0.24, (i % 3) * 0.02], 0.06, 0.02, 4, i % 2 ? '#ffffff' : '#6fdcff', 1);
      }
      const cold = stage.add(flakes, undefined, 2);
      const core = stage.add(star(star(new Sketch(), [0, 0, 0], 0.3, 0.13, 6, '#4cc3f5', 0.85), [0, 0, 0.01], 0.17, 0.08, 6, '#ffffff', 1), undefined, 2.5);
      const breath = new Sketch();
      const front = (k: number, w: number): [number, number, number] => [w, 0.16 - k * 0.2, k * 0.95];
      for (const [wide, color, alpha] of [[0.5, '#3fb4ee', 0.8], [0.34, '#a5ecff', 0.95], [0.16, '#ffffff', 0.95]] as const) {
        const n = 5;
        for (let i = 0; i < n; i++) {
          const [w0, w1] = [((i / n) * 2 - 1) * wide, (((i + 1) / n) * 2 - 1) * wide];
          breath.leaf([0, 0.16, 0], front(i % 2 ? 0.85 : 1, w0), front(i % 2 ? 1 : 0.85, w1), color, [alpha, 0.1, 0.1]);
        }
      }
      const jet = stage.add(breath, undefined, 3);
      return ({ up, blow, t }) => {
        core.position.set(0, 1.27, 0.5);
        core.scale.setScalar(Math.max(0.001, 0.85 * up ** 1.5 * (1 + Math.sin(t * 9) * 0.06)));
        core.rotation.z = t * 0.8;
        core.visible = up > 0.05;
        cold.position.set(0, 1.27, 0.46);
        cold.scale.setScalar(1.7 - 1.15 * up);
        cold.rotation.z = t * 1.6;
        cold.material.opacity = rise(up, 0, 0.25);
        jet.position.set(0, 0.62, 0.62);
        jet.scale.set(0.5 + 0.7 * blow, 1, 0.35 + 0.95 * blow);
        jet.material.opacity = blow;
      };
    },
  },

  // Rises and calls its shards together while two crystals grow at its sides; then leans in and everything flies out
  boss_crystal_archon: {
    wide: 0.6,
    pose(rig, b) {
      rig.body.position.y += 0.12 * b.up - 0.06 * b.blow;
      rig.body.position.z += 0.22 * b.blow;
      rig.body.rotation.x += 0.26 * b.blow - 0.09 * b.up;
      if (rig.head) rig.head.rotation.x += 0.16 * b.blow - 0.16 * b.up;
      rig.halo?.scale.multiplyScalar(1 + 0.13 * b.up + 0.2 * b.blow);
      if (rig.orbiters) {
        rig.orbiters.rotation.y += b.up * b.up * 5;
        rig.orbiters.position.y += 0.42 * b.up - 0.1 * b.blow;
        rig.orbiters.scale.multiplyScalar(1 - 0.16 * b.up + 0.6 * b.blow);
      }
    },
    build(stage) {
      const crystal = (side: number) => new Sketch().solid([0, -0.3, 0], [[0, 0], [0.22, 0.12], [0.36, 0.13], [0.66, 0]], 6, FROST, { ink: stage.light ? '' : '#0b2f6b', edge: 0.02, lean: [side * 0.12, 0] });
      const pair = [-1, 1].map((side) => ({ side, mesh: stage.add(crystal(side), undefined, 2) }));
      const flash = [-1, 1].map((side) => {
        const mesh = stage.add(star(star(new Sketch(), [0, 0, 0], 0.42, 0.12, 6, '#7fe3ff', 0.9), [0, 0, 0.01], 0.24, 0.08, 6, '#ffffff', 1), undefined, 3);
        mesh.position.set(side * 0.72, 0.62, 0.4);
        return mesh;
      });
      return ({ up, blow, t }) => {
        for (const { side, mesh } of pair) {
          mesh.position.set(side * 0.78, 0.86 + Math.sin(t * 3 + side) * 0.02, 0.12);
          mesh.scale.setScalar(Math.max(0.001, up * 1.15));
          mesh.rotation.y = t * 1.2;
          mesh.visible = up > 0.02;
        }
        for (const mesh of flash) {
          mesh.scale.setScalar(1.35 - 0.6 * blow);
          mesh.material.opacity = blow;
        }
      };
    },
  },

  // Raises the fin on the side of the tide band while the water curls over it, then sweeps the wave down
  boss_nauria: {
    wide: 0.72,
    pose(rig, b) {
      const { up, blow, side } = b;
      sides(rig.leftWing && rig.rightWing && [rig.leftWing, rig.rightWing], (fin, s) => {
        const k = side === 0 || s === side ? 1 : 0.12;
        fin.rotation.z += s * (1.9 * up + 0.5 * blow) * k + tremble(b) * k;
        fin.rotation.x -= (0.2 * up + 1.15 * blow) * k;
        fin.scale.multiplyScalar(1 + 0.12 * up * k);
      });
      rig.body.rotation.z += side * (0.13 * blow - 0.12 * up);
      rig.body.rotation.x += 0.16 * blow - 0.08 * up;
      rig.body.position.y += 0.14 * up + 0.04 * blow;
      rig.body.position.z += 0.2 * blow;
      if (rig.head) {
        rig.head.rotation.x += 0.12 * blow - 0.14 * up;
        rig.head.rotation.y += side * 0.14 * (up + blow);
      }
      rig.tails?.forEach((tail) => (tail.rotation.x += 0.45 * up - 0.5 * blow));
    },
    build(stage) {
      // One curl of water per side, over the tip of the raised fin
      const curl = (s: number) => {
        const w = new Sketch();
        for (const [r, wide, color, alpha, z] of [[0.3, 0.17, '#0f8fd0', 0.9, 0], [0.29, 0.1, '#35dcf0', 0.95, 0.01], [0.33, 0.035, '#ffffff', 1, 0.02]] as const) {
          const spine = Array.from({ length: 13 }, (_, i) => {
            const a = s * (-0.4 + (i / 12) * 4.6);
            const d = r * (1 - (i / 12) * 0.62);
            return [Math.sin(a) * d, Math.cos(a) * d, z] as const;
          });
          for (let i = 0; i < 12; i++) {
            const [a, c] = [spine[i], spine[i + 1]];
            const [h0, h1] = [i, i + 1].map((k) => (wide / 2) * Math.sin((Math.PI * k) / 12));
            const out = (p: readonly [number, number, number], h: number): [number, number, number] => {
              const l = Math.hypot(p[0], p[1]);
              return [p[0] * (1 + h / l), p[1] * (1 + h / l), p[2]];
            };
            const [p, q, u, v] = [out(a, -h0), out(a, h0), out(c, h1), out(c, -h1)];
            w.tri(p, q, u, color, alpha).tri(p, u, v, color, alpha).tri(u, q, p, color, alpha).tri(v, u, p, color, alpha);
          }
        }
        return stage.add(w, undefined, 3);
      };
      const drops = (s: number) => {
        const d = new Sketch();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + s;
          star(d, [Math.cos(a) * 0.46, Math.sin(a) * 0.4, 0], 0.05 + (i % 3) * 0.012, 0.028, 4, i % 2 ? '#e6fdff' : '#3fd6f2', 1);
        }
        return stage.add(d, undefined, 4);
      };
      // The wave that leaves the fin: crests, low and wide, one behind the other
      const swell = new Sketch();
      for (const [z, h, color, alpha] of [[0, 0.52, '#e6fdff', 0.95], [0.02, 0.45, '#0f8fd0', 0.95], [0.1, 0.31, '#35dcf0', 0.95], [0.18, 0.17, '#ffffff', 0.95]] as const) {
        const n = 20;
        // One long back of water, falling to the floor at both ends
        const top = (i: number) => h * Math.sin((Math.PI * i) / n) ** 0.55 * (0.93 + 0.07 * Math.cos((i / n) * Math.PI * 6 + z * 9));
        for (let i = 0; i < n; i++) {
          const [x0, x1] = [i / n - 0.5, (i + 1) / n - 0.5].map((x) => x * 1.05);
          swell.leaf([x0, 0, z], [x1, 0, z], [x1, top(i + 1), z + 0.08], color, alpha).leaf([x0, 0, z], [x1, top(i + 1), z + 0.08], [x0, top(i), z + 0.08], color, alpha);
        }
      }
      const both = [-1, 1].map((s) => ({ s, curl: curl(s), drops: drops(s), wave: stage.add(swell, undefined, 4) }));
      return ({ up, blow, t, side }) => {
        for (const { s, curl, drops, wave } of both) {
          const mine = side === 0 || s === side;
          curl.visible = drops.visible = mine && up > 0.05;
          wave.visible = mine && blow > 0;
          const [x, y] = [s * (0.6 + 0.28 * up), 0.5 + 0.84 * up];
          curl.position.set(x, y, 0.2);
          curl.scale.setScalar(Math.max(0.001, 0.35 + 0.85 * up));
          curl.rotation.z = -s * (0.5 * up + Math.sin(t * 5) * 0.08);
          curl.material.opacity = rise(up, 0.05, 0.35);
          drops.position.set(x, y, 0.24);
          drops.scale.setScalar(1.35 - 0.6 * up);
          drops.rotation.z = -s * t * 1.7;
          drops.material.opacity = rise(up, 0.1, 0.4);
          wave.position.set(s * 0.72, 0.02, 0.55 + 0.7 * (1 - blow));
          wave.scale.set(0.85 + 0.35 * (1 - blow), 0.55 + 0.65 * blow, 1);
          wave.material.opacity = rise(blow, 0, 0.5);
        }
      };
    },
  },

  // Opens the wing on the side of the ring and folds the other over itself; the circle painted on it lights up, then
  // one beat sends the echo out. In its fury the first ring already opens both.
  boss_elia: {
    wide: 0.86,
    pose(rig, b) {
      const { up, blow, side } = b;
      sides(rig.leftWing && rig.rightWing && [rig.leftWing, rig.rightWing], (wing, s) => {
        const mine = side === 0 || s === side;
        wing.rotation.y += s * (mine ? -0.42 * up + 0.5 * blow : 0.95 * up + 0.35 * blow);
        wing.rotation.z += s * (mine ? 0.16 * up - 0.24 * blow : -0.1 * up) + tremble(b) * (mine ? 0.6 : 0);
        wing.scale.multiplyScalar(mine ? 1 + 0.16 * up + 0.05 * blow : 1 - 0.1 * up);
      });
      rig.body.position.y += 0.14 * up - 0.03 * blow;
      rig.body.position.z += 0.18 * blow;
      rig.body.rotation.x += 0.14 * blow - 0.06 * up;
      rig.body.rotation.z += side * (0.07 * blow - 0.07 * up);
      if (rig.head) {
        rig.head.rotation.x += 0.12 * blow - 0.08 * up;
        rig.head.rotation.y += side * 0.2 * (up + blow);
      }
    },
    build(stage, rig) {
      // Painted over the circle of each upper wing, in the space of the wing (the left one is mirrored)
      const HUB = [0.4, 0.238, -0.112] as const;
      const both = [rig.leftWing, rig.rightWing].flatMap((wing, i) => {
        if (!wing) return [];
        const s = i === 0 ? -1 : 1;
        const lit = new Sketch()
          .arc([0, 0, 0], 0.125, 0.19, 0, Math.PI * 2, 28, '#fff3b0', [1, 1], false)
          .arc([0, 0, -0.004], 0.19, 0.3, 0, Math.PI * 2, 28, '#ffb02e', [0.85, 0], false);
        star(lit, [0, 0, 0.004], 0.12, 0.034, 4, '#fff6cf', 1);
        const echo = new Sketch().arc([0, 0, 0], 0.2, 0.235, 0, Math.PI * 2, 32, '#ffffff', [1, 1], false).arc([0, 0, -0.002], 0.235, 0.3, 0, Math.PI * 2, 32, '#ffc83d', [0.95, 0.2], false);
        const [glow, ring] = [stage.add(lit, wing, 3), stage.add(echo, wing, 4)];
        for (const mesh of [glow, ring]) {
          mesh.position.set(...HUB);
          mesh.rotation.y = 0.39;
        }
        return [{ s, glow, ring }];
      });
      return ({ up, blow, t, side }) => {
        for (const { s, glow, ring } of both) {
          const mine = side === 0 || s === side;
          glow.visible = mine && up + blow > 0.05;
          glow.material.opacity = Math.max(rise(up, 0.05, 0.5), blow);
          glow.scale.setScalar(0.8 + 0.25 * up + Math.sin(t * 6) * 0.03 * up);
          ring.visible = mine && blow > 0;
          ring.scale.setScalar(1 + 1.9 * (1 - blow));
          ring.material.opacity = rise(blow, 0, 0.6);
        }
      };
    },
  },

  // Digs in and lowers its horns while the boiler builds up steam and the lamp lights the line ahead; then the whole train leaves
  // Curls both arms up with a sheet over each, then stamps them down
  boss_nani: {
    wide: 0.8,
    pose: pressDown,
    build(stage, rig) {
      const sheet = new Sketch();
      for (const [w, h, z, color] of [[0.27, 0.34, 0, '#3b1d5c'], [0.24, 0.31, 0.01, '#fffaf0']] as const) sheet.leaf([-w, -h, z], [w, -h, z], [w, h, z], color, 1).leaf([-w, -h, z], [w, h, z], [-w, h, z], color, 1);
      for (const y of [0.18, 0.09]) sheet.leaf([-0.16, y, 0.02], [0.16, y, 0.02], [0.16, y + 0.03, 0.02], '#b9a4d6', 1).leaf([-0.16, y, 0.02], [0.16, y + 0.03, 0.02], [-0.16, y + 0.03, 0.02], '#b9a4d6', 1);
      star(sheet.arc([0, -0.12, 0.02], 0, 0.13, 0, Math.PI * 2, 18, '#e11d48', [1, 1], false), [0, -0.12, 0.03], 0.08, 0.04, 5, '#ffe4e6', 1);
      // Ink pressed out along the floor
      const splash = new Sketch().arc([0, 0, 0], 0.2, 0.52, 0, Math.PI * 2, 26, '#e11d48', [0.85, 0]).arc([0, 0.005, 0], 0.1, 0.24, 0, Math.PI * 2, 22, '#fda4af', [0.9, 0]);
      const both = [-1, 1].map((s) => ({ s, page: stage.add(sheet, rig.body, 4), ink: stage.add(splash, undefined, 1) }));
      return ({ up, blow, t, side }) => {
        for (const { s, page, ink } of both) {
          const mine = side === 0 || s === side ? 1 : 0.55;
          page.visible = up > 0.05;
          page.position.set(s * (0.86 + 0.1 * up), 1.05 + 0.62 * up * mine, 0.16);
          page.rotation.set(-0.12, s * -0.2, s * (-0.16 + Math.sin(t * 6) * 0.05));
          page.scale.setScalar(Math.max(0.001, 0.3 + 0.75 * up * mine));
          page.material.opacity = rise(up, 0.05, 0.35);
          ink.visible = blow > 0.02;
          ink.position.set(s * 0.86, 0.02, 0.62);
          ink.scale.setScalar(1.7 - 0.9 * blow);
          ink.material.opacity = blow;
        }
      };
    },
  },
  // Closed wings are the song held in; each answer lights them open a little, and the third one leaves them open
  boss_cora: {
    wide: 0.8,
    pose(rig, b) {
      const { up, blow, side, open, t } = b;
      sides(rig.leftWing && rig.rightWing && [rig.leftWing, rig.rightWing], (wing, s) => {
        const mine = side === 0 || s === side ? 1 : 0.6;
        // Shut tight while she gathers the note, wide when it leaves
        const spread = Math.max(open * (1 - 0.25 * up), (0.42 * up + blow) * mine);
        wing.rotation.z += s * (1.32 * spread + Math.sin(t * 30) * 0.05 * Math.max(up, blow));
        wing.rotation.y += s * 0.22 * spread;
        wing.position.z += 0.05 * spread;
        wing.scale.multiplyScalar(1 + 0.06 * spread);
      });
      sides(rig.arms, (hand, s) => {
        hand.rotation.z += s * (0.5 * up + 0.9 * blow);
        hand.position.x += s * 0.06 * blow;
        hand.position.y += 0.05 * up;
      });
      rig.ears?.forEach((feeler) => (feeler.rotation.x += 0.3 * blow - 0.3 * up));
      rig.body.position.y += 0.1 * up + 0.05 * blow;
      rig.body.position.z += 0.16 * blow - 0.08 * up;
      rig.body.scale.y *= 1 + 0.05 * up - 0.04 * blow;
      if (rig.head) rig.head.rotation.x += 0.16 * blow - 0.2 * up;
    },
    build(stage, rig) {
      // The song: rings that leave the wings one behind the other
      const ring = new Sketch().arc([0, 0, 0], 0.25, 0.3, 0, Math.PI * 2, 34, '#ffffff', [1, 1], false).arc([0, 0, -0.004], 0.19, 0.25, 0, Math.PI * 2, 34, '#c026d3', [0.1, 0.95], false).arc([0, 0, -0.004], 0.3, 0.36, 0, Math.PI * 2, 34, '#ffb71e', [0.95, 0.1], false);
      const count = stage.light ? 1 : 2;
      const rings = [-1, 1].flatMap((s) => Array.from({ length: count }, (_, i) => ({ s, i, mesh: stage.add(ring, rig.body, 3 + i) })));
      return ({ up, blow, t, side }) => {
        for (const { s, i, mesh } of rings) {
          const mine = side === 0 || s === side ? 1 : 0.55;
          const k = (t * 0.9 + i / count) % 1;
          mesh.visible = Math.max(up, blow) > 0.05;
          mesh.position.set(s * (0.62 + 0.2 * blow), 0.72, 0.3 + 0.3 * k * blow);
          mesh.scale.setScalar(mine * (blow > 0 ? 0.7 + 0.9 * (1 - blow) + 0.3 * i : 1.25 - 0.75 * k));
          mesh.material.opacity = Math.max(blow, rise(up, 0.05, 0.4) * beat(k, 0, 0.2, 0.75, 1));
        }
      };
    },
  },
  // Shuts his tail like a fan and bows, then throws it wide open: the bands of the stage leave from its four discs
  boss_balta: {
    wide: 0.85,
    pose(rig, b) {
      const { up, blow, side, t } = b;
      sides(rig.tails, (half, s) => {
        const mine = side === 0 || s === side ? 1 : 0.7;
        half.rotation.z += s * (0.85 * up - 0.2 * blow * mine);
        half.position.z -= (s > 0 ? 0.05 : 0) * up;
        half.scale.multiplyScalar(1 - 0.12 * up + 0.2 * blow * mine);
        half.rotation.y += s * (0.18 * blow + Math.sin(t * 28) * 0.03 * up);
      });
      wings(rig, 0.2 * up + 0.75 * blow, 1 + 0.08 * blow);
      rig.ears?.forEach((crest) => (crest.rotation.x += 0.35 * up - 0.3 * blow));
      rig.body.position.y += 0.1 * blow - 0.02 * up;
      rig.body.position.z += 0.14 * blow - 0.08 * up;
      rig.body.scale.y *= 1 - 0.05 * up + 0.05 * blow;
      if (rig.head) rig.head.rotation.x += 0.3 * up - 0.2 * blow;
    },
    build(stage, rig) {
      const glint = star(star(new Sketch().arc([0, 0, 0], 0.08, 0.27, 0, Math.PI * 2, 20, '#a855f7', [0.9, 0], false), [0, 0, 0.01], 0.25, 0.06, 4, '#ffcf2e', 1), [0, 0, 0.02], 0.15, 0.035, 4, '#fffbe0', 1);
      const discs = [[0.54, 1.15], [0.72, 0.71]].flatMap(([x, y], i) => [-1, 1].map((s) => ({ s, x, y, i, mesh: stage.add(glint, rig.body, 4) })));
      // The bands thrown on the floor, from his feet towards us
      const bands = new Sketch();
      for (const [near, far, color, alpha] of [[0.1, 0.3, '#7c3aed', 0.85], [0.05, 0.16, '#e9c8ff', 0.9]] as const)
        for (const lean of [-0.62, 0, 0.62]) bands.leaf([lean * 0.5 - near, 0.012, 0.5], [lean * 1.9 + far, 0.012, 1.9], [lean * 0.5 + near, 0.012, 0.5], color, [alpha, 0, alpha]).leaf([lean * 0.5 - near, 0.012, 0.5], [lean * 1.9 - far, 0.012, 1.9], [lean * 1.9 + far, 0.012, 1.9], color, [alpha, 0, 0]);
      const light = stage.add(bands, undefined, 1);
      return ({ up, blow, t }) => {
        for (const { s, x, y, i, mesh } of discs) {
          // They follow the feathers in, and out again
          const shut = 1 - 0.72 * up + 0.2 * blow;
          mesh.visible = Math.max(up, blow) > 0.05;
          mesh.position.set(s * x * shut, y + (0.16 + 0.42 * i) * up + 0.1 * blow, -0.12);
          mesh.rotation.z = s * t * 1.4;
          mesh.scale.setScalar(0.35 + 0.35 * up + 1.1 * blow + Math.sin(t * 9 + i) * 0.05);
          mesh.material.opacity = Math.max(blow, 0.75 * rise(up, 0.1, 0.6));
        }
        light.material.opacity = blow;
        light.scale.set(1, 1, 0.6 + 0.4 * blow);
      };
    },
  },
  // One heavy arm for the hammer, both of them high for the blow that two allies can hold
  boss_bras: {
    wide: 0.95,
    pose(rig, b) {
      const { up, blow, side } = b;
      sides(rig.arms, (arm, s) => {
        const mine = side === 0 || s === side ? 1 : 0.16;
        arm.rotation.x -= (1.85 * up + 0.95 * blow) * mine + tremble(b) * mine;
        arm.rotation.z += s * (0.34 * up - 0.2 * blow) * mine;
        arm.position.y += 0.08 * up * mine;
        arm.scale.multiplyScalar(1 + (0.06 * up + 0.1 * blow) * mine);
      });
      rig.body.position.y += 0.06 * up - 0.04 * blow;
      rig.body.position.z += 0.24 * blow - 0.12 * up;
      rig.body.rotation.x += 0.3 * blow - 0.1 * up;
      rig.body.rotation.y -= side * (0.14 * up - 0.2 * blow);
      rig.body.scale.y *= 1 + 0.05 * up - 0.07 * blow;
      if (rig.head) rig.head.rotation.x -= 0.12 * up + 0.16 * blow;
    },
    build(stage) {
      // Molten glass: a hot glow over each raised fist, then sparks and a ring where it lands
      const heat = star(new Sketch().arc([0, 0, 0], 0.06, 0.34, 0, Math.PI * 2, 22, '#ff8a1c', [0.85, 0], false), [0, 0, 0.01], 0.26, 0.07, 6, '#ffd24a', 0.95);
      const crash = star(star(new Sketch(), [0, 0, 0], 0.62, 0.2, 9, '#ff7a14', 1), [0, 0, 0.012], 0.42, 0.14, 9, '#ffe27a', 1);
      const wave = new Sketch().arc([0, 0.014, 0], 0.3, 0.52, 0, Math.PI * 2, 26, '#ff7a14', [0, 0.85]).arc([0, 0.016, 0], 0.52, 0.62, 0, Math.PI * 2, 26, '#ffe9a0', [0.95, 0.1]);
      const both = [-1, 1].map((s) => ({ s, heat: stage.add(heat, undefined, 3), crash: stage.add(crash, undefined, 4), wave: stage.add(wave, undefined, 1) }));
      return ({ up, blow, t, side }) => {
        for (const { s, heat, crash, wave } of both) {
          const mine = side === 0 || s === side;
          heat.visible = mine && up > 0.1;
          crash.visible = wave.visible = mine && blow > 0.02;
          heat.position.set(s * 0.62, 0.7 + 0.95 * up, 0.62 + 0.5 * up);
          heat.scale.setScalar(0.5 + 0.55 * up + Math.sin(t * 11 + s) * 0.05);
          heat.rotation.z = s * t * 1.5;
          heat.material.opacity = 0.9 * rise(up, 0.2, 0.8);
          crash.position.set(s * 0.52, 0.2, 1.12);
          crash.scale.setScalar(1.3 - 0.55 * blow);
          crash.material.opacity = blow;
          wave.position.set(s * 0.52, 0, 1);
          wave.scale.setScalar(1.7 - 0.95 * blow);
          wave.material.opacity = blow;
        }
      };
    },
  },
  boss_bruma: {
    wide: 0.8,
    pose(rig, b) {
      const { up, blow, side } = b;
      rig.body.position.z += 0.46 * blow - 0.2 * up;
      rig.body.position.y += 0.07 * blow;
      rig.body.rotation.x += 0.07 * up - 0.1 * blow;
      rig.body.rotation.y += side * 0.16 * (up + blow);
      rig.body.rotation.z += tremble(b) * 0.7;
      rig.body.scale.z *= 1 - 0.06 * up + 0.06 * blow;
      if (rig.head) {
        rig.head.rotation.x += 0.4 * up - 0.26 * blow;
        rig.head.position.y -= 0.07 * up;
        rig.head.position.z += 0.05 * up + 0.06 * blow;
      }
    },
    build(stage, rig) {
      // Whistle steam over the funnel, one puff behind the other
      const puffs = Array.from({ length: stage.light ? 3 : 5 }, (_, i) => {
        const s = new Sketch();
        for (const [grow, z, color] of [[1.16, 0, '#7c93a8'], [1, 0.01, '#ffffff']] as const)
          for (const [x, y, r] of [[0, 0, 0.17], [-0.14, -0.05, 0.11], [0.14, -0.04, 0.12], [0.05, 0.1, 0.12]] as const) s.arc([x, y, z], 0, r * grow, 0, Math.PI * 2, 12, color, [1, 1], false);
        return { i, mesh: stage.add(s, rig.body, 2 + i * 0.1) };
      });
      const lamp = stage.add(star(new Sketch().arc([0, 0, 0], 0.1, 0.36, 0, Math.PI * 2, 24, '#ffd23d', [0.95, 0], false), [0, 0, 0.01], 0.4, 0.05, 4, '#fff8c8', 1), rig.body, 4);
      lamp.position.set(0, 0.44, 0.74);
      // The light it throws on the rails
      const beam = new Sketch();
      for (const [near, far, color, alpha] of [[0.16, 0.62, '#ffc42e', 0.5], [0.08, 0.34, '#fff3b0', 0.7]] as const) beam.leaf([-near, 0.012, 0.8], [far, 0.012, 2.1], [near, 0.012, 0.8], color, [alpha, 0, alpha]).leaf([-near, 0.012, 0.8], [-far, 0.012, 2.1], [far, 0.012, 2.1], color, [alpha, 0, 0]);
      const light = stage.add(beam, undefined, 1);
      return ({ up, blow, t }) => {
        const steam = Math.max(up, blow);
        for (const { i, mesh } of puffs) {
          const k = (t * (0.9 + 0.8 * blow) + i / puffs.length) % 1;
          mesh.visible = steam > 0.08;
          mesh.position.set(Math.sin(i * 2.3) * 0.12 * k, 1.56 + 0.62 * k, -0.08 - (0.25 + 0.7 * blow) * k);
          mesh.scale.setScalar((0.45 + 0.9 * k) * (0.6 + 0.4 * steam));
          mesh.material.opacity = beat(k, 0, 0.12, 0.55, 1) * rise(steam, 0.08, 0.4);
        }
        lamp.visible = steam > 0.05;
        lamp.scale.setScalar(0.5 + 0.7 * steam + Math.sin(t * 8) * 0.03 * up);
        lamp.material.opacity = rise(steam, 0.05, 0.5);
        light.material.opacity = Math.max(rise(up, 0.15, 0.7), blow);
      };
    },
  },

  // Gathers bolts in its raised hands, then throws them at the floor
  boss_storm_sovereign: {
    wide: 0.74,
    pose(rig, b) {
      sides(rig.arms, (arm, side) => {
        arm.rotation.z += side * (2.6 * b.up + 0.25 * b.blow) + tremble(b) * 2;
        arm.rotation.x -= 0.25 * b.up + 1.15 * b.blow;
        arm.position.x += side * 0.07 * b.up;
        arm.position.y += 0.09 * b.up + 0.04 * b.blow;
        arm.position.z += 0.06 * b.up + 0.16 * b.blow;
      });
      rig.body.rotation.x += 0.24 * b.blow - 0.08 * b.up;
      rig.body.position.z += 0.1 * b.blow;
      if (rig.head) rig.head.rotation.x += 0.14 * b.blow - 0.12 * b.up;
      rig.lights?.scale.multiplyScalar(1 + 0.3 * b.up);
    },
    build(stage, rig) {
      // Held by the hands themselves
      const spark = (flip: number) =>
        (rig.arms ?? []).map((arm) => {
          const s = star(new Sketch(), [0.05, -0.52, 0.12], 0.23, 0.09, 6, '#2f9dff', 0.95, (i) => ((i + flip) % 2 ? 1 : 0.68));
          return stage.add(star(s, [0.05, -0.52, 0.13], 0.14, 0.06, 6, '#ffffff', 1, (i) => ((i + flip) % 2 ? 0.68 : 1)), arm, 3);
        });
      const arc = (flip: number) => {
        const s = new Sketch();
        for (const side of [-1, 1]) {
          const jag = flip ? 0.07 : -0.05;
          lightning(s, [[side * 0.76, 1.5, 0.2], [side * 0.62, 1.62 + jag, 0.18], [side * 0.5, 1.5 - jag, 0.18], [side * 0.34, 1.62 + jag * 0.6, 0.16], [side * 0.18, 1.52, 0.16]], 0.028, [0, 1, 0], { ink: '#2f6bff', color: '#a8e3ff' });
        }
        return stage.add(s, undefined, 2 + flip * 0.1);
      };
      const balls = [spark(0), spark(1)];
      const arcs = [arc(0), arc(1)];
      const fall = new Sketch();
      for (const side of [-1, 1]) {
        lightning(fall, [[side * 0.42, 0.72, 0.5], [side * 0.56, 0.5, 0.6], [side * 0.4, 0.36, 0.68], [side * 0.52, 0.02, 0.8]], 0.05, [1, 0, 0], { ink: '#2f6bff', color: '#a8e3ff' });
        star(fall, [side * 0.52, 0.06, 0.82], 0.26, 0.08, 6, '#8fd4ff', 0.9);
      }
      const bolts = stage.add(fall, undefined, 4);
      return ({ up, blow, t }) => {
        // Slow enough to stay under three flashes a second
        const now = Math.floor(t * 5) % 2;
        balls.forEach((hands, i) => {
          for (const mesh of hands) {
            mesh.visible = up > 0.05 && i === now;
            mesh.material.opacity = rise(up, 0.05, 0.3);
            mesh.scale.setScalar(0.4 + 0.75 * up);
            // Grows around the hand, not around the shoulder
            mesh.position.set(0.05, -0.52, 0.12).multiplyScalar(1 - mesh.scale.x);
          }
        });
        arcs.forEach((mesh, i) => {
          mesh.visible = up > 0.62 && i === now;
          mesh.material.opacity = rise(up, 0.62, 0.8);
        });
        bolts.material.opacity = rise(blow, 0.15, 0.6);
      };
    },
  },

  // Breathes in, chest out and wings open, while a fire lights up around the wound; then roars it out
  boss_solar_dragon: {
    wide: 0.76,
    pose(rig, b) {
      rig.body.rotation.x += 0.26 * b.blow - 0.13 * b.up;
      rig.body.position.z += 0.18 * b.blow - 0.05 * b.up;
      rig.body.scale.x *= 1 + 0.07 * b.up;
      rig.body.scale.z *= 1 + 0.12 * b.up;
      if (rig.head) {
        rig.head.rotation.x += 0.3 * b.blow - 0.42 * b.up + tremble(b);
        rig.head.position.z += 0.1 * b.blow - 0.05 * b.up;
      }
      sides(rig.arms, (arm, side) => {
        arm.rotation.z += side * (0.62 * b.up + 0.42 * b.blow);
        arm.rotation.x += 0.4 * b.up - 0.55 * b.blow;
      });
      wings(rig, 0.95 * b.up + 0.4 * b.blow, 1 + 0.16 * b.up);
    },
    build(stage) {
      const ember = new Sketch().arc([0, 0, 0], 0.17, 0.3, 0, Math.PI * 2, 16, '#ffd23d', [0, 0.95], false).arc([0, 0, 0], 0.3, 0.52, 0, Math.PI * 2, 16, '#ff7a1c', [0.9, 0], false);
      const chest = stage.add(ember, undefined, 2);
      const inward = new Sketch();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        const [x, y] = [Math.cos(a), Math.sin(a)];
        const r = i % 2 ? 0.62 : 0.74;
        inward.tri([x * r - y * 0.028, y * r + x * 0.028, 0.02], [x * (r - 0.2), y * (r - 0.2), 0.02], [x * r + y * 0.028, y * r - x * 0.028, 0.02], '#ff9a2b', 0.95).tri([x * r + y * 0.028, y * r - x * 0.028, 0.02], [x * (r - 0.2), y * (r - 0.2), 0.02], [x * r - y * 0.028, y * r + x * 0.028, 0.02], '#ff9a2b', 0.95);
      }
      const air = stage.add(inward, undefined, 3);
      const fire = new Sketch();
      for (const [outer, inner, color] of [[0.62, 0.3, '#e23a12'], [0.46, 0.22, '#ff8420'], [0.28, 0.13, '#ffe066']] as const) star(fire, [0, 0, (0.62 - outer) * 0.1], outer, inner, 9, color, 0.95, (i) => (i % 2 ? 0.78 : 1));
      const burst = stage.add(fire, undefined, 4);
      return ({ up, blow, t }) => {
        chest.position.set(0, 0.93, 0.44);
        chest.scale.setScalar(0.35 + 0.65 * up + Math.sin(t * 8) * 0.03 * up);
        chest.material.opacity = up;
        // Drawn in over and over, faster as the breath fills
        const draw = (t * 1.5) % 1;
        air.position.set(0, 0.93, 0.46);
        air.scale.setScalar(1.25 - 0.55 * draw);
        air.material.opacity = beat(draw, 0, 0.25, 0.7, 1) * rise(up, 0.1, 0.4);
        burst.position.set(0, 0.5, 1);
        burst.rotation.z = blow * 0.5;
        burst.scale.setScalar(1.15 - 0.4 * blow);
        burst.material.opacity = blow;
      };
    },
  },
};

/**
 * Mobs act with the body alone: a clear crouch says more at their size than any glow.
 * Tilting dips the feet or the chin, so a pose that tilts also lifts: nothing goes under the floor.
 */
const MOB_POSES: Partial<Record<EnemyArchetype, FoeGesture['pose']>> = {
  // Flattens itself, then hops and lands with the blow
  slime_moss({ body, tails }, { up, blow }) {
    const flat = 0.36 * up + 0.24 * blow ** 6;
    body.scale.y *= 1 - flat + 0.22 * Math.sin(Math.PI * blow);
    body.scale.x *= 1 + flat * 0.6;
    body.scale.z *= 1 + flat * 0.6;
    body.position.y += 0.6 * Math.sin(Math.PI * blow);
    body.position.z += 0.3 * blow;
    tails?.forEach((sprout) => (sprout.rotation.x -= 0.5 * up - 0.5 * blow));
  },
  // Sinks back on its haunches, ears down, then pounces
  wolf_ember({ body, ears, tails }, { up, blow }) {
    body.position.z += 0.95 * blow - 0.34 * up;
    body.position.y += 0.42 * Math.sin(Math.PI * Math.min(1, blow * 0.75)) + 0.06 * up;
    body.scale.y *= 1 - 0.22 * up;
    body.scale.z *= 1 - 0.1 * up + 0.14 * blow;
    body.rotation.x += 0.24 * up - 0.18 * blow;
    ears?.forEach((ear) => (ear.rotation.x -= 0.7 * up));
    tails?.forEach((tail) => (tail.rotation.x += 0.7 * up));
  },
  // Lifts its open claws high, then snaps them shut in front
  crab_frost(rig, { up, blow, t }) {
    sides(rig.leftWing && rig.rightWing && [rig.leftWing, rig.rightWing], (claw, side) => {
      claw.rotation.y += side * (0.25 * up - 1.05 * blow);
      claw.rotation.z += side * (2 * up + 0.1 * blow) + Math.sin(t * 30) * 0.05 * up;
      claw.scale.multiplyScalar(1 + 0.2 * up + 0.1 * blow);
    });
    rig.body.position.y += 0.08 * up + 0.06 * blow;
    rig.body.position.z += 0.32 * blow - 0.08 * up;
    rig.body.rotation.x += 0.16 * blow - 0.16 * up;
  },
  // Shrinks and blinks, then darts forward
  wisp_storm(rig, { up, blow, t }) {
    // Three blinks a second at most
    const blink = up > 0 ? 0.5 + 0.5 * Math.sin(t * 17) : 0;
    rig.body.scale.multiplyScalar(1 - 0.24 * up + 0.16 * up * blink);
    rig.body.position.y += 0.14 * up;
    rig.body.position.z += 0.7 * blow - 0.2 * up;
    rig.body.scale.z *= 1 + 0.3 * blow;
    rig.body.scale.x *= 1 - 0.12 * blow;
    wings(rig, 0.7 * up - 0.4 * blow, 1 + 0.35 * up);
  },
  // Swells up like a balloon with fins and tail spread, then lets everything out in one jet and is pushed back
  puffer_pearl(rig, { up, blow, t }) {
    const full = 0.34 * up;
    const flat = 0.24 * blow;
    rig.body.scale.x *= 1 + full - flat;
    rig.body.scale.y *= 1 + full * 0.9 - flat;
    rig.body.scale.z *= 1 + full + 0.1 * blow;
    rig.body.position.y += 0.05 * up + 0.12 * blow;
    rig.body.position.z += 0.1 * up - 0.34 * Math.sin(Math.PI * Math.min(1, blow * 1.1));
    rig.body.rotation.x -= 0.16 * up - 0.12 * blow;
    rig.body.rotation.z += Math.sin(t * 34) * 0.035 * Math.max(0, up - 0.5);
    wings(rig, 0.45 * up - 0.7 * blow, 1 + 0.2 * up);
    rig.tails?.forEach((tail) => tail.scale.multiplyScalar(1 + 0.25 * up - 0.15 * blow));
  },
  // Lifts its rear and shakes the bell high over its head, then swings it down at the floor
  bell_larva(rig, { up, blow, t }) {
    const shake = Math.sin(t * 27) * Math.max(0, up - 0.25);
    rig.body.rotation.x += 0.2 * up - 0.1 * blow;
    rig.body.position.y += 0.1 * up + 0.16 * Math.sin(Math.PI * blow);
    rig.body.position.z += 0.24 * blow - 0.06 * up;
    rig.body.rotation.z += shake * 0.05;
    rig.tails?.forEach((tail) => {
      tail.rotation.x += 0.62 * blow - 0.16 * up;
      tail.rotation.z += shake * 0.3;
      tail.scale.multiplyScalar(1 + 0.24 * up + 0.12 * blow);
    });
  },
  // Pulls its tips back like a paper plane in the hand, then glides out in one straight line
  letter_gull(rig, { up, blow, t }) {
    rig.body.position.y += 0.16 * up + 0.05 * blow;
    rig.body.position.z += 0.8 * blow - 0.3 * up;
    rig.body.rotation.x += 0.3 * blow - 0.24 * up;
    rig.body.rotation.z += Math.sin(t * 34) * 0.04 * Math.max(0, up - 0.5);
    rig.body.scale.x *= 1 - 0.14 * blow;
    sides(rig.leftWing && rig.rightWing && [rig.leftWing, rig.rightWing], (tip, side) => {
      tip.rotation.z += side * (0.42 * up - 0.3 * blow);
      tip.rotation.y += side * (0.3 * up + 0.5 * blow);
    });
  },
  // Arms up like a signal while the flower opens wide, then pushes with both of them
  cactus_sprout(rig, { up, blow }) {
    rig.body.scale.y *= 1 + 0.07 * up - 0.12 * blow;
    rig.body.scale.x *= 1 - 0.04 * up + 0.08 * blow;
    rig.body.position.y += 0.03 * up + 0.16 * Math.sin(Math.PI * blow);
    rig.body.position.z += 0.36 * blow - 0.1 * up;
    rig.body.rotation.x += 0.16 * blow - 0.12 * up;
    sides(rig.arms, (arm, side) => {
      arm.rotation.z += side * (0.5 * up - 0.2 * blow);
      arm.rotation.x += 0.9 * blow - 0.12 * up;
    });
    rig.tails?.forEach((flower) => {
      flower.scale.multiplyScalar(1 + 0.36 * up + 0.12 * blow);
      flower.rotation.x += 0.3 * blow - 0.2 * up;
    });
  },
  // Digs its claws in and lowers the cone at us, then charges head first
  mole_drill(rig, { up, blow, t }) {
    rig.body.position.z += 0.7 * blow - 0.24 * up;
    rig.body.position.y += 0.05 * blow;
    rig.body.scale.y *= 1 - 0.09 * up;
    rig.body.scale.z *= 1 + 0.08 * blow;
    if (rig.head) {
      rig.head.rotation.x += 0.42 * up + 0.52 * blow;
      rig.head.rotation.z += Math.sin(t * 40) * 0.05 * up;
      rig.head.position.z += 0.08 * blow;
    }
    sides(rig.arms, (arm, side) => {
      arm.rotation.x += 0.24 * up - 0.45 * blow;
      arm.rotation.z += side * 0.14 * up;
    });
  },
  // Leans back on its heels, jumps high and comes down flat: a stamp
  toc_stamp({ body }, { up, blow, t }) {
    body.position.y += 0.1 * up + 0.62 * Math.sin(Math.PI * Math.min(1, blow * 1.02));
    body.position.z += 0.36 * blow - 0.1 * up;
    body.rotation.x += 0.18 * blow - 0.26 * up;
    body.rotation.z += Math.sin(t * 26) * 0.05 * up;
    body.scale.y *= 1 + 0.1 * up - 0.24 * blow ** 6;
    body.scale.x *= 1 - 0.05 * up + 0.12 * blow ** 6;
  },
  // Folds its wings like a sheet of paper, then opens them all at once and darts, swaying from side to side
  dobra_paper(rig, { up, blow, t }) {
    wings(rig, 1.05 * up - 0.35 * blow, 1 + 0.14 * blow);
    rig.body.position.y += 0.2 * up - 0.06 * blow;
    rig.body.position.z += 0.72 * blow - 0.16 * up;
    rig.body.position.x += Math.sin(t * 11) * 0.16 * blow;
    rig.body.rotation.x += 0.46 * blow - 0.2 * up;
    rig.body.rotation.z += Math.sin(t * 11) * 0.22 * blow;
    rig.tails?.forEach((feelers) => (feelers.rotation.x -= 0.4 * up + 0.5 * blow));
  },
  // Draws the roller back, spines on end, then runs it over the floor
  rolo_ink(rig, { up, blow, t }) {
    rig.body.position.z += 0.62 * blow - 0.24 * up;
    rig.body.rotation.x += 0.16 * blow - 0.12 * up;
    rig.body.position.y += 0.04 * Math.abs(Math.sin(t * 16)) * blow;
    sides(rig.arms, (push) => {
      push.position.z += 0.12 * blow - 0.1 * up;
      push.rotation.x += 0.05 * blow - 0.1 * up;
    });
    if (rig.lights) rig.lights.rotation.x += 5 * blow - 1.2 * up;
    rig.ears?.forEach((spines) => {
      spines.scale.multiplyScalar(1 + 0.12 * up);
      spines.rotation.x += 0.12 * up + Math.sin(t * 34) * 0.025 * up;
    });
  },
  nani_proof: pressDown,
  // Winds itself up low on its feet with the blades turning, then whirls along the line
  seed_spinner(rig, { up, blow, t }) {
    rig.body.rotation.y += Math.PI * (4 * blow - 0.35 * up);
    rig.body.position.z += 0.66 * blow - 0.18 * up;
    rig.body.position.y += 0.12 * up + 0.16 * Math.sin(Math.PI * blow);
    rig.body.position.x += Math.sin(t * 9) * 0.14 * blow;
    rig.body.rotation.z += Math.sin(t * 24) * 0.07 * up;
    rig.body.scale.y *= 1 - 0.1 * up;
    rig.tails?.forEach((blades) => (blades.rotation.y += Math.PI * (4 * up + 8 * blow)));
  },
  // Sinks under its hat while the drop on top swells, then jumps and shakes it all off
  dew_cap(rig, { up, blow, t }) {
    rig.body.scale.y *= 1 - 0.2 * up - 0.16 * blow ** 6;
    rig.body.scale.x *= 1 + 0.09 * up + 0.1 * blow ** 6;
    rig.body.scale.z *= 1 + 0.09 * up + 0.1 * blow ** 6;
    rig.body.position.y += 0.52 * Math.sin(Math.PI * Math.min(1, blow * 1.02));
    rig.body.position.z += 0.26 * blow - 0.06 * up;
    rig.body.rotation.z += Math.sin(t * 30) * 0.04 * up;
    rig.tails?.forEach((drop) => {
      drop.scale.multiplyScalar(1 + 0.45 * up - 0.3 * blow);
      drop.rotation.z += Math.sin(t * 14) * 0.2 * up;
    });
  },
  // Squashed under its own crown, brim to the floor, then springs up and lands flat
  trick_hat({ body }, { up, blow, t }) {
    const hop = Math.sin(Math.PI * Math.min(1, blow * 1.02));
    body.scale.y *= 1 - 0.34 * up + 0.16 * hop - 0.24 * blow ** 6;
    body.scale.x *= 1 + 0.15 * up - 0.06 * hop + 0.13 * blow ** 6;
    body.scale.z *= 1 + 0.15 * up - 0.06 * hop + 0.13 * blow ** 6;
    body.position.y += 0.74 * hop;
    body.position.z += 0.34 * blow - 0.06 * up;
    body.rotation.x += 0.2 * blow - 0.08 * up;
    body.rotation.z += Math.sin(t * 28) * 0.05 * up + 0.16 * hop;
  },
  // Draws the ribbon in and leans back, then blows it all out in one straight gust
  mima_mask(rig, { up, blow, t }) {
    rig.body.position.y += 0.16 * up;
    rig.body.position.z += 0.5 * blow - 0.2 * up;
    rig.body.rotation.x += 0.36 * blow - 0.32 * up;
    rig.body.rotation.z += Math.sin(t * 20) * 0.05 * up;
    rig.tails?.forEach((ribbon) => {
      ribbon.scale.y *= 1 - 0.28 * up + 0.3 * blow;
      ribbon.scale.x *= 1 + 0.1 * up + 0.14 * blow;
      ribbon.rotation.x += 0.75 * blow - 0.2 * up;
      ribbon.rotation.z += Math.sin(t * 13) * (0.12 * up + 0.22 * blow);
    });
  },
  // The three knocks before the curtain: the mallet goes up, falls, and is already on its way back for the next one
  drum_nut(rig, { up, blow, t }) {
    rig.arms?.forEach((arm) => {
      arm.rotation.x += 1.5 * blow - 0.75 * up;
      arm.rotation.z += 0.25 * up + 0.12 * blow;
      arm.position.y += 0.05 * up;
    });
    rig.body.rotation.x += 0.2 * blow - 0.12 * up;
    rig.body.rotation.y += 0.22 * blow - 0.2 * up;
    rig.body.position.y += 0.07 * Math.sin(Math.PI * blow) + 0.02 * up * Math.abs(Math.sin(t * 12));
    rig.body.position.z += 0.2 * blow - 0.06 * up;
    rig.body.scale.y *= 1 + 0.04 * up - 0.1 * blow ** 4;
  },
  // Draws the pleats wide open to breathe in, then shuts them at once and the nozzle blows
  bellow_box(rig, { up, blow, t }) {
    rig.tails?.forEach((pleats) => {
      pleats.scale.z *= 1 + 0.5 * up - 0.5 * blow;
      pleats.scale.y *= 1 - 0.06 * up + 0.08 * blow;
    });
    rig.body.rotation.x += 0.24 * blow - 0.2 * up;
    rig.body.rotation.z += Math.sin(t * 30) * 0.05 * up;
    rig.body.position.y += 0.05 * up + 0.12 * Math.sin(Math.PI * blow);
    rig.body.position.z += 0.42 * blow + 0.04 * up;
    rig.body.scale.y *= 1 + 0.06 * up - 0.08 * blow;
  },
  // Paddles back with its wings lifted, then glides in along a curve and spits the drop with the neck stretched
  glass_duck(rig, { up, blow, t }) {
    wings(rig, 0.5 * up + 0.95 * blow, 1 + 0.12 * up + 0.16 * blow);
    const curve = Math.sin(Math.PI * blow);
    rig.body.position.x += 0.42 * curve;
    rig.body.position.z += 0.62 * blow - 0.2 * up;
    rig.body.position.y += 0.05 * up;
    rig.body.rotation.y -= 0.5 * curve;
    rig.body.rotation.z += 0.2 * curve + Math.sin(t * 22) * 0.05 * up;
    rig.body.rotation.x += 0.26 * blow - 0.2 * up;
    rig.tails?.forEach((curl) => (curl.rotation.x += 0.35 * up - 0.45 * blow));
  },
  // The bubble on its chest swells until it lifts the chin, then goes all at once with a hop
  bubble_toad(rig, { up, blow, t }) {
    rig.tails?.forEach((bubble) => {
      bubble.scale.multiplyScalar(1 + 0.62 * up - 0.45 * blow);
      bubble.position.z += 0.07 * up;
      bubble.rotation.z += Math.sin(t * 12) * 0.08 * up;
    });
    rig.body.scale.y *= 1 - 0.1 * up + 0.12 * Math.sin(Math.PI * blow) - 0.12 * blow ** 6;
    rig.body.scale.x *= 1 + 0.08 * up;
    rig.body.position.y += 0.3 * Math.sin(Math.PI * Math.min(1, blow * 1.02));
    rig.body.position.z += 0.36 * blow - 0.1 * up;
    rig.body.rotation.x += 0.22 * blow - 0.16 * up;
  },
  // Leans far back, crest up, and knocks with the whole body
  pecker_knock(rig, { up, blow, t }) {
    rig.body.rotation.x += 0.5 * blow - 0.3 * up;
    rig.body.position.y += 0.1 * up + 0.12 * blow;
    rig.body.position.z += 0.42 * blow - 0.12 * up;
    rig.body.rotation.z += Math.sin(t * 28) * 0.03 * up;
    wings(rig, 0.5 * up + 0.7 * blow, 1 + 0.12 * up);
    rig.ears?.forEach((crest) => {
      crest.scale.multiplyScalar(1 + 0.14 * up);
      crest.rotation.x += 0.28 * up - 0.2 * blow;
    });
    rig.tails?.forEach((tail) => (tail.rotation.x += 0.35 * up - 0.4 * blow));
  },
  // Rears up with a full chest and open wings, then throws the head forward and spits
  drake_ash(rig, { up, blow }) {
    rig.body.rotation.x += 0.34 * blow - 0.34 * up;
    rig.body.position.z += 0.3 * blow - 0.12 * up;
    rig.body.position.y += 0.2 * up + 0.13 * blow;
    rig.body.scale.x *= 1 + 0.12 * up;
    rig.body.scale.z *= 1 - 0.06 * up + 0.08 * blow;
    wings(rig, 0.6 * up - 0.3 * blow, 1 + 0.28 * up);
  },
};

/** Bitola's charge met nobody and the cone went into the salt: upside down, feet in the air, pushing at the floor. `k` from 0 to 1 */
function jam(rig: AnimatedRig, k: number, t: number, still: boolean): void {
  const tug = still ? 0 : Math.sin(t * 15) * k;
  rig.body.rotation.z += Math.PI * k + tug * 0.07;
  rig.body.position.y += rig.body.scale.y * 0.74 * k + Math.sin(Math.PI * k) * 0.3;
  if (rig.head) rig.head.rotation.x -= 0.1 * k;
  sides(rig.arms, (arm, side) => {
    arm.rotation.x -= 2.5 * k;
    arm.rotation.z += side * (0.3 * k + tug * 0.12);
  });
}

const FREED_S = 1.35;
const CALM_S = 0.42;

/**
 * A mob set free, `t` seconds after its last blow: the crack closes, it perks up and goes home its own way.
 * Call after the resting motion, on a figure at rest. Returns how much of its size is left.
 */
export function goHome(archetype: EnemyArchetype, rig: AnimatedRig, t: number, side: number, still: boolean): number {
  const { body, crack } = rig;
  if (crack) {
    // Zips up around its own middle, not around the feet
    const middle: THREE.Vector3 = (crack.userData.middle ??= new THREE.Box3().setFromObject(crack).getCenter(new THREE.Vector3()).applyMatrix4(crack.matrixWorld.clone().invert()));
    const open = 1 - rise(t, 0.02, still ? 0.15 : 0.3);
    crack.scale.x = Math.max(0.001, open);
    crack.position.x = middle.x * (1 - open);
    crack.visible = open > 0.01;
    // The look of the fight leaves with the last of the crack
    if (rig.gaze && rig.calm) {
      rig.gaze.visible = crack.visible;
      rig.calm.visible = !crack.visible;
    }
  }
  if (still) return 1 - rise(t, 0.3, 0.45);
  const perk = beat(t, 0.12, 0.26, 0.3, CALM_S);
  body.scale.y *= 1 + 0.16 * perk;
  body.position.y += 0.16 * perk;
  const k = Math.max(0, (t - CALM_S) / (FREED_S - CALM_S));
  if (k > 0) {
    const away = k * k * 0.6 + k * 0.4;
    const step = Math.abs(Math.sin(k * Math.PI * (archetype === 'slime_moss' || archetype === 'bubble_toad' ? 3 : 5)));
    if (archetype === 'wisp_storm') {
      body.position.y += 2.3 * away;
      body.position.x += Math.sin(k * 7) * 0.22 * side;
    } else if (archetype === 'nani_proof') {
      // Only paper: it thins to a sheet and flutters away
      body.scale.x *= Math.max(0.05, 1 - 1.2 * rise(k, 0, 0.6));
      body.rotation.y += side * 2.4 * k;
      body.rotation.z += Math.sin(k * 15) * 0.3;
      body.position.x += side * 0.5 * Math.sin(k * 9);
      body.position.y += 1.8 * away;
    } else if (archetype === 'letter_gull' || archetype === 'dobra_paper') {
      // Off to be delivered: banks and climbs away, tips beating
      body.rotation.z -= side * 0.4 * rise(k, 0, 0.3);
      body.rotation.y += side * 0.7 * rise(k, 0, 0.4);
      body.position.x += side * 1.9 * away;
      body.position.y += 1.9 * away;
      body.position.z -= 0.6 * away;
      sides(rig.leftWing && rig.rightWing && [rig.leftWing, rig.rightWing], (tip, s) => (tip.rotation.z += s * Math.sin(k * 34) * 0.35));
    } else if (archetype === 'seed_spinner') {
      // A seed on the wind: straight up, turning
      body.rotation.y += side * 22 * k * k;
      body.position.y += 2.4 * away;
      body.position.x += side * 0.7 * away + Math.sin(k * 8) * 0.16;
    } else if (archetype === 'mima_mask') {
      // Bows to the house and lets the wind take it, ribbon last
      body.rotation.x += 0.6 * beat(k, 0, 0.12, 0.16, 0.34);
      body.position.y += 2.1 * away;
      body.position.x += side * 0.9 * away + Math.sin(k * 9) * 0.18;
      body.rotation.z += Math.sin(k * 9) * 0.3;
      rig.tails?.forEach((ribbon) => (ribbon.rotation.z += Math.sin(k * 16 - 1) * 0.35));
    } else if (archetype === 'glass_duck') {
      // Glides off along a wide curve, as if the floor were a pond
      body.rotation.y += side * (0.5 + 1.7 * rise(k, 0, 0.7));
      body.rotation.z -= side * 0.18 * beat(k, 0, 0.3, 0.6, 1);
      body.position.x += side * 2.1 * away;
      body.position.z += 0.5 * Math.sin(Math.PI * k) - 0.9 * away;
      body.position.y += 0.04 * Math.sin(k * 12);
    } else if (archetype === 'trick_hat') {
      // A last trick: takes itself off, turns over in the air and is gone
      body.position.y += 1.5 * Math.sin(Math.PI * Math.min(1, k * 0.8));
      body.position.x += side * 1.3 * away;
      body.rotation.z -= side * Math.PI * 2 * rise(k, 0.05, 0.85);
    } else if (archetype === 'mole_drill') {
      // Goes home the way it came: down
      body.rotation.y += side * 5 * k * k;
      body.position.y += 0.3 * beat(k, 0, 0.12, 0.16, 0.34) - 1.5 * rise(k, 0.2, 0.9);
    } else if (archetype === 'puffer_pearl') {
      // Lets the air out and whirls away like a loose balloon
      const thin = 1 - 0.3 * rise(k, 0, 0.5);
      body.scale.x *= thin;
      body.scale.y *= thin;
      body.rotation.y += side * 1.2 * rise(k, 0, 0.3);
      body.rotation.z += Math.sin(k * 19) * 0.45;
      body.position.x += side * 1.5 * away + Math.sin(k * 13) * 0.24;
      body.position.y += 1.7 * away + Math.cos(k * 13) * 0.16 - 0.16;
      body.position.z -= 0.5 * away;
      wings(rig, Math.sin(k * 44) * 0.6, 1);
    } else if (archetype === 'drake_ash' || archetype === 'pecker_knock') {
      body.rotation.y += side * 2.3 * rise(k, 0, 0.3);
      body.position.set(body.position.x + side * 1.9 * away, body.position.y + 1.7 * away, -1 * away);
      wings(rig, Math.sin(k * 40) * 0.6, 1.2);
    } else {
      // The crab leaves sideways, facing us; the others turn round
      const crab = archetype === 'crab_frost';
      if (!crab) body.rotation.y += side * 2.2 * rise(k, 0, 0.25);
      body.position.x += side * (crab ? 2.2 : 1.9) * away;
      body.position.z -= (crab ? 0.2 : 1.1) * away;
      body.position.y += step * (archetype === 'bubble_toad' ? 0.6 : archetype === 'slime_moss' ? 0.34 : crab ? 0.07 : 0.16);
    }
  }
  return 1 - rise(k, 0.72, 1);
}

/** Freed, Cora keeps her wings open and beats them slowly: a hundred years closed. `from` is how open the fight left them. */
export function openFreedWings(rig: AnimatedRig, t: number, from: number, still: boolean): void {
  const spread = still ? 1 : from + (1 - from) * rise(t, 0.3, 1.1);
  const flutter = still ? 0 : Math.sin(t * 5) * 0.09 * rise(t, 0.3, 1.1);
  sides(rig.leftWing && rig.rightWing && [rig.leftWing, rig.rightWing], (wing, s) => {
    wing.rotation.z = s * (1.32 * spread + flutter);
    wing.rotation.y += s * 0.22 * spread;
  });
}

/** The healing crystal comes apart: the prism, now clear, rises like a lantern while the base sinks into the floor */
export function dissolveCrystal(rig: AnimatedRig, t: number): void {
  const k = rise(t, 0.35, 1.1);
  if (rig.head) {
    rig.head.position.y = (rig.head.userData.home?.y ?? rig.head.position.y) + 1.1 * k;
    rig.head.rotation.y = k * 2.4;
    rig.head.scale.setScalar(Math.max(0.001, (1 + 0.25 * beat(t, 0.1, 0.35, 0.4, 0.7)) * (1 - rise(t, 0.7, 1.12))));
  }
  rig.body.scale.y = rig.body.scale.x * Math.max(0.001, 1 - rise(t, 0.55, 1.1));
}

export const ENTRY_S = 0.42;
/** The first moments of an enemy that joins the fight; `k` from 0 to 1 */
export function enter(rig: AnimatedRig, k: number): void {
  const { body } = rig;
  if (rig.rooted) {
    // Pushed up through the floor
    body.position.y -= 1.5 * body.scale.y * (1 - rise(k, 0, 0.8));
    return;
  }
  const grown = Math.max(0.02, rise(k, 0, 0.5));
  body.scale.multiplyScalar(grown);
  body.scale.y *= 1 + 0.35 * beat(k, 0.1, 0.45, 0.5, 1);
  body.position.y += 0.4 * beat(k, 0, 0.4, 0.45, 0.9);
}

/** Head back and everything open, whatever the figure has to open */
function roar(rig: AnimatedRig, k: number, t: number): void {
  if (rig.head) {
    rig.head.rotation.x -= 0.34 * k;
    rig.head.rotation.z += Math.sin(t * 38) * 0.05 * k;
    rig.head.scale.multiplyScalar(1 + 0.05 * k);
  }
  if (!rig.rooted) {
    rig.body.position.y += 0.05 * k;
    rig.body.rotation.x -= 0.06 * k;
  }
  sides(rig.hands, (hand, side) => {
    hand.position.x += side * 0.2 * k;
    hand.position.y += 0.34 * k;
  });
  sides(rig.arms, (arm, side) => {
    arm.rotation.z += side * 1.05 * k;
  });
  wings(rig, 0.7 * k, 1 + 0.16 * k);
  rig.halo?.scale.multiplyScalar(1 + 0.16 * k);
  rig.orbiters?.scale.multiplyScalar(1 + 0.35 * k);
}

/** What stays after the howl: violet wisps rising behind the figure, never over the wound */
class Fume {
  private readonly stage = new Stage(true);
  private readonly wisps: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[];

  constructor(rig: AnimatedRig, wide: number) {
    this.stage.root.scale.copy(rig.body.scale);
    rig.root.add(this.stage.root);
    this.wisps = [0, 1].map((turn) => {
      const s = new Sketch();
      // Around the outline, from one flank over the head to the other, all pointing up
      for (let i = 0; i < 7; i++) {
        const a = -0.15 + ((i + turn * 0.5) / 6.5) * (Math.PI + 0.3);
        const [x, y, out] = [Math.cos(a) * wide * 0.86, 0.52 + Math.sin(a) * 0.5, Math.cos(a)];
        const h = 0.44 + (i % 3) * 0.08;
        const curl = i % 2 ? 0.05 : -0.05;
        for (const [size, color, z] of [[1, '#7a1fd6', 0], [0.58, '#d873ff', 0.01]] as const) {
          const spine = [0, 0.2, 0.45, 0.72, 1].map((k) => [x + out * 0.2 * k * size + Math.sin(k * 5) * curl, y + h * k * size, z] as const);
          s.ribbon(spine, (f) => 0.15 * size * [0.55, 1, 0.85, 0.42, 0][Math.round(f * 4)], [1, 0, 0], color, (f) => 0.92 - f * 0.3);
        }
      }
      return this.stage.add(s, undefined, -1);
    });
  }

  play(t: number, still: boolean, shown: boolean): void {
    this.stage.root.visible = shown;
    this.wisps.forEach((mesh, i) => {
      const k = still ? 0.4 : (t * 0.75 + i * 0.5) % 1;
      mesh.position.set(0, 0.3 * k, -0.34);
      mesh.material.opacity = still && i > 0 ? 0 : beat(k, 0, 0.25, 0.5, 1) * 0.9;
    });
  }

  dispose(): void {
    this.stage.dispose();
  }
}

/** Lives as long as the enemy's figure. Each frame: `rest`, the resting motion, then `play`. */
export class FoeMove {
  private readonly home: { node: THREE.Object3D; position: THREE.Vector3; rotation: THREE.Euler; scale: THREE.Vector3 }[];
  private readonly gesture: FoeGesture;
  private readonly rig: AnimatedRig;
  private readonly light: boolean;
  private readonly weight: Weight;
  private stage?: Stage;
  private show?: (b: Beat) => void;
  private wave?: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;

  private readonly beat: Beat = { up: 0, blow: 0, t: 0, side: 0, open: 0 };
  /** The mob's everyday attack, which no warning announces */
  private readonly lesser: ReadyBeat = { ready: 0, hit: 0 };
  /** The warning that falls next */
  private pending?: string;
  private landedAt = -Infinity;
  private furious: boolean;
  private roarAt = -Infinity;
  private shown = false;
  private frozen = false;
  private fume?: Fume;
  /** Head down in the salt: when it got stuck, how far in it is and the salt around it */
  private jammedAt = -Infinity;
  private jammed = 0;
  private salt?: Stage;

  static for(e: BattleEnemy, rig: AnimatedRig, light: boolean): FoeMove | undefined {
    if (!rig.baked) return undefined;
    // A boss that comes back as a captain or a common foe keeps its pose, without the effects
    const pose = MOB_POSES[e.archetype] ?? GESTURES[e.archetype]?.pose;
    const gesture = e.isBoss ? GESTURES[e.archetype] : pose && { pose };
    return gesture && new FoeMove(gesture, e, rig, light);
  }

  private constructor(gesture: FoeGesture, e: BattleEnemy, rig: AnimatedRig, light: boolean) {
    this.gesture = gesture;
    this.rig = rig;
    this.light = light;
    this.weight = e.isElite ? HEAVY : NIMBLE;
    this.furious = e.enraged;
    this.beat.t = e.bobPhase / PACE;
    const moving = [rig.body, rig.head, rig.leftWing, rig.rightWing, rig.halo, rig.orbiters, rig.lights, ...(rig.hands ?? []), ...(rig.arms ?? []), ...(rig.ears ?? []), ...(rig.tails ?? [])];
    this.home = moving.filter((node) => node !== undefined).map((node) => ({ node, position: node.position.clone(), rotation: node.rotation.clone(), scale: node.scale.clone() }));
  }

  /** Mobs have their own everyday attack; a boss keeps the shared one, except during a gesture */
  lunge(e: BattleEnemy, still: boolean): number {
    return this.gesture.build ? e.attackAnim * (1 - this.busy) : still ? e.attackAnim : 0;
  }

  /** How much of the body the warned blow is using */
  private get busy(): number {
    return Math.max(this.beat.up, this.beat.blow);
  }

  rest(): void {
    for (const { node, position, rotation, scale } of this.home) {
      node.position.copy(position);
      node.rotation.copy(rotation);
      node.scale.copy(scale);
    }
  }

  /** Reads the fight. A broken guard drops the gesture; ice holds the body where it was. */
  follow(e: BattleEnemy, warnings: readonly TelegraphZone[], lights = 0): void {
    const b = this.beat;
    const now = e.bobPhase / PACE;
    const dt = Math.max(0, now - b.t);
    b.t = now;
    const open = e.archetype === 'boss_cora' ? (lights >= 3 ? 1 : lights * 0.16) : 0;
    b.open += THREE.MathUtils.clamp(open - b.open, -dt * 2.5, dt * 2.5);
    let next: TelegraphZone | undefined;
    for (const w of warnings) if (w.sourceUid === e.uid && (!next || w.duration - w.elapsed < next.duration - next.elapsed)) next = w;
    const fell = this.pending !== undefined && !warnings.some((w) => w.id === this.pending);
    this.pending = next?.id;
    // The side stays with the body until the blow it belongs to is over
    if (next && !fell && now - this.landedAt >= this.weight.back * BACK_EASE) {
      const off = (next.x + (next.x2 ?? next.x)) / 2 - ARENA_W / 2;
      // The double blow always takes both arms, wherever it falls
      b.side = next.pair !== undefined || Math.abs(off) < ARENA_W * 0.06 ? 0 : Math.sign(off);
    }

    if (e.enraged && !this.furious) this.roarAt = now;
    this.furious = e.enraged;
    this.frozen = e.freezeTimer > 0;
    if (e.archetype === 'mole_drill') {
      if (e.staggerTimer <= 0) this.jammedAt = -Infinity;
      else if (this.jammedAt === -Infinity) this.jammedAt = now;
      this.jammed = Math.min(rise(now - this.jammedAt, 0, 0.24), rise(e.staggerTimer, 0, 0.36));
    }

    const { lesser } = this;
    if (!this.frozen || e.staggerTimer > 0) {
      const idle = e.staggerTimer > 0 || this.gesture.build;
      lesser.ready = idle ? 0 : THREE.MathUtils.clamp(1 - e.atkCooldown / this.weight.ready, 0, 1);
      lesser.hit = idle ? 0 : e.attackAnim;
    }
    if (e.staggerTimer > 0) {
      b.up = b.blow = 0;
      this.landedAt = this.roarAt = -Infinity;
      return;
    }
    if (this.frozen) return;
    if (fell) {
      this.landedAt = now;
      b.up = 0;
      b.blow = 1;
      return;
    }
    const back = (now - this.landedAt) / this.weight.back;
    const p = next && back >= 1 ? next.elapsed / next.duration : 0;
    const { swing: from } = this.weight;
    const swing = Math.max(0, (p - from) / (1 - from)) ** 2;
    const up = p > 0 ? (0.12 * rise(p, 0, 0.06) + 0.88 * Math.min(1, p / (from - 0.04)) ** 0.85) * (1 - swing) : 0;
    const blow = back < 1 ? 1 - rise(back, 0.2, 1) : swing;
    b.up += THREE.MathUtils.clamp(up - b.up, -dt * CATCH_UP, dt * CATCH_UP);
    b.blow += THREE.MathUtils.clamp(blow - b.blow, -dt * CATCH_UP, dt * CATCH_UP);
  }

  /** Call after the resting motion of the same frame */
  play(still: boolean): void {
    const b = this.beat;
    const howl = (b.t - this.roarAt) / ROAR_S;
    const loud = howl < 1 ? beat(howl, 0, 0.16, 0.62, 1) * (1 - this.busy) : 0;
    if (this.jammed > 0) jam(this.rig, still ? 1 : this.jammed, b.t, still);
    if (this.jammed > 0 || this.salt) {
      this.salt ??= this.heap();
      this.salt.root.visible = this.jammed > 0;
      this.salt.root.scale.setScalar(this.rig.body.scale.x * (still ? 1 : Math.max(0.001, this.jammed)));
    }
    if (!still) {
      if (loud > 0) roar(this.rig, loud, b.t);
      const { ready, hit } = this.lesser;
      const pose = this.busy > 0 || ready + hit === 0 ? b : { up: LESSER * ready * (1 - hit), blow: LESSER * hit, t: b.t, side: 0, open: b.open };
      if (pose.up + pose.blow + pose.open > 0) this.act(pose);
    } else if (b.open > 0) this.act({ up: 0, blow: 0, t: 0, side: 0, open: b.open });
    if (!this.gesture.build) return;
    if (this.furious) (this.fume ??= new Fume(this.rig, this.gesture.wide ?? 0.7)).play(b.t, still, !this.frozen);
    // Under the ice the body keeps its pose, but fire, bolts and cold go out
    const active = !this.frozen && (this.busy > 0 || loud > 0);
    if (this.stage) this.stage.root.visible = active;
    // One last call with nothing in it, for what hangs from the figure's own parts
    if (!active && !this.shown) return;
    this.shown = active;

    const stage = (this.stage ??= this.prepare());
    // Without motion the effect only fades in as the blow gets closer
    this.show?.(!active ? { up: 0, blow: 0, t: b.t, side: b.side, open: b.open } : still ? { up: b.up > 0 ? 1 : 0, blow: b.blow > 0 ? 1 : 0, t: 0, side: b.side, open: b.open } : b);
    if (still) stage.fade(this.busy);
    if (this.wave) {
      this.wave.scale.setScalar(still ? 1 : 0.5 + 0.9 * howl);
      this.wave.material.opacity = howl < 1 ? loud * 0.8 : 0;
    }
  }

  /** The gesture, stretched beyond its usual reach for the heavy ones */
  private act(pose: Beat): void {
    const { reach } = this.weight;
    if (reach === 1) {
      this.gesture.pose(this.rig, pose);
      return;
    }
    const before = this.home.map(({ node }) => [node.position.clone(), node.rotation.clone(), node.scale.clone()] as const);
    this.gesture.pose(this.rig, pose);
    this.home.forEach(({ node }, i) => {
      const [position, rotation, scale] = before[i];
      node.position.lerpVectors(position, node.position, reach);
      node.rotation.set(...(['x', 'y', 'z'] as const).map((axis) => rotation[axis] + (node.rotation[axis] - rotation[axis]) * reach) as [number, number, number]);
      node.scale.lerpVectors(scale, node.scale, reach);
    });
  }

  /** The salt that holds the cone */
  private heap(): Stage {
    const stage = new Stage(this.light);
    const s = new Sketch();
    for (const [x, z, r] of [[-0.3, 0.12, 0.13], [0.28, 0.14, 0.12], [-0.12, 0.26, 0.11], [0.12, 0.28, 0.1], [-0.44, -0.02, 0.09], [0.43, 0, 0.1], [0, -0.16, 0.16], [0.24, -0.12, 0.12], [-0.24, -0.12, 0.13]])
      s.solid([x, 0, z], [[0, r * 1.15], [r * 0.7, r * 0.85], [r * 1.3, 0]], 6, ['#b9b3d6', '#ece8f7', '#ffffff'], { ink: this.light ? '' : '#1d1626', edge: 0.014, spin: x * 7 });
    stage.add(s, undefined, 1);
    this.rig.root.add(stage.root);
    return stage;
  }

  private prepare(): Stage {
    const stage = new Stage(this.light);
    stage.root.scale.copy(this.home[0].scale);
    this.rig.root.add(stage.root);
    this.show = this.gesture.build?.(stage, this.rig);
    // The howl: a broken ring behind the figure
    const ring = new Sketch();
    for (let i = 0; i < 6; i++) {
      const from = (i / 6) * Math.PI * 2 + 0.12;
      ring.arc([0, 0, 0], 0.8, 0.88, from, from + 0.8, 5, RIFT, [0.2, 1], false).arc([0, 0, 0], 0.88, 1.02, from, from + 0.8, 5, RIFT, [1, 0], false);
    }
    this.wave = stage.add(ring, undefined, 0);
    this.wave.position.set(0, 0.95, -0.4);
    return stage;
  }

  dispose(): void {
    this.rest();
    this.stage?.dispose();
    this.fume?.dispose();
    this.salt?.dispose();
  }
}
