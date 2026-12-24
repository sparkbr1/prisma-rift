// Glacius: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { brows, faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0105;
const TEAL = '#16b6da', WHITE = '#dfeefb', BLUE = '#0b45c4', GOLD = '#fdb51c', LINE = '#141a45';
const ice = (x, y, z) => (y > 0.55 ? '#b9fbfd' : x < -0.45 ? '#8df5fa' : x > 0.45 ? '#22cfe8' : z > 0 ? '#4feaf6' : '#38dcf0');
// Do alto para baixo; a volta de dentro é mais clara, para as facetas aparecerem também de lado
const STONE = [['#8adcff', '#3cbcfb'], ['#2ea6fa', '#1583ee'], ['#1673ea', '#0a55d4'], ['#0c4fd0', '#0836b4']];
const stone = (x, y, z) => (z < -0.97 ? '#0b84f2' : STONE[y > 0.5 ? 0 : y > 0 ? 1 : y > -0.5 ? 2 : 3][z < -0.72 ? 0 : 1]);
const gem = (x, y, z) => (Math.max(Math.abs(x), z) > 0.97 ? '#d8fbff' : y > 0 ? (x + z < 0.9 ? '#8eeefd' : '#48c8f8') : x + z < 0.9 ? '#1f93ee' : '#0a5fd8');
const body = (layer, color, error, more) => ({ part: 'body', layer, color, ink: INK, error, ...more });
const head = (layer, color, error, more) => ({ ...body(layer, color, error, more), part: 'head' });
const cut = (facets, more) => ({ part: 'body', layer: 'paint', facets, ink: INK, error: 0.05, ...more });
const pair = { pair: true };

export default {
  size: 1.08,
  ink: LINE,
  layers: {
    teal: { color: TEAL, shade: 150, shadeSteps: 4, glow: 0.18 },
    white: { color: WHITE, shade: 170, shadeSteps: 3, glow: 0.12 },
    blue: { color: BLUE, shade: 120, shadeSteps: 4, glow: 0.24 },
    gold: { color: GOLD, shade: 120, shadeSteps: 4, glow: 0.14 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: [0, 0.86, 0], role: 'head' },
    ...faces([0, 0.86, 0]),
    shards: { pivot: [0, 0.6, 0], role: 'orbiters' },
  },
  pieces: {
    cabeca: head('teal', TEAL, 0.35),
    focinho: head('white', WHITE, 0.35),
    sobrancelhas: { ...head('white', '#f3f9ff', 0.3, pair), part: 'gaze' },
    cristal_meio: cut(ice),
    cristal_alto: cut(ice, pair),
    cristal_baixo: cut(ice, pair),
    casco: cut(stone),
    casco_aro: body('gold', GOLD, 0.4),
    casco_fundo: body('blue', '#3a4a66', 1, { ink: 0 }),
    tronco: body('teal', TEAL, 0.6),
    barriga: body('white', WHITE, 0.35),
    bracos: body('teal', TEAL, 0.5, pair),
    bracadeiras: body('blue', BLUE, 0.45, pair),
    bracadeiras_friso: body('gold', GOLD, 0.35, pair),
    bracadeiras_gema: cut(gem, pair),
    maos: body('white', WHITE, 0.4, pair),
    gola: body('blue', BLUE, 0.35, { ink: 0 }),
    gola_friso: body('gold', GOLD, 0.25),
    gola_borda: body('gold', GOLD, 0.35),
    moldura: body('gold', GOLD, 0.05),
    prisma: cut(gem),
    pernas: body('teal', TEAL, 0.5, pair),
    botas_cano: body('gold', GOLD, 0.35, pair),
    botas: body('blue', BLUE, 0.45, pair),
    botas_biqueira: body('teal', '#3fb8f7', 0.35, { ink: INK * 0.7, pair: true }),
    botas_sola: body('gold', GOLD, 0.35, pair),
    fragmentos: cut(ice, { part: 'shards', ink: INK * 0.8 }),
  },
  paint({ projector, brush, decal }) {
    const face = projector(['cabeca', 'focinho']), { band, line } = brush(460, 'head', 'paint', face), eyes = brush(460, 'gaze', 'paint', face), up = (points) => points.map(([x, y]) => [x, y + 14]);
    // Olhos zangados: o branco é cortado pela sobrancelha
    eyes.band(LINE, 0.004, up([[24, 462], [40, 440], [76, 432], [108, 448], [120, 486]]), up([[24, 480], [50, 508], [82, 522], [112, 528], [120, 520]]), 12, 4);
    eyes.band('#ffffff', 0.0054, up([[30, 464], [44, 446], [76, 439], [104, 456], [110, 484]]), up([[30, 480], [50, 508], [82, 520], [106, 524], [111, 508]]), 12, 4);
    [['#0a2f94', 0, 0, 24, 31], ['#0c55d0', 0, -2, 20, 26], ['#38b2f6', 0, -13, 15, 12], ['#0a1a50', 0, 5, 9, 14]]
      .forEach(([color, dx, dy, rx, ry], i) => eyes.spot(color, 0.0068 + i * 0.0014, 62 + dx, 486 + dy, rx, ry));
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.0128, side * 62 - 8, 500, 6.5, 8, [1]);
    // Narinas e boca séria
    band('#1c2a5c', 0.004, [[10, 426], [15, 424], [20, 430]], [[12, 433], [18, 434], [22, 437]], 4, 1);
    for (const part of ['gaze', 'dizzy', 'tired']) brush(460, part, 'paint', face).line('#3b5a86', 0.004, [[0, 394], [22, 392], [46, 382]], 5, 6);
    // Na vitória: sorriso e sobrancelhas erguidas
    brush(460, 'glad', 'paint', face).line('#3b5a86', 0.004, [[0, 384], [24, 387], [44, 396], [56, 408]], 6, 8);
    const shine = brush(460, 'head', 'teal', projector('cabeca'));
    shine.spot('#a8f0fb', 0.004, 52, 577, 27, 12, undefined, 12);
    // Dobras da barriga
    const belly = brush(460, 'body', 'white', projector('barriga'));
    belly.line('#7fa9cf', 0.004, [[0, 206], [50, 209], [100, 220], [124, 230]], 4.5, 8);
    belly.line('#7fa9cf', 0.004, [[0, 158], [50, 161], [96, 172]], 4.5, 7);
    const hand = brush(460, 'body', 'white', projector('maos'));
    for (const x of [196, 218, 238]) hand.band('#7fa9cf', 0.004, [[x, 124], [x + 1, 142]], [[x + 4, 124], [x + 4, 142]], 3, 1);
    // Olhos felizes e tontos
    moods('glacius', decal, face, 494 / 460, LINE);
    brows('glacius', decal, face, 494 / 460, '#f3f9ff');
  },
};
