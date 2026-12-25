// Sólon: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 420;
const PURPLE = '#9a2fd6', CREAM = '#fff3cf', GOLD = '#ffcc3e', CYAN = '#3ce0ff', LINE = '#140a3c';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.88, 0];

export default {
  size: 0.98,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 170, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ...faces(HEAD),
    armR: { pivot: [-0.2, 0.71, 0], role: 'arm' },
    armL: { pivot: [0.2, 0.71, 0], role: 'arm' },
    tail: { pivot: [0, 0.28, -0.14], role: 'tail' },
    // Só o ponteiro gira
    hand: { pivot: [0.395, 0.443, 0.21], role: 'hand', on: 'armL' },
  },
  pieces: {
    corpo: piece('body', PURPLE, 0.4, soft),
    barriga: piece('body', CREAM, 0.4, { ...soft, ink: 0.004 }),
    perna: piece('body', PURPLE, 0.35, { ...pair, ...soft }),
    dedos: piece('body', GOLD, 0.3, { ...pair, ...soft }),
    gola: piece('body', PURPLE, 0.35, soft),
    pescoco: piece('body', CREAM, 0.35, soft),
    colar: piece('body', GOLD, 0.25, soft),
    gema: piece('body', CYAN, 0.1),
    braco_d: piece('armR', PURPLE, 0.35, soft),
    punho_d: piece('armR', GOLD, 0.3, soft),
    mao_d: piece('armR', CREAM, 0.35, soft),
    braco_e: piece('armL', PURPLE, 0.35, soft),
    punho_e: piece('armL', GOLD, 0.3, soft),
    mao_e: piece('armL', CREAM, 0.35, soft),
    disco: piece('armL', PURPLE, 0.3, soft),
    aro: piece('armL', GOLD, 0.3, soft),
    ponteiro: piece('hand', '#ffd95e', 0.2, soft),
    rosto: piece('head', CREAM, 0.4, soft),
    capuz: piece('head', PURPLE, 0.45, soft),
    placas: piece('head', PURPLE, 0.35, soft),
    cauda: piece('tail', PURPLE, 0.3, soft),
    filetes: piece('tail', GOLD, 0.2, soft),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('rosto'), eyes = brush(U, 'gaze', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 52, Y = 428;
    // Olhos grandes de ametista, com a pálpebra firme
    eyes.spot(LINE, 0.006, X + 2, Y, 32, 34);
    eyes.spot('#ffffff', 0.0088, X + 3, Y - 2, 28, 30);
    eyes.spot('#7a10a8', 0.0116, X - 3, Y - 2, 20, 26);
    eyes.spot('#e23ae0', 0.0144, X - 3, Y - 9, 16.5, 18);
    eyes.spot('#1c0a48', 0.0172, X - 3, Y - 1, 9, 14);
    eyes.band(LINE, 0.0195, [[24, 440], [46, 458], [70, 462], [92, 456]], [[24, 428], [46, 447], [70, 452], [86, 450]], 8, 1);
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.022, side * (X - 3) - 6, Y + 8, 7, 7.5, [1]);
    // Filetes dourados das placas, na frente, dos lados e atrás
    const line = (b, pts, w, color = '#ffcc3e') => { const side = (s) => pts.map((p, i) => { const q = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c[0] - q[0], c[1] - q[1]) || 1, h = (w[i] ?? w[w.length - 1]) * s * 0.5; return [p[0] - ((c[1] - q[1]) / l) * h, p[1] + ((c[0] - q[0]) / l) * h]; }); b.band(color, a, side(0.99), side(-0.99), 14, 2, [1]); };
    const crest = on('head', 'placas'), nape = on('head', 'placas', 180);
    for (const s of [1, -1]) {
      line(crest, [[s * 3, 432], [s * 30, 490], [s * 44, 540], [s * 40, 575]], [10, 15, 16, 8]);
      line(crest, [[s * 14, 432], [s * 58, 463], [s * 106, 488], [s * 154, 512]], [9, 14, 15, 7]);
      line(crest, [[s * 112, 443], [s * 138, 441], [s * 164, 439]], [6, 11, 4]);
      line(nape, [[0, 446], [s * 30, 498], [s * 46, 522]], [15, 15, 7]);
      line(nape, [[0, 372], [s * 34, 396], [s * 60, 424]], [14, 14, 6]);
    }
    const snout = on('head', 'rosto');
    snout.spot('#5a2a5e', a, 14, 396, 3.4, 6);
    snout.band('#5a2a5e', a, [[0, 377], [16, 379], [30, 385]], [[0, 374], [17, 376], [31, 384]], 6, 1);
    // Barriga: duas dobras em V
    const belly = on('body', 'barriga');
    for (const y of [196, 142]) belly.band('#eacb92', a, [[0, y], [28, y + 10], [54, y + 28]], [[0, y - 5], [28, y + 6], [54, y + 26]], 8, 1);
    // Mostrador: sete gotas
    const dial = on('armL', 'disco');
    for (const g of [45, 0, -45, -90, -135, 180, 135]) { const q = (g * Math.PI) / 180, [c, s] = [Math.cos(q), Math.sin(q)], p = (r, w) => [166 + c * r - s * w, 186 + s * r + c * w]; dial.band('#ffd95e', a, [p(34, 1), p(46, 6), p(54, 2)], [p(34, -1), p(46, -6), p(54, -2)], 6, 1, [1]); }
    // Brilhos
    on('body', 'gema').band('#c6fbff', a, [[-15, 310], [-2, 330]], [[-7, 308], [-1, 316]], 3, 1, [1]);
    const toes = on('body', 'dedos');
    for (const x of [58, 92, 126]) toes.spot('#fff0b0', a, x - 5, 40, 8, 5);
    moods('solon', decal, face, Y / U, LINE);
  },
};
