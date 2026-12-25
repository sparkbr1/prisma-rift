// Dona Bruma: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { boss, cut, gem, pair, piece } from '../../chefes/receita.mjs';

const TEAL = '#17607a', CREAM = '#fff2d6', GOLD = '#ffc525', GREY = '#665b72', LINE = '#0b1230';
const U = 500 / 1.9;

export default boss({
  size: 1.04,
  ink: LINE,
  headPivot: [0, 0.8, 0.3],
  crackPivot: [-0.35, 0.57, 0.45],
  parts: {},
  pieces: {
    corpo: piece('body', TEAL, 0.6),
    juba: piece('body', TEAL, 0.6),
    perna_f: piece('body', TEAL, 0.5, pair),
    perna_t: piece('body', TEAL, 0.5, pair),
    anel_f: piece('body', GOLD, 0.4, pair),
    anel_t: piece('body', GOLD, 0.4, pair),
    casco_f: piece('body', GREY, 0.4, pair),
    casco_t: piece('body', GREY, 0.4, pair),
    manta: piece('body', '#0f465c', 0.5),
    frisos: piece('body', GOLD, 0.45, { ink: 0.007 }),
    rebites: piece('body', '#ffd95a', 0.35, { ink: 0.006 }),
    chamine: piece('body', '#a0523f', 0.4),
    chamine_aros: piece('body', GOLD, 0.4),
    chamine_funda: piece('body', '#2a1a24', 0.4, { ink: 0 }),
    farol: piece('body', GOLD, 0.35),
    farol_luz: piece('body', '#fff27a', 0.3, { ink: 0, layer: 'paint' }),
    grade: gem('body', cut('#a3142c', '#d42236', '#ff3b45', '#ff7a72'), { ink: 0.0095 }),
    cabeca: piece('head', TEAL, 0.45),
    fuca: piece('head', GREY, 0.4),
    barba: piece('head', CREAM, 0.45, { ink: 0.007 }),
    topete: piece('head', CREAM, 0.45, { ink: 0.007 }),
    argolas: piece('head', GOLD, 0.4, pair),
    chifres: piece('head', CREAM, 0.4, pair),
  },
  paint({ projector, brush }) {
    const face = projector('cabeca');
    for (const [part, calm] of [['gaze', false], ['calm', true]]) {
      const b = brush(U, part, 'paint', face), [x, y] = [43, 236];
      b.spot(LINE, 0.006, x, y, 21, 16, undefined, 20);
      b.spot('#fffaf0', 0.009, x, y, 18.5, 13.5, undefined, 20);
      b.spot('#7a3a06', 0.012, x - 4, y, 11.5, 13, undefined, 16);
      b.spot('#ffb21e', 0.015, x - 4, y - 2.5, 9.5, 9.5, undefined, 14);
      b.spot(LINE, 0.018, x - 4, y, 5, 8.5, undefined, 12);
      for (const s of [1, -1]) b.spot('#ffffff', 0.022, s * (x - 4) - 3, y + 5, 3.4, 3.4, [1], 10);
      if (calm) {
        // Pálpebra macia, meio baixa
        b.band('#1d7390', 0.02, [[x - 20, y + 6], [x, y + 8], [x + 20, y + 4]], [[x - 18, y + 14], [x, y + 19], [x + 20, y + 11]], 10, 1);
        b.band(LINE, 0.024, [[x - 21, y + 3], [x, y + 6], [x + 22, y + 1]], [[x - 21, y + 7], [x, y + 11], [x + 24, y + 6]], 10, 1);
      } else {
        b.band(TEAL, 0.02, [[x - 23, y + 1], [x, y + 9], [x + 22, y + 15]], [[x - 23, y + 14], [x, y + 20], [x + 22, y + 22]], 10, 1);
        b.band(LINE, 0.024, [[x - 25, y - 3], [x, y + 6], [x + 23, y + 12]], [[x - 24, y + 5], [x, y + 14], [x + 26, y + 20]], 10, 1);
      }
    }
    // Focinho: narinas e a boca
    const nose = projector('fuca');
    brush(U, 'head', 'paint', nose).spot('#1e1626', 0.005, 20, 200, 8, 6, undefined, 12);
    brush(U, 'head', 'paint', nose).band('#8d8199', 0.004, [[-18, 220], [0, 224], [18, 220]], [[-22, 215], [0, 218], [22, 215]], 8, 1, [1]);
    brush(U, 'gaze', 'paint', nose).band('#1e1626', 0.005, [[-24, 171], [0, 178], [24, 171]], [[-26, 167], [0, 174], [26, 167]], 10, 1, [1]);
    brush(U, 'calm', 'paint', nose).band('#1e1626', 0.005, [[-27, 181], [-14, 173], [0, 171], [14, 173], [27, 181]], [[-29, 178], [-14, 169], [0, 167], [14, 169], [29, 178]], 12, 1, [1]);
    // Grade: quatro vãos escuros na frente e um em cada lado
    const front = brush(U, 'body', 'paint', projector('grade'));
    for (const [x0, x1, w] of [[13, 9, 8], [46, 25, 9]]) front.zigzag('#7d0c22', 0.004, [[x0 - w, 15], [x1 - w * 0.6, 72]], [[x0 + w, 15], [x1 + w * 0.6, 72]], 1, 1);
    for (const turn of [90, -90]) brush(U, 'body', 'paint', projector('grade', turn)).zigzag('#7d0c22', 0.004, [[turn > 0 ? -175 : 148, 15], [turn > 0 ? -156 : 138, 70]], [[turn > 0 ? -148 : 175, 15], [turn > 0 ? -138 : 156, 70]], 1, 1, [1]);
    // Brilho do farol, dobras da juba e fenda dos cascos
    brush(U, 'body', 'paint', projector('farol_luz')).spot('#ffffff', 0.004, -5, 122, 9, 9, [1], 12);
    const mane = brush(U, 'body', 'paint', projector('juba'));
    mane.band('#0d4358', 0.004, [[72, 176], [92, 140], [84, 104], [62, 82]], [[72, 176], [100, 138], [92, 98], [62, 82]], 12, 1, [1]);
    mane.band('#0d4358', 0.004, [[-62, 82], [-58, 90], [-54, 100]], [[-62, 82], [-62, 92], [-54, 100]], 6, 1, [1]);
    brush(U, 'body', 'paint', projector('casco_f')).band('#332a3e', 0.004, [[87, 4], [87, 18], [88, 30]], [[92, 4], [91, 18], [88, 30]], 5, 1);
    brush(U, 'body', 'paint', projector('chamine')).band('#c97358', 0.004, [[-34, 326], [-40, 350], [-42, 368]], [[-22, 326], [-26, 350], [-28, 368]], 6, 1, [1]);
  },
});
