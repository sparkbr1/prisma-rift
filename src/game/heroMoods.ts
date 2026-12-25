import * as THREE from 'three';
import { rockCradle, setFace, type AnimatedRig } from './models3d';
import type { ComingHero } from './creatureMeshes';
import { Stage, Sketch, beat, rear, rise, star } from './skillMoves';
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
const ROBED = new Set<CreatureVisualId | ComingHero>(['tsukimi', 'lumina', 'noctis', 'boia']);
const ROBE_DROP = 0.2;
/** How far a four-legged hero comes down to lie on its belly */
const BELLY_DROP = 0.29;
/** Heavier ones, whose belly is already close to the floor */
const LOW_BELLY: Readonly<Record<string, number>> = { malho: 0.15, vulco: 0.17, forno: 0.16 };
/** A mantle sewn to its hood turns less than a wing before the seam shows */
const CLOTH = 0.3;
/** Where the dizzy stars go round, for heads whose antlers reach much higher than the skull */
const STARS_AT: Partial<Record<CreatureVisualId | ComingHero, number>> = { kirion: 1.24, nerissa: 1.34, noctis: 1.3, mochi: 1.12, rokuro: 1.32, kaze: 1.42, salamira: 1.6, kuro: 1.5, pinguito: 1.6, folhito: 1.62, nimbus: 1.25, zizi: 1.45, lila: 1.42, bule: 1.6, alba: 1.58, giro: 1.5, nalu: 1.5, vico: 1.5, tuca: 1.5, fito: 1.5, boia: 1.45, malho: 1.5, vulco: 1.5, solon: 1.55, forno: 1.42, caldo: 1.62, leque: 1.55, pino: 1.5, soneca: 1.46, garoa: 1.62 };

/** What a sitting hero has in the right flipper would go through the floor: that arm opens this much and is not bent with the legs */
const ARM_ASIDE: Partial<Record<CreatureVisualId | ComingHero, number>> = { pinguito: 0.95 };

/** `k` runs from 0 to 1, `n` is how big: 1, or less beside a freed boss */
type Cheer = (rig: AnimatedRig, k: number, n: number) => void;

const hop = (k: number, from: number, to: number): number => (k > from && k < to ? Math.sin(((k - from) / (to - from)) * Math.PI) : 0);
const open = (rig: AnimatedRig, by: number): void => {
  if (!rig.leftWing || !rig.rightWing) return;
  if (rig.drape) by *= CLOTH;
  rig.leftWing.rotation.y += by;
  rig.rightWing.rotation.y -= by;
};
/** Both arms up by `up` radians, for the figures whose arms move; hands that share one thing tilt it much less */
export const arms = (rig: AnimatedRig, up: number): void => rig.arms?.forEach((arm, i, all) => (arm.rotation.z += all.length === 1 ? up * 0.35 : (i === 0 ? -1 : 1) * up));
const ears = (rig: AnimatedRig, back: number): void => rig.ears?.forEach((ear) => (ear.rotation.x -= back));
const nod = (rig: AnimatedRig, down: number): void => {
  if (rig.head) rig.head.rotation.x += down;
};

