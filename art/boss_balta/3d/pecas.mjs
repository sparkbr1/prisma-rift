// Baltasar: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { boss, pair, piece } from '../../chefes/receita.mjs';
import { look } from '../../mobs/receita.mjs';

const BLUE = '#1284dc', NAVY = '#1260b8', AQUA = '#34dcd0', TEAL = '#0c8f94', GOLD = '#ffcb25', LINE = '#07163a', U = 500 / 1.9;
const head = [0, 1.16, 0];
// Um ponto da cauda: ângulo a partir do alto e distância da raiz, em pixels da prancha
const fan = (g, r, s = 1) => [s * Math.sin((g * Math.PI) / 180) * r, 150 + Math.cos((g * Math.PI) / 180) * r];
const arc = (a, b, r, s, n = 7) => Array.from({ length: n }, (_, i) => fan(a + ((b - a) * i) / (n - 1), r, s));

export default boss({
  size: 1.02,
  ink: LINE,
  headPivot: head,
  crackPivot: [0, 0.62, 0.4],
  parts: {
    // Duas metades do mesmo leque: o jogo as fecha e abre pela raiz
    fan: { pivot: [0, 0.57, -0.24], role: 'tail', twin: true },
    wing: { pivot: [0.34, 0.68, 0], role: 'wing', twin: true },
    crest: { pivot: [0, 1.48, 0], role: 'ear' },
  },
  pieces: {
    corpo: piece('body', BLUE, 0.6),
    peito: piece('body', AQUA, 0.5, { ink: 0.006 }),
    pe: piece('body', GOLD, 0.4, pair),
    cauda: piece('fan', TEAL, 0.4),
    asa: piece('wing', NAVY, 0.5),
    asa_clara: piece('wing', AQUA, 0.45, { ink: 0.006 }),
    cabeca: piece('head', BLUE, 0.6),
    bico: piece('head', GOLD, 0.4),
    crista: piece('crest', AQUA, 0.4),
    crista_bola: piece('crest', GOLD, 0.4),
  },
  paint(tools) {
    const { projector, brush } = tools, face = projector('cabeca');
    look(tools, 'cabeca', { U, x: 38, y: 346, rx: 23, ry: 27, iris: ['#a85a00', '#ffb41e'], night: LINE, skin: BLUE, laugh: true, sad: true });
    // Pálpebras de pena: caídas na luta, leves em arco depois
    brush(U, 'gaze', 'paint', face).band(AQUA, 0.0205, [[14, 384], [34, 378], [56, 360], [68, 336]], [[18, 395], [42, 391], [62, 372], [72, 340]], 12, 1);
    brush(U, 'calm', 'paint', face).band(AQUA, 0.008, [[20, 380], [38, 386], [58, 376]], [[20, 387], [38, 396], [62, 380]], 10, 1);
    brush(U, 'calm', 'paint', face).spot('#ff9db0', 0.005, 56, 322, 9, 6, undefined, 12);
    const beak = projector('bico');
    brush(U, 'gaze', 'paint', beak).band('#9a5200', 0.004, [[-20, 316], [0, 319], [20, 316]], [[-20, 319], [0, 322], [20, 319]], 8, 1, [1]);
    brush(U, 'calm', 'paint', beak).band('#7a1030', 0.004, [[-21, 324], [0, 317], [21, 324]], [[-18, 316], [0, 306], [18, 316]], 8, 1, [1]);
    // O leque tem o mesmo desenho na frente e atrás
    for (const turn of [0, 180]) {
      const s = turn ? -1 : 1, b = brush(U, 'fan', 'paint', projector('cauda', turn));
      for (const [g, h] of [[10, 11], [44, 11], [77, 11]]) b.band('#16b0a8', 0.004, arc(g - h, g + h, 96, s), arc(g - h * 0.86, g + h * 0.86, 244, s), 8, 5, [1]);
      for (const g of [27, 60.5, 93]) b.band('#075a68', 0.0045, [fan(g - 1.6, 70, s), fan(g - 0.6, 252, s)], [fan(g + 1.6, 70, s), fan(g + 0.6, 252, s)], 8, 1, [1]);
      for (const [g, r] of [[43, 208], [79, 192]]) {
        const [x, y] = fan(g, r);
        for (const [color, lift, size, dx, dy] of [['#5af0dc', 0.007, 47, 0, 0], [LINE, 0.009, 41, 0, 0], ['#f09a0c', 0.011, 36, 0, 0], ['#ffd62e', 0.013, 31, -2, 3], ['#fff6b8', 0.015, 10, -11, 13]]) b.spot(color, lift, s * x + dx, y + dy, size, size, [1], 24);
      }
    }
  },
});
