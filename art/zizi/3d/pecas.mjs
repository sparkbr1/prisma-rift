// Zizi: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 500;
const GOLD = '#ffc21a', HONEY = '#f7a80f', INDIGO = '#33284f', SKIN = '#ffdcc2', HAIR = '#fff0c2', NAVY = '#2c3f74', GLOW = '#ffe01e', LINE = '#201633', TEAL = '#12a594';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.76, -0.02];

export default {
  size: 1,
  keepWhole: ['cabelo'],
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 170, shadeSteps: 3, glow: 0.2 },
    // Lanterna, pontas das antenas e asas não escurecem na sombra
    lit: { color: '#ffffff', shade: 235, shadeSteps: 3, glow: 0.45 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ear: { pivot: [0.05, 1.23, -0.08], role: 'ear', twin: true },
    ...faces(HEAD),
    // As duas mãos na mesma alça: um braço só, que inclina com a lanterna
    arms: { pivot: [0, 0.63, 0], role: 'arm' },
    wing: { pivot: [0.06, 0.6, -0.11], role: 'wing', twin: true },
  },
  pieces: {
    capuz: piece('head', GOLD, 0.3, soft),
    forro: piece('head', INDIGO, 0.5, { ...soft, ink: 0 }),
    capuz_abas: piece('head', GOLD, 0.35, { ...pair, ...soft }),
    pala: piece('head', '#ffb312', 0.25, soft),
    olhos_capuz: piece('head', INDIGO, 0.25, { ...pair, ...soft }),
    antenas: piece('ear', INDIGO, 0.4, soft),
    aneis: piece('ear', '#b86f1c', 0.25, soft),
    luzes: { ...piece('ear', GLOW, 0.3, soft), layer: 'lit' },
    rosto: piece('head', SKIN, 0.4, soft),
    orelhas: piece('head', SKIN, 0.35, { ...pair, ...soft }),
    cabelo: piece('head', HAIR, 0.45, soft),
    capa: piece('body', GOLD, 0.35, soft),
    gola: piece('body', HONEY, 0.35, soft),
    gema: piece('body', '#28c4ff', 0.1),
    tronco: piece('body', INDIGO, 0.5, soft),
    saia_miolo: piece('body', GOLD, 0.5, soft),
    saia_baixo: piece('body', GOLD, 0.16, soft),
    saia_baixo_escura: piece('body', INDIGO, 0.16, { ...soft, ink: 0 }),
    saia_alto: piece('body', GOLD, 0.16, soft),
    saia_alto_escura: piece('body', INDIGO, 0.16, { ...soft, ink: 0 }),
    pernas: piece('body', SKIN, 0.4, { ...pair, ...soft }),
    botas: piece('body', INDIGO, 0.4, { ...pair, ...soft }),
    botas_ouro: piece('body', GOLD, 0.4, { ...pair, ...soft }),
    bracos: piece('arms', SKIN, 0.35, { ...pair, ...soft }),
    pulseiras: piece('arms', GOLD, 0.3, { ...pair, ...soft }),
    punhos: piece('arms', INDIGO, 0.3, { ...pair, ...soft }),
    maos: piece('arms', SKIN, 0.35, { ...pair, ...soft }),
    lanterna: piece('arms', NAVY, 0.35, soft),
    gota: { ...piece('arms', GLOW, 0.3, soft), layer: 'lit' },
    asas: { ...piece('wing', '#fff27a', 0.3, soft), layer: 'lit' },
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('rosto'), eyes = brush(U, 'gaze', 'paint', face), draw = brush(U, 'head', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const stroke = (b, color, lift, pts, w, nu, sides) => {
      const side = (s) => pts.map((p, i) => { const q = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c[0] - q[0], c[1] - q[1]), h = (Array.isArray(w) ? w[i] : w) * s; return [p[0] - ((c[1] - q[1]) / l) * h, p[1] + ((c[0] - q[0]) / l) * h]; });
      b.band(color, lift, side(0.5), side(-0.5), nu, 1, sides);
    };
    const X = 43, Y = 450;
    // Olhos verde-água de cílios grandes
    eyes.spot('#ffffff', 0.007, X, Y, 23, 27);
    eyes.spot('#0a4a52', 0.0083, X - 2, Y, 17, 25);
    eyes.spot(TEAL, 0.0096, X - 2, Y - 4, 14.5, 19);
    eyes.spot('#0a2733', 0.0109, X - 2, Y + 1, 6.5, 13);
    for (const side of [1, -1]) { eyes.spot('#ffffff', 0.0125, side * (X - 2) - 5, Y + 12, 5.4, 6.4, [1]); eyes.spot('#8ff0e0', 0.0125, side * (X - 2) + 3, Y - 14, 4, 4, [1], 10); }
    // Cílios que sobem para fora: animada
    eyes.band(LINE, 0.0122, [[18, 460], [30, 473], [48, 478], [64, 471], [78, 466]], [[17, 465], [30, 483], [50, 491], [70, 486], [96, 492]], 16, 2);
    eyes.band(LINE, 0.0122, [[66, 452], [76, 455], [94, 472]], [[70, 466], [78, 468], [95, 474]], 5, 1);
    draw.spot('#ffa58c', a, 70, 414, 14, 7.5);
    // Boca aberta num sorriso
    draw.band(LINE, 0.005, [[0, 419], [9, 420], [18, 423]], [[0, 394], [10, 398], [16, 412]], 10, 3);
    draw.band('#e8453c', 0.0068, [[0, 416], [8, 417], [14, 419]], [[0, 398], [8, 401], [13, 411]], 8, 2);
    // Capuz: luz no alto e atrás, costura no meio
    const back = on('head', 'capuz', 180);
    stroke(back, '#ffe27a', a, [[-60, 590], [-104, 540], [-122, 478]], [3, 12, 3], 12);
    back.band(HONEY, a, [[-150, 430], [-110, 396], [-60, 376], [-8, 368]], [[-150, 430], [-112, 420], [-62, 404], [-8, 398]], 14, 2);
    const top = on('head', 'pala');
top.band('#ffd23c', a, [[2, 604], [30, 588], [56, 566]], [[2, 526], [30, 538], [56, 554]], 10, 4, [1]);
    on('head', 'olhos_capuz').spot('#ffffff', a, 97, 589, 8, 9);
    on('head', 'olhos_capuz', 90).spot('#ffffff', a, -32, 588, 7, 7);
    on('head', 'orelhas').band('#f5a58a', a, [[116, 442], [134, 448], [150, 460]], [[116, 434], [136, 440], [151, 459]], 6, 1);
    // Mechas do cabelo
    const hair = on('head', 'cabelo');
stroke(hair, '#e6cd92', a, [[24, 552], [6, 528], [-14, 508]], [2, 5, 1], 7, [1]);
    // Luzes: brilho e meia-lua clara
    const bulb = on('ear', 'luzes', 0, 'lit');
    bulb.band('#fff89a', a, [[196, 596], [214, 572], [240, 566], [264, 582]], [[196, 596], [216, 584], [240, 582], [264, 582]], 12, 2, [1]);
    bulb.spot('#ffffff', 0.006, 214, 634, 17, 12, [1]);
    on('ear', 'luzes', 180, 'lit').spot('#ffffff', 0.006, -244, 636, 14, 10, [1]);
    const drop = on('arms', 'gota', 0, 'lit');
    drop.band('#fff89a', a, [[-40, 84], [-20, 56], [10, 50], [38, 70]], [[-40, 84], [-18, 74], [10, 70], [38, 70]], 12, 3, [1]);
    drop.spot('#ffffff', 0.006, -20, 118, 8, 15, [1]);
    for (const turn of [90, -90, 180]) on('arms', 'gota', turn, 'lit').spot('#fff9b8', a, turn > 0 ? -100 * (turn === 90) : 100, 92, 20, 24, [1]);
    // Antenas: a ponta esquenta perto da luz
const stem = on('ear', 'antenas');
    stroke(stem, '#5b4286', a, [[52, 712], [92, 748], [140, 760], [184, 744]], [2, 7, 7, 2], 14, [1]);
    // Asas: miolo claro e nervuras, na frente e atrás
    const r = (42 * Math.PI) / 180, cx = 30 * Math.cos(r) + 58 * Math.sin(r);
    for (const [turn, s] of [[42, 1], [222, -1]]) {
      const w = on('wing', 'asas', turn, 'lit'), at = (p) => p.map(([x, y]) => [s * (x + cx), y + 300]), side = [1];
      const fill = (hi, lo, nu, nv) => (s > 0 ? w.band('#ffe07a', 0.0025, at(hi), at(lo), nu, nv, side) : w.band('#ffe07a', 0.0025, at(lo), at(hi), nu, nv, side));
      fill([[70, 36], [130, 70], [200, 104], [250, 110]], [[70, 24], [130, 26], [200, 50], [250, 84]], 14, 4);
      fill([[70, -26], [130, -44], [190, -62], [232, -86]], [[70, -34], [130, -72], [190, -98], [232, -104]], 12, 3);
      const white = '#fffde2';
      for (const p of [[[56, 24], [130, 50], [220, 88], [286, 104]], [[90, 38], [140, 74], [190, 108]], [[150, 58], [200, 54], [262, 46]], [[196, 80], [226, 110], [252, 130]], [[60, -22], [120, -46], [200, -78], [248, -94]], [[90, -36], [150, -30], [208, -46]], [[120, -48], [156, -80], [188, -104]]]) stroke(w, white, a, at(p), p.length > 3 ? [2, 6, 5, 2] : [4, 4, 2], 10, side);
      w.spot('#ffffff', a, s * (278 + cx), 300 + 116, 20, 9, side);
    }
    moods('zizi', decal, face, Y / U, LINE);
  },
};
