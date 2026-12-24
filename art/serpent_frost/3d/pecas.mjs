// Serpente Glacial: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { INK, boss, cut, gem, goldCut, ice, pair, piece } from '../../chefes/receita.mjs';

const NAVY = '#234e98', BELLY = '#99e6fa', GOLD = '#ffbc25', LINE = '#0b1736';
const blue = cut('#134bb0', '#1f6fe0', '#4a9cff', '#bfe0ff');
// O lado de dentro do capelo é mais escuro, com raios claros
const hood = (x, y, z) => (z > 0.35 ? (y < -0.25 ? '#6fd9fb' : Math.abs(x) > 0.2 ? '#2ea6ee' : '#1c78d2') : y > 0.55 ? '#8eebff' : y > 0.05 ? '#43c9f5' : y > -0.45 ? '#1fa6e6' : '#1580cc');

export default boss({
  size: 1.06,
  ink: LINE,
  rooted: true,
  headPivot: [0, 0.34, 0.14],
  crackPivot: [0, 0.84, 0.24],
  crackOnHead: true,
  parts: {},
  pieces: {
    espira: piece('body', NAVY, 0.6),
    emblema: gem('body', goldCut, { ink: INK }),
    emblema_joia: gem('body', blue),
    emblema_asas: piece('body', GOLD, 0.4, pair),
    cauda_base: piece('body', NAVY, 0.6),
    cauda_aro: piece('body', GOLD, 0.4),
    cauda_ponta: gem('body', ice, { ink: INK }),
    pescoco: piece('head', NAVY, 0.5),
    ventre: piece('head', BELLY, 0.5),
    cabeca: piece('head', NAVY, 0.4),
    queixo: piece('head', BELLY, 0.4),
    bochechas: gem('head', ice, { ink: INK, ...pair }),
    capelo: gem('head', hood, { ink: INK }),
    chifres: gem('head', ice, { ink: INK, ...pair }),
    tiara: piece('head', GOLD, 0.4, pair),
    tiara_moldura: gem('head', goldCut, { ink: INK }),
    tiara_joia: gem('head', blue),
  },
  paint({ projector, brush }) {
    const face = projector(['cabeca', 'queixo']);
    for (const [part, calm] of [['gaze', false], ['calm', true]]) {
      const { band, spot, line } = brush(500, part, 'paint', face);
      band('#f4fdff', 0.005, [[26, 622], [42, 610], [66, 612], [84, 630]], calm ? [[26, 634], [44, 648], [66, 650], [84, 638]] : [[26, 624], [42, 634], [66, 645], [84, 648]], 10, 2);
      [['#0d6f86', 0, 0, 13, 15], ['#17b9c4', 0, 0, 11, 13], ['#7ff0ea', 0, -4, 7, 7], [LINE, 0, 0, 4, 9]]
        .forEach(([color, dx, dy, rx, ry], i) => spot(color, 0.0064 + i * 0.0014, 54 + dx, 627 + dy, rx, ry, undefined, 12));
      for (const side of [1, -1]) spot('#ffffff', 0.0125, side * 54 - 4, 633, 3.6, 4, [1], 8);
      if (calm) band(LINE, 0.0136, [[22, 632], [44, 646], [66, 648], [88, 634]], [[20, 637], [44, 655], [68, 657], [93, 639]], 10, 1);
      else band(LINE, 0.0136, [[18, 620], [42, 632], [66, 643], [88, 648]], [[16, 628], [40, 644], [66, 656], [95, 662]], 10, 1);
      spot(LINE, 0.004, 13, 600, 5, 3.4, undefined, 8);
      if (calm) line('#2b5f8c', 0.004, [[-34, 583], [-16, 577], [16, 577], [34, 583]], 4, 8, [1]);
      else line('#2b5f8c', 0.004, [[-32, 573], [-16, 578], [16, 578], [32, 573]], 4, 8, [1]);
    }
    // Reflexos da espira
    const coil = brush(500, 'body', 'paint', projector('espira'));
    coil.band('#3f7ad6', 0.004, [[96, 168], [140, 164], [186, 148], [214, 124]], [[96, 168], [140, 176], [188, 166], [214, 124]], 10, 1);
    const coilBack = brush(500, 'body', 'paint', projector('espira', 180));
    coilBack.band('#3f7ad6', 0.004, [[-60, 160], [0, 158], [70, 158], [150, 146]], [[-60, 160], [0, 174], [70, 174], [150, 146]], 12, 1, [1]);
    const { line } = brush(500, 'head', 'paint', projector('ventre'));
    for (const [y, w] of [[528, 56], [466, 58], [396, 54], [338, 50], [280, 54], [228, 62]]) line('#4fb2d8', 0.003, [[-w, y + 9], [-w * 0.5, y + 1], [0, y - 2], [w * 0.5, y + 1], [w, y + 9]], 5, 12, [1]);
  },
});
