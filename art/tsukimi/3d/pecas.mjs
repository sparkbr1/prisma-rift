// Tsukimi: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095;
const BLUE = '#1270cd', WHITE = '#f1f3fb', GOLD = '#fdc93c', ICE = '#4fe6fb', FOAM = '#dff3fb', DEEP = '#0b3f82', LINE = '#1d1a36';
// As pinturas são medidas em pixels da prancha: x a partir do centro da vista, y a partir do chão
const px = (points) => points.map(([x, y]) => [x / 470, y / 470]);
const crystal = (x, y, z) => (z > 0.97 ? '#c9fbff' : y > 0 ? (x < 0 ? '#8ef6ff' : '#43e0f8') : x < 0 ? '#2bc9ee' : '#12a5d8');

export default {
  size: 1.05,
  ink: LINE,
  haloSway: 0.12,
  layers: {
    blue: { color: BLUE, shade: 105, shadeSteps: 4, glow: 0.22 },
    white: { color: WHITE, shade: 165, shadeSteps: 3, glow: 0.12 },
    gold: { color: GOLD, shade: 105, shadeSteps: 4, glow: 0.14 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: [0, 0.83, 0], role: 'head' },
    ...faces([0, 0.83, 0]),
    ear: { pivot: [0.12, 1.28, -0.08], role: 'ear', twin: true },
    moon: { pivot: [0, 1.05, -0.41], role: 'halo' },
    orbs: { pivot: [0, 0.64, 0], role: 'orbiters' },
  },
  pieces: {
    cabeca: { part: 'head', layer: 'white', color: WHITE, ink: INK, error: 0.25 },
    nariz: { part: 'head', layer: 'paint', color: '#33233f', error: 0.2 },
    cabelo: { part: 'head', layer: 'blue', color: BLUE, ink: INK, error: 0.55 },
    cabelo_lado: { part: 'head', layer: 'blue', color: BLUE, ink: INK, error: 0.55, pair: true },
    franja: { part: 'head', layer: 'blue', color: BLUE, ink: INK, error: 0.35 },
    franja_lado: { part: 'head', layer: 'blue', color: BLUE, ink: INK, error: 0.35, pair: true },
    tiara: { part: 'head', layer: 'gold', color: GOLD, ink: INK, error: 0.7 },
    orelhas: { part: 'ear', layer: 'white', color: WHITE, ink: INK, error: 0.3 },
    orelhas_cristal: { part: 'ear', layer: 'paint', facets: crystal, ink: INK, error: 0.1 },
    tronco: { part: 'body', layer: 'blue', color: BLUE, ink: INK, error: 0.5 },
    peito: { part: 'body', layer: 'white', color: WHITE, error: 0.4 },
    gola: { part: 'body', layer: 'gold', color: GOLD, ink: INK * 0.8, error: 0.3, pair: true },
    faixa: { part: 'body', layer: 'gold', color: GOLD, ink: INK * 0.8, error: 0.3 },
    saia: { part: 'body', layer: 'blue', color: BLUE, ink: INK, error: 0.35 },
    saia_espuma: { part: 'body', layer: 'white', color: FOAM, error: 0.3 },
    saia_friso: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.2 },
    saia_borda: { part: 'body', layer: 'gold', color: GOLD, error: 0.2, pair: true },
    anagua: { part: 'body', layer: 'blue', color: DEEP, error: 0.4 },
    anagua_espuma: { part: 'body', layer: 'white', color: FOAM, error: 0.3 },
    anagua_friso: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.2 },
    mangas: { part: 'body', layer: 'blue', color: BLUE, ink: INK, error: 0.2, pair: true },
    mangas_friso: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.25, pair: true },
    mangas_espuma: { part: 'body', layer: 'white', color: FOAM, error: 0.2, pair: true },
    mangas_forro: { part: 'body', layer: 'blue', color: DEEP, error: 0.4, pair: true },
    maos: { part: 'body', layer: 'white', color: WHITE, ink: INK, error: 0.35, pair: true },
    pernas: { part: 'body', layer: 'white', color: WHITE, ink: INK, error: 0.4, pair: true },
    botas: { part: 'body', layer: 'blue', color: BLUE, ink: INK, error: 0.4, pair: true },
    botas_friso: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.35, pair: true },
    botas_sola: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.35, pair: true },
    botas_gema: { part: 'body', layer: 'paint', facets: crystal, ink: INK * 0.6, error: 0.05, pair: true },
    prisma: { part: 'body', layer: 'paint', facets: crystal, ink: INK, error: 0.05 },
    lua: { part: 'moon', layer: 'gold', color: GOLD, ink: INK, error: 0.3 },
    esferas: { part: 'orbs', layer: 'paint', facets: crystal, ink: INK * 0.8, error: 0.05 },
  },
  keepWhole: ['orelhas', 'lua', 'saia'],
  paint({ projector, paint, strip, disc, decal }) {
    const onFace = projector('cabeca'), onEar = projector('orelhas');
    const face = (color, lift, from, to, nu, nv, sides, part = 'head') => paint(part, 'paint', color, onFace, lift, strip(px(from), px(to)), nu, nv, sides);
    const spot = (color, lift, x, y, rx, ry, sides, part = 'gaze') => paint(part, 'paint', color, onFace, lift, disc(x / 470, y / 470, rx / 470, ry / 470), 18, 2, sides);
    // Olhos azuis, em camadas
    [['#ffffff', 3, 1, 28, 27], ['#0b3a80', 0, 0, 20.5, 27.5], ['#0f63c4', 0, -1, 18, 25], ['#1f9fe6', 0, -8, 15.5, 16.5], ['#5fdcfb', 0, -14, 11, 9], ['#0a2350', 0, 5, 7, 12]]
      .forEach(([color, dx, dy, rx, ry], i) => spot(color, 0.004 + i * 0.0014, 52 + dx, 474 + dy, rx, ry));
    for (const side of [1, -1]) {
      spot('#ffffff', 0.0128, side * 52 + 1, 487, 5.5, 8, [1]);
      spot('#ffffff', 0.0128, side * 52 - 7, 463, 2.6, 3.4, [1]);
    }
    face(LINE, 0.0136, [[24, 480], [35, 496], [52, 502], [72, 494], [84, 477]], [[23, 482], [33, 505], [54, 513], [80, 505], [101, 492]], 14, 2, undefined, 'gaze');
    // Sobrancelhas claras e sorriso de coelho
    spot('#8dbfec', 0.004, 51, 531, 13, 5, undefined, 'head');
    const smile = [[0, 443], [3, 436], [9, 432], [15, 434], [19, 440]];
    face('#33233f', 0.004, smile.map(([x, y]) => [x, y - 1.6]), smile.map(([x, y]) => [x, y + 1.6]), 10, 1);
    // Interior rosado das orelhas
    paint('ear', 'white', '#fdaa9f', onEar, 0.004, strip(px([[50, 614], [38, 660], [50, 712], [82, 756]]), px([[54, 614], [94, 660], [102, 712], [84, 756]])), 12, 4, [1]);
    // Linhas dos gomos e brilho do cabelo, de costas
    const hairBack = projector(['cabelo', 'cabelo_lado'], 180);
    paint('head', 'blue', '#0b4c9c', hairBack, 0.004, strip(px([[-26, 590], [-36, 500], [-31, 412]]), px([[-24, 590], [-32, 500], [-29, 412]])), 10, 1);
    paint('head', 'blue', '#3d97ec', hairBack, 0.004, strip(px([[-22, 522], [0, 518], [22, 522]]), px([[-24, 545], [0, 541], [24, 545]])), 6, 1, [1]);
    paint('head', 'blue', '#3d97ec', hairBack, 0.004, strip(px([[-98, 508], [-70, 514], [-44, 516]]), px([[-92, 528], [-68, 536], [-42, 539]])), 6, 1);
    // Olhos felizes e tontos
    moods('tsukimi', decal, onFace, 475 / 470, LINE);
  },
};
