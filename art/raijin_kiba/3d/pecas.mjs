// Raijin Kiba: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
import { stroke } from '../../rostos/3d/mechas.mjs';
const INK = 0.0095;
const NAVY = '#263866', CREAM = '#fbe7c4', GOLD = '#fdc62a', DARK = '#3a2a30', LINE = '#1b1630', BOLT = '#d08a06', SHEEN = '#3d5594';
// As pinturas são medidas em pixels da prancha: x a partir do centro da vista, y a partir do chão
const px = (points) => points.map(([x, y]) => [x / 456, y / 456]);
const prism = (x, y, z) => (z > 0.98 ? '#fff6b8' : z < 0.2 ? '#d99a0a' : y > 0 ? (x < 0 ? '#ffee7a' : '#fdd835') : x < 0 ? '#f8c420' : '#eaa50f');

export default {
  size: 1.08,
  ink: LINE,
  haloSway: 0.3,
  layers: {
    navy: { color: NAVY, shade: 105, shadeSteps: 4, glow: 0.16 },
    cream: { color: CREAM, shade: 150, shadeSteps: 3, glow: 0.14 },
    gold: { color: GOLD, shade: 100, shadeSteps: 4, glow: 0.14 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: [0, 1.02, 0], role: 'head' },
    ...faces([0, 1.02, 0]),
    ear: { pivot: [0.18, 1.39, -0.03], role: 'ear', twin: true },
    drums: { pivot: [0, 1.195, -0.325], role: 'halo' },
    tail: { pivot: [0, 0.64, -0.16], role: 'tail' },
  },
  pieces: {
    cabeca: { part: 'head', layer: 'navy', color: NAVY, ink: INK, error: 0.4 },
    tufos: { part: 'head', layer: 'navy', color: NAVY, ink: INK, error: 0.4, pair: true },
    cara: { part: 'head', layer: 'cream', color: CREAM, ink: INK, error: 0.3 },
    nariz: { part: 'head', layer: 'paint', color: '#231a26', error: 0.3 },
    crista: { part: 'head', layer: 'gold', color: GOLD, ink: INK, error: 0.35 },
    crista_lado: { part: 'head', layer: 'gold', color: GOLD, ink: INK, error: 0.35, pair: true },
    juba: { part: 'head', layer: 'gold', color: GOLD, ink: INK, error: 0.7 },
    juba_lado: { part: 'head', layer: 'gold', color: GOLD, ink: INK, error: 0.7, pair: true },
    orelhas: { part: 'ear', layer: 'navy', color: NAVY, ink: INK, error: 0.25 },
    tronco: { part: 'body', layer: 'navy', color: NAVY, ink: INK, error: 0.7 },
    peito: { part: 'body', layer: 'cream', color: CREAM, error: 0.6 },
    gola: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.45, pair: true },
    ombreiras: { part: 'body', layer: 'navy', color: NAVY, ink: INK, error: 0.4, pair: true },
    ombreiras_friso: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.25, pair: true },
    bracos: { part: 'body', layer: 'navy', color: NAVY, ink: INK, error: 0.5, pair: true },
    bracadeiras: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.4, pair: true },
    cinto: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.35 },
    saia: { part: 'body', layer: 'navy', color: NAVY, ink: INK, error: 0.45 },
    saia_friso: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.25 },
    saia_tiras: { part: 'body', layer: 'gold', color: GOLD, error: 0.2, pair: true },
    saia_forro: { part: 'body', layer: 'cream', color: CREAM, ink: INK * 0.4, error: 0.2, pair: true },
    avental_borda: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.2 },
    avental: { part: 'body', layer: 'navy', color: NAVY, error: 0.2 },
    pernas: { part: 'body', layer: 'navy', color: NAVY, ink: INK, error: 0.6, pair: true },
    caneleiras: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.4, pair: true },
    joelheiras: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.4, pair: true },
    botas: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.45, pair: true },
    moldura: { part: 'body', layer: 'gold', color: '#e9a412', ink: INK, error: 0.1 },
    prisma: { part: 'body', layer: 'paint', facets: prism, error: 0.05 },
    aro: { part: 'drums', layer: 'gold', color: GOLD, ink: INK, error: 0.7 },
    tambores: { part: 'drums', layer: 'gold', color: GOLD, error: 0.45, pair: true },
    tambores_aro: { part: 'drums', layer: 'navy', color: DARK, ink: INK * 0.8, error: 0.45, pair: true },
    cauda: { part: 'tail', layer: 'navy', color: NAVY, ink: INK, error: 0.5 },
  },
  keepWhole: ['orelhas', 'cauda'],
  paint({ projector, paint, strip, disc, brush, decal }) {
    const onFace = projector(['cabeca', 'cara']);
    const face = (color, lift, from, to, nu, nv, layer = 'paint', sides, part = 'head') => paint(part, layer, color, onFace, lift, strip(px(from), px(to)), nu, nv, sides);
    const spot = (color, lift, x, y, rx, ry, sides) => paint('gaze', 'paint', color, onFace, lift, disc(x / 456, y / 456, rx / 456, ry / 456), 16, 2, sides);
    // Máscara creme em volta dos olhos, com a ponta que sobe por cima da sobrancelha
    face(CREAM, 0.004, [[13, 512], [45, 510], [85, 515], [112, 532]], [[10, 540], [44, 566], [86, 594], [114, 556]], 12, 5, 'cream');
    // Olhos semicerrados
    face('#fffaf0', 0.006, [[22, 532], [38, 521], [60, 522], [76, 536]], [[20, 543], [40, 556], [60, 568], [78, 572]], 10, 3, 'paint', undefined, 'gaze');
    [['#5a3506', 0, 0, 16.5, 22], ['#d89406', 0, -1, 14, 19], ['#ffd23c', 0, -8, 10, 9.5], ['#3a2206', 0, 3, 5.5, 10]]
      .forEach(([color, dx, dy, rx, ry], i) => spot(color, 0.0075 + i * 0.0013, 46 + dx, 544 + dy, rx, ry));
    for (const side of [1, -1]) spot('#ffffff', 0.0132, side * 46 - 5, 552, 4, 5, [1]);
    // Pálpebra pesada, que cobre o alto da íris
    face(LINE, 0.0145, [[12, 536], [40, 551], [66, 564], [92, 570]], [[10, 543], [38, 564], [66, 580], [94, 583]], 10, 3, 'paint', undefined, 'gaze');
    // Raios nas bochechas
    const bolt = (part, layer, color, surface, x, y, k, sides) => {
      for (const [a, b, c, d] of [[[4, 30], [20, 30], [8, 0], [-14, -4]], [[2, 6], [22, 6], [-12, -32], [-1, -4]]]) {
        const at = ([u, v]) => [x + u * k, y + v * k];
        paint(part, layer, color, surface, 0.004, strip(px([a, b].map(at)), px([d, c].map(at))), 2, 2, sides);
      }
    };
    bolt('head', 'paint', '#fdbb16', onFace, 70, 506, 0.46);
    // Boca fechada, com os cantos para baixo
    for (const part of ['gaze', 'dizzy', 'tired']) face('#3a1f22', 0.004, [[0, 492], [10, 490], [22, 481]], [[0, 496], [11, 494], [24, 483]], 8, 1, 'paint', undefined, part);
    face('#3a1f22', 0.004, [[0, 490], [12, 482], [24, 491]], [[0, 494], [12, 487], [26, 494]], 8, 1, 'paint', undefined, 'glad');
    face('#3a1f22', 0.004, [[-1.6, 494], [-1.6, 512]], [[1.6, 494], [1.6, 512]], 3, 1, 'paint', [1]);
    // Raios nas duas faces dos tambores
    const drums = [34, 0, -33].map((a) => [228 * Math.cos((a * Math.PI) / 180), 545 + 228 * Math.sin((a * Math.PI) / 180)]);
    for (const turn of [0, 180]) {
      const onDrum = projector('tambores', turn);
      // Só o lado direito é modelado; visto de costas, ele aparece à esquerda
      for (const [x, y] of drums) bolt('drums', 'paint', BOLT, onDrum, turn ? -x : x, y, 0.9);
    }
    // Pelo creme dentro da orelha, com mechas embaixo
    const onEar = projector('orelhas');
    for (const [from, to, nu] of [
      [[[60, 648], [76, 706], [97, 768]], [[122, 648], [116, 706], [97, 768]], 6],
      [[[60, 648], [79, 648]], [[66, 622], [67, 622]], 1], [[[78, 648], [101, 648]], [[88, 614], [89, 614]], 1], [[[100, 648], [122, 648]], [[112, 624], [113, 624]], 1],
      [[[112, 684], [122, 648]], [[130, 662], [130, 660]], 1],
    ]) paint('ear', 'cream', CREAM, onEar, 0.004, strip(px(from), px(to)), nu, 4, [1]);
    // Reflexos do pelo na cauda
    const tailBack = projector('cauda', 180);
    for (const [from, to] of [
      [[[-60, 215], [-110, 160], [-190, 135]], [[-60, 215], [-122, 180], [-190, 135]]],
      [[[-90, 118], [-140, 88], [-196, 96]], [[-90, 118], [-140, 104], [-196, 96]]],
    ]) paint('tail', 'navy', SHEEN, tailBack, 0.004, strip(px(from), px(to)), 10, 1, [1]);
    // Olhos felizes e tontos
    // Mechas da juba, por trás, e brilho do topete
    const mane = brush(456, 'head', 'gold', projector(['juba', 'juba_lado'], 180)), tuft = brush(456, 'head', 'gold', projector(['crista', 'crista_lado']));
    for (const p of [[[-16, 706], [-34, 640], [-30, 560], [-40, 470]], [[-44, 650], [-92, 612], [-138, 590]], [[-44, 580], [-100, 548], [-160, 530]], [[-40, 520], [-84, 486], [-118, 452]]]) stroke(mane, BOLT, 0.005, p, p.length > 3 ? [2, 8, 8, 2] : [2, 9, 2], 9);
    stroke(mane, '#fff09a', 0.005, [[-4, 690], [-12, 640], [-8, 590]], [2, 9, 2], 6);
    for (const p of [[[-60, 624], [-96, 600], [-126, 590]], [[-62, 556], [-104, 532], [-140, 522]], [[-14, 540], [-18, 500], [-8, 460]]]) stroke(mane, '#fff09a', 0.005, p, [2, 7, 2], 6);
    stroke(tuft, '#fff09a', 0.005, [[-8, 706], [-18, 664], [-14, 616]], [2, 9, 2], 7, [1]);
    stroke(tuft, BOLT, 0.005, [[10, 700], [18, 650], [8, 600]], [2, 7, 2], 7, [1]);
    moods('raijin_kiba', decal, onFace, 545 / 456, LINE);
  },
};
