// Mochi: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0105;
const PLUM = '#7a2f70', LIGHT = '#a4509a', IVORY = '#fff3cf', PINK = '#ec7cba', GOLD = '#ffc61c', PALE = '#ffee8e', SHADE = '#e79a08', ORANGE = '#f8981a', LINE = '#201633';
const gem = (x, y) => (y > 0.35 ? '#9cf0ff' : x > 0.35 ? '#1684ee' : y < -0.35 ? '#0f6ae0' : '#25ccff');
const facet = (x, y) => (x + y > 0.25 ? PALE : x + y < -0.35 ? SHADE : GOLD);
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.41, 0.02];
// A cabeça e o corpo são modelados de frente e girados sobre a lua: o corpo quase de lado, o rosto para quem olha
const BODY = { place: [-0.1, 0.255, 0.15], turn: -1.18 }, FACE = { place: [-0.16, 0.245, 0.17], turn: -0.8 };

export default {
  size: 0.92,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 165, shadeSteps: 3, glow: 0.16 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    moon: { pivot: [0, 0, 0] },
    pendant: { pivot: [0.238, 1.36, 0], role: 'tail' },
    torso: { pivot: [0, 0, 0], ...BODY },
    // Meio virado para quem olha: aparece inteiro de frente e de perfil
    brooch: { pivot: [0, 0, 0], place: [-0.385, 0.25, 0.33], turn: -0.55 },
    head: { pivot: HEAD, role: 'head', ...FACE },
    ...faces(HEAD),
    ear: { pivot: [0.15, 0.6, -0.04], role: 'ear', twin: true },
    bubble: { pivot: [-0.25, 0.44, 0.32], role: 'bubble', onHead: true },
  },
  pieces: {
    cabeca: piece('head', PLUM, 0.3, soft),
    mancha: piece('head', IVORY, 0.25, { ...soft, ink: 0 }),
    topete: piece('head', IVORY, 0.22, soft),
    orelha: piece('ear', PLUM, 0.2, soft),
    orelha_dentro: piece('ear', PINK, 0.15, { ...soft, ink: 0 }),
    bolha: { part: 'bubble', layer: 'paint', color: '#c99bfa', ink: INK, error: 0.15, soft: true },
    corpo: piece('torso', PLUM, 0.45, soft),
    ancas: piece('torso', PLUM, 0.4, { ...pair, ...soft }),
    bracos: piece('torso', PLUM, 0.4, { ...pair, ...soft }),
    patas: piece('torso', IVORY, 0.4, { ...pair, ...soft }),
    pulseiras: piece('torso', GOLD, 0.3, pair),
    cauda: piece('torso', IVORY, 0.2, soft),
    manta: piece('torso', ORANGE, 0.2, soft),
    manta_barra: piece('torso', GOLD, 0.15, soft),
    gola: piece('torso', '#e07d12', 0.2, soft),
    gola_barra: piece('torso', GOLD, 0.15, soft),
    broche: piece('brooch', GOLD, 0.1),
    broche_gema: { part: 'brooch', layer: 'paint', facets: gem, ink: INK * 0.6, error: 0.15 },
    lua: piece('moon', '#ffd024', 0.2, soft),
    pingente_aro: piece('pendant', GOLD, 0.3, soft),
    pingente_estrela: { part: 'pendant', layer: 'paint', facets: facet, ink: INK, error: 0.1 },
    pingente_sino: piece('pendant', IVORY, 0.25),
    pingente_barra: piece('pendant', GOLD, 0.25),
  },
  paint({ projector, brush, decal }) {
    // Traço de largura constante ao longo de uma curva; `w` pode variar por ponto
    const stroke = (b, color, lift, pts, w, nu, sides) => {
      const side = (s) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]), h = (Array.isArray(w) ? w[i] : w) * s; return [p[0] - ((c[1] - a[1]) / l) * h, p[1] + ((c[0] - a[0]) / l) * h]; });
      b.band(color, lift, side(0.5), side(-0.5), nu, 1, sides);
    };
    // Estrela de cinco pontas, em leque a partir do centro
    const star = (b, color, lift, x, y, r) => {
      const rim = Array.from({ length: 11 }, (_, i) => { const a = (i * Math.PI) / 5, q = i % 2 ? r * 0.5 : r; return [x + Math.sin(a) * q, y + Math.cos(a) * q]; });
      b.zigzag(color, lift, rim, rim.map(() => [x, y]), 10, 2, [1]);
    };
    // Rosto: olhos fechados em arco, bochechas e sorriso
    const face = projector('cabeca'), eyes = brush(500, 'gaze', 'paint', face);
    stroke(eyes, LINE, 0.005, [[42, 238], [49, 256], [66, 264], [83, 256], [91, 240]], [6, 10, 12, 11, 8], 14);
    stroke(eyes, LINE, 0.005, [[88, 246], [95, 246], [102, 252]], [8, 6, 2], 5);
    // De três quartos: de frente, a ponta da tromba fica diante da bochecha direita dela
    for (const m of [1, -1]) brush(500, 'head', 'paint', projector('cabeca', 45 * m)).spot('#f58ac0', 0.005, -12 * m, 217, 15, 9, [1]);
    // O sorriso fica ao lado da tromba, que cai para a direita dela
    stroke(brush(500, 'head', 'paint', projector('cabeca', 45)), LINE, 0.005, [[-70, 168], [-55, 169], [-44, 177], [-38, 189]], [3, 6, 6, 3], 8, [1]);
    stroke(brush(500, 'head', 'paint', projector('cabeca', -90)), LINE, 0.005, [[122, 172], [106, 176], [95, 186], [90, 198]], [3, 6, 6, 3], 8, [1]);
    star(brush(500, 'head', 'paint', projector('mancha')), '#ffb912', 0.005, 0, 312, 30);
    // Luz das orelhas e da cabeça
    const ears = brush(500, 'ear', 'skin', projector('orelha'));
    stroke(ears, LIGHT, 0.005, [[70, 398], [100, 419], [132, 418], [158, 398]], [2, 8, 8, 2], 10, [1]);
    // Bolha: brilhos
    const bubble = brush(500, 'bubble', 'paint', projector('bolha'));
    bubble.spot('#e6cdff', 0.004, -143, 268, 27, 25, [1]);
    bubble.spot('#ffffff', 0.007, -153, 281, 10, 9, [1]);
    // Corpo: dedos, luz das ancas e estrelas da manta
    const paws = brush(500, 'torso', 'skin', projector('patas'));
    for (const x of [42, 64]) stroke(paws, '#b98f7a', 0.005, [[x, 14], [x, 26], [x + (x < 50 ? 3 : -3), 38]], 4, 5);
    const shine = [[86, 116], [112, 136], [150, 146], [190, 138], [216, 118]];
    stroke(brush(500, 'torso', 'skin', projector('ancas', 90)), LIGHT, 0.006, shine, [2, 9, 11, 9, 2], 12);
    const cloth = (turn) => brush(500, 'torso', 'skin', projector('manta', turn));
    star(cloth(90), IVORY, 0.007, 122, 218, 38);
    star(cloth(-90), IVORY, 0.007, -122, 218, 38);
    star(cloth(180), IVORY, 0.007, 0, 210, 42);
    // Lua: luz larga por dentro, reflexos e sombra na borda de baixo, na frente e nas costas
    for (const turn of [0, 180]) {
      const b = brush(500, 'moon', 'skin', projector('lua', turn)), m = turn ? -1 : 1;
      const arc = (color, lift, a0, a1, r0, r1) => {
        const at = (r) => Array.from({ length: 13 }, (_, i) => { const t = i / 12, a = ((a0 + (a1 - a0) * t) * Math.PI) / 180, q = r(Math.sin(t * Math.PI)); return [m * Math.cos(a) * q, 367 + Math.sin(a) * q]; });
        b.band(color, lift, at(r0), at(r1), 20, 2, [1]);
      };
      arc(SHADE, 0.005, 190, 335, () => 353, (s) => 353 - 26 * s);
      arc(PALE, 0.005, 84, 158, () => 346, (s) => 346 - 32 * s);
      arc('#fffbd6', 0.0065, 146, 156, () => 330, () => 300);
      arc('#fffbd6', 0.0065, 160, 163, () => 330, () => 300);
      arc(PALE, 0.005, 262, 330, (s) => 322 + 10 * s, (s) => 322 - 14 * s);
      arc('#fffbd6', 0.0065, 296, 310, () => 326, () => 312);
    }
    moods('mochi', decal, face, 248 / 500, LINE);
  },
};