const CHEERS: Record<CreatureVisualId | ComingHero, Cheer> = {
  // Ties a bow with herself: the spool races, both antennas wave, and she bounces twice on her one foot
  lila(rig, k, n) {
    const glad = beat(k, 0, 0.12, 0.84, 1);
    const jump = hop(k, 0.12, 0.42) + hop(k, 0.46, 0.76);
    if (rig.hands) rig.hands[0].rotation.y += rise(k, 0.04, 0.9) * Math.PI * 4;
    rig.body.position.y += jump * 0.17 * n;
    rig.body.scale.y *= 1 + (0.08 * jump - 0.08 * hop(k, 0.38, 0.5)) * n;
    rig.body.rotation.z += Math.sin(k * Math.PI * 4) * 0.1 * glad * n;
    rig.ears?.forEach((ear, i) => (ear.rotation.z += (i ? -1 : 1) * Math.sin(k * 26) * 0.35 * glad));
    nod(rig, -0.16 * glad);
  },
  // Three hops, each higher, wings going, and the kettle rocks with the last one
  bule(rig, k, n) {
    const jump = hop(k, 0.02, 0.24) * 0.6 + hop(k, 0.26, 0.5) * 0.8 + hop(k, 0.52, 0.84);
    if (rig.hands) {
      rig.hands[0].position.y += jump * 0.24 * n;
      rig.hands[0].rotation.y += Math.sin(k * Math.PI * 4) * 0.35 * beat(k, 0, 0.1, 0.8, 1);
    }
    rig.body.rotation.z += Math.sin(k * Math.PI * 6) * 0.07 * beat(k, 0.04, 0.2, 0.8, 1) * n;
    open(rig, 0.55 * jump);
    nod(rig, -0.18 * jump);
  },
  // Breaches: up with the nose high, one slow turn in the air, and a slap of the tail as she comes down
  alba(rig, k, n) {
    const leap = hop(k, 0.1, 0.72);
    rig.body.position.y += leap * 0.42 * n;
    rig.body.rotation.x -= Math.sin(rise(k, 0.08, 0.74) * Math.PI * 2) * 0.36 * n;
    rig.body.rotation.y += rise(k, 0.14, 0.7) * Math.PI * 2;
    arms(rig, 0.7 * leap + 0.2 * Math.sin(k * 30) * beat(k, 0.7, 0.8, 0.9, 1));
    rig.tails?.forEach((tail) => (tail.rotation.x += 0.45 * leap - 0.6 * hop(k, 0.72, 0.92)));
  },
  // Lifts the pinwheel as high as he can, lets it race, and jumps to feel the wind
  giro(rig, k, n) {
    const up = beat(k, 0, 0.16, 0.8, 1);
    const jump = hop(k, 0.2, 0.48) + hop(k, 0.5, 0.78);
    rig.body.position.y += jump * 0.22 * n;
    rig.body.rotation.y += Math.sin(k * Math.PI * 4) * 0.2 * up;
    rig.arms?.forEach((arm, i) => (arm.rotation.z += (i ? 0.35 : -1.1) * up));
    if (rig.halo) rig.halo.rotation.z -= rise(k, 0.02, 0.98) * Math.PI * 10;
    ears(rig, 0.3 * jump);
    nod(rig, -0.2 * up);
  },
  // Tosses the shell up, balances it spinning on her head, and claps both flippers on the floor
  nalu(rig, k, n) {
    const up = beat(k, 0.06, 0.24, 0.8, 0.96);
    const clap = Math.abs(Math.sin(k * Math.PI * 7)) * beat(k, 0.2, 0.3, 0.78, 0.9);
    const [shell] = rig.hands ?? [];
    if (shell) {
      shell.position.y += (1.36 + 0.14 * hop(k, 0.06, 0.4)) * up;
      shell.position.z -= 0.42 * up;
      shell.rotation.y += rise(k, 0.08, 0.92) * Math.PI * 6;
    }
    nod(rig, -0.16 * up);
    rig.body.position.y += hop(k, 0.02, 0.16) * 0.1 * n;
    rig.body.rotation.z += Math.sin(k * Math.PI * 4) * 0.05 * up * n;
    rig.arms?.forEach((arm, i) => (arm.rotation.z += (i ? 1 : -1) * 0.5 * clap));
    rig.tails?.forEach((tail) => (tail.rotation.y += Math.sin(k * 26) * 0.3 * up));
  },
  // Tosses the boomerang up spinning, loops the loop under it, and catches it on the way down
  vico(rig, k, n) {
    const glad = beat(k, 0, 0.12, 0.86, 1);
    const loop = rise(k, 0.2, 0.62);
    const [toy] = rig.hands ?? [];
    if (toy) {
      const up = hop(k, 0.06, 0.8);
      toy.position.y += up * 1.15 * n;
      toy.position.z += up * 0.1;
      toy.rotation.z += rise(k, 0.06, 0.8) * Math.PI * 8;
    }
    rig.body.position.y += (hop(k, 0.16, 0.7) * 0.3 + hop(k, 0.76, 0.96) * 0.12) * n;
    rig.body.rotation.y += loop * Math.PI * 2;
    rig.body.rotation.z += Math.sin(k * Math.PI * 4) * 0.12 * glad * n;
    open(rig, (0.2 + Math.sin(k * 54) * 0.35) * glad);
    ears(rig, 0.2 * glad);
    nod(rig, -0.18 * glad);
  },
  // Beats time with one foot and then the other, flapping the free wing, and ends with a whirl
  tuca(rig, k, n) {
    const glad = beat(k, 0, 0.1, 0.86, 1);
    const step = Math.sin(k * Math.PI * 8);
    const jump = hop(k, 0.56, 0.84);
    rig.body.rotation.z += step * 0.13 * glad * (1 - jump) * n;
    rig.body.position.y += (Math.abs(step) * 0.05 * glad + jump * 0.3) * n;
    rig.body.rotation.y += rise(k, 0.54, 0.86) * Math.PI * 2;
    rig.arms?.forEach((arm, i) => (arm.rotation.z += i ? 0.35 * glad : -(1.1 + Math.sin(k * 40) * 0.4) * glad));
    rig.ears?.forEach((ear) => (ear.rotation.z += Math.sin(k * 24) * 0.16 * glad));
    rig.tails?.forEach((tail) => (tail.rotation.x -= 0.35 * glad));
    nod(rig, -0.14 * glad);
  },
  // The magnet finds something up there and jumps out of his paws: he leaps after it, it drops back, and he bounces with both ears
  fito(rig, k, n) {
    const lift = beat(k, 0.08, 0.3, 0.46, 0.6);
    const land = hop(k, 0.62, 0.8) + hop(k, 0.8, 0.94) * 0.5;
    const glad = beat(k, 0, 0.1, 0.88, 1);
    const [toy] = rig.hands ?? [];
    if (toy) {
      toy.position.y += 1.12 * lift;
      toy.position.z -= 0.12 * lift;
      toy.rotation.z += Math.sin(k * 60) * 0.14 * lift;
    }
    if (rig.arms?.[0]) rig.arms[0].rotation.x -= 0.75 * lift + 0.3 * land;
    rig.body.position.y += (lift * 0.42 + land * 0.2) * n;
    rig.body.rotation.z += Math.sin(k * 26) * 0.14 * lift * n;
    rig.body.scale.y *= 1 + (0.08 * lift - 0.12 * hop(k, 0.56, 0.68)) * n;
    ears(rig, -0.25 * lift + 0.4 * land);
    rig.tails?.forEach((tail) => (tail.rotation.z += Math.sin(k * 34) * 0.3 * glad));
    nod(rig, -0.16 * glad);
  },
  // Turns the lifebelt round his waist like a hoop, faster and faster, with both flippers out of the way
  boia(rig, k, n) {
    const glad = beat(k, 0, 0.14, 0.84, 1);
    const swing = k * Math.PI * 8;
    const [belt] = rig.hands ?? [];
    if (belt) {
      belt.rotation.y += rise(k, 0.02, 0.98) * Math.PI * 6;
      belt.rotation.x += Math.cos(swing) * 0.14 * glad;
      belt.rotation.z += Math.sin(swing) * 0.14 * glad;
      belt.position.y += (0.1 + Math.sin(k * Math.PI * 3) * 0.05) * glad;
    }
    rig.body.position.x += Math.sin(swing) * 0.05 * glad * n;
    rig.body.rotation.z += Math.cos(swing) * 0.05 * glad * n;
    rig.arms?.forEach((arm, i) => (arm.rotation.z += (i ? 1 : -1) * (1.25 + Math.sin(k * 30) * 0.2) * glad));
    nod(rig, -0.12 * glad);
  },
  // Beats a smith's rhythm with his front hooves, the anvil ringing along on his back, then tosses it, spins it once and catches it
  malho(rig, k, n) {
    let tap = 0;
    for (const [from, to] of [[0.02, 0.12], [0.13, 0.23], [0.24, 0.42]] as const) tap += hop(k, from, to);
    const lift = hop(k, 0.48, 0.84);
    const caught = hop(k, 0.82, 0.94);
    const [anvil] = rig.hands ?? [];
    if (anvil) {
      anvil.position.y += 0.09 * tap + 0.95 * lift - 0.03 * caught;
      anvil.rotation.y += rise(k, 0.5, 0.82) * Math.PI * 2;
      anvil.rotation.z += Math.sin(k * 44) * 0.06 * tap;
    }
    rig.legs?.forEach((leg, i) => {
      if (i < 2) leg.rotation.x -= (k < 0.13 ? (i ? 0 : 1) : k < 0.24 ? (i ? 1 : 0) : 1) * 0.6 * tap * n;
      leg.rotation.z += (i % 2 ? 1 : -1) * 0.14 * caught;
    });
    rig.body.position.y += 0.05 * tap * n;
    rig.body.rotation.z += (k < 0.13 ? -0.05 : k < 0.24 ? 0.05 : 0) * tap * n;
    rig.body.scale.y *= 1 - (0.12 * caught + 0.06 * hop(k, 0.42, 0.52)) * n;
    rig.tails?.forEach((tail) => (tail.rotation.z += Math.sin(k * 40) * 0.28 * beat(k, 0, 0.1, 0.9, 1)));
    ears(rig, -0.3 * lift + 0.4 * caught);
    nod(rig, -0.2 * lift + 0.1 * tap);
  },
  // Rocks from foot to foot, then sits back on his haunches and trumpets, the flame on his brow standing tall
  vulco(rig, k, n) {
    const sway = Math.sin(rise(k, 0.02, 0.42) * Math.PI * 4);
    const call = beat(k, 0.46, 0.58, 0.84, 1);
    const [flame, trunk] = rig.hands ?? [];
    rig.body.rotation.z += sway * 0.09 * n;
    rig.body.position.y += Math.abs(sway) * 0.05 * n;
    rig.body.rotation.x -= 0.09 * call * n;
    rig.legs?.forEach((leg, i) => {
      if (i < 2) leg.rotation.x -= Math.max(0, i ? -sway : sway) * 0.45 * n;
      leg.rotation.z -= sway * 0.09 * n;
    });
    rig.ears?.forEach((ear, i) => (ear.rotation.y += (i ? 1 : -1) * (Math.abs(sway) * 0.3 - (0.42 + Math.sin(k * 44) * 0.14) * call)));
    if (flame) flame.scale.set(1 + 0.2 * call, 1 + 0.1 * Math.abs(sway) + (0.5 + Math.sin(k * 50) * 0.06) * call, 1 + 0.2 * call);
    if (trunk) {
      trunk.rotation.z += sway * 0.16 + Math.sin(k * 50) * 0.07 * call;
      trunk.rotation.x -= 0.24 * call;
    }
    nod(rig, -0.2 * call);
  },
  // Spins the pointer of his dial, watches it come to rest, and salutes the hour with it held high and the tail unrolled
  solon(rig, k, n) {
    const look = beat(k, 0.02, 0.14, 0.4, 0.5);
    const high = beat(k, 0.48, 0.6, 0.86, 1);
    const spring = hop(k, 0.48, 0.72);
    const [right, left] = rig.arms ?? [];
    const [hand] = rig.hands ?? [];
    if (hand) hand.rotation.z -= rise(k, 0.08, 0.44) * Math.PI * 6;
    if (left) {
      left.rotation.x -= 0.75 * look + 0.5 * high;
      left.rotation.z += 1.5 * high;
    }
    if (right) right.rotation.z -= 0.5 * high;
    if (rig.head) {
      rig.head.rotation.y += 0.42 * look;
      rig.head.rotation.x += 0.16 * look - 0.16 * high;
    }
    rig.body.position.y += 0.26 * spring * n;
    rig.body.rotation.z -= 0.07 * high * n;
    rig.body.scale.y *= 1 - 0.1 * hop(k, 0.42, 0.52) * n;
    rig.tails?.forEach((tail) => (tail.rotation.z += 0.26 * high + Math.sin(k * 26) * 0.07 * look));
  },
  // Waves good morning with the mitt, then a round little hop that sets his ears flapping
  forno(rig, k, n) {
    const wave = beat(k, 0, 0.12, 0.5, 0.6);
    const jump = hop(k, 0.58, 0.84);
    const land = hop(k, 0.83, 0.96);
    const paw = rig.legs?.[1];
    if (paw) {
      paw.rotation.x -= 1.45 * wave;
      paw.rotation.z += (0.45 + Math.sin(k * 42) * 0.32) * wave;
    }
    rig.hands?.[0]?.scale.multiplyScalar(1 + 0.2 * wave);
    rig.body.rotation.x -= 0.1 * wave * n;
    rig.body.rotation.z += (0.08 * wave + Math.sin(k * 42) * 0.03 * wave) * n;
    rig.body.position.y += 0.2 * jump * n;
    rig.body.scale.y *= 1 + (0.06 * jump - 0.12 * land) * n;
    rig.legs?.forEach((leg, i) => (leg.rotation.x += (i < 2 ? -0.5 : 0.5) * jump * n));
    rig.ears?.forEach((ear, i) => (ear.rotation.z += (i ? -1 : 1) * (Math.sin(k * 42) * 0.16 * wave - 0.5 * jump + 0.3 * land)));
    rig.tails?.forEach((tail) => (tail.rotation.z += Math.sin(k * 46) * 0.5 * beat(k, 0, 0.1, 0.9, 1)));
    nod(rig, -0.12 * wave - 0.2 * jump + 0.1 * land);
  },
  // Both wings wide open, a proud wobble on his feet, and the ladle beats time over his head
  caldo(rig, k, n) {
    const glad = beat(k, 0, 0.14, 0.82, 1);
    const jump = hop(k, 0.16, 0.4) + hop(k, 0.44, 0.7);
    rig.arms?.forEach((arm, i) => (arm.rotation.z += (i ? 1 : -1) * (1.15 + Math.sin(k * 36) * 0.16) * glad));
    if (rig.hands?.[0]) rig.hands[0].rotation.z += (-0.9 + Math.sin(k * 36) * 0.3) * glad;
    rig.body.position.y += jump * 0.15 * n;
    rig.body.scale.y *= 1 + (0.06 * jump - 0.09 * (hop(k, 0.38, 0.48) + hop(k, 0.68, 0.8))) * n;
    rig.body.rotation.z += Math.sin(k * Math.PI * 4) * 0.1 * glad * n;
    ears(rig, -0.3 * jump);
    rig.tails?.forEach((tail) => (tail.rotation.y += Math.sin(k * 40) * 0.4 * glad));
    nod(rig, -0.22 * glad);
  },
  // A bow to his public, then he springs up with the fan wide open and both antennas standing
  leque(rig, k, n) {
    const bow = beat(k, 0.02, 0.14, 0.2, 0.34);
    const proud = beat(k, 0.32, 0.46, 0.84, 1);
    const jump = hop(k, 0.32, 0.6);
    const [fan] = rig.hands ?? [];
    if (fan) {
      fan.scale.x *= 1 - 0.75 * bow + (0.4 + Math.sin(k * 44) * 0.12) * proud;
      fan.scale.y *= 1 + 0.4 * proud;
      fan.rotation.z += (Math.sin(k * 44) * 0.14 - 0.75) * proud;
    }
    if (rig.arms?.[1]) rig.arms[1].rotation.z += 0.45 * proud;
    if (rig.arms?.[0]) rig.arms[0].rotation.z -= 0.6 * proud - 0.1 * bow;
    rig.body.rotation.x += 0.3 * bow * n;
    rig.body.position.y += 0.2 * jump * n;
    rig.body.scale.y *= 1 + (0.06 * jump - 0.1 * hop(k, 0.58, 0.72)) * n;
    rig.ears?.forEach((ear, i) => (ear.rotation.z += (i ? -1 : 1) * (0.3 * bow - (0.28 + Math.sin(k * 30) * 0.1) * proud)));
    rig.tails?.forEach((shell, i) => (shell.rotation.z += (i ? 1 : -1) * (0.45 * jump + Math.abs(Math.sin(k * 30)) * 0.15 * proud)));
    nod(rig, 0.3 * bow - 0.16 * proud);
  },
  // Three slaps of the tail, the battery held up like a trophy, and a last look at the pole just in case
  pino(rig, k, n) {
    const glad = beat(k, 0.02, 0.14, 0.72, 0.84);
    const slap = Math.abs(Math.sin(k * Math.PI * 6)) * beat(k, 0.04, 0.1, 0.62, 0.72);
    const jump = hop(k, 0.14, 0.36) + hop(k, 0.42, 0.64);
    rig.tails?.forEach((tail) => (tail.rotation.x += 0.55 * slap));
    rig.arms?.forEach((arm) => (arm.rotation.x -= 0.62 * glad));
    if (rig.hands?.[0]) rig.hands[0].rotation.z += Math.sin(k * 34) * 0.1 * glad;
    rig.body.position.y += 0.16 * jump * n;
    rig.body.scale.y *= 1 + (0.06 * jump - 0.1 * (hop(k, 0.34, 0.44) + hop(k, 0.62, 0.74))) * n;
    ears(rig, -0.25 * jump);
    nod(rig, -0.14 * glad + 0.3 * beat(k, 0.8, 0.86, 0.93, 1));
  },
  // She floats up in a slow twirl, tosses the moon a little and catches it, blocks swinging together
  soneca(rig, k, n) {
    const glad = beat(k, 0, 0.16, 0.8, 1);
    const toss = hop(k, 0.2, 0.44) + hop(k, 0.48, 0.72);
    rig.body.position.y += 0.2 * glad * n;
    rig.body.rotation.z += Math.sin(k * Math.PI * 4) * 0.13 * glad * n;
    if (rig.head) rig.head.scale.y *= 1 + 0.07 * Math.sin(k * 30) * glad;
    const [moon] = rig.hands ?? [];
    if (moon) {
      moon.position.y += 0.24 * toss;
      moon.rotation.z += 0.9 * toss;
    }
    rig.arms?.forEach((arm, i) => (arm.rotation.z += (i ? 1 : -1) * (0.5 + Math.sin(k * 32) * 0.2) * glad));
    rig.tails?.forEach((fringe) => (fringe.rotation.x += Math.sin(k * 24) * 0.2 * glad));
  },
  // Dancing in the rain: hops on the one foot, the umbrella spins and the free wing keeps the beat
  garoa(rig, k, n) {
    const glad = beat(k, 0, 0.14, 0.82, 1);
    const jump = hop(k, 0.12, 0.34) + hop(k, 0.38, 0.6) + hop(k, 0.64, 0.84);
    const [umbrella] = rig.hands ?? [];
    if (umbrella) {
      umbrella.rotation.y += rise(k, 0.06, 0.9) * Math.PI * 4;
      umbrella.position.y += 0.08 * glad;
    }
    if (rig.arms?.[0]) rig.arms[0].rotation.z -= (0.95 + Math.sin(k * 36) * 0.3) * glad;
    rig.tails?.forEach((leg) => (leg.rotation.x -= 0.5 * jump));
    rig.body.position.y += 0.15 * jump * n;
    rig.body.scale.y *= 1 + 0.05 * jump * n;
    rig.body.rotation.z += Math.sin(k * Math.PI * 4) * 0.08 * glad * n;
    nod(rig, -0.16 * glad);
  },
  // Still asleep: the moon rocks wide twice, the dream swells with it and floats off as she smiles
  mochi(rig, k, n) {
    const glad = beat(k, 0, 0.14, 0.8, 1);
    rockCradle(rig, Math.sin(k * Math.PI * 4) * 0.34 * glad * n);
    rig.body.position.y += (hop(k, 0.12, 0.42) + hop(k, 0.5, 0.82)) * 0.13 * n;
    rig.bubble?.scale.multiplyScalar(1 + 0.9 * beat(k, 0.05, 0.6, 0.86, 1));
    rig.tails?.forEach((tail) => (tail.rotation.z += Math.sin(k * Math.PI * 4 - 0.9) * 0.5 * glad));
    ears(rig, -0.3 * glad);
    nod(rig, -0.12 * glad);
  },
  // A short bow to whoever fought him, turned aside so the horn never hides his face, then both fists up with a stamp
  rokuro(rig, k, n) {
    const bow = beat(k, 0.02, 0.16, 0.28, 0.42);
    const proud = beat(k, 0.4, 0.56, 0.86, 1);
    rig.body.rotation.y += bow * 0.75 * n;
    rig.body.rotation.x += (bow * 0.3 - proud * 0.12) * n;
    rig.body.position.y += hop(k, 0.38, 0.62) * 0.24 * n;
    rig.body.scale.y *= 1 - (hop(k, 0.34, 0.42) + hop(k, 0.6, 0.74)) * 0.09 * n;
    arms(rig, proud * 1.15 - bow * 0.06);
    nod(rig, -0.16 * proud);
  },
  // Lifts the potion like a toast, swaying from side to side with her tail
  salamira(rig, k, n) {
    const toast = beat(k, 0.06, 0.24, 0.82, 1);
    rig.body.rotation.z += Math.sin(k * Math.PI * 4) * 0.09 * toast * n;
    rig.body.position.y += (hop(k, 0.08, 0.34) + hop(k, 0.5, 0.76)) * 0.2 * n;
    rig.arms?.forEach((arm) => (arm.rotation.x -= 0.5 * toast));
    rig.tails?.forEach((tail) => (tail.rotation.z += Math.sin(k * Math.PI * 4 - 0.8) * 0.2 * toast));
    nod(rig, -0.1 * toast);
  },
  // A festival dance: side to side, one paw up and then the other, a full turn, and both paws up
  kuro(rig, k, n) {
    const glad = beat(k, 0.03, 0.14, 0.88, 1);
    const step = Math.sin(k * Math.PI * 5) * (1 - rise(k, 0.52, 0.6));
    const proud = rise(k, 0.66, 0.76) * glad;
    rig.body.rotation.z += step * 0.11 * glad * n;
    rig.body.rotation.y += rise(k, 0.5, 0.74) * Math.PI * 2;
    rig.body.position.y += (Math.abs(step) * 0.13 * glad + hop(k, 0.5, 0.76) * 0.3) * n;
    rig.arms?.forEach((arm, i) => (arm.rotation.z += (i ? 1 : -1) * (glad * 0.25 + Math.max(0, i ? step : -step) * 1.1 + proud * 1.05)));
    // The lantern swings outwards only, away from his face
    rig.tails?.forEach((tail) => (tail.rotation.z -= (0.14 + step * 0.08) * glad));
    if (rig.pendant) rig.pendant.rotation.z += step * 0.22 * glad + hop(k, 0.5, 0.8) * 0.5;
    ears(rig, -0.2 * glad);
    nod(rig, -0.12 * proud);
  },
  // Two fast turns with the flippers in, a stop with the right one held high, and a bow to a public that is not there
  pinguito(rig, k, n) {
    const glad = beat(k, 0.03, 0.1, 0.9, 1);
    const whirl = beat(k, 0.06, 0.16, 0.44, 0.54);
    const high = beat(k, 0.5, 0.58, 0.68, 0.76);
    const bow = beat(k, 0.7, 0.78, 0.86, 0.97);
    rig.body.rotation.y += rise(k, 0.06, 0.54) * Math.PI * 4;
    rig.body.rotation.z += Math.sin(k * Math.PI * 7) * 0.05 * whirl * n;
    rig.body.position.y += (whirl * 0.05 + hop(k, 0.48, 0.64) * 0.24) * n;
    rig.body.rotation.x += bow * 0.2;
    rig.arms?.forEach((arm, i) => (arm.rotation.z += i ? glad * 0.35 + high * 0.8 + bow * 0.5 : -glad * 0.3 - high * 1.35));
    // Never so high that the ice comes in front of the face
    if (rig.arms) rig.arms[0].rotation.z = Math.max(-1.25, rig.arms[0].rotation.z);
    nod(rig, 0.18 * bow - 0.14 * high);
  },
  // A belly dance with one fist up, then he dozes off on his feet, wakes with a jump and pretends nothing happened
  folhito(rig, k, n) {
    const dance = beat(k, 0.03, 0.1, 0.4, 0.48);
    const doze = beat(k, 0.46, 0.6, 0.69, 0.72);
    const awake = beat(k, 0.71, 0.76, 0.92, 1);
    const sway = Math.sin(k * Math.PI * 12);
    rig.body.rotation.z += sway * 0.1 * dance * n + 0.11 * doze;
    rig.body.position.y += (Math.abs(sway) * 0.07 * dance + hop(k, 0.7, 0.84) * 0.24) * n;
    rig.body.scale.y *= 1 - 0.05 * doze;
    rig.arms?.forEach((arm, i) => (arm.rotation.z += i ? -0.16 * (dance + awake) : -1.15 * dance - 0.1 * doze - 1.4 * awake));
    rig.tails?.forEach((tail) => (tail.rotation.z -= sway * 0.16 * dance));
    ears(rig, 0.6 * doze - 0.25 * awake);
    nod(rig, 0.34 * doze - 0.1 * awake);
  },
  // One, two, three jumps, each higher, as if over a fence; then she nods off for a moment and shakes awake
  nimbus(rig, k, n) {
    const jumps = [[0.04, 0.2, 0.7], [0.21, 0.38, 0.9], [0.39, 0.6, 1.25]] as const;
    let air = 0;
    for (const [from, to, high] of jumps) air += hop(k, from, to) * high;
    rig.body.position.y += air * 0.25 * n;
    rig.body.rotation.x += air ? Math.cos(((k * 6) % 1) * Math.PI) * 0.06 : 0;
    rig.body.rotation.y += rise(k, 0.4, 0.59) * Math.PI * 2;
    rig.legs?.forEach((leg, i) => (leg.rotation.x += (i < 2 ? -0.55 : 0.55) * Math.min(1, air)));
    const doze = beat(k, 0.62, 0.74, 0.8, 0.84);
    const shake = beat(k, 0.82, 0.86, 0.92, 0.99);
    nod(rig, 0.36 * doze);
    rig.body.rotation.z += Math.sin(k * 120) * 0.07 * shake * n;
    ears(rig, 0.7 * doze - 0.4 * Math.min(1, air));
    rig.tails?.forEach((bell) => (bell.rotation.z += Math.sin(k * 70) * (0.35 * Math.min(1, air) + 0.45 * shake)));
  },
  // Swings the lantern to one side and the other as if waving, then loops the loop in the air and lands with it held out
  zizi(rig, k, n) {
    const wave = Math.sin(rise(k, 0.04, 0.44) * Math.PI * 4);
    const loop = hop(k, 0.46, 0.8);
    rig.arms?.forEach((arm) => {
      arm.rotation.z += wave * 0.55;
      arm.rotation.x -= 0.35 * beat(k, 0.02, 0.1, 0.4, 0.5) + 0.6 * loop + 0.75 * beat(k, 0.8, 0.86, 0.94, 1);
    });
    rig.body.rotation.z -= wave * 0.13 * n;
    rig.body.position.y += (Math.abs(wave) * 0.07 + loop * 0.42) * n;
    rig.body.rotation.y += rise(k, 0.48, 0.79) * Math.PI * 2;
    rig.body.rotation.x += 0.2 * loop * n;
    ears(rig, 0.3 * loop - 0.25 * hop(k, 0.8, 0.98));
    nod(rig, -0.12 * loop);
    open(rig, (0.2 + Math.sin(k * 130) * 0.28) * beat(k, 0.02, 0.08, 0.8, 0.95));
  },
  // Springs up in a full turn with the scarf flying, and lands with one arm raised
  kaze(rig, k, n) {
    const air = hop(k, 0.06, 0.6);
    const salute = beat(k, 0.54, 0.68, 0.88, 1);
    rig.body.rotation.y += rise(k, 0.1, 0.58) * Math.PI * 2;
    rig.body.position.y += air * 0.44 * n;
    rig.body.scale.y *= 1 - (hop(k, 0, 0.12) + hop(k, 0.58, 0.7)) * 0.09 * n;
    rig.tails?.forEach((tail, i) => (tail.rotation.z += (i ? -0.25 : 0.35) * air));
    open(rig, 1.4 * air);
    arms(rig, 0.8 * air);
    const right = rig.arms?.[1];
    if (right) right.rotation.z += salute * 2.2;
    nod(rig, -0.12 * salute);
  },
  // Rears up twice against the sky, the second time higher, and lands proud
  kirion(rig, k, n) {
    const up = hop(k, 0.04, 0.4) * 0.6 + hop(k, 0.42, 0.92);
    rear(rig, up * 0.5 * n);
    // The front hooves paddle in the air
    rig.legs?.forEach((leg, i) => i < 2 && (leg.rotation.x += Math.sin(k * 26 + i * Math.PI) * 0.35 * up));
    rig.body.scale.y *= 1 - (hop(k, 0.36, 0.48) + hop(k, 0.88, 1)) * 0.08 * n;
    rig.tails?.forEach((tail) => (tail.rotation.x += up * 0.3));
    nod(rig, -0.12 * up);
  },
  // A pirouette with the arms over her head, then a deep curtsy with the mantle open
  nerissa(rig, k, n) {
    const spin = beat(k, 0.02, 0.16, 0.46, 0.6);
    const bow = beat(k, 0.56, 0.72, 0.84, 1);
    rig.body.rotation.y += rise(k, 0.04, 0.58) * Math.PI * 2;
    rig.body.position.y += spin * 0.2 * n;
    rig.body.scale.y *= 1 + (0.04 * spin - 0.1 * bow) * n;
    rig.body.rotation.x += bow * 0.16 * n;
    arms(rig, spin * 1.7 + bow * 0.45);
    open(rig, 0.5 * bow - 0.4 * spin);
    rig.tails?.forEach((tail) => (tail.rotation.y += spin * 0.6));
    nod(rig, bow * 0.12 - spin * 0.1);
  },
  // Lifts the spyglass to the sky, finds his star, and thanks it with a small bow
  noctis(rig, k, n) {
    const look = beat(k, 0.04, 0.24, 0.5, 0.64);
    const bow = beat(k, 0.6, 0.74, 0.84, 1);
    rig.body.rotation.y += look * 0.42 * n;
    rig.body.rotation.x += (bow * 0.24 - look * 0.12) * n;
    rig.body.position.y += (hop(k, 0.02, 0.3) * 0.16 + look * 0.05) * n;
    rig.body.scale.y *= 1 - hop(k, 0.24, 0.36) * 0.06 * n;
    arms(rig, look * 1.5 - bow * 0.5);
    open(rig, 1.1 * look - 0.5 * bow);
    if (rig.head) rig.head.rotation.z += look * 0.16;
    nod(rig, bow * 0.14 - look * 0.16);
  },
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
function bendLegs({ body, leftWing, rightWing, head, halo, orbiters, tails = [], ears: tips = [] }: AnimatedRig, size: number, aside?: THREE.Object3D): Seat {
  const apart = new Set<THREE.Object3D | undefined>([leftWing, rightWing, head, halo, orbiters, aside, ...tails, ...tips]);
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
  private readonly id: CreatureVisualId | ComingHero;
  private readonly rig: AnimatedRig;
  private tired = 0;
  private sat = 0;
  private seat: Seat | null = null;
  private clock = 0;
  private stars: { stage: Stage; mesh: THREE.Mesh; light: boolean } | null = null;
  /** At rest, in the space of the figure */
  private readonly headTop: number;

  constructor(id: CreatureVisualId | ComingHero, rig: AnimatedRig) {
    this.id = id;
    this.rig = rig;
    // The skull alone: ears and halos would lift the stars too far
    const skull = new THREE.Box3();
    for (const piece of rig.head?.children ?? []) if (piece instanceof THREE.Mesh) skull.expandByObject(piece);
    this.headTop = STARS_AT[id] ?? (skull.isEmpty() ? 1.4 : (skull.max.y - rig.root.position.y) / rig.root.scale.y);
    const moving = [rig.body, rig.head, rig.leftWing, rig.rightWing, rig.halo, ...(rig.tails ?? []), ...(rig.ears ?? []), ...(rig.legs ?? []), ...(rig.arms ?? []), ...(rig.hands ?? []), rig.bubble];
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
    if (k > 0 && k < 1) CHEERS[this.id]?.(this.rig, k, state.besideBoss ? BESIDE_BOSS : 1);
  }

  /** Shoulders down, sagging to one side and short of breath, still standing. The face stays up, or its tired eyes would be lost. */
  private slump(much: number, still: boolean): void {
    const { rig } = this;
    const breath = still ? 0 : Math.sin(this.clock * 6.5);
    if (rig.bubble) {
      // In her cradle there is nothing to lean on: the moon tips, the head sinks and the dream comes out small and short
      rockCradle(rig, 0.16 * much);
      rig.bubble.scale.multiplyScalar(1 - (0.5 - 0.14 * breath) * much);
      if (rig.head) rig.head.position.y -= (0.03 - 0.012 * breath) * much;
      nod(rig, 0.08 * much);
      ears(rig, 0.6 * much);
      return;
    }
    if (rig.gait) {
      // No knees to give way: they sag where they are, and the chick sinks into its kettle
      const [part] = rig.hands ?? [];
      rig.body.rotation.z += 0.05 * much;
      rig.body.scale.y *= 1 - (0.08 - 0.035 * breath) * much;
      if (rig.gait === 'nest') part.position.y -= (0.1 - 0.02 * breath) * much;
      if (rig.gait === 'float') rig.body.position.y -= 0.05 * much;
      nod(rig, 0.1 * much);
      ears(rig, 0.6 * much);
      arms(rig, -0.25 * much);
      open(rig, -0.35 * much);
      return;
    }
    if (rig.legs) {
      // On four legs: they give way to the sides, the back sinks and the antlers grow heavy
      rig.body.position.y -= 0.045 * much;
      rig.body.rotation.z += 0.07 * much;
      rig.body.scale.y *= 1 - (0.05 - 0.03 * breath) * much;
      rig.legs.forEach((leg, i) => {
        leg.rotation.z += (i % 2 ? 1 : -1) * 0.2 * much;
        leg.rotation.x += (i < 2 ? -0.16 : 0.12) * much;
      });
      if (rig.head) {
        rig.head.position.y -= (0.055 - 0.012 * breath) * much;
        rig.head.rotation.x += 0.03 * much;
        rig.head.rotation.z += 0.16 * much;
      }
      ears(rig, 0.6 * much);
      rig.tails?.forEach((tail) => (tail.rotation.x -= 0.4 * much));
      return;
    }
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
    arms(rig, -0.32 * much);
    open(rig, -0.35 * much);
  }

  /** Lands on the floor with a small bounce and stays there, head going round under the stars */
  private sit({ dt, still, light }: HeroState): void {
    const { rig } = this;
    const aside = ARM_ASIDE[this.id];
    this.seat ??= rig.bubble ? { pieces: [], drop: 0 } : rig.gait ? { pieces: [], drop: rig.gait === 'float' ? 0.2 : 0 } : rig.legs ? { pieces: [], drop: LOW_BELLY[this.id] ?? BELLY_DROP } : ROBED.has(this.id) ? { pieces: [], drop: ROBE_DROP } : bendLegs(rig, this.home[0].node.scale.y, aside ? rig.arms?.[0] : undefined);
    this.sat = still ? SIT_S : Math.min(SIT_S, this.sat + dt);
    const k = this.sat / SIT_S;
    const down = rise(k, 0.1, 0.6);
    const bump = hop(k, 0.6, 1);
    const spin = still ? 0.6 : this.clock * 3.1;
    // On the way down the legs go through the floor; on landing they are out in front, and nothing above the hip jumps
    if (k >= 0.6) for (const { mesh, bent } of this.seat.pieces) mesh.geometry = bent;
    rig.body.position.y += -this.seat.drop * down + 0.06 * bump;
    if (rig.bubble) {
      // The moon rolls onto its side and rocks there; the dream has burst
      const tip = (-0.42 + Math.sin(spin) * 0.06) * down;
      rockCradle(rig, tip);
      // Over its own shadow, not a roll away from it
      rig.body.position.x += tip * 0.66;
      rig.bubble.scale.setScalar(Math.max(0.001, 1 - rise(k, 0, 0.3)));
    } else rig.body.rotation.z += Math.sin(spin) * 0.05 * down;
    rig.body.scale.y *= 1 - 0.07 * bump;
    // Lying on the belly, front legs stretched ahead and hind ones out to the sides
    rig.legs?.forEach((leg, i) => {
      const side = i % 2 ? 1 : -1;
      leg.rotation.order = 'YXZ';
      leg.rotation.y += side * (i < 2 ? (this.id in LOW_BELLY ? 0.62 : 0.22) : 0.75) * down;
      leg.rotation.x -= 1.42 * down;
    });
    if (rig.gait === 'nest' && rig.hands) rig.hands[0].position.y -= 0.12 * down;
    if (rig.legs && rig.head) rig.head.position.y -= 0.06 * down;
    if (rig.head) {
      rig.head.rotation.x += (0.14 + Math.cos(spin) * 0.08) * down;
      rig.head.rotation.z += Math.sin(spin) * 0.16 * down;
    }
    ears(rig, 0.6 * down);
    arms(rig, -0.2 * down);
    if (aside && rig.arms) rig.arms[0].rotation.z -= aside * down;
    // A long tail lies along the floor instead of going through it
    // What hangs from a tail has to come down beside the figure, not over its head
    if (rig.drape && !aside && !rig.gait) rig.tails?.forEach((tail) => (tail.rotation.z += (rig.pendant ? -0.42 : 1.05) * down));
    if (rig.pendant) rig.pendant.rotation.z += 0.42 * down;
    open(rig, -0.4 * down);
    if (k < 0.6) return;
    if (!this.stars) {
      const stage = new Stage(light);
      this.stars = { stage, light, mesh: stage.add(dizzyStars(spin, light), undefined, 3) };
      rig.root.add(stage.root);
    }
    dizzyStars(spin, this.stars.light).reshape(this.stars.mesh.geometry);
    const { root } = this.stars.stage;
    root.position.set(rig.bubble ? -0.24 : 0, this.headTop - this.seat.drop + 0.04, rig.bubble ? 0.25 : 0);
    root.rotation.y = -rig.root.rotation.y;
  }

  dispose(): void {
    for (const { bent } of this.seat?.pieces ?? []) bent.dispose();
    this.stars?.stage.dispose();
    this.stars = null;
  }
}
