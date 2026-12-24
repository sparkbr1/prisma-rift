import * as THREE from 'three';
import type { ComingHero } from './creatureMeshes';
import type { AnimatedRig } from './models3d';
import { Sketch, beat, lightning, moveInk, star } from './skillMoves';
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
