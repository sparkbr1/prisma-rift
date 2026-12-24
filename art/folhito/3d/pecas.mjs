// Folhito: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 390;
const BROWN = '#ad5d38', DARK = '#5b2f2b', CREAM = '#ffe6c4', GREEN = '#0a9156', LEAF = '#12b457', DEEP = '#0a9449', SHINE = '#74f59a', GOLD = '#ffc31a', LIME = '#a8ea22', LINE = '#1c1230';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.88, -0.02];

export default {
  size: 1.02,
  drape: true,
  shield: true,
  keepWhole: ['pelos'],
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 165, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ear: { pivot: [0.2, 1.24, -0.08], role: 'ear', twin: true },
    ...faces(HEAD),
    // Braços diferentes: o esquerdo leva a folha
    armR: { pivot: [-0.2, 0.77, 0], role: 'arm' },
    armL: { pivot: [0.2, 0.77, 0], role: 'arm' },
    tail: { pivot: [-0.08, 0.38, -0.22], role: 'tail' },
  },
  pieces: {
    cabeca: piece('head', BROWN, 0.32, soft),
    nariz: piece('head', DARK, 0.2, { ...soft, ink: INK * 0.5 }),
    pelos: piece('head', CREAM, 0.6, { ...pair, ...soft }),
    nuca: piece('head', CREAM, 0.5, soft),
    orelhas: piece('ear', DARK, 0.35, soft),
    topete: piece('head', CREAM, 0.4, soft),
    corpo: piece('body', BROWN, 0.4, soft),
    pernas: piece('body', BROWN, 0.45, { ...pair, ...soft }),
    colete: piece('body', GREEN, 0.4, pair),
    colete_friso: piece('body', GOLD, 0.25, pair),
    gola: piece('body', GREEN, 0.3, pair),
    gola_friso: piece('body', GOLD, 0.25, pair),
    ombreira: piece('body', GREEN, 0.4, pair),
    ombreira_friso: piece('body', GOLD, 0.25, pair),
    broche: piece('body', GOLD, 0.2),
    broche_gema: piece('body', LIME, 0.15, { ink: INK * 0.7 }),
    braco_d: piece('armR', BROWN, 0.4, soft),
    braco_e: piece('armL', BROWN, 0.4, soft),
    pata_d: piece('armR', DARK, 0.4, soft),
    pata_e: piece('armL', DARK, 0.4, soft),
    pulseira_d: piece('armR', GOLD, 0.25),
    pulseira_e: piece('armL', GOLD, 0.25),
    folha: piece('armL', LEAF, 0.35, soft),
    folha_borda: piece('armL', GOLD, 0.35, soft),
    cabo: piece('armL', GOLD, 0.3),
    botas: piece('body', GREEN, 0.45, { ...pair, ...soft }),
    botas_bico: piece('body', GOLD, 0.45, { ...pair, ...soft }),
    botas_cano: piece('body', GOLD, 0.35, { ...pair, ...soft }),
    cauda_clara: piece('tail', CREAM, 0.3),
    cauda_escura: piece('tail', '#70402f', 0.3),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face), draw = brush(U, 'head', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 49, Y = 425;
    // Focinho e bochechas claros, máscara escura em volta dos olhos, sobrancelhas claras
    draw.band(CREAM, 0.0015, [[0, 356], [34, 356], [70, 362], [100, 378], [122, 396]], [[0, 424], [16, 420], [44, 398], [80, 396], [124, 420]], 20, 6);
    draw.band(DARK, 0.0045, [[15, 420], [28, 400], [52, 388], [84, 390], [106, 408]], [[17, 434], [32, 452], [56, 462], [84, 458], [110, 434]], 18, 6);
    draw.band(CREAM, 0.0045, [[21, 453], [40, 463], [64, 470], [88, 468]], [[20, 466], [38, 484], [64, 494], [88, 470]], 12, 3);
    // Olhos verdes
    eyes.spot('#130d1c', 0.0085, X, Y, 25, 29);
    eyes.spot('#ffffff', 0.0098, X, Y - 1, 22.5, 26);
    eyes.spot('#0c5c22', 0.0111, X - 4, Y, 18, 25);
    eyes.spot('#35c92c', 0.0124, X - 4, Y - 5, 15.5, 19);
    eyes.spot('#10240f', 0.0137, X - 4, Y + 2, 7.5, 14);
    for (const side of [1, -1]) { eyes.spot('#ffffff', 0.0155, side * (X - 3) - 5, Y + 11, 5.6, 6.6, [1]); eyes.spot('#b8f56a', 0.0155, side * (X - 3) + 4, Y - 13, 3, 3.6, [1], 10); }
    eyes.band('#130d1c', 0.0148, [[22, 432], [36, 441], [54, 448], [75, 442]], [[17, 443], [33, 456], [56, 463], [82, 448]], 12, 2);
    eyes.band('#130d1c', 0.0148, [[72, 434], [82, 438], [94, 448]], [[74, 446], [84, 450], [95, 451]], 5, 1);
    // Sorriso de dentes à mostra
    draw.band('#130d1c', 0.0085, [[0, 364], [15, 367], [27, 378], [35, 394]], [[0, 389], [14, 389], [25, 392], [37, 398]], 12, 3);
    draw.band('#fffaf0', 0.0105, [[0, 368], [13, 371], [23, 380], [30, 390]], [[0, 385], [12, 385], [22, 387], [31, 392]], 12, 3);
    draw.band('#130d1c', 0.0125, [[17, 380], [19, 378.5]], [[20, 387], [22, 387]], 2, 1);
    draw.line('#130d1c', 0.0085, [[0, 400], [1, 400]], 12, 1);
    // Nuca clara subindo em pontas, como na prancha
    const nape = on('head', 'cabeca', 180);
    nape.zigzag(CREAM, a, [[-96, 372], [-60, 362], [-30, 360], [0, 360], [30, 360], [60, 362], [96, 372]], [[-100, 420], [-72, 396], [-48, 412], [0, 376], [48, 412], [72, 396], [100, 420]], 24, 4, [1]);
    // Orelhas por dentro
    const ear = on('ear', 'orelhas');
    ear.spot('#a95a36', a, 86, 519, 30, 30, [1]);
    ear.zigzag(CREAM, 0.0055, [[64, 498], [78, 496], [94, 498], [108, 506]], [[66, 514], [74, 530], [82, 520], [94, 536]], 12, 2, [1]);
    // Barriga clara com pelo nas laterais
    const belly = on('body', 'corpo');
    belly.band(CREAM, 0.0075, [[0, 100], [44, 104], [78, 126], [92, 160]], [[0, 340], [34, 330], [58, 262], [90, 178]], 16, 10);
    for (const y of [150, 172, 194]) belly.zigzag(CREAM, 0.0075, [[74, y - 14], [80, y - 14]], [[76, y + 10], [102, y + 4]], 3, 1);
    // Enfeite dourado nas pontas do colete e nas costas
    const vest = on('body', 'colete');
    vest.band(GOLD, a, [[72, 206], [88, 210], [92, 226], [80, 236]], [[72, 214], [82, 216], [84, 224], [78, 230]], 10, 1);
    const spine = on('body', 'colete', 180);
    spine.band(GOLD, a, [[-8, 206], [-30, 208], [-40, 222], [-26, 236]], [[-8, 214], [-24, 216], [-31, 223], [-24, 230]], 10, 1);
    spine.band(GOLD, a, [[-2, 206], [-2, 230], [-2, 262]], [[-9, 206], [-8, 228], [-3, 262]], 6, 1);
    // Nervuras da folha dos dois lados
    for (const [turn, s] of [[0, 1], [180, -1]]) {
      const leaf = on('armL', 'folha', turn), rib = (points, w) => {
        const edge = (k) => points.map(([x, y], i) => { const [p, q] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), r = (w * (1 - (0.62 * i) / (points.length - 1)) * k) / 2; return [(x - ((q[1] - p[1]) / l) * r) * s, y + ((q[0] - p[0]) / l) * r]; });
        leaf.band(LIME, 0.0055, edge(-1), edge(1), 12, 1, [1]);
      };
      leaf.band(DEEP, 0.002, [[190, 358], [204, 412], [232, 480], [256, 566]].map(([x, y]) => [x * s, y]), [[232, 304], [292, 390], [302, 470], [274, 556]].map(([x, y]) => [x * s, y]), 14, 5, [1]);
      rib([[182, 356], [200, 412], [228, 480], [252, 572]], 19);
      rib([[184, 366], [160, 394], [142, 430], [130, 466]], 13);
      rib([[200, 412], [196, 450], [196, 490], [206, 532]], 13);
      rib([[196, 400], [226, 418], [262, 424], [292, 420]], 13);
      rib([[212, 440], [240, 464], [270, 476], [298, 478]], 13);
      rib([[232, 494], [252, 514], [272, 526], [288, 532]], 11);
      rib([[186, 368], [214, 372], [246, 364], [272, 354]], 13);
const at = (points) => points.map(([x, y]) => [x * s, y]);
      leaf.band(SHINE, a, at([[116, 404], [115, 452], [134, 500], [164, 530]]), at([[127, 408], [130, 450], [150, 490], [174, 516]]), 12, 1, [1]);
      leaf.band(SHINE, a, at([[262, 566], [274, 546], [284, 522]]), at([[270, 566], [284, 548], [289, 524]]), 6, 1, [1]);
    }
    on('armL', 'cabo').band('#ffe98a', a, [[150, 342], [164, 359], [177, 374]], [[177, 342], [177, 344], [177, 346]], 6, 3, [1]);
    moods('folhito', decal, face, Y / U, '#130d1c', '#ffe9c4');
  },
};
