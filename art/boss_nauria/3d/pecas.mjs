// Náuria, a Guardiã da Passagem: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { INK, boss, cut, gem, goldCut, pair, piece } from '../../chefes/receita.mjs';

const INDIGO = '#2f2a92', CREAM = '#fff1e4', CORAL = '#ff7a7c', CYAN = '#19d6ea', LILAC = '#5a50c4', FOLD = '#bba0ae', LINE = '#0e1033';
const aqua = cut('#0fa3bb', '#1fc9dc', '#5ff0f2', '#d8fffb');

export default boss({
  size: 1.06,
  ink: LINE,
  headPivot: [0, 0.76, -0.12],
  crackPivot: [0, 0.6, 0.4],
  crackOnHead: true,
  parts: {
    fin: { pivot: [0.37, 0.69, -0.02], role: 'wing', twin: true },
    tail: { pivot: [0, 0.6, -0.572], role: 'tail' },
  },
  pieces: {
    cabeca: piece('head', INDIGO, 0.4),
    queixo: piece('head', CREAM, 0.4, { ink: 0.006 }),
    corais: piece('head', CORAL, 0.5, pair),
    testa_moldura: gem('head', goldCut, { ink: INK }),
    testa_joia: gem('head', aqua),
    dorso: piece('body', INDIGO, 0.5),
    ventre: piece('body', CREAM, 0.5, { ink: 0.006 }),
    rabo: piece('tail', INDIGO, 0.5),
    ventre_cauda: piece('tail', CREAM, 0.5, { ink: 0.006 }),
    lobos: piece('tail', INDIGO, 0.4),
    nadadeira: piece('fin', INDIGO, 0.4),
    nadadeira_marfim: piece('fin', CREAM, 0.4, { ink: 0.007 }),
  },
  paint({ projector, brush }) {
    // Olhos vistos de 34 graus: x cresce para o lado da frente do rosto
    const eyes = projector(['cabeca'], 34);
    for (const [part, calm] of [['gaze', false], ['calm', true]]) {
      const { band, spot } = brush(500, part, 'paint', eyes);
      const [x, y] = [30, 474];
      spot(LINE, 0.004, x, y, 51, calm ? 39 : 37, undefined, 20);
      spot('#fffaf0', 0.007, x, y, 47, calm ? 35 : 33, undefined, 20);
      [['#7a4306', 0, 0, 29, 32], ['#f2b01c', 0, -5, 24, 25], ['#2a130c', 0, 1, 13, 18]].forEach(([color, dx, dy, rx, ry], i) => spot(color, 0.01 + i * 0.003, x - 4 + dx, y + dy, rx, ry, undefined, 16));
      spot('#ffffff', 0.0195, x - 13, y + 13, 8, 8, undefined, 10);
      // Pálpebra pesada na batalha, erguida depois do resgate
      if (calm) band(LINE, 0.022, [[x - 54, y + 2], [x - 28, y + 24], [x + 10, y + 29], [x + 54, y + 4]], [[x - 56, y + 6], [x - 30, y + 37], [x + 12, y + 43], [x + 66, y + 12]], 14, 1);
      else {
        band('#3a349f', 0.021, [[x - 57, y + 8], [x - 24, y + 16], [x + 14, y + 16], [x + 58, y - 2]], [[x - 50, y + 24], [x - 26, y + 42], [x + 12, y + 44], [x + 56, y + 18]], 14, 2);
        band(CYAN, 0.0225, [[x - 57, y + 8], [x - 24, y + 17], [x + 14, y + 17], [x + 60, y - 4]], [[x - 57, y + 12], [x - 24, y + 27], [x + 14, y + 27], [x + 66, y + 10]], 14, 1);
        band(LINE, 0.025, [[x - 58, y + 2], [x - 24, y + 11], [x + 14, y + 11], [x + 62, y - 11]], [[x - 58, y + 9], [x - 24, y + 19], [x + 14, y + 19], [x + 68, y - 2]], 14, 1);
      }
    }
    // Manchas: onda ciano que sai do olho e corre pelo flanco, gotas e ovais claras no dorso
    const flank = (group, name) => brush(500, group, 'paint', projector(name, 90));
    const head = flank('head', 'cabeca'), body = flank('body', 'dorso');
    head.band(CYAN, 0.005, [[-52, 428], [-14, 462], [30, 450], [72, 422]], [[-52, 420], [-16, 426], [30, 410], [72, 384]], 14, 2);
    body.band(CYAN, 0.005, [[50, 438], [110, 406], [170, 412], [230, 396], [276, 350]], [[50, 392], [110, 366], [170, 366], [230, 362], [276, 348]], 18, 2);
    brush(500, 'head', 'paint', eyes).band(CYAN, 0.005, [[100, 424], [126, 440], [150, 430]], [[100, 416], [122, 402], [150, 392]], 10, 2);
    head.spot(CYAN, 0.005, -18, 390, 26, 14, undefined, 14);
    for (const [x, y, rx, ry] of [[150, 336, 26, 15], [212, 326, 15, 11], [262, 314, 10, 8]]) body.spot(CYAN, 0.005, x, y, rx, ry, undefined, 14);
    const back = brush(500, 'body', 'paint', projector('dorso', 180));
    for (const [y, rx, ry] of [[538, 46, 17], [490, 38, 16], [444, 26, 13]]) back.spot(LILAC, 0.004, 0, y, rx, ry, [1], 16);
    for (const [x, y, rx, ry] of [[96, 506, 24, 12], [150, 474, 20, 12]]) back.spot(LILAC, 0.004, x, y, rx, ry, undefined, 14);
    // A onda dá a volta e desce pelas costas até a cauda
    back.band(CYAN, 0.005, [[226, 412], [186, 440], [132, 420], [92, 358], [78, 286]], [[226, 366], [188, 390], [150, 370], [112, 322], [80, 284]], 18, 3);
    // Pregas do queixo, da boca até a base
    const jaw = brush(500, 'head', 'paint', projector('queixo'));
    for (const [top, y, low] of [[28, 428, 12], [64, 422, 28], [100, 408, 46], [134, 396, 66], [166, 372, 92]]) {
      const at = (k, w) => [top + (low - top) * k ** 1.4 + w, y + (212 - y) * k];
      jaw.band(FOLD, 0.0035, [0, 0.3, 0.6, 0.85, 1].map((k) => at(k, -2.1)), [0, 0.3, 0.6, 0.85, 1].map((k) => at(k, 2.1)), 10, 1);
    }
    // Cauda: cada lobo com a mancha ciano, na frente e atrás
    for (const turn of [0, 180]) {
      const lobe = brush(500, 'tail', 'paint', projector('lobos', turn));
      lobe.band(CYAN, 0.004, [[14, 134], [52, 156], [104, 126], [134, 62]], [[14, 134], [44, 124], [80, 90], [108, 48]], 10, 2, [1, -1]);
    }
    // Nadadeira: onda e gotas por fora
    const fin = brush(500, 'fin', 'paint', projector('nadadeira', 41));
    const S = [[172, 324], [226, 262], [286, 190], [344, 120], [392, 66]];
    const off = (d) => S.map(([x, y], i) => [x + d[i] * 0.745, y + d[i] * 0.64]);
    fin.band(CYAN, 0.005, off([4, 26, 10, 26, 6]), off([0, -2, -12, -4, 2]), 18, 2, [1]);
    for (const [x, y, rx, ry] of [[252, 292, 17, 14], [300, 232, 11, 10], [372, 128, 12, 11]]) fin.spot(CYAN, 0.005, x, y, rx, ry, [1], 12);
    // Os mesmos desenhos nas costas da nadadeira
    const rear = brush(500, 'fin', 'paint', projector('nadadeira', 180));
    const R = [[-232, 268], [-272, 190], [-312, 112], [-338, 60]];
    const beside = (d) => R.map(([x, y], i) => [x - d[i] * 0.74, y + d[i] * 0.67]);
    rear.band(CYAN, 0.005, beside([24, 44, 32, 24]), beside([20, 14, 8, 20]), 18, 2, [1]);
    for (const [x, y, rx, ry] of [[-222, 312, 10, 9], [-352, 72, 8, 8]]) rear.spot(CYAN, 0.0055, x, y, rx, ry, [1], 12);
    // Pregas do flanco, paralelas à borda do marfim
    const under = (group, name, xs, line, low) => {
      const side = flank(group, name);
      for (const k of [0.42, 0.62, 0.8]) side.band(FOLD, 0.0035, xs.map((x, i) => [x, line[i] + (low[i] - line[i]) * k - 2]), xs.map((x, i) => [x, line[i] + (low[i] - line[i]) * k + 2]), 10, 1);
    };
    under('head', 'queixo', [-24, 8, 40], [344, 326, 314], [204, 188, 178]);
    under('body', 'ventre', [64, 130, 200], [304, 288, 268], [182, 182, 190]);
    // Luz nas pontas dos corais
    const coral = brush(500, 'head', 'paint', projector('corais'));
    for (const [x, y, rx, ry] of [[134, 792, 13, 10], [244, 756, 9, 9], [268, 620, 10, 7], [60, 740, 8, 8]]) coral.spot('#ffb9b0', 0.004, x, y, rx, ry, undefined, 10);
  },
});
