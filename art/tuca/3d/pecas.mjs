// Tuca: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 500;
const BLACK = '#37324f', PLUM = '#57507a', WHITE = '#fffdf8', GOLD = '#ffc118', RED = '#ff5d30', LIME = '#96dc1e', FOOT = '#ffb01a', LINE = '#0e1030';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.66, -0.04];

export default {
  size: 1.02,
  drape: true,
  shield: true,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 172, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    crest: { pivot: [0, 1.06, -0.05], role: 'ear' },
    ...faces(HEAD),
    armR: { pivot: [-0.2, 0.54, -0.01], role: 'arm' },
    armL: { pivot: [0.2, 0.54, -0.01], role: 'arm' },
    tail: { pivot: [0, 0.24, -0.18], role: 'tail' },
  },
  pieces: {
    cabeca: piece('head', BLACK, 0.35, soft),
    nuca: piece('head', BLACK, 0.3, { ...pair, ...soft }),
    rosto: piece('head', WHITE, 0.32, soft),
    topete: piece('crest', LIME, 0.25, soft),
    topete_sombra: piece('crest', '#4d9a22', 0.25, soft),
    bico: piece('head', GOLD, 0.3, soft),
    bico_ponta: piece('head', RED, 0.25, soft),
    bico_baixo: piece('head', GOLD, 0.25, soft),
    boca: piece('head', '#a3203f', 0.25, { ...soft, ink: 0 }),
    corpo: piece('body', BLACK, 0.4, soft),
    gola: piece('body', GOLD, 0.22),
    coxas: piece('body', BLACK, 0.35, { ...pair, ...soft }),
    pes: piece('body', FOOT, 0.3, { ...pair, ...soft }),
    cauda: piece('tail', BLACK, 0.3, soft),
    asa_d: piece('armR', BLACK, 0.32, soft),
    asa_e: piece('armL', BLACK, 0.32, soft),
    forquilha: piece('armL', LIME, 0.2, soft),
    forquilha_ouro: piece('armL', GOLD, 0.22, soft),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('rosto'), eyes = brush(U, 'gaze', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const stroke = (b, color, lift, pts, w, nu, sides) => {
      const side = (s) => pts.map((p, i) => { const q = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c[0] - q[0], c[1] - q[1]), h = (Array.isArray(w) ? w[i] : w) * s; return [p[0] - ((c[1] - q[1]) / l) * h, p[1] + ((c[0] - q[0]) / l) * h]; });
      b.band(color, lift, side(0.5), side(-0.5), nu, 1, sides);
    };
    const X = 76, Y = 450;
    // Olhos verdes, dos dois lados do bico
    eyes.spot(LINE, 0.006, X, Y, 26, 41);
    eyes.spot('#ffffff', 0.0076, X, Y - 1, 22, 36);
    eyes.spot('#1f7a1a', 0.0092, X - 1, Y - 2, 17, 30);
    eyes.spot('#6cc81f', 0.0108, X - 1, Y - 11, 14, 19);
    eyes.spot('#0c1a22', 0.0124, X - 1, Y, 8.5, 18);
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.014, side * X - 4, Y + 14, 6, 9, [1]);
    eyes.band(LINE, 0.0072, [[X - 18, Y + 30], [X, Y + 44], [X + 20, Y + 32], [X + 29, Y + 14]], [[X - 16, Y + 26], [X, Y + 36], [X + 17, Y + 25], [X + 26, Y + 10]], 10, 1);
    // Bico: brilho em cima e língua
    const beak = on('head', 'bico');
    beak.band('#ffe47a', a, [[-30, 500], [-14, 520], [10, 522]], [[-26, 480], [-12, 500], [8, 510]], 8, 2, [1]);
    for (const s of [1, -1]) on('head', 'bico', 90 * s).band('#ffe47a', a, [[-140 * s, 500], [-100 * s, 520], [-56 * s, 520]], [[-140 * s, 486], [-100 * s, 502], [-56 * s, 504]], 10, 1, [1]);
    on('head', 'boca').spot('#ff7d8d', a, 0, 372, 27, 15, [1]);
    on('head', 'bico_ponta').spot('#ff9468', a, -14, 462, 12, 9, [1]);
    // Folhas do topete: nervura
    const crest = on('crest', 'topete');
    stroke(crest, '#5cab10', a, [[14, 560], [14, 600], [-10, 636]], [2, 5, 2], 8, [1]);
    stroke(crest, '#5cab10', a, [[-50, 574], [-100, 582], [-160, 568]], [2, 5, 2], 8, [1]);
    stroke(crest, '#5cab10', a, [[-84, 508], [-130, 496], [-180, 466]], [2, 5, 2], 8, [1]);
    // Penas: riscos claros nas asas e na cauda
    for (const [part, id, s] of [['armR', 'asa_d', -1], ['armL', 'asa_e', 1]]) {
      const w = on(part, id, 90 * s);
      for (const p of s < 0 ? [[[-14, 160], [-20, 130], [-26, 104]], [[-54, 150], [-62, 122], [-70, 96]]] : [[[-30, 238], [-10, 244], [12, 254]]]) stroke(w, PLUM, a, p, [2, 7, 2], 8, [1]);
    }
    const back = on('tail', 'cauda', 180);
    stroke(back, PLUM, a, [[-2, 118], [0, 98], [0, 86]], [2, 7, 2], 5, [1]);
    const wing = on('armR', 'asa_d');
    stroke(wing, PLUM, a, [[-128, 232], [-152, 200], [-164, 164]], [2, 6, 2], 8, [1]);
    // Dedos dos pés
    const toes = on('body', 'pes');
    for (const x of [42, 76]) stroke(toes, '#b35f08', a, [[x, 26], [x + (x > 60 ? 2 : -2), 10]], 3.5, 3);
    moods('tuca', decal, face, Y / U, LINE);
  },
};
