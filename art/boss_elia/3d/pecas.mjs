// Élia, a Cartógrafa: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { INK, boss, cut, gem, goldCut, pair, piece } from '../../chefes/receita.mjs';

const INDIGO = '#482b9e', VIOLET = '#5b34b0', DEEP = '#3a2484', LILAC = '#a95fdc', CREAM = '#fff0e2', FOLD = '#e0bfb0', PEACH = '#ffd8c6', GOLD = '#ffbc25', LINE = '#1a1040';
const amber = cut('#c94f08', '#ff8a1e', '#ffb347', '#ffe9a8');
const light = cut('#f59a12', '#ffc429', '#ffe45c', '#fffbe0');
// Medidas do recorte da folha de conceito para as do modelo
const A = ([x, y]) => [(x - 54) * 0.533, (1640 - y) * 0.533];

export default boss({
  size: 1.06,
  ink: LINE,
  headPivot: [0, 1.06, 0],
  crackPivot: [0.1, 1.08, 0.3],
  crackOnHead: true,
  parts: {
    wing: { pivot: [0.24, 0.84, -0.1], role: 'wing', twin: true },
    plume: { pivot: [0.07, 1.33, 0.06], role: 'ear', twin: true },
  },
  pieces: {
    asa: piece('wing', INDIGO, 0.65),
    asa_ouro: piece('wing', GOLD, 0.5, { ink: 0.005 }),
    asa_baixa: piece('wing', VIOLET, 0.65),
    asa_baixa_ouro: piece('wing', GOLD, 0.6, { ink: 0.005 }),
    capuz: piece('head', INDIGO, 0.4),
    rosto: piece('head', PEACH, 0.35, { ink: 0 }),
    capuz_barra: piece('head', GOLD, 0.3, { ink: 0.006, ...pair }),
    tiara: gem('head', goldCut, { ink: 0.008 }),
    tiara_gema: gem('head', amber, { ink: 0.005 }),
    antenas: piece('plume', GOLD, 0.55, { ink: 0.007 }),
    // Do claro ao escuro, para as voltas da gola se separarem
    gola_alta: piece('body', CREAM, 0.7),
    gola_larga: piece('body', '#fbe3d3', 0.7),
    gola_media: piece('body', '#f2d3c3', 0.7),
    gola_baixa: piece('body', '#e8c3b6', 0.7),
    abdome: piece('body', INDIGO, 0.45),
    abas: piece('body', DEEP, 0.45, pair),
    cintas: piece('body', GOLD, 0.35, { ink: 0.005 }),
    cinta_estrelas: gem('body', goldCut),
    ponta: piece('body', GOLD, 0.35),
    maos: piece('body', VIOLET, 0.4, pair),
    estrela: gem('body', light, { ink: INK }),
  },
  paint({ projector, brush }) {
    const face = projector(['capuz']), snout = projector(['rosto']);
    for (const [part, calm] of [['gaze', false], ['calm', true]]) {
      const { band, spot } = brush(500, part, 'paint', face), mouth = brush(500, part, 'paint', snout);
      const [x, y] = [58, 590];
      spot(LINE, 0.004, x, y, 34, 33, undefined, 20);
      spot('#b4f8ea', 0.006, x, y, 30, 29, undefined, 20);
      spot('#13a79f', 0.009, x - 3, y + (calm ? 3 : 5), 19, 22, undefined, 18);
      spot('#0a5566', 0.012, x - 3, y + (calm ? 6 : 8), 12, 14, undefined, 14);
      spot('#66ead8', 0.0145, x - 3, y - 9, 10, 6, undefined, 10);
      for (const s of [1, -1]) {
        spot('#ffffff', 0.018, s * x - 11, y + 13, 7, 8, [1], 10);
        spot('#ffffff', 0.018, s * x + 10, y - 9, 4, 4, [1], 8);
      }
      if (calm) {
        // Serena: pálpebra suave em arco e um sorriso pequeno
        band(LINE, 0.02, [[x - 34, y + 10], [x - 18, y + 26], [x + 12, y + 28], [x + 38, y + 8]], [[x - 36, y + 13], [x - 18, y + 34], [x + 14, y + 36], [x + 43, y + 13]], 12, 1);
        mouth.line('#8a4456', 0.005, [[-17, 545], [-7, 537], [7, 537], [17, 545]], 4.5, 10, [1]);
        mouth.spot('#ff9f9a', 0.004, 46, 546, 13, 7, undefined, 12);
      } else {
        // Triste: a pálpebra cai para fora
        band(INDIGO, 0.017, [[x - 34, y + 25], [x - 12, y + 24], [x + 12, y + 14], [x + 38, y - 4]], [[x - 32, y + 37], [x - 10, y + 39], [x + 16, y + 33], [x + 42, y + 8]], 12, 2);
        band(LINE, 0.02, [[x - 33, y + 22], [x - 12, y + 20], [x + 12, y + 10], [x + 40, y - 9]], [[x - 35, y + 28], [x - 11, y + 28], [x + 14, y + 18], [x + 44, y - 2]], 12, 1);
        mouth.line('#8a4456', 0.005, [[-16, 533], [-6, 543], [6, 543], [16, 533]], 4.5, 10, [1]);
      }
      mouth.spot('#f2a596', 0.005, 0, 566, 4, 3.5, [1], 8);
    }
    // As asas têm o mesmo desenho na frente e atrás
    for (const turn of [0, 180]) {
      const s = turn ? -1 : 1, P = (points) => points.map(A).map(([x, y]) => [s * x, y]);
      const up = brush(500, 'wing', 'paint', projector('asa', turn)), low = brush(500, 'wing', 'paint', projector('asa_baixa', turn));
      const dot = (b, color, lift, at, r, k = 24) => { const [[x, y]] = P([at]); b.spot(color, lift, x, y, r, r, [1], k); };
      up.band(DEEP, 0.004, P([[420, 640], [560, 480], [720, 345], [860, 335], [960, 380], [965, 470]]), P([[420, 800], [560, 850], [700, 860], [840, 890], [930, 890], [985, 780]]), 14, 4, [1]);
      up.band(LILAC, 0.004, P([[495, 965], [560, 958], [640, 992], [705, 985], [712, 950], [782, 1008]]), P([[495, 965], [560, 1016], [640, 1046], [705, 1056], [750, 1050], [782, 1008]]), 15, 2, [1]);
      dot(up, '#ff7a1a', 0.0065, [655, 628], 96, 32);
      dot(up, '#ffbf2e', 0.009, [655, 628], 89, 32);
      dot(up, '#ffe07a', 0.0115, [668, 622], 78, 32);
      dot(up, '#ff8a1e', 0.014, [634, 634], 66, 28);
      dot(up, '#26123f', 0.0165, [632, 635], 59, 28);
      const stars = [[652, 414], [835, 441], [895, 382], [945, 531], [861, 668], [877, 768], [743, 839]];
      for (const [i, j] of [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6]]) up.line('#f5b73a', 0.0075, P([stars[i], stars[j]]), 4.5, 4, [1]);
      stars.forEach((at, i) => dot(up, '#ffe68a', 0.0095, at, i === 5 ? 11 : 8, 10));
      low.band(LILAC, 0.004, P([[405, 1055], [500, 1140], [562, 1220], [540, 1275], [490, 1275], [446, 1240]]), P([[405, 1055], [455, 1110], [475, 1165], [455, 1205], [430, 1215], [446, 1240]]), 15, 2, [1]);
      low.band(LILAC, 0.004, P([[446, 1240], [440, 1285], [400, 1290], [362, 1240]]), P([[446, 1240], [425, 1216], [395, 1215], [362, 1240]]), 9, 2, [1]);
      low.band('#4a2a98', 0.004, P([[545, 1130], [620, 1150], [690, 1190], [715, 1250]]), P([[545, 1130], [570, 1200], [630, 1260], [700, 1285]]), 9, 2, [1]);
    }
    // Vincos dos tufos da gola
    for (const [turn, tufts] of [[0, [[62, 486], [-62, 486], [134, 470], [-134, 470]]], [180, [[0, 470], [92, 478], [-92, 478]]], [90, [[0, 480], [78, 474]]], [270, [[0, 480], [-78, 474]]]]) {
      const b = brush(500, 'body', 'paint', projector('gola_alta', turn));
      for (const [x, y] of tufts) b.band(FOLD, 0.004, [[x - 20, y + 10], [x - 6, y + 2], [x + 10, y + 16]], [[x - 20, y + 10], [x - 2, y - 14], [x + 10, y + 16]], 8, 1, [1]);
    }
    // Losango claro do abdome e brilho dos gomos
    const belly = brush(500, 'body', 'paint', projector('abdome'));
    belly.band('#ffe3cf', 0.005, [[-15, 236], [-5, 241], [0, 253], [5, 241], [15, 236]], [[-15, 236], [-5, 231], [0, 219], [5, 231], [15, 236]], 12, 2, [1]);
    // Luz da estrela
    const glow = brush(500, 'body', 'paint', projector('estrela'));
    glow.spot('#ffffff', 0.004, 0, 434, 9, 12, [1], 10);
    // Luz do capuz
    brush(500, 'head', 'paint', face).band('#7140bd', 0.004, [[64, 664], [88, 648], [106, 626]], [[72, 674], [98, 656], [115, 630]], 8, 1);
    for (const c of [-40, 40]) brush(500, 'head', 'paint', projector('capuz', c < 0 ? 90 : 270)).band('#7140bd', 0.004, [[c - 40, 670], [c, 684], [c + 40, 670]], [[c - 42, 678], [c, 694], [c + 42, 678]], 8, 1, [1]);
  },
});
