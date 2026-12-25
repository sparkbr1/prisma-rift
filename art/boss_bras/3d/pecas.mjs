// Mestre Brás: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { boss, cut, gem, pair, piece } from '../../chefes/receita.mjs';
import { look } from '../../mobs/receita.mjs';

const FUR = '#4c4086', LILAC = '#a89ec4', COPPER = '#e07c38', GOLD = '#ffcb25', LINE = '#120c2c', U = 500 / 1.9;
const copper = cut('#94401c', '#cc6428', '#ee8c44', '#ffb46c'), brass = cut('#b87010', '#eeb020', '#ffd84c', '#fff0a0');
const HEAD = [0, 1.28, 0.02];
export default boss({
  size: 1.04,
  ink: LINE,
  headPivot: HEAD,
  crackPivot: [0, 0.86, 0.38],
  parts: {
    arm: { pivot: [0.56, 1.12, 0], role: 'arm', twin: true },
    // Só depois do resgate, no braço da direita da tela: a palma que acena
    palm: { pivot: [0.56, 1.12, 0], role: 'palm', on: 'arm' },
  },
  pieces: {
    corpo: piece('body', FUR, 1.4), perna: piece('body', FUR, 1.4, pair), pe: piece('body', LILAC, 1.4, pair),
    gema: gem('body', cut('#d83408', '#ff6a14', '#ffa02c', '#ffe05c'), { ink: 0.011 }),
    ombro: piece('arm', '#5b4d9a', 1.8), braco: piece('arm', FUR, 1.5), mao: piece('arm', LILAC, 1.4), pulseira: gem('arm', copper), rebite: piece('arm', GOLD, 0.9, { ink: 0.006 }),
    palma: piece('palm', LILAC, 1.6),
    cabeca: piece('head', FUR, 0.8), orelha: piece('head', LILAC, 0.8, pair), rosto: piece('head', LILAC, 0.8, { ink: 0.007 }),
    tira: piece('head', '#8a4a30', 0.5), oculos: gem('head', brass, pair), lente: gem('head', cut('#6c94c8', '#9cc4e8', '#d4ecfa', '#ffffff'), { ...pair, ink: 0 }), ponte: piece('head', COPPER, 0.5, { ink: 0.006 }),
  },
  paint(tools) {
    const { projector, brush } = tools, face = projector('rosto');
    look(tools, 'rosto', { U, x: 33, y: 398, rx: 17, ry: 19, iris: ['#5a1c98', '#b45cf0'], night: LINE, skin: LILAC, sad: true });
    const nose = brush(U, 'head', 'paint', face);
    for (const x of [-9, 9]) nose.spot(LINE, 0.006, x, 372, 5.5, 5, [1], 12);
    // Na luta, olhos tristes e um sorriso contido; livre, o sorriso se abre
    brush(U, 'gaze', 'paint', face).line(LINE, 0.007, [[-40, 340], [-22, 331], [0, 328], [22, 331], [40, 340]], 5, 14, [1]);
    const calm = brush(U, 'calm', 'paint', face);
    calm.band('#5a1430', 0.007, [[-44, 352], [0, 346], [44, 352]], [[-44, 350], [-28, 328], [0, 318], [28, 328], [44, 350]], 14, 2, [1]);
    calm.band('#ff8a94', 0.009, [[-20, 330], [0, 333], [20, 330]], [[-18, 327], [0, 321], [18, 327]], 10, 1, [1]);
    brush(U, 'body', 'paint', projector('gema')).spot('#fff6c8', 0.006, -14, 252, 7, 12, [1], 10);
    // Linha da vida na palma, vista quando o braço está erguido
    brush(U, 'palm', 'paint', projector('palma')).spot('#c8c0dc', 0.004, 184, 66, 46, 32, [1], 20);
  },
});
