// Golem de Musgo: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { INK, allRound, boss, cut, gem, goldCut, pair, piece } from '../../chefes/receita.mjs';

const MOSS = '#a4c928', WOOD = '#9a5528', EGG = '#fff1d8';
const stone = allRound(cut('#544d58', '#716663', '#8d8380', '#aaa09b'));
const emerald = cut('#007f62', '#00a87c', '#1ddba4', '#b5ffe6');
const rock = (part, more) => gem(part, stone, { ink: INK, ...more });

export default boss({
  size: 1.1,
  ink: '#1b1720',
  headPivot: [0, 0.84, 0],
  crackPivot: [0, 0.66, 0.28],
  parts: { fist: { pivot: [0.5, 0.42, -0.04], role: 'hand', twin: true } },
  pieces: {
    tronco: rock('body'), quadril: rock('body'), placa: rock('body'), pernas: rock('body', pair), bracos: rock('body', pair),
    cabeca: rock('head'), queixo: rock('head'),
    sobrancelhas: rock('gaze', pair), sobrancelhas_calmas: rock('calm', pair),
    punhos: rock('fist'), dedos: rock('fist'), pulseiras: gem('fist', allRound(goldCut), { ink: INK }),
    musgo_cabeca: piece('head', MOSS, 0.45),
    musgo_ombros: piece('body', MOSS, 0.45, pair),
    musgo_costas: piece('body', MOSS, 0.45),
    musgo_quadril: piece('body', MOSS, 0.45, pair),
    musgo_tras: piece('body', MOSS, 0.45),
    musgo_pes: piece('body', MOSS, 0.45, pair),
    ninho_fundo: piece('body', '#6b3719', 1.2),
    ninho: piece('body', WOOD, 1.8),
    ovos: piece('body', EGG, 0.5),
    moldura: gem('body', goldCut, { ink: INK }),
    esmeralda: gem('body', emerald),
  },
  paint({ projector, brush }) {
    const face = projector('cabeca');
    for (const [part, calm] of [['gaze', false], ['calm', true]]) {
      const { spot, band, line } = brush(500, part, 'paint', face);
      spot('#1e2a2c', 0.004, 52, 462, 30, calm ? 21 : 24, undefined, 16);
      spot('#1ccf98', 0.006, 52, 461, 23, calm ? 16 : 19, undefined, 14);
      spot('#8dffd6', 0.008, 52, 453, 15, 9, undefined, 12);
      if (calm) line('#2b2430', 0.02, [[-30, 428], [-12, 420], [12, 420], [30, 428]], 5, 8, [1]);
      else spot('#0a7f60', 0.008, 52, 465, 8, 10, undefined, 10);
      for (const side of [1, -1]) spot('#ffffff', 0.01, side * 52 - 8, 469, 5, 5, [1], 8);
      if (calm) band('#1e2a2c', 0.011, [[24, 446], [52, 440], [80, 446]], [[24, 438], [52, 434], [80, 438]], 8, 1);
    }
    // Pintas verde-água dos ovos
    for (const turn of [0, 180]) {
      const { spot } = brush(500, 'body', 'paint', projector('ovos', turn));
      for (const [x, y, w, h] of [[-22, 684, 13, 18], [22, 716, 10, 12], [24, 664, 11, 14], [-92, 672, 9, 11], [96, 676, 9, 11], [76, 658, 6, 8]]) spot('#2fa58c', 0.004, x, y, w, h, [1], 12);
    }
  },
});
