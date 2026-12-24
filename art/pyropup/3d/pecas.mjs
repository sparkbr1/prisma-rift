// PyroPup: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095;
const ORANGE = '#fd6e1a', CREAM = '#feebcc', GOLD = '#fdca20', BROWN = '#74443a', DARK = '#4a2a28', LINE = '#331026';
// As pinturas são medidas em pixels da prancha: x a partir do centro da vista, y a partir do chão
const px = (points) => points.map(([x, y]) => [x / 515, y / 515]);
const prism = (x, y, z) => (z > 0.97 ? '#fffbd0' : z < 0.2 ? '#e09a10' : y > 0 ? (x < 0 ? '#fff08a' : '#fedd3c') : x < 0 ? '#fcc21c' : '#f0a510');

export default {
  size: 1.1,
  ink: LINE,
  layers: {
    orange: { color: ORANGE, shade: 105, shadeSteps: 4, glow: 0.1 },
    cream: { color: CREAM, shade: 160, shadeSteps: 3, glow: 0.14 },
    gold: { color: GOLD, shade: 110, shadeSteps: 4, glow: 0.16 },
    brown: { color: BROWN, shade: 110, shadeSteps: 4, glow: 0.12 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: [0, 0.84, 0], role: 'head' },
    ...faces([0, 0.84, 0]),
    ear: { pivot: [0.13, 1.33, -0.06], role: 'ear', twin: true },
    tail: { pivot: [0, 0.51, -0.18], role: 'tail' },
  },
  pieces: {
    cabeca: { part: 'head', layer: 'orange', color: ORANGE, ink: INK, error: 0.35 },
    focinho: { part: 'head', layer: 'cream', color: CREAM, ink: INK, error: 0.25 },
    nariz: { part: 'head', layer: 'paint', color: '#2a1522', ink: INK * 0.5, error: 0.25 },
    lingua: { part: 'head', layer: 'paint', color: '#f77f8c', ink: INK * 0.6, error: 0.25 },
    topete: { part: 'head', layer: 'cream', color: CREAM, ink: INK, error: 0.35 },
    orelhas: { part: 'ear', layer: 'orange', color: ORANGE, ink: INK, error: 0.3 },
    orelhas_ponta: { part: 'ear', layer: 'gold', color: GOLD, ink: INK, error: 0.25 },
    gola: { part: 'body', layer: 'cream', color: CREAM, ink: INK, error: 0.25 },
    tronco: { part: 'body', layer: 'orange', color: ORANGE, ink: INK, error: 0.5 },
    mangas: { part: 'body', layer: 'orange', color: ORANGE, ink: INK, error: 0.4, pair: true },
    mangas_punho: { part: 'body', layer: 'cream', color: CREAM, ink: INK, error: 0.25, pair: true },
    luvas: { part: 'body', layer: 'brown', color: BROWN, ink: INK, error: 0.35, pair: true },
    luvas_placa: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.25, pair: true },
    avental: { part: 'body', layer: 'brown', color: BROWN, ink: INK, error: 0.3 },
    cinto: { part: 'body', layer: 'brown', color: DARK, error: 0.3 },
    avental_barra: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.25 },
    avental_borda: { part: 'body', layer: 'gold', color: GOLD, error: 0.2, pair: true },
    painel_borda: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.2 },
    painel: { part: 'body', layer: 'brown', color: BROWN, error: 0.2 },
    peitilho: { part: 'body', layer: 'brown', color: BROWN, ink: INK * 0.6, error: 0.25 },
    alcas: { part: 'body', layer: 'brown', color: BROWN, ink: INK * 0.6, error: 0.25, pair: true },
    fivelas: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.25, pair: true },
    pernas: { part: 'body', layer: 'orange', color: ORANGE, ink: INK, error: 0.5, pair: true },
    pernas_punho: { part: 'body', layer: 'cream', color: CREAM, ink: INK, error: 0.35, pair: true },
    botas: { part: 'body', layer: 'brown', color: BROWN, ink: INK, error: 0.4, pair: true },
    botas_biqueira: { part: 'body', layer: 'gold', color: GOLD, ink: INK * 0.8, error: 0.3, pair: true },
    botas_sola: { part: 'body', layer: 'brown', color: DARK, ink: INK, error: 0.35, pair: true },
    prisma: { part: 'body', layer: 'paint', facets: prism, ink: INK, error: 0.05 },
    cauda: { part: 'tail', layer: 'gold', color: GOLD, ink: INK, error: 0.35 },
  },
  keepWhole: ['orelhas', 'cauda'],
  paint({ projector, paint, strip, disc, decal }) {
    const onFace = projector(['cabeca', 'focinho']);
    const face = (color, lift, from, to, nu, nv, sides, part = 'head') => paint(part, 'paint', color, onFace, lift, strip(px(from), px(to)), nu, nv, sides);
    const spot = (color, lift, x, y, rx, ry, sides) => paint('gaze', 'paint', color, onFace, lift, disc(x / 515, y / 515, rx / 515, ry / 515), 18, 2, sides);
    // Olhos grandes e castanhos, em camadas
    [['#fffdf8', 9, 0, 40, 39], ['#5e2508', 0, 0, 23, 34], ['#96500a', 0, -1, 20.5, 31.5], ['#cf8412', 0, -10, 18, 21], ['#f3b32a', 0, -18, 13, 11], ['#3a1508', 0, 5, 9, 15]]
      .forEach(([color, dx, dy, rx, ry], i) => spot(color, 0.004 + i * 0.0014, 53 + dx, 566 + dy, rx, ry));
    for (const side of [1, -1]) {
      spot('#ffffff', 0.0128, side * 53 - 5, 584, 7, 10, [1]);
      spot('#ffffff', 0.0128, side * 53 + 7, 550, 3, 4, [1]);
    }
    face(LINE, 0.0136, [[26, 599], [42, 605], [64, 606], [89, 595], [102, 568]], [[25, 602], [41, 611], [66, 614], [95, 601], [108, 566]], 14, 2, undefined, 'gaze');
    face(LINE, 0.0136, [[100, 574], [108, 575], [116, 580]], [[104, 560], [111, 568], [116, 580]], 4, 1, undefined, 'gaze');
    // Sobrancelhas creme
    face(CREAM, 0.004, [[32, 634], [48, 630], [66, 630], [80, 626]], [[32, 638], [44, 652], [66, 652], [80, 632]], 10, 2);
    // Boca aberta num sorriso
    face(LINE, 0.004, [[0, 507], [22, 501], [46, 511], [54, 520]], [[0, 446], [28, 452], [47, 484], [56, 516]], 12, 5);
    face('#8c2436', 0.0056, [[0, 502], [22, 496], [44, 507]], [[0, 452], [25, 458], [42, 487]], 10, 4);
    // Coração claro da chama, visto de costas
    const tailBack = projector('cauda', 180);
    paint('tail', 'gold', '#fff08a', tailBack, 0.004, strip(px([[-30, 268], [-14, 292], [0, 280], [14, 296], [30, 272]]), px([[-30, 272], [-18, 318], [0, 306], [14, 326], [30, 276]])), 8, 2, [1]);
    // Olhos felizes e tontos
    moods('pyropup', decal, onFace, 568 / 515, LINE);
  },
};
