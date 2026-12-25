import * as THREE from 'three';
import type { ComingHero } from './creatureMeshes';
import type { AnimatedRig } from './models3d';
import { Sketch, beat, broadLeaf, cloudlet, lightning, moveInk, star } from './skillMoves';
import type { CreatureVisualId } from './types';

// What surrounds a legendary hero while it is revealed in the summon. Everything goes into `holder`, whose owner disposes
// geometries and materials; the figure stands at 0, about 1.6 tall, facing +Z.

/** `emerged` and `silhouette` run from 0 to 1; with `quiet` nothing may move by itself */
export type SummonAnim = (dt: number, total: number, emerged: number, silhouette: number, quiet: boolean) => void;
type SummonScene = (holder: THREE.Group, rig: AnimatedRig) => SummonAnim;

const put = (holder: THREE.Group, sketch: Sketch): THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> => {
  const mesh = new THREE.Mesh(sketch.geometry(), moveInk());
  holder.add(mesh);
  return mesh;
};

/** The lit floor under the hero, which opens as it steps out */
const floorRing = (holder: THREE.Group, inside: string, edge: string): ((emerged: number) => void) => {
  const ring = put(holder, new Sketch().arc([0, 0.03, 0], 0, 1.06, 0, Math.PI * 2, 40, inside, [0.85, 0.5]).arc([0, 0.03, 0], 1.06, 1.13, 0, Math.PI * 2, 40, edge, [1, 1]));
  return (emerged) => {
    ring.scale.setScalar(0.8 + emerged * 0.3);
    ring.material.opacity = 0.35 + emerged * 0.65;
  };
};

