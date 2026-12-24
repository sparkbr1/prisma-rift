// Drakon Solar: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { INK, boss, cut, gem, goldCut, pair, piece } from '../../chefes/receita.mjs';

const BRONZE = '#cf6119', DARK = '#8a3a13', CREAM = '#ffe2b4', NAVY = '#1b2d60', GOLD = '#ffbc25', LINE = '#2a0f0a';
const blue = cut('#1668d8', '#2b8ff2', '#6cc6ff', '#e0f6ff');

export default boss({
  size: 1.06,
  ink: LINE,
  headPivot: [0, 1.22, -0.02],
  crackPivot: [0, 0.93, 0.24],
  parts: {
    arm: { pivot: [0.35, 1.08, -0.05], role: 'arm', twin: true },
    wing: { pivot: [0.132, 1.08, -0.252], role: 'wing', twin: true },
    tail: { pivot: [0, 0.48, -0.25], role: 'tail' },
  },
  pieces: {
    focinho: piece('head', CREAM, 0.4),
    bochechas: piece('head', CREAM, 0.5, pair),
    testa: piece('head', BRONZE, 0.5),
    nuca: piece('head', DARK, 0.9),
    escamas_topo: piece('head', BRONZE, 0.9),
    escamas_meio: piece('head', '#e27a22', 0.9),
    escamas_baixo: piece('head', BRONZE, 0.9),
    chifres: piece('head', GOLD, 0.45, pair),
    testa_joia: gem('head', blue),
    tronco: piece('body', NAVY, 0.5),
    barra: piece('body', GOLD, 0.3),
    painel_friso: piece('body', GOLD, 0.3),
    painel: piece('body', NAVY, 0.3, { ink: 0 }),
    faixas: piece('body', GOLD, 0.3, pair),
    cinto_costas: piece('body', GOLD, 0.3),
    gola: piece('body', GOLD, 0.45, pair),
    moldura: gem('body', goldCut, { ink: INK }),
    joia: gem('body', blue),
    bracos: piece('arm', DARK, 0.8),
    dedos: piece('arm', CREAM, 0.6),
    ombreira: piece('body', BRONZE, 0.6, pair),
    ombreira_friso: piece('body', GOLD, 1.3, pair),
    braceletes: piece('arm', GOLD, 0.8),
    pernas: piece('body', DARK, 0.8, pair),
    joelheiras: piece('body', GOLD, 0.5, pair),
    joelho: gem('body', goldCut, { ink: INK, ...pair }),
    tornozelos: piece('body', GOLD, 0.55, pair),
    garras: piece('body', CREAM, 0.6, pair),
    asa_pele: piece('wing', '#c9540f', 0.05),
    asa_ossos: piece('wing', GOLD, 0.8),
    asa_dedos: piece('wing', DARK, 1.8, { ink: 0 }),
    cauda: piece('tail', CREAM, 0.8),
    cauda_placas: piece('tail', BRONZE, 0.8),
  },
  paint({ projector, brush }) {
    const face = projector(['focinho', 'testa']);
    for (const [part, calm] of [['gaze', false], ['calm', true]]) {
      const { band, spot, line } = brush(500, part, 'paint', face);
      band('#fffaf0', 0.005, [[26, 658], [42, 650], [62, 652], [78, 668]], calm ? [[26, 668], [42, 680], [62, 683], [78, 674]] : [[26, 662], [42, 670], [62, 680], [78, 682]], 10, 2);
      [['#6b2d06', 0, 0, 13, 15], ['#f2a016', 0, 0, 11, 13], ['#ffd257', 0, -4, 8, 7], ['#2a0f0a', 0, 0, 4.5, 9]]
        .forEach(([color, dx, dy, rx, ry], i) => spot(color, 0.0064 + i * 0.0014, 51 + dx, 665 + dy, rx, ry, undefined, 12));
      for (const side of [1, -1]) spot('#ffffff', 0.0125, side * 51 - 4, 671, 3.6, 4, [1], 8);
      if (calm) band(LINE, 0.0136, [[22, 664], [42, 677], [62, 680], [82, 668]], [[20, 669], [42, 686], [64, 689], [88, 673]], 10, 1);
      else band(LINE, 0.0136, [[16, 657], [40, 667], [62, 677], [84, 682]], [[14, 663], [38, 675], [62, 686], [88, 690]], 10, 1);
      // Narinas e boca
      band('#5a2414', 0.004, [[13, 628], [18, 625], [24, 630]], [[14, 633], [20, 634], [26, 636]], 4, 1);
      if (calm) line('#5a2414', 0.004, [[-36, 612], [-20, 604], [0, 602], [20, 604], [36, 612]], 4, 10, [1]);
      else line('#5a2414', 0.004, [[-34, 599], [-18, 605], [0, 607], [18, 605], [34, 599]], 4, 10, [1]);
    }
  },
});
