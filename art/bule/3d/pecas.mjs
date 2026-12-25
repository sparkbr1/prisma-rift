// Bule: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 400;
const RED = '#f21d3c', GOLD = '#ffc91a', YOLK = '#ffc02a', CREAM = '#fff0c4', LINE = '#241020';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.79, 0];

export default {
  gait: 'nest',
  size: 1.02,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 170, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    // A chaleira fica no corpo; o pintinho é uma peça à parte, que pula dentro dela
    body: { pivot: [0, 0, 0] },
    chick: { pivot: [0, 0.6, 0], role: 'hand' },
    head: { pivot: HEAD, role: 'head', on: 'chick' },
    ...faces(HEAD),
    wing: { pivot: [0.16, 0.67, -0.02], role: 'wing', twin: true, on: 'chick' },
  },
  pieces: {
    chaleira: piece('body', RED, 0.3, soft),
    pe: piece('body', GOLD, 0.2),
    boca: piece('body', GOLD, 0.2),
    vao: piece('body', '#5c1420', 0.3, { ink: 0 }),
    bico_cha: piece('body', RED, 0.35, soft),
    bico_aro: piece('body', GOLD, 0.25),
    bico_vao: piece('body', '#4a101c', 0.25, { ink: 0 }),
    alca: piece('body', GOLD, 0.32, soft),
    alca_aneis: piece('body', GOLD, 0.25, pair),
    punho: piece('body', RED, 0.32, soft),
    corpo: piece('chick', YOLK, 0.4, soft),
    peito: piece('chick', CREAM, 0.35, soft),
    cabeca: piece('head', YOLK, 0.3, soft),
    crista: piece('head', '#ff2f4a', 0.28, soft),
    bico: piece('head', '#ffd21f', 0.2, soft),
    asas: piece('wing', '#ffae1f', 0.35, soft),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face), draw = brush(U, 'head', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 49, Y = 392;
    // Metade de baixo do rosto clara
    on('head', 'cabeca').band(CREAM, 0.0025, [[0, 372], [30, 366], [62, 358], [84, 362]], [[0, 310], [30, 312], [58, 320], [78, 334]], 14, 6);
    // Olhos castanhos
    eyes.spot(LINE, 0.006, X, Y, 32, 38);
    eyes.spot('#fffdf6', 0.0072, X + 2, Y - 1, 28, 33);
    eyes.spot('#7a2a08', 0.0084, X - 2, Y, 21, 30);
    eyes.spot('#f08a12', 0.0096, X - 2, Y - 8, 17, 19);
    eyes.spot('#2a0f12', 0.0108, X - 2, Y + 2, 10, 17);
    for (const side of [1, -1]) { eyes.spot('#ffffff', 0.0122, side * (X - 2) - 6, Y + 14, 7.5, 8.5, [1]); eyes.spot('#ffd27a', 0.0122, side * (X - 2) + 5, Y - 16, 4, 4, [1], 10); }
    // Boca aberta debaixo do bico
    draw.band(LINE, 0.005, [[0, 372], [14, 371], [27, 366]], [[0, 320], [14, 326], [27, 358]], 10, 4);
    draw.band('#b81430', 0.0066, [[0, 368], [12, 367], [21, 363]], [[0, 325], [12, 331], [22, 357]], 8, 3);
    draw.band('#ff8a80', 0.0082, [[0, 344], [8, 343], [14, 340]], [[0, 327], [8, 330], [14, 337]], 8, 2);
    // Penas das asas: risco entre os dedos
    for (const turn of [0, 180]) { const w = on('wing', 'asas', turn), s = turn ? -1 : 1; for (const p of [[[104, 296], [128, 316], [150, 336]], [[104, 276], [126, 288], [150, 300]]]) w.band('#d97a08', a, s > 0 ? p : p.map(([x, y]) => [-x, y]), (s > 0 ? p : p.map(([x, y]) => [-x, y])).map(([x, y]) => [x, y - 5]), 6, 1, [1]); }
    // Flor de chama na barriga da chaleira: pétalas douradas com miolo vermelho-escuro
    const pot = on('body', 'chaleira');
    const petal = (color, lift, l, r, sides) => pot.band(color, lift, l, r, 12, 4, sides);
    petal(GOLD, 0.002, [[0, 44], [20, 46], [52, 50], [92, 54], [128, 62]], [[0, 62], [40, 90], [82, 104], [118, 88], [130, 66]]);
    petal(GOLD, 0.0035, [[0, 48], [42, 76], [74, 110], [80, 162]], [[0, 90], [18, 120], [40, 142], [79, 163]]);
    petal(GOLD, 0.005, [[0, 48], [-30, 82], [-40, 130], [0, 192]], [[0, 48], [30, 82], [40, 130], [0, 192]], [1]);
    const deep = '#b8102e';
    petal(deep, 0.0045, [[26, 52], [56, 56], [90, 58], [114, 64]], [[27, 53], [52, 84], [82, 90], [114, 66]]);
    petal(deep, 0.0065, [[8, 60], [40, 86], [60, 112], [66, 146]], [[8, 62], [34, 106], [48, 130], [65, 147]]);
    petal(deep, 0.0078, [[0, 62], [-18, 92], [-22, 128], [0, 164]], [[0, 62], [18, 92], [22, 128], [0, 164]], [1]);
    // Brilho no alto da panela, de todos os lados
    for (const turn of [0, 90, 180, 270]) on('body', 'chaleira', turn).band('#ff8f86', a, [[-116, 180], [-98, 192], [-72, 198]], [[-122, 146], [-108, 164], [-92, 184]], 6, 2, [1]);
    moods('bule', decal, face, Y / U, LINE);
  },
};