export const SUMMON_SCENES: Partial<Record<CreatureVisualId | ComingHero, SummonScene>> = {
  // A grove of lightning grows behind Kirion, one tree at a time, under a cold storm ring
  kirion(holder) {
    const TREES = [[-1.02, 1.5], [1.02, 1.5], [-0.62, 2.05], [0.62, 2.05], [0, 2.5]] as const;
    const trees = TREES.map(([x, high], i) => {
      const s = new Sketch();
      const lean = x * 0.12;
      const at = (px: number, py: number) => [(px + lean * py) * high * 0.8, py * high, 0] as const;
      const tone = { ink: '#5a2fa8', color: i % 2 ? '#ffd21f' : '#ffe680', edge: 1.7, heart: 0.42 };
      lightning(s, [at(0.02, 0.42), at(0.17, 0.56), at(0.13, 0.64), at(0.3, 0.86)], 0.04, [1, 0.25, 0], tone);
      lightning(s, [at(-0.02, 0.32), at(-0.18, 0.48), at(-0.13, 0.56), at(-0.28, 0.78)], 0.04, [1, 0.25, 0], tone);
      lightning(s, [at(0, 0), at(-0.07, 0.24), at(0.05, 0.36), at(-0.05, 0.62), at(0.04, 0.7), at(0, 1)], 0.062, [1, 0.25, 0], tone);
      const mesh = put(holder, s);
      mesh.position.set(x, 0, -0.95 - i * 0.06);
      return mesh;
    });
    const ring = put(holder, new Sketch().arc([0, 0.03, 0], 0.7, 1.1, 0, Math.PI * 2, 36, '#29e4ff', [0, 0.8]).arc([0, 0.03, 0], 1.1, 1.17, 0, Math.PI * 2, 36, '#fff3b0', [1, 1]));
    const sparkGeo = new THREE.OctahedronGeometry(0.06, 0);
    const sparkInk = [0xffd21f, 0x29e4ff].map((color) => new THREE.MeshBasicMaterial({ color }));
    const sparks = Array.from({ length: 14 }, (_, i) => {
      const mesh = new THREE.Mesh(sparkGeo, sparkInk[i % 2]);
      const spark = { mesh, a: (i / 14) * Math.PI * 2, r: 0.86 + (i % 3) * 0.2, y: 0.2 + (i % 5) * 0.4 };
      mesh.position.set(Math.cos(spark.a) * spark.r, spark.y, Math.sin(spark.a) * spark.r - 0.4);
      holder.add(mesh);
      return spark;
    });
    return (_dt, total, emerged, silhouette, quiet) => {
      trees.forEach((tree, i) => {
        // The tallest one strikes only when he steps out
        const grown = i === 4 ? Math.min(1, emerged * 3) : quiet ? 1 : beat(silhouette, i * 0.2, i * 0.2 + 0.16, 2, 3);
        tree.scale.set(1, Math.max(0.001, grown), 1);
        tree.visible = grown > 0;
        tree.material.opacity = quiet ? 0.85 : 0.82 + 0.18 * Math.sin(total * 21 + i * 1.9);
      });
      ring.scale.setScalar(0.8 + emerged * 0.3);
      ring.material.opacity = 0.35 + emerged * 0.65;
      if (quiet) return;
      for (const { mesh, a, y } of sparks) {
        mesh.position.y = y + Math.sin(total * 5 + a) * 0.16;
        mesh.rotation.z = total * 4;
      }
    };
  },

  // The deep opens behind Nerissa: light falls from the surface, a great manta glides up out of the dark, bubbles rise
  nerissa(holder) {
    const shafts = [-1.15, -0.55, 0.05, 0.62, 1.2].map((x, i) => {
      const wide = 0.15 + (i % 2) * 0.09;
      const s = new Sketch().leaf([x - wide * 0.5, 4.6, 0], [x - wide * 1.7 - 0.2, 0, 0], [x + wide * 1.7 - 0.2, 0, 0], '#8fe6ff', [0.75, 0, 0]).leaf([x - wide * 0.5, 4.6, 0], [x + wide * 1.7 - 0.2, 0, 0], [x + wide * 0.5, 4.6, 0], '#8fe6ff', [0.75, 0, 0.75]);
      const mesh = put(holder, s);
      mesh.position.z = -1.5 + i * 0.02;
      return mesh;
    });
    // Half a manta, seen from the front: [x, y of the leading edge, y of the trailing edge]. Its wings curl up at the tips.
    const WING = [[0, 0.3, -0.5], [0.18, 0.46, -0.42], [0.42, 0.34, -0.36], [0.8, 0.4, -0.2], [1.18, 0.4, 0.02], [1.5, 0.54, 0.28], [1.72, 0.82, 0.6], [1.76, 1.16, 1.12]].map(([x, top, low]) => new THREE.Vector3(x, top, low));
    const outline = new THREE.CatmullRomCurve3(WING).getPoints(28);
    const body = new Sketch();
    // Pale, like something seen through a lot of water: the colours of her own mantle stay hers alone
    for (const [grow, z, color] of [[0.035, 0, '#e4f8ff'], [0, 0.01, '#8fc9f2']] as const)
      for (const side of [-1, 1])
        for (let i = 0; i < outline.length - 1; i++) {
          const [{ x: x0, y: t0, z: b0 }, { x: x1, y: t1, z: b1 }] = [outline[i], outline[i + 1]];
          const [out0, out1] = [i / (outline.length - 1), (i + 1) / (outline.length - 1)].map((f) => f * f * grow);
          body.leaf([side * (x0 + out0), b0 - grow, z], [side * (x1 + out1), b1 - grow, z], [side * (x1 + out1), t1 + grow, z], color).leaf([side * (x0 + out0), b0 - grow, z], [side * (x1 + out1), t1 + grow, z], [side * (x0 + out0), t0 + grow, z], color);
        }
    for (const side of [-1, 1]) for (const [x, y, r] of [[0.75, 0.05, 0.045], [1.0, 0.14, 0.06], [1.24, 0.26, 0.055], [1.45, 0.42, 0.04]]) body.arc([side * x, y, 0.02], 0, r, 0, Math.PI * 2, 12, '#f4fdff', [1, 1], false);
    const manta = put(holder, body);
    const ring = put(holder, new Sketch().arc([0, 0.03, 0], 0.62, 1.08, 0, Math.PI * 2, 36, '#19cdff', [0, 0.8]).arc([0, 0.03, 0], 1.08, 1.15, 0, Math.PI * 2, 36, '#f4fdff', [1, 1]));
    const bubble = new THREE.CircleGeometry(0.07, 14);
    const inks = [0xf4fdff, 0x19cdff, 0xffcd40].map((color) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }));
    const bubbles = Array.from({ length: 16 }, (_, i) => {
      const mesh = new THREE.Mesh(bubble, inks[i % 5 === 4 ? 2 : i % 2]);
      const one = { mesh, x: Math.sin(i * 2.4) * (0.75 + (i % 4) * 0.16), y: (i * 0.37) % 2.4, fast: 0.35 + (i % 3) * 0.14 };
      mesh.scale.setScalar(0.5 + (i % 4) * 0.22);
      mesh.position.set(one.x, one.y, -0.5 - (i % 3) * 0.2);
      holder.add(mesh);
      return one;
    });
    return (_dt, total, emerged, silhouette, quiet) => {
      shafts.forEach((shaft, i) => (shaft.material.opacity = (quiet ? 0.7 : 0.55 + 0.25 * Math.sin(total * 1.3 + i * 1.7)) * Math.min(1, 0.35 + silhouette)));
      const near = quiet ? 1 : Math.min(1, silhouette * 0.45 + emerged * 0.55);
      manta.position.set(0, 1.4 + near * 1.24 + (quiet ? 0 : Math.sin(total * 1.1) * 0.05), -0.62);
      // Its wings beat slowly, wider as it comes closer
      manta.scale.set((0.34 + near * 0.3) * (quiet ? 1 : 1 + Math.sin(total * 2.2) * 0.05), 0.34 + near * 0.26, 1);
      manta.material.opacity = 0.12 + near * 0.33;
      ring.scale.setScalar(0.8 + emerged * 0.3 + (quiet ? 0 : Math.sin(total * 2.2) * 0.03));
      ring.material.opacity = 0.35 + emerged * 0.65;
      if (quiet) return;
      for (const { mesh, x, y, fast } of bubbles) {
        mesh.position.y = (y + total * fast) % 2.4;
        mesh.position.x = x + Math.sin(total * 2 + y * 5) * 0.06;
      }
    };
  },

  // The night Noctis is mapping: a great dial turns behind him, a constellation is drawn star by star, and one falls
  noctis(holder) {
    const dial = new Sketch();
    dial.arc([0, 0, 0], 0, 1.32, 0, Math.PI * 2, 48, '#2b1b66', [0.85, 0.5], false).arc([0, 0, 0.01], 1.3, 1.36, 0, Math.PI * 2, 48, '#ffc014', [1, 1], false).arc([0, 0, 0.01], 1.08, 1.1, 0, Math.PI * 2, 48, '#8f7cf0', [0.8, 0.8], false);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      dial.arc([0, 0, 0.012], i % 6 ? 1.2 : 1.12, 1.3, a - 0.014, a + 0.014, 1, '#ffe9a3', [1, 1], false);
    }
    const chart = put(holder, dial);
    chart.position.set(0, 1.12, -1);
    // An owl with its wings open, in nine stars around the figure
    const SKY = [[-1.5, 1.5], [-1.1, 2.1], [-0.55, 1.95], [-0.32, 2.5], [0, 2.22], [0.32, 2.5], [0.55, 1.95], [1.1, 2.1], [1.5, 1.5]] as const;
    const links = SKY.slice(1).map(([x, y], i) => {
      const [x0, y0] = SKY[i];
      const far = Math.hypot(x - x0, y - y0);
      const mesh = put(holder, new Sketch().ribbon([[0, 0, 0], [far, 0, 0]], () => 0.014, [0, 1, 0], '#ffe9a3', () => 0.95));
      mesh.position.set(x0, y0, -0.9);
      mesh.rotation.z = Math.atan2(y - y0, x - x0);
      return mesh;
    });
    const stars = SKY.map(([x, y], i) => {
      const size = 0.13 + (i % 3) * 0.035;
      const mesh = put(holder, star(star(new Sketch(), [0, 0, 0], size, size * 0.3, 4, '#ffc014', 1), [0, 0, 0.005], size * 0.5, size * 0.18, 4, '#fffbe6', 1));
      mesh.position.set(x, y, -0.88);
      return mesh;
    });
    const fall = put(holder, star(new Sketch().ribbon([[-1.1, 0.62, 0], [0, 0, 0]], (f) => f * 0.05, [0.49, 0.87, 0], '#25ccff', (f) => f * 0.9), [0, 0, 0.01], 0.17, 0.06, 5, '#f4feff', 1));
    const ring = put(holder, new Sketch().arc([0, 0.03, 0], 0.62, 1.08, 0, Math.PI * 2, 36, '#8f7cf0', [0, 0.8]).arc([0, 0.03, 0], 1.08, 1.15, 0, Math.PI * 2, 36, '#ffc014', [1, 1]));
    return (_dt, total, emerged, silhouette, quiet) => {
      const drawn = quiet ? 1 : Math.min(1, silhouette * 0.7 + emerged * 0.5);
      chart.scale.setScalar(0.8 + drawn * 0.2);
      chart.material.opacity = 0.25 + drawn * 0.6;
      if (!quiet) chart.rotation.z = -total * 0.12;
      stars.forEach((one, i) => {
        const lit = beat(drawn, i * 0.1, i * 0.1 + 0.1, 2, 3);
        one.scale.setScalar(Math.max(0.001, lit * (quiet ? 1 : 1 + Math.sin(total * 3 + i * 1.7) * 0.14)));
      });
      links.forEach((link, i) => link.scale.set(Math.max(0.001, beat(drawn, i * 0.1 + 0.06, i * 0.1 + 0.18, 2, 3)), 1, 1));
      // It crosses the sky once, as he steps out
      const f = quiet ? 0 : beat(emerged, 0.05, 0.75, 2, 3);
      fall.visible = f > 0 && f < 1;
      fall.position.set(-1.3 + f * 2.7, 3.1 - f * 1.5, -0.8);
      fall.material.opacity = Math.sin(f * Math.PI);
      ring.scale.setScalar(0.8 + emerged * 0.3);
      ring.material.opacity = 0.35 + emerged * 0.65;
    };
  },

  // The gate Rokuro guards: a red sun behind a dark gateway, lanterns lit one by one, camellia petals in the air
  rokuro(holder) {
    const INK = '#201633';
    const sun = put(holder, new Sketch().arc([0, 0, 0], 0, 1.3, 0, Math.PI * 2, 48, '#e62a38', [1, 0.9], false).arc([0, 0, 0.004], 1.3, 1.38, 0, Math.PI * 2, 48, '#ffcc12', [1, 1], false).arc([0, 0, 0.004], 1.42, 1.95, 0, Math.PI * 2, 48, '#ff7a3a', [0.45, 0], false));
    const slab = (s: Sketch, x0: number, y0: number, x1: number, y1: number, z: number, color: string, flare = 0): Sketch =>
      s.leaf([x0, y0, z], [x1, y0, z], [x1 + flare, y1, z], color).leaf([x0, y0, z], [x1 + flare, y1, z], [x0 - flare, y1, z], color);
    // Two posts, two beams; the upper one turns up at the ends
    const wood = new Sketch();
    for (const [grow, z, dark, gold] of [[0.03, 0, '#ffcc12', '#ffcc12'], [0, 0.006, '#2b2768', '#3d3690']] as const) {
      for (const side of [-1, 1]) slab(wood, side * 0.98 - 0.08 - grow, 0, side * 0.98 + 0.08 + grow, 2.6, z, dark);
      slab(wood, -1.16 - grow, 2.06 - grow, 1.16 + grow, 2.2 + grow, z + 0.001, dark);
      slab(wood, -1.24 - grow, 2.52 - grow, 1.24 + grow, 2.7 + grow, z + 0.002, gold, 0.1);
    }
    const gate = put(holder, wood);
    const LAMPS = [[-1.2, 1.42], [1.2, 1.42], [-0.7, 1.62], [0.7, 1.62]] as const;
    const lamps = LAMPS.map(([x, y], i) => {
      const s = new Sketch().ribbon([[0, 0.5, 0], [0, 0.16, 0]], () => 0.01, [1, 0, 0], '#ffe9a3', () => 1);
      for (const [r, z, color] of [[0.185, 0.002, INK], [0.16, 0.006, '#ffb83a'], [0.1, 0.01, '#fff3b0']] as const) s.arc([0, 0, z], 0, r, 0, Math.PI * 2, 20, color, [1, 1], false);
      // The fork of his horn, painted on the paper
      for (const side of [-1, 1]) s.leaf([0, -0.07, 0.014], [side * 0.075, 0.075, 0.014], [0, -0.005, 0.014], '#da2440');
      const mesh = put(holder, s);
      mesh.position.set(x, y, -0.55 - i * 0.01);
      return mesh;
    });
    const ring = put(holder, new Sketch().arc([0, 0.03, 0], 0.7, 1.12, 0, Math.PI * 2, 36, '#e62a38', [0, 0.75]).arc([0, 0.03, 0], 1.12, 1.19, 0, Math.PI * 2, 36, '#ffcc12', [1, 1]));
    const petalInk = moveInk();
    const petalGeo = new Sketch().leaf([0, 0, 0], [0.05, 0.06, 0], [0, 0.13, 0], '#ff8f9a').leaf([0, 0, 0], [0, 0.13, 0], [-0.05, 0.06, 0], '#ffd3d6').geometry();
    const petals = Array.from({ length: 18 }, (_, i) => {
      const mesh = new THREE.Mesh(petalGeo, petalInk);
      const one = { mesh, x: Math.sin(i * 2.4) * 1.75, y: (i * 0.41) % 3, fast: 0.24 + (i % 4) * 0.07 };
      mesh.position.set(one.x, one.y, 0.1 - (i % 5) * 0.16);
      mesh.rotation.z = i * 1.3;
      mesh.scale.setScalar(0.8 + (i % 3) * 0.3);
      holder.add(mesh);
      return one;
    });
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.7 + emerged * 0.5);
      sun.position.set(0, 0.7 + here * 0.75, -1.1);
      sun.material.opacity = here;
      gate.position.set(0, 0, -0.85);
      gate.material.opacity = Math.min(1, here * 1.6);
      lamps.forEach((lamp, i) => {
        const lit = quiet ? 1 : beat(here, 0.2 + i * 0.15, 0.36 + i * 0.15, 2, 3);
        lamp.scale.setScalar(Math.max(0.001, lit));
        lamp.rotation.z = quiet ? 0 : Math.sin(total * 1.6 + i * 1.3) * 0.08;
      });
      ring.scale.setScalar(0.8 + emerged * 0.3);
      ring.material.opacity = 0.35 + emerged * 0.65;
      petalInk.opacity = here;
      if (quiet) return;
      for (const { mesh, x, y, fast } of petals) {
        mesh.position.y = 3 - ((y + total * fast) % 3);
        mesh.position.x = x + Math.sin(total * 1.4 + y * 4) * 0.16;
        mesh.rotation.z = total * 0.9 + y * 5;
      }
    };
  },

  // The road Kaze runs on: a green dawn, bands of wind that cross the sky, and a hundred years of letters around him
  kaze(holder) {
    const LIME = '#c4f232';
    const dawn = put(holder, new Sketch().arc([0, 0, 0], 0, 1.18, 0, Math.PI * 2, 48, '#ffe27a', [1, 0.95], false).arc([0, 0, 0.004], 1.18, 1.26, 0, Math.PI * 2, 48, '#fffbe0', [1, 1], false).arc([0, 0, 0.004], 1.3, 2, 0, Math.PI * 2, 48, '#62dcae', [0.6, 0], false));
    const hills = new Sketch();
    for (const [amp, base, z, color, shift] of [[0.2, 0.52, 0, '#0f9e78', 0.4], [0.16, 0.26, 0.05, '#07604c', 2.1]] as const) {
      const high = (x: number): number => base + Math.sin(x * 2.1 + shift) * amp;
      for (let i = 0; i < 18; i++) {
        const [x0, x1] = [-2.4 + i * (4.8 / 18), -2.4 + (i + 1) * (4.8 / 18)];
        hills.leaf([x0, 0, z], [x1, 0, z], [x1, high(x1), z], color).leaf([x0, 0, z], [x1, high(x1), z], [x0, high(x0), z], color);
      }
    }
    const land = put(holder, hills);
    const winds = [[0.95, 0.09, LIME, 0], [1.6, 0.07, '#eafff2', 2], [2.3, 0.1, LIME, 4]].map(([y, wide, color, shift]) => {
      const points = Array.from({ length: 25 }, (_, i) => [-2.3 + (i / 24) * 4.6, Math.sin(i * 0.42 + Number(shift)) * 0.17, 0] as const);
      const s = new Sketch().ribbon(points, (f) => Number(wide) * 1.5 * Math.sin(Math.PI * f), [0, 1, 0], '#07604c', () => 0.8).ribbon(points.map(([x, py]) => [x, py, 0.005] as const), (f) => Number(wide) * Math.sin(Math.PI * f), [0, 1, 0], String(color), () => 1);
      const mesh = put(holder, s);
      mesh.position.set(0, Number(y), -0.82);
      return mesh;
    });
    const letterInk = moveInk();
    const page = new Sketch();
    for (const [w, h, z, color] of [[0.155, 0.115, 0, '#201633'], [0.135, 0.095, 0.004, '#fff3dc']] as const) page.leaf([-w, -h, z], [w, -h, z], [w, h, z], color).leaf([-w, -h, z], [w, h, z], [-w, h, z], color);
    page.leaf([-0.135, 0.095, 0.008], [0.135, 0.095, 0.008], [0, -0.015, 0.008], '#f0d6a4').arc([0, 0, 0.012], 0, 0.034, 0, Math.PI * 2, 12, '#00a876', [1, 1], false);
    const letterGeo = page.geometry();
    const letters = Array.from({ length: 11 }, (_, i) => {
      const mesh = new THREE.Mesh(letterGeo, letterInk);
      holder.add(mesh);
      return { mesh, a: (i / 11) * Math.PI * 2, r: 1.12 + (i % 3) * 0.2, y: 0.5 + ((i * 0.7) % 2.1), size: 0.8 + (i % 3) * 0.25 };
    });
    const ring = put(holder, new Sketch().arc([0, 0.03, 0], 0.62, 1.06, 0, Math.PI * 2, 36, '#00a876', [0, 0.8]).arc([0, 0.03, 0], 1.06, 1.13, 0, Math.PI * 2, 36, LIME, [1, 1]));
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.7 + emerged * 0.5);
      dawn.position.set(0, 0.55 + here * 0.95, -1.2);
      dawn.material.opacity = here;
      land.position.set(0, -0.35 + here * 0.35, -1);
      land.material.opacity = here;
      winds.forEach((one, i) => {
        // Each band blows in from the side he runs from
        const blown = quiet ? 1 : beat(here, 0.1 + i * 0.15, 0.5 + i * 0.15, 2, 3);
        one.scale.set(Math.max(0.001, blown), 1, 1);
        one.position.x = (1 - blown) * (i % 2 ? 2 : -2) + (quiet ? 0 : Math.sin(total * 0.9 + i * 2) * 0.12);
        one.material.opacity = blown * 0.9;
      });
      letterInk.opacity = here;
      letters.forEach(({ mesh, a, r, y, size }, i) => {
        const angle = a + (quiet ? 0 : total * 0.55);
        // They circle him; the near half passes low, so the face stays clear
        const near = Math.sin(angle);
        mesh.position.set(Math.cos(angle) * r * 1.15, near > 0 ? y * 0.3 : y, near * 0.55 - 0.1);
        mesh.rotation.z = Math.sin((quiet ? 0 : total * 2) + i * 1.7) * 0.35;
        mesh.scale.setScalar(size * here);
      });
      ring.scale.setScalar(0.8 + emerged * 0.3);
      ring.material.opacity = 0.35 + emerged * 0.65;
    };
  },

  // Kuro keeps the last festival alight: two stalls, fireworks, and strings of paper lanterns that he lights one by one
  kuro(holder) {
    const INK = '#201633';
    const quad = (s: Sketch, x0: number, y0: number, x1: number, y1: number, z: number, color: string): Sketch => s.leaf([x0, y0, z], [x1, y0, z], [x1, y1, z], color).leaf([x0, y0, z], [x1, y1, z], [x0, y1, z], color);
    const dusk = put(holder, new Sketch().arc([0, 0, 0], 0, 1.75, 0, Math.PI * 2, 40, '#ff7a1c', [0.75, 0], false));
    // Fireworks: petals of light around an empty heart
    const bursts = [[-0.95, 2.72, 0.62, '#ffdf38', '#ff5a2a'], [0.98, 2.86, 0.55, '#ff8fb0', '#e62a68'], [0.08, 3.12, 0.72, '#fff0b0', '#ff9020']].map(([x, y, size, tip, root], i) => {
      const s = new Sketch();
      for (let p = 0; p < 14; p++) {
        const a = (p / 14) * Math.PI * 2;
        const far = Number(size) * (p % 2 ? 0.72 : 1);
        const at = (r: number, off: number) => [Math.cos(a + off) * r, Math.sin(a + off) * r, 0] as const;
        s.leaf(at(far * 0.34, 0), at(far * 0.8, -0.07), at(far * 0.8, 0.07), String(root), [0, 1, 1]).leaf(at(far * 0.8, -0.07), at(far, 0), at(far * 0.8, 0.07), String(tip));
        s.arc([Math.cos(a) * far * 1.12, Math.sin(a) * far * 1.12, 0], 0, 0.022, 0, Math.PI * 2, 6, String(tip), [1, 1], false);
      }
      const mesh = put(holder, s);
      mesh.position.set(Number(x), Number(y), -1.3 - i * 0.02);
      return mesh;
    });
    const stalls = [-1, 1].map((side) => {
      const s = new Sketch();
      for (const x of [-0.36, 0.36]) quad(quad(s, x - 0.045, 0, x + 0.045, 1.2, 0, INK), x - 0.025, 0, x + 0.025, 1.2, 0.004, '#a5674a');
      quad(quad(s, -0.46, 0, 0.46, 0.5, 0.01, INK), -0.435, 0.02, 0.435, 0.4, 0.014, '#7a2b48');
      quad(s, -0.435, 0.41, 0.435, 0.475, 0.014, '#c98a5a');
      // Striped awning with a scalloped edge
      for (const [grow, z] of [[0.025, 0.02], [0, 0.026]] as const) for (let i = 0; i < 6; i++) {
        const [x0, x1] = [-0.51 + i * 0.17, -0.34 + i * 0.17];
        const color = grow ? INK : i % 2 ? '#fff0d8' : '#e62a38';
        const top = (x: number): number => x * 0.78;
        s.leaf([x0 - grow, 1.16, z], [x1 + grow, 1.16, z], [top(x1) + grow, 1.5 + grow, z], color).leaf([x0 - grow, 1.16, z], [top(x1) + grow, 1.5 + grow, z], [top(x0) - grow, 1.5 + grow, z], color);
        s.arc([(x0 + x1) / 2, 1.165, z], 0, 0.085 + grow, Math.PI, Math.PI * 2, 8, color, [1, 1], false);
      }
      const mesh = put(holder, s);
      mesh.position.set(side * 1.08, 0, -0.95);
      return mesh;
    });
    // Two strings: every lantern hangs dark until its turn
    const HANG = [[-1.28, 2.3], [-0.86, 2.08], [-0.42, 1.98], [0.02, 2.0], [0.46, 2.09], [0.88, 2.24], [1.3, 2.46], [-1.12, 0.96], [1.12, 0.96]] as const;
    const rope = new Sketch().ribbon(Array.from({ length: 19 }, (_, i) => { const x = -1.75 + i * 0.195; return [x, 2.19 + 0.13 * (x + 0.2) ** 2 + 0.05 * x, 0] as const; }), () => 0.014, [0, 1, 0], INK, () => 1);
    const paper = (s: Sketch, x: number, y: number, r: number, lit: boolean): Sketch => {
      if (lit) s.arc([x, y, 0], r, r * 2.1, 0, Math.PI * 2, 20, '#ffb03a', [0.6, 0], false);
      s.arc([x, y, 0.004], 0, r * 1.13, 0, Math.PI * 2, 20, INK, [1, 1], false).arc([x, y, 0.008], 0, r, 0, Math.PI * 2, 20, lit ? '#f02a22' : '#6d1c3c', [1, 1], false);
      if (lit) s.arc([x, y, 0.01], 0, r * 0.7, 0, Math.PI * 2, 16, '#ff7a1c', [1, 1], false).arc([x, y, 0.012], 0, r * 0.36, 0, Math.PI * 2, 12, '#ffcb45', [1, 1], false);
      for (const v of [-0.55, -0.18, 0.18, 0.55]) { const w = Math.sqrt(1 - v * v) * r * 0.97; quad(s, x - w, y + v * r - r * 0.035, x + w, y + v * r + r * 0.035, 0.016, lit ? '#a3122a' : '#48122c'); }
      for (const v of [-1.02, 0.86]) quad(s, x - r * 0.45, y + v * r, x + r * 0.45, y + (v + 0.17) * r, 0.02, lit ? '#ffc31a' : '#8a5a2a');
      return s;
    };
    HANG.forEach(([x, y], i) => paper(rope, x, y, i > 6 ? 0.1 : 0.15, false));
    const string = put(holder, rope);
    string.position.z = -0.8;
    const lights = HANG.map(([x, y], i) => {
      const mesh = put(holder, paper(new Sketch(), 0, 0, i > 6 ? 0.1 : 0.15, true));
      mesh.position.set(x, y, -0.77);
      return mesh;
    });
    const ring = put(holder, new Sketch().arc([0, 0.03, 0], 0.62, 1.06, 0, Math.PI * 2, 36, '#ff5a2a', [0, 0.8]).arc([0, 0.03, 0], 1.06, 1.13, 0, Math.PI * 2, 36, '#ffc91a', [1, 1]));
    const sparkInk = moveInk();
    const sparkGeo = new Sketch().leaf([-0.03, 0, 0], [0, -0.045, 0], [0.03, 0, 0], '#ff7d1a').leaf([-0.03, 0, 0], [0.03, 0, 0], [0, 0.06, 0], '#ffdf38').geometry();
    const sparks = Array.from({ length: 14 }, (_, i) => {
      const mesh = new THREE.Mesh(sparkGeo, sparkInk);
      const one = { mesh, x: (i % 2 ? 1 : -1) * (0.55 + ((i * 0.37) % 0.75)), y: (i * 0.43) % 2.6, fast: 0.3 + (i % 4) * 0.09 };
      mesh.position.set(one.x, one.y, -0.45 - (i % 4) * 0.08);
      mesh.scale.setScalar(0.8 + (i % 3) * 0.4);
      holder.add(mesh);
      return one;
    });
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.7 + emerged * 0.5);
      dusk.position.set(0, 1.05, -1.4);
      dusk.material.opacity = here;
      stalls.forEach((stall, i) => {
        stall.position.x = (i ? 1 : -1) * (1.08 + (1 - here) * 0.5);
        stall.material.opacity = Math.max(0, here * 1.5 - 0.5);
      });
      string.material.opacity = Math.min(1, here * 2);
      lights.forEach((light, i) => {
        // From one end to the other; the small ones in the stalls last, as he steps out
        const lit = quiet ? 1 : i > 6 ? Math.min(1, emerged * 3) : beat(here, 0.1 + i * 0.09, 0.18 + i * 0.09, 2, 3);
        light.visible = lit > 0;
        light.material.opacity = lit * (quiet ? 1 : 0.93 + 0.07 * Math.sin(total * 7 + i * 1.7));
      });
      bursts.forEach((burst, i) => {
        // Each one opens, hangs for a moment and fades
        const t = quiet ? 0.45 : (total * 0.42 + i * 0.36) % 1;
        burst.scale.setScalar(quiet ? 1 : 0.15 + 0.85 * (1 - (1 - Math.min(1, t * 1.8)) ** 3));
        burst.material.opacity = Math.min(1, emerged * 2) * (quiet ? 0.8 : beat(t, 0, 0.08, 0.5, 0.95));
      });
      ring.scale.setScalar(0.8 + emerged * 0.3);
      ring.material.opacity = 0.35 + emerged * 0.65;
      sparkInk.opacity = here;
      if (quiet) return;
      for (const { mesh, x, y, fast } of sparks) {
        mesh.position.y = (y + total * fast) % 2.6;
        mesh.position.x = x + Math.sin(total * 1.8 + y * 5) * 0.06;
      }
    };
  },

  // Lila's quilt: the night sky sewn patch by patch, with prisms hanging from it by a thread
  lila(holder) {
    const TONES = ['#5a2a9e', '#7a3fc4', '#4a2384', '#9358d6'] as const;
    const quilt = new Sketch().arc([0, 1.6, -0.004], 0, 1.84, 0, Math.PI * 2, 48, '#ffd15a', [1, 1], false).arc([0, 1.6, 0], 0, 1.77, 0, Math.PI * 2, 48, '#2a1258', [1, 1], false);
    const SIDE = 0.5;
    for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) {
      const [x, y] = [(i + 0.5) * SIDE, (j + 0.5) * SIDE];
      if (Math.hypot(x, y) > 1.38) continue;
      const h = SIDE * 0.46;
      const color = TONES[(((i * 3 + j * 5) % 4) + 4) % 4];
      quilt.leaf([x - h, 1.6 + y - h, 0.004], [x + h, 1.6 + y - h, 0.004], [x + h, 1.6 + y + h, 0.004], color).leaf([x - h, 1.6 + y - h, 0.004], [x + h, 1.6 + y + h, 0.004], [x - h, 1.6 + y + h, 0.004], color);
      if ((i + j) % 2 === 0) star(quilt, [x, 1.6 + y, 0.008], 0.12, 0.05, (i + 3) % 2 ? 4 : 5, '#ffe9a0', 0.95);
    }
    const back = put(holder, quilt);
    back.position.z = -1.7;
    // The seam all round, dash by dash, drawn as she arrives
    const DASHES = 40;
    const seam = new Sketch();
    for (let i = 0; i < DASHES; i++) seam.arc([0, 1.6, 0], 1.62, 1.67, Math.PI / 2 - (i / DASHES) * Math.PI * 2, Math.PI / 2 - ((i + 0.6) / DASHES) * Math.PI * 2, 2, '#f0c8ff', [1, 1], false);
    const stitches = put(holder, seam);
    stitches.position.z = -1.68;
    stitches.material.side = THREE.DoubleSide;
    const pendants = ([[-1.15, 3.1, 0.95, 0], [1.15, 3.15, 1.2, 1], [-0.62, 3.35, 0.7, 2], [0.66, 3.35, 0.62, 3]] as const).map(([x, y, long, i]) => {
      const s = new Sketch().leaf([-0.012, 0, 0], [0.012, 0, 0], [0.012, -long, 0], '#d88cff').leaf([-0.012, 0, 0], [0.012, -long, 0], [-0.012, -long, 0], '#d88cff');
      star(s, [0, -long - 0.12, 0.002], 0.2, 0.11, 4, '#2a1258', 1);
      star(s, [0, -long - 0.12, 0.006], 0.16, 0.085, 4, ['#ffcf2e', '#29d3ff', '#ff7ab8', '#7df0a8'][i], 1);
      star(s, [0, -long - 0.09, 0.01], 0.07, 0.036, 4, '#fffbe8', 1);
      const mesh = put(holder, s);
      mesh.position.set(x, y, -1.2 - i * 0.05);
      return mesh;
    });
    const ring = floorRing(holder, '#d8a0ff', '#ffd15a');
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.8 + emerged * 0.5);
      back.material.opacity = here;
      stitches.geometry.setDrawRange(0, Math.round((quiet ? 1 : Math.min(1, silhouette * 0.5 + emerged * 0.6)) * DASHES) * 12);
      pendants.forEach((mesh, i) => {
        mesh.material.opacity = here;
        if (!quiet) mesh.rotation.z = Math.sin(total * 1.1 + i * 1.4) * 0.12;
      });
      ring(emerged);
    };
  },

  // Bule's tea house: seven drums in an arch, struck one after the other, and the steam going up between two lanterns
  bule(holder) {
    const back = put(holder, new Sketch().arc([0, 1.5, 0], 0, 1.86, 0, Math.PI * 2, 48, '#ffcf4a', [1, 1], false).arc([0, 1.5, 0.004], 0, 1.79, 0, Math.PI * 2, 48, '#7a1026', [1, 1], false).arc([0, 1.5, 0.008], 0, 1.3, 0, Math.PI * 2, 40, '#ff7a3a', [0.75, 0], false));
    back.position.z = -1.75;
    const skin = new Sketch().arc([0, 0, 0], 0, 0.27, 0, Math.PI * 2, 24, '#3a0d18', [1, 1], false).arc([0, 0, 0.004], 0, 0.245, 0, Math.PI * 2, 24, '#e01a3a', [1, 1], false).arc([0, 0, 0.008], 0, 0.185, 0, Math.PI * 2, 24, '#fff0cc', [1, 1], false);
    for (let i = 0; i < 8; i++) skin.arc([Math.cos((i / 8) * Math.PI * 2) * 0.214, Math.sin((i / 8) * Math.PI * 2) * 0.214, 0.01], 0, 0.02, 0, Math.PI * 2, 8, '#ffcf4a', [1, 1], false);
    // Three swirls, the mark painted on festival drums
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; skin.arc([Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0.012], 0, 0.056, 0, Math.PI * 2, 12, '#e01a3a', [1, 1], false); }
    const ring0 = new Sketch().arc([0, 0, 0], 0.27, 0.32, 0, Math.PI * 2, 24, '#ffe27a', [1, 0], false);
    const drums = Array.from({ length: 7 }, (_, i) => {
      const a = Math.PI * (1.06 - (i / 6) * 1.12);
      const at = [Math.cos(a) * 1.36, 1.32 + Math.sin(a) * 1.36] as const;
      const [mesh, wave] = [put(holder, skin), put(holder, ring0)];
      mesh.position.set(at[0], at[1], -1.5);
      wave.position.set(at[0], at[1], -1.49);
      return { mesh, wave };
    });
    const PUFF = [[-0.45, 0, 0.5], [0.45, 0.02, 0.52], [0, 0.34, 0.56]] as const;
    const steam = Array.from({ length: 7 }, (_, i) => {
      const mesh = put(holder, cloudlet(new Sketch(), [0, 0, 0], 0.17 + (i % 3) * 0.05, PUFF, ['', '#ffd9b0', '#fffaf0']));
      mesh.position.set(-0.7 + ((i * 0.618) % 1) * 1.4, 1.7 + (i % 4) * 0.3, -1.05);
      return mesh;
    });
    const ring = floorRing(holder, '#ffb04a', '#e01a3a');
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.8 + emerged * 0.5);
      back.material.opacity = here;
      drums.forEach(({ mesh, wave }, i) => {
        // One beat each, left to right, for ever
        const hit = quiet ? 1 : (total * 2.6 - i + 70) % 7;
        const knock = quiet ? 0 : Math.max(0, 1 - hit * 1.6);
        mesh.scale.setScalar((0.6 + 0.4 * Math.min(1, here * 1.4)) * (1 + knock * 0.16));
        mesh.material.opacity = here;
        wave.scale.setScalar(1 + (1 - knock) * 0.7);
        wave.material.opacity = knock * here;
      });
      steam.forEach((mesh, i) => {
        if (quiet) return void (mesh.material.opacity = 0.6);
        const f = (total * 0.22 + i / 7) % 1;
        mesh.position.set(-0.8 + ((i * 0.618) % 1) * 1.6 + Math.sin(total + i * 2) * 0.1, 1.2 + f * 2, -1.05);
        mesh.scale.setScalar(0.6 + f * 0.8);
        mesh.material.opacity = here * Math.sin(f * Math.PI) * 0.8;
      });
      ring(emerged);
    };
  },

  // Alba's crossing: a night at sea, three small boats, and her beam finding them one after the other
  alba(holder) {
    const sky = new Sketch().arc([0, 1.6, -0.004], 0, 1.86, 0, Math.PI * 2, 48, '#7fe4ff', [1, 1], false).arc([0, 1.6, 0], 0, 1.79, 0, Math.PI * 2, 48, '#0d1f5e', [1, 1], false);
    for (const [i, [x, y, r]] of ([[-1.15, 2.4, 0.08], [-0.72, 2.95, 0.1], [0.62, 3.05, 0.08], [1.2, 2.3, 0.09], [1.0, 2.75, 0.05], [-1.35, 1.95, 0.05], [-0.3, 3.2, 0.05]] as const).entries()) star(sky, [x, y, 0.004], r, r * 0.4, i % 2 ? 4 : 5, '#fff3c0', 1);
    const back = put(holder, sky);
    back.position.z = -1.8;
    const beam = put(holder, new Sketch().leaf([0, 0, 0], [2.1, 0.42, 0], [2.1, -0.42, 0], '#ffe89a', [0.95, 0.1, 0.1]).leaf([0, 0, 0.002], [2.1, 0.2, 0.002], [2.1, -0.2, 0.002], '#fffbe0', [0.95, 0.1, 0.1]));
    beam.position.set(0, 1.7, -1.6);
    const boat = new Sketch();
    for (const [grow, z, hull, sail] of [[0.022, 0, '#06123a', '#06123a'], [0, 0.004, '#ff8a4a', '#fff6e0']] as const) {
      boat.leaf([-0.2 - grow, 0.04 + grow, z], [-0.12 - grow, -0.09 - grow, z], [0.12 + grow, -0.09 - grow, z], hull).leaf([-0.2 - grow, 0.04 + grow, z], [0.12 + grow, -0.09 - grow, z], [0.2 + grow, 0.04 + grow, z], hull);
      boat.leaf([-0.02 - grow, 0.07 - grow, z], [0.17 + grow * 1.6, 0.07 - grow, z], [-0.02 - grow, 0.37 + grow * 2, z], sail).leaf([-0.05 + grow, 0.07 - grow, z], [-0.05 + grow, 0.3 + grow, z], [-0.15 - grow, 0.07 - grow, z], sail);
    }
    const BOATS = [[-1.12, 1.34], [1.18, 1.42], [-0.74, 1.72]] as const;
    const boats = BOATS.map(([x, y], i) => {
      const mesh = put(holder, boat);
      mesh.position.set(x, y, -1.5 + i * 0.02);
      mesh.scale.setScalar([1.05, 0.95, 0.72][i]);
      return mesh;
    });
    const swells = ([['#1740a8', '#5fb8ff', 1.24, -1.45, 1.7], ['#1c5ae0', '#9fe4ff', 0.86, -1.2, 1.8], ['#2f7cf5', '#e0fbff', 0.46, -0.95, 1.7]] as const).map(([deep, foam, y, z, half]) => {
      const s = new Sketch();
      const N = 26;
      const crest = (i: number): number => Math.abs(Math.sin((i / N) * Math.PI * 4)) * 0.13;
      for (let i = 0; i < N; i++) {
        const [a, b] = [-half + (i / N) * half * 2, -half + ((i + 1) / N) * half * 2];
        // Narrow at the ends, so it sits inside the round sky
        const fall = (x: number): number => -0.34 * (x / half) ** 4;
        const [ya, yb] = [crest(i) + fall(a), crest(i + 1) + fall(b)];
        s.leaf([a, -0.5, 0], [b, -0.5, 0], [b, yb, 0], deep, [0, 0, 1]).leaf([a, -0.5, 0], [b, yb, 0], [a, ya, 0], deep, [0, 1, 1]);
        s.leaf([a, ya - 0.045, 0.004], [b, yb - 0.045, 0.004], [b, yb, 0.004], foam).leaf([a, ya - 0.045, 0.004], [b, yb, 0.004], [a, ya, 0.004], foam);
      }
      const mesh = put(holder, s);
      mesh.position.set(0, y, z);
      return mesh;
    });
    const ring = floorRing(holder, '#9fe4ff', '#ffd15a');
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.8 + emerged * 0.5);
      for (const mesh of [back, ...swells]) mesh.material.opacity = here;
      // The beam rests on each boat in turn
      const aim = quiet ? 0 : Math.floor(total / 1.5) % 3;
      const [bx, by] = BOATS[aim];
      const angle = Math.atan2(by - 1.64, bx);
      const from = beam.rotation.z;
      beam.rotation.z = quiet ? angle : from + Math.atan2(Math.sin(angle - from), Math.cos(angle - from)) * 0.09;
      beam.material.opacity = (quiet ? 1 : THREE.MathUtils.smoothstep(emerged, 0.1, 0.6)) * 0.85;
      boats.forEach((mesh, i) => {
        mesh.material.opacity = here * (i === aim ? 1 : 0.7);
        if (!quiet) mesh.rotation.z = Math.sin(total * 1.5 + i * 2) * 0.1;
      });
      if (!quiet) swells.forEach((mesh, i) => mesh.position.set(Math.sin(total * 0.7 + i * 1.7) * 0.09, [1.24, 0.86, 0.46][i] + Math.sin(total * 1.2 + i) * 0.03, mesh.position.z));
      ring(emerged);
    };
  },

  // Giro's floor of the Tower: the tenth, above the clouds, with a pinwheel for each friend he left on the way
  giro(holder) {
    const sky = put(holder, new Sketch().arc([0, 1.6, -0.004], 0, 1.86, 0, Math.PI * 2, 48, '#ffcf3a', [1, 1], false).arc([0, 1.6, 0], 0, 1.79, 0, Math.PI * 2, 48, '#19a57c', [1, 1], false).arc([0, 1.6, 0.004], 0, 1.79, 0, Math.PI * 2, 48, '#c8ffe4', [0.95, 0], false));
    sky.position.z = -1.8;
    // The tower behind him: brick courses and a battlement
    const stone = new Sketch();
    const slab = (x0: number, y0: number, x1: number, y1: number, z: number, color: string): void => { stone.leaf([x0, y0, z], [x1, y0, z], [x1, y1, z], color).leaf([x0, y0, z], [x1, y1, z], [x0, y1, z], color); };
    for (const [grow, z, color] of [[0.035, 0, '#0a4a3c'], [0, 0.004, '#e9f7dc']] as const) {
      slab(-0.62 - grow, 0, 0.62 + grow, 2.42 + grow, z, color);
      slab(-0.76 - grow, 2.36 - grow, 0.76 + grow, 2.62 + grow, z + 0.001, color);
      for (const x of [-0.61, -0.2, 0.2, 0.61]) slab(x - 0.13 - grow, 2.6 - grow, x + 0.13 + grow, 2.82 + grow, z + 0.001, color);
    }
    for (let row = 0; row < 9; row++) for (const x of row % 2 ? [-0.4, 0.05, 0.46] : [-0.18, 0.28]) slab(x - 0.12, 0.34 + row * 0.23, x + 0.12, 0.42 + row * 0.23, 0.008, '#b9dcae');
    const tower = put(holder, stone);
    tower.position.z = -1.7;
    const PUFFS = [[-0.5, 0, 0.42], [0.45, 0.04, 0.46], [0, 0.18, 0.5], [-0.95, -0.1, 0.32], [0.95, -0.1, 0.34]] as const;
    const clouds = ([[-0.98, 0.72, 0.62], [1.0, 0.62, 0.62], [-1.0, 1.75, 0.36], [1.08, 1.95, 0.34]] as const).map(([x, y, size], i) => {
      const mesh = put(holder, cloudlet(new Sketch(), [0, 0, 0], size, PUFFS, ['#5fc9a0', '#e8fff4', '#ffffff']));
      mesh.position.set(x, y, -1.3 + i * 0.01);
      return mesh;
    });
    const wheels = ([[-1.02, 1.36, 0.42, 0], [1.04, 1.28, 0.42, 1], [-0.8, 2.32, 0.3, 2], [0.84, 2.42, 0.3, 3]] as const).map(([x, y, r, i]) => {
      const stick = put(holder, new Sketch().leaf([x - 0.03, y - r * 2.1, 0], [x + 0.03, y - r * 2.1, 0], [x + 0.03, y, 0], '#4a9a2e').leaf([x - 0.03, y - r * 2.1, 0], [x + 0.03, y, 0], [x - 0.03, y, 0], '#4a9a2e'));
      stick.position.z = -1.14;
      const s = new Sketch();
      const tones = [['#8df5c0', '#0fa37a'], ['#ffe27a', '#f59a1a'], ['#ffb0a8', '#e8505a'], ['#a8e4ff', '#2f86e0']][i];
      for (const [grow, z] of [[0.05, 0], [0, 0.004]] as const) for (let q = 0; q < 4; q++) {
        const at = (deg: number, far: number): readonly [number, number, number] => { const a = ((deg + q * 90) * Math.PI) / 180; return [Math.cos(a) * r * far * (1 + grow), Math.sin(a) * r * far * (1 + grow), z]; };
        s.leaf([0, 0, z], at(-grow * 80, 1), at(48, 0.95), grow ? '#0a4a3c' : tones[0]);
        if (!grow) s.leaf([0, 0, 0.008], at(4, 0.62), at(46, 0.92), tones[1]);
      }
      s.arc([0, 0, 0.012], 0, r * 0.17, 0, Math.PI * 2, 14, '#ffc31a', [1, 1], false);
      const mesh = put(holder, s);
      mesh.position.set(x, y, -1.12);
      return { mesh, stick };
    });
    const ring = floorRing(holder, '#a8ffd8', '#ffcf3a');
    return (dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.8 + emerged * 0.5);
      for (const mesh of [sky, tower]) mesh.material.opacity = here;
      clouds.forEach((mesh, i) => {
        mesh.material.opacity = here;
        if (!quiet) mesh.position.x = [-0.98, 1.0, -1.0, 1.08][i] + Math.sin(total * 0.4 + i * 1.8) * 0.08;
      });
      wheels.forEach(({ mesh, stick }, i) => {
        mesh.material.opacity = stick.material.opacity = here;
        // They all race as he steps out, then settle
        if (!quiet) mesh.rotation.z -= dt * (1.4 + i * 0.25 + beat(emerged, 0.05, 0.4, 0.7, 1) * 9);
      });
      ring(emerged);
    };
  },

  // Nalu's lagoon: light coming down through the water, and the voices she keeps rising inside bubbles
  nalu(holder) {
    const back = put(holder, new Sketch().arc([0, 0, 0], 0, 1.52, 0, Math.PI * 2, 48, '#0b63c9', [1, 1], false).arc([0, 0.5, 0.002], 0, 1.0, 0, Math.PI * 2, 36, '#3fd6f5', [0.9, 0], false).arc([0, 0, 0.006], 1.5, 1.58, 0, Math.PI * 2, 48, '#ffd15a', [1, 1], false));
    back.position.set(0, 1.42, -1.7);
    const shafts = [-0.62, 0.05, 0.7].map((x, i) => {
      const mesh = put(holder, new Sketch().leaf([-0.08, 0, 0], [-0.3 - i * 0.05, -1.9, 0], [0.2, -1.9, 0], '#d8fbff', [0.6, 0, 0]).leaf([-0.08, 0, 0], [0.2, -1.9, 0], [0.1, 0, 0], '#d8fbff', [0.6, 0, 0.6]));
      mesh.position.set(x, 2.9 - Math.abs(x) * 0.32, -1.62 + i * 0.01);
      return mesh;
    });
    // Sand and corals at the foot of the round window
    const reef = new Sketch();
    for (const [x, y, w, h, tone, top] of [[-0.86, 0.36, 0.3, 0.16, '#0a3f9a', '#1d6fd8'], [0.92, 0.38, 0.32, 0.18, '#0a3f9a', '#1d6fd8'], [-0.5, 0.24, 0.3, 0.1, '#e8b65a', '#ffe19a'], [0.52, 0.24, 0.34, 0.1, '#e8b65a', '#ffe19a']] as const) {
      reef.arc([x, y, 0], 0, w, 0, Math.PI, 18, tone, [1, 1], false).arc([x, y + h * 0.2, 0.004], 0, w * 0.76, 0, Math.PI, 18, top, [1, 0.9], false);
    }
    const sand = put(holder, reef);
    sand.position.z = -1.46;
    const weeds = ([[-1.06, 0.42, 0.95, '#ff7a9a'], [-0.78, 0.36, 0.62, '#ffb04a'], [1.08, 0.42, 0.88, '#23c49a'], [0.82, 0.38, 0.58, '#ff7a9a']] as const).map(([x, y, high, tone]) => {
      const s = new Sketch();
      for (const [grow, dz, color] of [[0.024, 0, '#08265f'], [0, 0.004, tone]] as const) {
        for (const [lean, size] of [[-0.34, 0.72], [0, 1], [0.32, 0.8]] as const) {
          const stalk = Array.from({ length: 9 }, (_, i): [number, number, number] => { const f = i / 8; return [lean * f ** 1.4 * high + Math.sin(f * 5) * 0.03, f * high * size, dz]; });
          s.ribbon(stalk, (f) => (0.062 * (1 - f * 0.55) + grow), [1, 0, 0], color, () => 1);
          s.arc([stalk[8][0], stalk[8][1], dz], 0, 0.03 + grow, 0, Math.PI * 2, 10, color, [1, 1], false);
        }
      }
      const mesh = put(holder, s);
      mesh.position.set(x, y, -1.52);
      return mesh;
    });
    const bubbles = Array.from({ length: 7 }, (_, i) => {
      const r = [0.15, 0.1, 0.18, 0.08, 0.13, 0.17, 0.09][i];
      const s = new Sketch().arc([0, 0, 0], 0, r, 0, Math.PI * 2, 20, '#bff4ff', [0.1, 0.5], false).arc([0, 0, 0.002], r, r + 0.016, 0, Math.PI * 2, 20, '#f2feff', [1, 1], false).arc([-r * 0.4, r * 0.42, 0.004], 0, r * 0.2, 0, Math.PI * 2, 8, '#ffffff', [1, 1], false);
      if (r > 0.12) {
        const [h, tone] = [r * 0.5, i % 2 ? '#0b2a7a' : '#ffd15a'];
        s.arc([-h * 0.3, -h * 0.6, 0.006], 0, h * 0.42, 0, Math.PI * 2, 12, tone, [1, 1], false);
        s.leaf([-h * 0.06, -h * 0.6, 0.006], [h * 0.14, -h * 0.6, 0.006], [h * 0.14, h * 0.9, 0.006], tone).leaf([-h * 0.06, -h * 0.6, 0.006], [h * 0.14, h * 0.9, 0.006], [-h * 0.06, h * 0.9, 0.006], tone);
        s.leaf([h * 0.04, h * 0.3, 0.006], [h * 0.8, h * 0.1, 0.006], [h * 0.04, h * 0.9, 0.006], tone);
      }
      const mesh = put(holder, s);
      mesh.position.z = -1.3 + i * 0.01;
      return mesh;
    });
    const ring = floorRing(holder, '#8ff0ff', '#ffd15a');
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.8 + emerged * 0.5);
      for (const mesh of [back, sand, ...weeds]) mesh.material.opacity = here;
      shafts.forEach((mesh, i) => (mesh.material.opacity = here * (quiet ? 0.8 : 0.65 + 0.3 * Math.sin(total * 1.1 + i * 2))));
      if (!quiet) weeds.forEach((mesh, i) => (mesh.rotation.z = Math.sin(total * 1.2 + i * 1.6) * 0.07));
      bubbles.forEach((mesh, i) => {
        const f = ((quiet ? 0 : total * (0.13 + (i % 3) * 0.02)) + i * 0.143) % 1;
        const side = i % 2 ? 1 : -1;
        mesh.position.x = side * (0.62 + ((i * 0.37) % 0.42)) * (1 - f * 0.25) + (quiet ? 0 : Math.sin(total * 1.6 + i) * 0.04);
        mesh.position.y = 0.7 + f * 1.75;
        mesh.material.opacity = here * Math.min(1, f * 8) * (1 - THREE.MathUtils.smoothstep(f, 0.88, 1));
      });
      ring(emerged);
    };
  },

  // Vico's cave: the mouth of it open to a big moon, and his echo coming back from the crystals
  vico(holder) {
    const night = new Sketch().arc([0, 1.6, -0.004], 0, 1.86, 0, Math.PI * 2, 48, '#ffcf14', [1, 1], false).arc([0, 1.6, 0], 0, 1.79, 0, Math.PI * 2, 48, '#2b1263', [1, 1], false).arc([0, 1.62, 0.004], 0, 1.5, 0, Math.PI * 2, 48, '#8a3df0', [0.85, 0], false);
    night.arc([0, 1.78, 0.008], 0, 0.98, 0, Math.PI * 2, 40, '#ffe9b0', [1, 1], false).arc([0, 1.78, 0.012], 0, 0.9, 0, Math.PI * 2, 40, '#fff8df', [1, 1], false);
    for (const [x, y, r] of [[-0.48, 2.12, 0.14], [0.55, 1.5, 0.19], [0.36, 2.3, 0.09]] as const) night.arc([x, y, 0.016], 0, r, 0, Math.PI * 2, 18, '#ffe3a6', [1, 1], false);
    const back = put(holder, night);
    back.position.z = -1.8;
    // Teeth of rock above, crystals below
    const rock = new Sketch();
    for (const [grow, z, tone] of [[0.03, 0, '#12062e'], [0, 0.004, '#43208a']] as const) {
      for (const [x, y, w, h] of [[-1.28, 2.72, 0.22, 0.62], [-0.9, 3.06, 0.24, 0.85], [-0.44, 3.26, 0.2, 0.5], [0.42, 3.28, 0.2, 0.44], [0.86, 3.08, 0.24, 0.92], [1.27, 2.74, 0.22, 0.56]] as const) rock.leaf([x - w - grow, y + grow, z], [x + w + grow, y + grow, z], [x * 0.97, y - h - grow * 3, z], tone);
    }
    const teeth = put(holder, rock);
    teeth.position.z = -1.66;
    const gems = ([[-1.12, 0.42, 0.2, 0.86, '#ff6ad5', -0.2], [-0.82, 0.34, 0.16, 0.56, '#c08bff', 0.16], [1.12, 0.42, 0.2, 0.92, '#c08bff', 0.2], [0.8, 0.34, 0.16, 0.6, '#ff6ad5', -0.14]] as const).map(([x, y, w, h, tone, lean]) => {
      const s = new Sketch();
      for (const [grow, z, color] of [[0.026, 0, '#1c0a42'], [0, 0.004, tone]] as const) {
        s.leaf([-w * 0.7 - grow, -0.1, z], [w * 0.7 + grow, -0.1, z], [w + grow, h * 0.62, z], color).leaf([-w * 0.7 - grow, -0.1, z], [w + grow, h * 0.62, z], [-w - grow, h * 0.62, z], color).leaf([-w - grow, h * 0.62, z], [w + grow, h * 0.62, z], [0, h + grow * 2, z], color);
      }
      s.leaf([-w * 0.5, 0, 0.008], [-w * 0.1, 0, 0.008], [-w * 0.2, h * 0.8, 0.008], '#fff0fb', [0.2, 0.2, 0.9]);
      const mesh = put(holder, s);
      mesh.position.set(x, y, -1.5);
      mesh.rotation.z = -lean;
      return mesh;
    });
    const waves = [0, 1, 2].map(() => { const mesh = put(holder, new Sketch().arc([0, 0, 0], 0.94, 1, 0, Math.PI * 2, 40, '#ff8fe0', [1, 1], false)); mesh.position.set(0, 1.5, -1.42); return mesh; });
    const ring = floorRing(holder, '#d59bff', '#ffcf14');
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.8 + emerged * 0.5);
      for (const mesh of [back, teeth]) mesh.material.opacity = here;
      waves.forEach((mesh, i) => {
        const f = quiet ? 0.45 + i * 0.22 : (total * 0.4 + i / 3) % 1;
        mesh.scale.setScalar(0.35 + f * 1.3);
        mesh.material.opacity = here * (1 - f) * 0.85;
      });
      // Each crystal answers as the echo gets to it
      gems.forEach((mesh, i) => {
        const knock = quiet ? 0 : Math.max(0, Math.sin(total * 2.5 + i * 1.6)) ** 4;
        mesh.scale.setScalar(1 + knock * 0.1);
        mesh.material.opacity = here;
      });
      ring(emerged);
    };
  },

  // Tuca's canopy: the round sun between big leaves, and fruit hanging from the vines
  tuca(holder) {
    const back = put(holder, new Sketch().arc([0, 1.6, -0.004], 0, 1.86, 0, Math.PI * 2, 48, '#ffc118', [1, 1], false).arc([0, 1.6, 0], 0, 1.79, 0, Math.PI * 2, 48, '#0f7a52', [1, 1], false).arc([0, 1.6, 0.004], 0, 1.72, 0, Math.PI * 2, 48, '#7fdc3a', [0.95, 0], false).arc([0, 1.75, 0.008], 0, 1.05, 0, Math.PI * 2, 40, '#fff2a0', [1, 0.95], false));
    back.position.z = -1.8;
    const rays = new Sketch();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; rays.leaf([Math.cos(a - 0.09) * 1.05, Math.sin(a - 0.09) * 1.05, 0], [Math.cos(a + 0.09) * 1.05, Math.sin(a + 0.09) * 1.05, 0], [Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0], '#ffe04a', [0.9, 0.9, 0.4]); }
    const sun = put(holder, rays);
    sun.position.set(0, 1.75, -1.76);
    const LEAVES = [[-1.5, 0.55, 1.15, 0.3, -0.62], [-1.2, 0.3, 0.9, 0.26, -0.2], [1.5, 0.55, 1.15, 0.3, 0.62], [1.2, 0.3, 0.9, 0.26, 0.2], [-1.25, 2.95, 0.95, 0.26, -2.3], [1.25, 2.95, 0.95, 0.26, 2.3], [-0.62, 3.3, 0.8, 0.22, -2.75], [0.66, 3.3, 0.8, 0.22, 2.75]] as const;
    const leaves = LEAVES.map(([x, y, high, wide, angle], i) => {
      const mesh = put(holder, broadLeaf(new Sketch(), [0, 0, 0], high, wide, 0.12, ['#0b3a2a', i % 2 ? '#2fae4a' : '#63c81f', '#b9f05a', '#0f6a3a']));
      mesh.position.set(x, y, -1.5 + i * 0.015);
      mesh.rotation.z = -angle;
      return mesh;
    });
    const fruits = ([[-0.98, 3.0, 0.95, '#ff5d30'], [1.0, 3.0, 1.1, '#ffb01a'], [-0.6, 3.25, 0.62, '#c22a6a'], [0.62, 3.25, 0.6, '#ff5d30']] as const).map(([x, y, long, tone]) => {
      const s = new Sketch().leaf([-0.022, 0, 0], [0.022, 0, 0], [0.022, -long, 0], '#0b3a2a').leaf([-0.022, 0, 0], [0.022, -long, 0], [-0.022, -long, 0], '#0b3a2a');
      s.arc([0, -long - 0.12, 0.002], 0, 0.172, 0, Math.PI * 2, 22, '#0b3a2a', [1, 1], false).arc([0, -long - 0.12, 0.006], 0, 0.145, 0, Math.PI * 2, 22, tone, [1, 1], false).arc([-0.05, -long - 0.07, 0.01], 0, 0.04, 0, Math.PI * 2, 12, '#fff4d0', [1, 1], false);
      s.leaf([0, -long + 0.03, 0.01], [0.15, -long + 0.1, 0.01], [0.05, -long + 0.13, 0.01], '#a6ec1e');
      const mesh = put(holder, s);
      mesh.position.set(x, y, -1.3);
      return mesh;
    });
    const ring = floorRing(holder, '#c8f56a', '#ffc118');
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.8 + emerged * 0.5);
      for (const mesh of [back, sun]) mesh.material.opacity = here;
      if (!quiet) sun.rotation.z = total * 0.12;
      leaves.forEach((mesh, i) => {
        mesh.material.opacity = here;
        if (!quiet) mesh.rotation.z = -LEAVES[i][4] + Math.sin(total * 1.1 + i * 1.3) * 0.05;
      });
      // One fruit gets knocked every so often and swings until it settles
      fruits.forEach((mesh, i) => {
        mesh.material.opacity = here;
        const since = (total + i * 0.9) % 3.6;
        if (!quiet) mesh.rotation.z = Math.sin(since * 6) * 0.38 * Math.exp(-since * 1.1);
      });
      ring(emerged);
    };
  },

  // Fito's scrapyard: the great magnet lit up behind him, with nuts and nails going round between its poles
  fito(holder) {
    const back = put(holder, new Sketch().arc([0, 1.6, -0.004], 0, 1.86, 0, Math.PI * 2, 48, '#ffcf1f', [1, 1], false).arc([0, 1.6, 0], 0, 1.79, 0, Math.PI * 2, 48, '#1b2670', [1, 1], false).arc([0, 1.7, 0.004], 0, 1.5, 0, Math.PI * 2, 48, '#2f7cf5', [0.9, 0], false));
    back.position.z = -1.8;
    const great = new Sketch();
    const post = (x0: number, x1: number, y0: number, y1: number, z: number, tone: string): void => { great.leaf([x0, y0, z], [x1, y0, z], [x1, y1, z], tone).leaf([x0, y0, z], [x1, y1, z], [x0, y1, z], tone); };
    for (const [grow, z, body, tip] of [[0.045, 0, '#0b1138', '#0b1138'], [0, 0.004, '#ffc41c', '#5ce2ff']] as const) {
      great.arc([0, 1.42, z], 0.62 - grow, 1.1 + grow, Math.PI, Math.PI * 2, 36, body, [1, 1], false);
      for (const side of [-1, 1]) {
        const [a, b] = side < 0 ? [-1.1 - grow, -0.62 + grow] : [0.62 - grow, 1.1 + grow];
        post(a, b, 1.42, 2.16, z, body);
        post(a, b, 2.16 - grow, 2.6 + grow, z + 0.001, tip);
      }
    }
    great.arc([0, 1.42, 0.008], 0.98, 1.03, Math.PI * 1.08, Math.PI * 1.45, 16, '#fff3b0', [1, 1], false);
    const magnet = put(holder, great);
    magnet.position.z = -1.6;
    const sparks = [0, 1, 2].map((i) => {
      const mesh = put(holder, lightning(new Sketch(), [[-0.6, 0, 0], [-0.3, 0.16 - i * 0.12, 0], [-0.08, -0.1 + i * 0.07, 0], [0.2, 0.14 - i * 0.1, 0], [0.6, 0, 0]], 0.06, [0, 1, 0], { ink: '#0b1138', color: i % 2 ? '#fff3b0' : '#8ff0ff' }));
      mesh.position.set(0, 2.24 + i * 0.13, -1.55);
      mesh.material.side = THREE.DoubleSide;
      return mesh;
    });
    const scrap = Array.from({ length: 10 }, (_, i) => {
      const s = new Sketch();
      for (const [grow, z, tone] of [[0.024, 0, '#0b1138'], [0, 0.004, ['#d7e4f5', '#ffc41c', '#8ff0ff'][i % 3]]] as const) {
        if (i % 3 === 0) s.arc([0, 0, z], 0.05 - grow, 0.11 + grow, 0, Math.PI * 2, 6, tone, [1, 1], false);
        else if (i % 3 === 1) s.leaf([-0.03 - grow, 0.11, z], [0, -0.17 - grow * 2, z], [0.03 + grow, 0.11, z], tone).leaf([-0.085 - grow, 0.11 - grow, z], [0.085 + grow, 0.11 - grow, z], [0, 0.17 + grow, z], tone);
        else s.arc([0, 0, z], 0.04 - grow, 0.095 + grow, 0, Math.PI * 2, 18, tone, [1, 1], false);
      }
      return put(holder, s);
    });
    const ring = floorRing(holder, '#8ff0ff', '#ffcf1f');
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.8 + emerged * 0.5);
      for (const mesh of [back, magnet]) mesh.material.opacity = here;
      sparks.forEach((mesh, i) => {
        const on = quiet ? (i === 1 ? 1 : 0) : Math.sin(total * 11 + i * 2.1) > 0.2 ? 1 : 0;
        mesh.material.opacity = here * on;
        mesh.scale.y = i % 2 ? 1 : -1;
      });
      // Round and round the poles, falling in behind one another
      scrap.forEach((mesh, i) => {
        const a = (quiet ? 0 : total * 0.7) + (i / 10) * Math.PI * 2;
        const r = 1.38 + (i % 2) * 0.16;
        mesh.position.set(Math.cos(a) * r, 1.72 + Math.sin(a) * r * 0.82, -1.35 + i * 0.01);
        mesh.rotation.z = a * 2 + i;
        mesh.material.opacity = here;
      });
      ring(emerged);
    };
  },

  // Zizi's way home: a path through the night whose lanterns light up one pair after another, up to a small lit house
  zizi(holder) {
    const HILL = '#2b2460';
    const back = new Sketch().arc([0, 1.55, 0], 0, 1.75, 0, Math.PI * 2, 48, '#241d52', [0.95, 0], false);
    for (const [i, [x, y, r]] of ([[-1.05, 2.85, 0.06], [0.95, 2.95, 0.07], [-0.62, 3.2, 0.05], [0.55, 3.3, 0.05], [1.3, 2.4, 0.05], [-1.35, 2.3, 0.05]] as const).entries()) star(back, [x, y, 0.004], r, r * 0.4, 4, i % 2 ? '#fff6c4' : '#b9b3ff', 1);
    const sky = put(holder, back);
    sky.position.z = -1.8;
    // The path winds up behind her: [x, y, half width]
    const ROAD = [[0, -0.05, 0.75], [0.12, 0.6, 0.62], [-0.14, 1.25, 0.5], [0.16, 1.85, 0.36], [-0.06, 2.3, 0.23], [0.04, 2.62, 0.13]] as const;
    const road = new Sketch();
    const middle = new THREE.CatmullRomCurve3(ROAD.map(([x, y, w]) => new THREE.Vector3(x, y, w))).getPoints(24);
    for (const [grow, z, color] of [[0.05, 0, '#1b1540'], [0, 0.004, '#8a6bb8'], [-0.14, 0.008, '#a98ad2']] as const) {
      for (let i = 0; i < middle.length - 1; i++) {
        const [p, q] = [middle[i], middle[i + 1]];
        const [a, b] = [p.z * (1 + Math.min(0, grow) * 2) + Math.max(0, grow), q.z * (1 + Math.min(0, grow) * 2) + Math.max(0, grow)];
        road.leaf([p.x - a, p.y, z], [p.x + a, p.y, z], [q.x + b, q.y, z], color).leaf([p.x - a, p.y, z], [q.x + b, q.y, z], [q.x - b, q.y, z], color);
      }
    }
    // Round bushes on both sides
    for (const side of [-1, 1]) for (const [x, y, r] of [[1.25, 0.35, 0.4], [1.3, 1.05, 0.34], [1.05, 1.62, 0.27], [0.75, 2.12, 0.2]] as const) cloudlet(road, [side * x, y, 0.012], r, [[-0.5, 0, 0.5], [0.5, 0, 0.5], [0, 0.3, 0.6]], ['#1b1540', HILL, '#40358a']);
    const path = put(holder, road);
    path.position.z = -1.72;
    const home = new Sketch();
    for (const [grow, z, wall, roof] of [[0.02, 0, '#1b1540', '#1b1540'], [0, 0.004, '#f3d9a4', '#c4572f']] as const) {
      home.leaf([-0.13 - grow, -grow, z], [0.13 + grow, -grow, z], [0.13 + grow, 0.2, z], wall).leaf([-0.13 - grow, -grow, z], [0.13 + grow, 0.2, z], [-0.13 - grow, 0.2, z], wall);
      home.leaf([-0.2 - grow * 2, 0.18 - grow, z + 0.001], [0.2 + grow * 2, 0.18 - grow, z + 0.001], [0, 0.4 + grow * 1.6, z + 0.001], roof);
    }
    home.arc([0, 0.09, 0.008], 0, 0.06, 0, Math.PI * 2, 14, '#ffe01e', [1, 1], false).arc([0, 0.12, -0.002], 0.05, 0.5, 0, Math.PI * 2, 24, '#ffd84a', [0.55, 0], false);
    const house = put(holder, home);
    house.position.set(0.04, 2.6, -1.68);
    house.scale.setScalar(1.15);
    // Lanterns in pairs, near to far: [x, y, z, size]
    const POSTS = [[1.02, 0.08, -0.95, 0.95], [0.98, 1.02, -1.3, 0.7], [0.74, 1.72, -1.55, 0.5], [0.42, 2.26, -1.64, 0.36]] as const;
    const dark = new Sketch();
    const lit = POSTS.map(([x, y, z, size]) => {
      const light = new Sketch();
      for (const side of [-1, 1]) {
        const at = (dx: number, dy: number, dz: number): readonly [number, number, number] => [side * x + dx * size, y + dy * size, z + dz];
        dark.leaf(at(-0.035, 0, 0), at(0.035, 0, 0), at(0.025, 0.5, 0), '#2c3f74').leaf(at(-0.035, 0, 0), at(0.025, 0.5, 0), at(-0.025, 0.5, 0), '#2c3f74');
        dark.arc(at(0, 0.66, 0.002), 0, 0.2 * size, 0, Math.PI * 2, 18, '#1b2750', [1, 1], false).leaf(at(-0.13, 0.82, 0.003), at(0.13, 0.82, 0.003), at(0, 0.97, 0.003), '#2c3f74').arc(at(0, 0.66, 0.004), 0, 0.15 * size, 0, Math.PI * 2, 18, '#4b5488', [1, 1], false);
        light.arc(at(0, 0.66, 0.006), 0.13 * size, 0.55 * size, 0, Math.PI * 2, 24, '#ffd84a', [0.6, 0], false).arc(at(0, 0.66, 0.008), 0, 0.155 * size, 0, Math.PI * 2, 18, '#ffe01e', [1, 1], false).arc(at(-0.04, 0.71, 0.01), 0, 0.055 * size, 0, Math.PI * 2, 12, '#fffbd0', [1, 1], false);
      }
      return put(holder, light);
    });
    const posts = put(holder, dark);
    const ring = put(holder, new Sketch().arc([0, 0.03, 0], 0, 1.06, 0, Math.PI * 2, 40, '#ffe98a', [0.85, 0.5]).arc([0, 0.03, 0], 1.06, 1.13, 0, Math.PI * 2, 40, '#33284f', [1, 1]));
    const spark = moveInk();
    const dot = new Sketch().arc([0, 0, 0], 0.02, 0.085, 0, Math.PI * 2, 12, '#ffe01e', [0.7, 0], false).arc([0, 0, 0.002], 0, 0.03, 0, Math.PI * 2, 10, '#fffbd0', [1, 1], false).geometry();
    const flies = Array.from({ length: 9 }, (_, i) => {
      const mesh = new THREE.Mesh(dot, spark);
      const one = { mesh, x: -1.2 + ((i * 0.618) % 1) * 2.4, y: 0.35 + ((i * 0.41) % 1) * 2.1 };
      mesh.position.set(one.x, one.y, i % 3 ? -0.6 : 0.55);
      holder.add(mesh);
      return one;
    });
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.7 + emerged * 0.5);
      for (const mesh of [sky, path, posts]) mesh.material.opacity = here;
      // Now and then all of them blink twice: it is how she calls whoever is lost
      const t = total % 3.4;
      const blink = quiet ? 0 : beat(t, 2.5, 2.58, 2.62, 2.72) + beat(t, 2.84, 2.92, 2.96, 3.06);
      lit.forEach((mesh, i) => (mesh.material.opacity = quiet ? 1 : THREE.MathUtils.smoothstep(silhouette * 0.45 + emerged, 0.15 + i * 0.26, 0.38 + i * 0.26) * (1 - blink * 0.85)));
      house.material.opacity = quiet ? 1 : THREE.MathUtils.smoothstep(emerged, 0.75, 1);
      ring.scale.setScalar(0.8 + emerged * 0.3);
      ring.material.opacity = 0.35 + emerged * 0.65;
      spark.opacity = here * (1 - blink * 0.85);
      if (quiet) return;
      flies.forEach(({ mesh, x, y }, i) => {
        mesh.position.x = x + Math.sin(total * 0.7 + i * 2.1) * 0.22;
        mesh.position.y = y + Math.sin(total * 1.1 + i * 1.3) * 0.16;
      });
    };
  },

  // Nimbus's night: a round moon over a sea of clouds, and small sheep that jump a fence while she counts them
  nimbus(holder) {
    const moon = put(holder, new Sketch().arc([0, 0, 0], 0.78, 1.25, 0, Math.PI * 2, 40, '#fff2a8', [0.45, 0], false).arc([0, 0, 0.004], 0, 0.8, 0, Math.PI * 2, 40, '#ffefa0', [1, 1], false).arc([-0.24, 0.2, 0.008], 0, 0.15, 0, Math.PI * 2, 16, '#ffdf74', [1, 1], false).arc([0.28, -0.12, 0.008], 0, 0.11, 0, Math.PI * 2, 16, '#ffdf74', [1, 1], false).arc([0.12, 0.38, 0.008], 0, 0.07, 0, Math.PI * 2, 12, '#ffdf74', [1, 1], false));
    moon.position.set(0, 1.72, -1.7);
    const night = new Sketch();
    for (const [i, [x, y, r]] of ([[-1.2, 2.5, 0.09], [1.15, 2.7, 0.11], [-0.95, 3.1, 0.06], [0.5, 3.05, 0.07], [1.35, 1.95, 0.06], [-1.35, 1.75, 0.06]] as const).entries()) star(night, [x, y, 0], r, r * 0.42, i % 2 ? 4 : 5, i % 2 ? '#d8fff0' : '#ffe680', 1);
    const stars = put(holder, night);
    stars.position.z = -1.68;
    const BANK = [[-0.5, 0, 0.42], [0.45, 0.04, 0.46], [0, 0.16, 0.5], [-0.95, -0.1, 0.32], [0.95, -0.1, 0.34]] as const;
    // [x, y, z, size, tones]
    const NEAR = ['#4fc994', '#b6f8cd', '#f2fff7'] as const;
    const DISTANT = ['#3a9c86', '#7fdcb4', '#aef3cf'] as const;
    const banks = ([[-0.85, 0.42, -1.5, 0.85, DISTANT], [0.9, 0.46, -1.48, 0.85, DISTANT], [-1.05, 0.12, -1.0, 0.62, NEAR], [1.05, 0.12, -0.98, 0.62, NEAR]] as const).map(([x, y, z, size, tones]) => {
      const mesh = put(holder, cloudlet(new Sketch(), [0, 0, 0], size, BANK, tones));
      mesh.position.set(x, y, z);
      return mesh;
    });
    const rail = new Sketch();
    const bar = (x0: number, y0: number, x1: number, y1: number, z: number, color: string): void => { rail.leaf([x0, y0, z], [x1, y0, z], [x1, y1, z], color).leaf([x0, y0, z], [x1, y1, z], [x0, y1, z], color); };
    for (const [grow, z, color] of [[0.022, 0, '#7a5a1c'], [0, 0.004, '#ffd873']] as const) {
      for (const y of [0.14, 0.3]) bar(-0.4 - grow, y - 0.03 - grow, 0.4 + grow, y + 0.03 + grow, z, color);
      for (const x of [-0.28, 0, 0.28]) bar(x - 0.035 - grow, -grow, x + 0.035 + grow, 0.44 + grow, z + 0.001, color);
    }
    const fence = put(holder, rail);
    fence.position.set(0, 2.42, -1.4);
    fence.scale.setScalar(0.8);
    const lamb = new Sketch();
    for (const x of [-0.13, -0.05, 0.06, 0.14]) lamb.leaf([x - 0.026, -0.22, 0], [x + 0.026, -0.22, 0], [x + 0.03, 0, 0], '#0d6a52').leaf([x - 0.026, -0.22, 0], [x + 0.03, 0, 0], [x - 0.03, 0, 0], '#0d6a52');
    cloudlet(lamb, [0, 0, 0.004], 0.3, [[-0.5, 0, 0.4], [0.5, 0, 0.4], [0, 0.22, 0.5], [0, -0.14, 0.42]], ['#0b5a45', '#b6f8cd', '#f4fff8']);
    lamb.arc([0.25, 0.05, 0.02], 0, 0.1, 0, Math.PI * 2, 14, '#0d6a52', [1, 1], false).arc([0.27, 0.07, 0.024], 0, 0.02, 0, Math.PI * 2, 8, '#f4fff8', [1, 1], false);
    const lambs = [0, 1, 2].map((i) => {
      const mesh = put(holder, lamb);
      mesh.position.set(-0.8 + i * 0.8, i === 1 ? 3 : 2.6, -1.38 + i * 0.01);
      return mesh;
    });
    const ring = put(holder, new Sketch().arc([0, 0.03, 0], 0, 1.06, 0, Math.PI * 2, 40, '#c9ffe2', [0.8, 0.6]).arc([0, 0.03, 0], 1.06, 1.13, 0, Math.PI * 2, 40, '#ffd873', [1, 1]));
    const cotton = moveInk();
    const tuft = cloudlet(new Sketch(), [0, 0, 0], 0.075, [[-0.5, 0, 0.5], [0.5, 0, 0.5], [0, 0.3, 0.6]], ['', '#c9ffe2', '#ffffff']).geometry();
    const flying = Array.from({ length: 10 }, (_, i) => {
      const mesh = new THREE.Mesh(tuft, cotton);
      const one = { mesh, x: -1.25 + ((i * 0.618) % 1) * 2.5, y: (i * 0.41) % 2.6, fast: 0.12 + (i % 4) * 0.04 };
      mesh.position.set(one.x, one.y, i % 3 ? -0.6 : 0.55);
      holder.add(mesh);
      return one;
    });
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.7 + emerged * 0.5);
      moon.scale.setScalar(0.7 + here * 0.3);
      moon.material.opacity = here;
      stars.material.opacity = here * (quiet ? 1 : 0.8 + Math.sin(total * 2.4) * 0.2);
      banks.forEach((bank, i) => {
        const side = i % 2 ? 1 : -1;
        bank.position.x = side * ((i < 2 ? 0.88 : 1.05) + (1 - here) * 0.8) + (quiet ? 0 : Math.sin(total * 0.5 + i) * 0.05);
        bank.material.opacity = here;
      });
      fence.material.opacity = here;
      lambs.forEach((mesh, i) => {
        if (!quiet) {
          // One after the other, for ever: that is the point of counting them
          const t = (total * 0.3 + i / 3) % 1;
          mesh.position.x = -1.45 + t * 2.9;
          const leap = Math.max(0, 1 - Math.abs(t - 0.5) / 0.2);
          mesh.position.y = 2.62 + Math.sin((leap * Math.PI) / 2) * 0.52 + Math.abs(Math.sin(t * 22)) * 0.05 * (leap ? 0 : 1);
          mesh.rotation.z = leap ? (0.5 - t) * 1.6 : 0;
          mesh.material.opacity = here * beat(t, 0, 0.1, 0.9, 1);
        }
      });
      ring.scale.setScalar(0.8 + emerged * 0.3);
      ring.material.opacity = 0.35 + emerged * 0.65;
      cotton.opacity = here;
      if (quiet) return;
      for (const { mesh, x, y, fast } of flying) {
        mesh.position.y = (y + total * fast) % 2.6;
        mesh.position.x = x + Math.sin(total * 0.8 + y * 5) * 0.16;
      }
    };
  },

  // Folhito's clearing: great leaves open like a fan behind him, sun comes through, and he stands on a round of grass
  folhito(holder) {
    const shafts = [[-0.95, 0.5], [-0.1, 0.62], [0.85, 0.5]].map(([x, wide], i) => {
      const s = new Sketch().leaf([x - wide * 0.35 + 0.7, 4.6, 0], [x - wide, 0, 0], [x + wide, 0, 0], '#fff2a0', [0.7, 0, 0]).leaf([x - wide * 0.35 + 0.7, 4.6, 0], [x + wide, 0, 0], [x + wide * 0.35 + 0.7, 4.6, 0], '#fff2a0', [0.7, 0, 0.7]);
      const mesh = put(holder, s);
      mesh.position.z = -1.7 + i * 0.02;
      return mesh;
    });
    // [side tilt, height, tones]: from the outside in, the tall one last
    const DARK = ['#0b6b3a', '#0f9650', '#2cc474', '#8fdc4e'] as const;
    const LIGHT = ['#ffd23c', '#17b560', '#6fee9a', '#c8f56a'] as const;
    const FAN = [[1.18, 1.75, DARK], [-1.18, 1.75, DARK], [0.78, 2.15, LIGHT], [-0.78, 2.15, LIGHT], [0.38, 2.45, DARK], [-0.38, 2.45, DARK], [0, 2.75, LIGHT]] as const;
    const fan = FAN.map(([tilt, high, tones], i) => {
      const mesh = put(holder, broadLeaf(new Sketch(), [0, 0, 0], high, high * 0.25, -Math.sign(tilt) * 0.12, tones));
      mesh.position.set(-tilt * 0.22, 0.08, -1.25 + i * 0.05);
      return mesh;
    });
    const lawn = put(holder, new Sketch().arc([0, 0.03, 0], 0, 1.08, 0, Math.PI * 2, 40, '#8fe07a', [0.85, 0.7]).arc([0, 0.03, 0], 1.08, 1.15, 0, Math.PI * 2, 40, '#ffd23c', [1, 1]));
    // Tufts and small flowers round the edge
    const edge = new Sketch();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.1;
      const [x, z] = [Math.cos(a) * 1.02, Math.sin(a) * 1.02];
      if (z > 0.55 && Math.abs(x) < 0.45) continue;
      for (const d of [-0.06, 0, 0.06]) edge.leaf([x + d - 0.025, 0.03, z], [x + d + 0.025, 0.03, z], [x + d * 2, 0.16 + (d ? 0 : 0.07), z], d ? '#17b560' : '#3ddc84');
      if (i % 3 === 0) star(edge, [x + 0.03, 0.27, z + 0.01], 0.07, 0.03, 5, i % 2 ? '#fff6e0' : '#ffd23c', 1);
    }
    const tufts = put(holder, edge);
    const drift = moveInk();
    const small = new Sketch().leaf([0, -0.09, 0], [0.042, 0, 0], [0, 0.09, 0], '#17b560').leaf([0, -0.09, 0], [0, 0.09, 0], [-0.042, 0, 0], '#8ff0a8').geometry();
    const falling = Array.from({ length: 12 }, (_, i) => {
      const mesh = new THREE.Mesh(small, drift);
      const one = { mesh, x: -1.3 + ((i * 0.618) % 1) * 2.6, y: (i * 0.41) % 3, fast: 0.24 + (i % 4) * 0.06 };
      mesh.position.set(one.x, one.y, i % 3 ? -0.55 : 0.5);
      mesh.rotation.z = i;
      holder.add(mesh);
      return one;
    });
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.7 + emerged * 0.5);
      shafts.forEach((shaft, i) => (shaft.material.opacity = here * (quiet ? 0.7 : 0.62 + Math.sin(total * 0.8 + i * 2) * 0.16)));
      fan.forEach((leaf, i) => {
        const pair = i >> 1;
        // The tallest one opens when he steps out
        const grown = quiet ? 1 : i === 6 ? Math.min(1, emerged * 2.5) : beat(here, 0.1 + pair * 0.18, 0.3 + pair * 0.18, 2, 3);
        leaf.visible = grown > 0;
        leaf.scale.setScalar(Math.max(0.001, grown));
        leaf.rotation.z = FAN[i][0] * (0.25 + grown * 0.75) + (quiet ? 0 : Math.sin(total * 1.1 + i) * 0.025);
      });
      lawn.scale.setScalar(0.8 + emerged * 0.3);
      lawn.material.opacity = 0.35 + emerged * 0.65;
      tufts.scale.set(0.8 + emerged * 0.3, Math.max(0.001, emerged), 0.8 + emerged * 0.3);
      drift.opacity = here;
      if (quiet) return;
      for (const { mesh, x, y, fast } of falling) {
        mesh.position.y = 3 - ((y + total * fast) % 3);
        mesh.position.x = x + Math.sin(total * 1.3 + y * 5) * 0.22;
        mesh.rotation.set(total * fast * 3, total * 0.9 + y, Math.sin(total * 1.3 + y * 5) * 0.9);
      }
    };
  },

  // Pinguito's rink at night: green lights in the sky, a crown of ice that grows round him, snow, and the line of his skates
  pinguito(holder) {
    const INK = '#123a86';
    const veils = [['#3df0c0', 2.5, 0.2, 0.62], ['#29cfff', 2.05, 0.9, 0.5], ['#8f7cff', 2.95, 1.7, 0.42]].map(([color, y, shift, high], i) => {
      const s = new Sketch();
      const at = (n: number) => { const x = -1.9 + (n / 20) * 3.8; return [x, Number(y) + Math.sin(x * 1.7 + Number(shift)) * 0.2] as const; };
      for (let n = 0; n < 20; n++) {
        const [[x0, y0], [x1, y1]] = [at(n), at(n + 1)];
        const h = Number(high);
        s.leaf([x0, y0, 0], [x1, y1, 0], [x1, y1 + h, 0], String(color), [0.85, 0.85, 0]).leaf([x0, y0, 0], [x1, y1 + h, 0], [x0, y0 + h, 0], String(color), [0.85, 0, 0]);
        s.leaf([x0, y0, 0], [x1, y1 - h * 0.3, 0], [x1, y1, 0], String(color), [0.85, 0, 0.85]).leaf([x0, y0, 0], [x0, y0 - h * 0.3, 0], [x1, y1 - h * 0.3, 0], String(color), [0.85, 0, 0]);
      }
      const mesh = put(holder, s);
      mesh.position.z = -1.6 + i * 0.03;
      return mesh;
    });
    const BLOCKS = [[-0.55, 1.5, 0.17, -0.1], [0.55, 1.5, 0.17, 0.1], [-0.92, 1.15, 0.17, -0.2], [0.92, 1.15, 0.17, 0.2], [-1.22, 0.7, 0.14, -0.32], [1.22, 0.7, 0.14, 0.32]] as const;
    const blocks = BLOCKS.map(([x, high, r, lean], i) => {
      const mesh = put(holder, new Sketch().solid([0, 0, 0], [[0, r * 0.85], [high * 0.72, r], [high, 0]], 6, ['#2b9fe0', '#74d8f7', '#dcfaff'], { ink: INK, lean: [lean, 0], edge: 0.024, spin: 0.4 + i * 0.7 }));
      mesh.position.set(x, 0, -0.85 + (i >> 1) * 0.1);
      return mesh;
    });
    const ring = put(holder, new Sketch().arc([0, 0.03, 0], 0, 1.06, 0, Math.PI * 2, 40, '#bff4ff', [0.75, 0.55]).arc([0, 0.03, 0], 1.06, 1.13, 0, Math.PI * 2, 40, '#29cfff', [1, 1]));
    // An eight left on the ice by the skates
    const eight = new Sketch();
    for (let i = 0; i < 40; i++) {
      const at = (n: number, d: number) => { const a = (n / 40) * Math.PI * 2; return [Math.sin(a) * (0.86 + d), 0.036, Math.sin(a * 2) * (0.42 + d) + 0.28] as const; };
      eight.leaf(at(i, -0.02), at(i, 0.02), at(i + 1, 0.02), '#ffffff').leaf(at(i, -0.02), at(i + 1, 0.02), at(i + 1, -0.02), '#ffffff');
    }
    const lines = put(holder, eight);
    const flakeInk = moveInk();
    const flake = new Sketch();
    for (let a = 0; a < 3; a++) {
      const [c, n] = [Math.cos((a * Math.PI) / 3), Math.sin((a * Math.PI) / 3)];
      flake.leaf([-c * 0.06 - n * 0.009, -n * 0.06 + c * 0.009, 0], [-c * 0.06 + n * 0.009, -n * 0.06 - c * 0.009, 0], [c * 0.06, n * 0.06, 0], '#ffffff').leaf([c * 0.06 - n * 0.009, n * 0.06 + c * 0.009, 0], [c * 0.06 + n * 0.009, n * 0.06 - c * 0.009, 0], [-c * 0.06, -n * 0.06, 0], '#ffffff');
    }
    const flakeGeo = flake.geometry();
    const flakes = Array.from({ length: 18 }, (_, i) => {
      const mesh = new THREE.Mesh(flakeGeo, flakeInk);
      const one = { mesh, x: -1.35 + ((i * 0.618) % 1) * 2.7, y: (i * 0.41) % 3, fast: 0.22 + (i % 4) * 0.07 };
      mesh.position.set(one.x, one.y, -0.5 - (i % 4) * 0.09);
      mesh.scale.setScalar(0.7 + (i % 3) * 0.4);
      holder.add(mesh);
      return one;
    });
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.7 + emerged * 0.5);
      veils.forEach((veil, i) => {
        veil.position.x = quiet ? 0 : Math.sin(total * 0.5 + i * 2) * 0.14;
        veil.scale.y = quiet ? 1 : 1 + Math.sin(total * 0.9 + i) * 0.05;
        veil.material.opacity = here * (0.8 - i * 0.12);
      });
      blocks.forEach((block, i) => {
        // From the outside in, in pairs; the two tall ones when he steps out
        const from = 0.12 + (2 - (i >> 1)) * 0.22;
        const grown = quiet ? 1 : i < 2 ? Math.min(1, emerged * 2.5) : beat(here, from, from + 0.2, 2, 3);
        block.visible = grown > 0;
        block.scale.set(0.6 + grown * 0.4, Math.max(0.001, grown), 0.6 + grown * 0.4);
      });
      ring.scale.setScalar(0.8 + emerged * 0.3);
      ring.material.opacity = 0.35 + emerged * 0.65;
      lines.material.opacity = emerged;
      flakeInk.opacity = here;
      if (quiet) return;
      for (const { mesh, x, y, fast } of flakes) {
        mesh.position.y = 3 - ((y + total * fast) % 3);
        mesh.position.x = x + Math.sin(total * 0.9 + y * 5) * 0.12;
        mesh.rotation.z = total * fast * 2;
      }
    };
  },

  // Salamira's kitchen: a stone hearth roars behind her, shelves of tonics line up on both sides, bubbles rise
  salamira(holder) {
    const INK = '#201633';
    const quad = (s: Sketch, x0: number, y0: number, x1: number, y1: number, z: number, color: string): Sketch => s.leaf([x0, y0, z], [x1, y0, z], [x1, y1, z], color).leaf([x0, y0, z], [x1, y1, z], [x0, y1, z], color);
    const oven = new Sketch().arc([0, 0, 0], 0, 1.02, 0, Math.PI * 2, 40, '#ff8a1e', [1, 0.95], false).arc([0, 0, 0.002], 0, 0.72, 0, Math.PI * 2, 40, '#ffc93a', [1, 0], false);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      oven.arc([0, 0, 0.004], 1, 1.27, a, a + Math.PI / 8, 3, INK, [1, 1], false).arc([0, 0, 0.008], 1.03, 1.24, a + 0.02, a + Math.PI / 8 - 0.02, 3, i % 2 ? '#7a2b48' : '#93375a', [1, 1], false);
    }
    const hearth = put(holder, oven);
    // Tongues of fire along the bottom of the hearth, each on its own beat
    const flames = [[-0.72, 0.2, 0.95], [0.72, 0.2, 1], [-0.4, 0.25, 1.4], [0.42, 0.25, 1.32], [0, 0.32, 1.85]].map(([x, w, h], i) => {
      const s = new Sketch();
      for (const [size, z, color] of [[1, 0, '#d8371c'], [0.82, 0.004, '#ff7d1a'], [0.48, 0.008, '#ffdf38']] as const) {
        const lean = (i % 2 ? 0.12 : -0.12) * size;
        s.leaf([-w * size, h * size * 0.3, z], [0, 0, z], [w * size, h * size * 0.3, z], color).leaf([-w * size, h * size * 0.3, z], [w * size, h * size * 0.3, z], [lean, h * size, z], color);
      }
      const mesh = put(holder, s);
      mesh.position.set(x, 0.28, -0.98 + i * 0.012);
      return mesh;
    });
    // Two shelves a side, with tonics of every colour
    const TONICS = ['#ff7d1a', '#5fd63a', '#29b6ff', '#e62a68', '#ffc91a', '#a86bff'];
    const shelves = [-1, 1].map((side) => {
      const s = new Sketch();
      [0.98, 1.72].forEach((y, row) => {
        quad(s, -0.36, y - 0.1, 0.36, y, 0, INK);
        quad(s, -0.335, y - 0.08, 0.335, y - 0.02, 0.004, '#a5674a');
        [-0.2, 0.06, 0.26].forEach((x, i) => {
          const r = i === 2 ? 0.075 : 0.115;
          const color = TONICS[(row * 3 + i + (side > 0 ? 2 : 0)) % TONICS.length];
          quad(s, x - r * 0.42, y + r * 1.6, x + r * 0.42, y + r * 2.7, 0.006, INK);
          s.arc([x, y + r, 0.008], 0, r + 0.02, 0, Math.PI * 2, 18, INK, [1, 1], false);
          quad(s, x - r * 0.26, y + r * 1.5, x + r * 0.26, y + r * 2.45, 0.01, '#ffecc8');
          s.arc([x, y + r, 0.012], 0, r, 0, Math.PI * 2, 18, color, [1, 1], false).arc([x - r * 0.35, y + r * 1.35, 0.016], 0, r * 0.26, 0, Math.PI * 2, 8, '#ffffff', [0.9, 0.9], false);
        });
      });
      const mesh = put(holder, s);
      mesh.position.set(side * 1.02, 0, -0.8);
      return mesh;
    });
    const ring = put(holder, new Sketch().arc([0, 0.03, 0], 0.62, 1.06, 0, Math.PI * 2, 36, '#ff5a2a', [0, 0.8]).arc([0, 0.03, 0], 1.06, 1.13, 0, Math.PI * 2, 36, '#ffc91a', [1, 1]));
    const bubbleInk = moveInk();
    const bubbleGeo = new Sketch().arc([0, 0, 0], 0, 0.07, 0, Math.PI * 2, 14, '#ff9a2a', [0.9, 0.9], false).arc([0, 0, 0.004], 0.058, 0.074, 0, Math.PI * 2, 14, '#fff0b0', [1, 1], false).arc([-0.022, 0.024, 0.006], 0, 0.016, 0, Math.PI * 2, 8, '#ffffff', [1, 1], false).geometry();
    const bubbles = Array.from({ length: 14 }, (_, i) => {
      const mesh = new THREE.Mesh(bubbleGeo, bubbleInk);
      const one = { mesh, x: (i % 2 ? 1 : -1) * (0.5 + ((i * 0.37) % 0.75)), y: (i * 0.43) % 2.6, fast: 0.3 + (i % 4) * 0.09 };
      mesh.position.set(one.x, one.y, 0.05 - (i % 4) * 0.15);
      mesh.scale.setScalar(0.6 + (i % 3) * 0.35);
      holder.add(mesh);
      return one;
    });
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.7 + emerged * 0.5);
      hearth.position.set(0, 1.3, -1);
      hearth.scale.setScalar(0.8 + here * 0.2);
      hearth.material.opacity = here;
      flames.forEach((flame, i) => {
        const lit = quiet ? 1 : beat(here, 0.15 + i * 0.12, 0.4 + i * 0.12, 2, 3);
        flame.scale.set(1, Math.max(0.001, lit * (quiet ? 1 : 1 + Math.sin(total * 6 + i * 1.9) * 0.08)), 1);
        flame.material.opacity = lit;
      });
      shelves.forEach((shelf, i) => {
        shelf.position.x = (i ? 1 : -1) * (1.02 + (1 - here) * 0.5);
        shelf.material.opacity = Math.max(0, here * 1.5 - 0.5);
      });
      ring.scale.setScalar(0.8 + emerged * 0.3);
      ring.material.opacity = 0.35 + emerged * 0.65;
      bubbleInk.opacity = here;
      if (quiet) return;
      for (const { mesh, x, y, fast } of bubbles) {
        mesh.position.y = (y + total * fast) % 2.6;
        mesh.position.x = x + Math.sin(total * 1.8 + y * 5) * 0.06;
      }
    };
  },

  // Mochi's nursery: clouds gather under the moon, a mobile of stars comes down on its strings, dreams float up
  mochi(holder) {
    const bank = (puffs: readonly (readonly [number, number, number])[], tones: readonly [string, string, string]) => {
      const s = new Sketch();
      for (const [grow, color, lift] of [[0.035, tones[0], 0], [0, tones[1], 0], [-0.035, tones[2], 0.03]] as const) for (const [x, y, r] of puffs) s.arc([x, y + lift, 0], 0, r + grow, 0, Math.PI * 2, 28, color, [1, 1], false);
      return put(holder, s);
    };
    const far = bank([[-1.45, 0.3, 0.42], [-0.85, 0.5, 0.5], [-0.2, 0.42, 0.46], [0.45, 0.52, 0.5], [1.05, 0.42, 0.46], [1.6, 0.26, 0.4]], ['#5b3fb0', '#8d74e0', '#a48cf0']);
    const near = bank([[-1.3, 0, 0.34], [-0.75, 0.06, 0.38], [-0.1, 0, 0.34], [0.5, 0.05, 0.38], [1.15, 0, 0.36]], ['#8d74e0', '#e4d9ff', '#fffaf0']);
    const STRINGS = [[-1.3, 1.55, 0.2], [-0.78, 2.15, 0.15], [0.8, 2.2, 0.17], [1.32, 1.6, 0.2], [0, 2.45, 0.22]] as const;
    const mobile = STRINGS.map(([x, y, size], i) => {
      const s = new Sketch().ribbon([[0, 0, 0], [0, y - 4.4, 0]], () => 0.009, [1, 0, 0], '#ffe9a3', () => 0.8);
      star(star(star(s, [0, y - 4.4, 0.002], size * 1.22, size * 0.62, 5, '#7a4a00', 1), [0, y - 4.4, 0.006], size, size * 0.5, 5, '#ffc61c', 1), [0, y - 4.4, 0.01], size * 0.55, size * 0.27, 5, '#fff3b8', 1);
      const mesh = put(holder, s);
      mesh.position.set(x, 4.4, -0.7 - i * 0.02);
      return mesh;
    });
    const dreamInk = moveInk();
    const dreamGeo = star(new Sketch().arc([0, 0, 0], 0, 0.15, 0, Math.PI * 2, 22, '#b890ff', [0.35, 0.75], false).arc([0, 0, 0.002], 0.15, 0.168, 0, Math.PI * 2, 22, '#f0e4ff', [1, 1], false).arc([-0.055, 0.065, 0.004], 0, 0.026, 0, Math.PI * 2, 10, '#ffffff', [1, 1], false), [0, -0.01, 0.003], 0.07, 0.034, 5, '#fff3b8', 1).geometry();
    const dreams = Array.from({ length: 9 }, (_, i) => {
      const mesh = new THREE.Mesh(dreamGeo, dreamInk);
      const one = { mesh, x: (i % 2 ? 1 : -1) * (0.8 + (i % 4) * 0.2), y: (i * 0.43) % 2.6, fast: 0.2 + (i % 3) * 0.08, size: 0.6 + (i % 3) * 0.3 };
      mesh.position.set(one.x, 0.4 + one.y, -0.4 - (i % 3) * 0.05);
      mesh.scale.setScalar(one.size);
      holder.add(mesh);
      return one;
    });
    return (_dt, total, emerged, silhouette, quiet) => {
      const here = quiet ? 1 : Math.min(1, silhouette * 0.7 + emerged * 0.5);
      far.position.set(quiet ? 0 : Math.sin(total * 0.5) * 0.06, -0.55 + here * 0.45, -0.95);
      near.position.set(quiet ? 0 : Math.sin(total * 0.7 + 1) * 0.08, -0.5 + here * 0.28, -0.6);
      far.material.opacity = here * 0.9;
      near.material.opacity = here;
      mobile.forEach((one, i) => {
        // Each star comes down in turn and keeps swinging on its string
        const down = quiet ? 1 : beat(here, i * 0.12, i * 0.12 + 0.4, 2, 3);
        one.position.y = 4.4 + (1 - down) * 3;
        one.rotation.z = quiet ? 0 : Math.sin(total * 1.3 + i * 1.4) * 0.05;
      });
      dreamInk.opacity = 0.3 + here * 0.7;
      if (quiet) return;
      for (const { mesh, x, y, fast, size } of dreams) {
        const up = (y + total * fast) % 2.6;
        mesh.position.set(x + Math.sin(total * 1.2 + y * 4) * 0.08, 0.4 + up, mesh.position.z);
        mesh.scale.setScalar(size * Math.min(1, up * 4, (2.6 - up) * 4));
      }
    };
  },
};
