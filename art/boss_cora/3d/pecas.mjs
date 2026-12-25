// Cora: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { allRound, boss, gem, goldCut, pair, piece } from '../../chefes/receita.mjs';
import { look } from '../../mobs/receita.mjs';

const GRAPE = '#a3238c', CREAM = '#ffd27a', GOLD = '#ffcb25', AMBER = '#ffbe3a', LINE = '#1c0826', U = 500 / 1.9;
const head = [0, 0.84, 0];
// Mesmas medidas da asa em gen_boss_cora.mjs: `t` corre do ombro à ponta, `v` da borda de dentro à de fora
const ROOT = [56, 232], TIP = [164, 8];
const wing = (points, side = 1) => points.map(([t, v]) => [side * (ROOT[0] + (TIP[0] - ROOT[0]) * t + 0.9008 * 66 * v), ROOT[1] + (TIP[1] - ROOT[1]) * t + 0.4343 * 66 * v]);

export default boss({
  size: 1.02,
  ink: LINE,
  headPivot: head,
  crackPivot: [0, 0.53, 0.25],
  parts: {
    // Fechadas no repouso; o jogo as abre girando pelo ombro
    wing: { pivot: [0.23, 0.86, -0.02], role: 'wing', twin: true },
    plume: { pivot: [0.2, 1.26, 0.01], role: 'ear', twin: true },
    hand: { pivot: [0.18, 0.76, 0.12], role: 'arm', twin: true },
  },
  pieces: {
    corpo: piece('body', GRAPE, 0.6),
    pe: piece('body', GRAPE, 0.5, pair),
    braco: piece('body', GRAPE, 0.5, pair),
    mao: piece('hand', CREAM, 0.5),
    asa: piece('wing', AMBER, 0.5),
    cabeca: piece('head', GRAPE, 0.6),
    rosto: piece('head', CREAM, 0.3, { ink: 0.006 }),
    coroa: gem('head', allRound(goldCut), { ink: 0.0095 }),
    coroa_bola: piece('head', GOLD, 0.4, { ink: 0.0075 }),
    antena: piece('plume', GRAPE, 0.4),
    antena_bola: piece('plume', GOLD, 0.4),
  },
  paint(tools) {
    const { projector, brush } = tools, face = projector('rosto');
    look(tools, 'rosto', { U, x: 41, y: 286, rx: 25, ry: 27, iris: ['#8a128f', '#e04fe0'], night: LINE, skin: CREAM, mouth: { y: 248, w: 15, h: 24 }, laugh: true, sad: true, lash: true });
    // O bico da testa, que desenha o coração do rosto
    brush(U, 'head', 'paint', projector(['rosto', 'cabeca'])).band(GRAPE, 0.013, [[-28, 340], [-11, 334], [0, 320], [11, 334], [28, 340]], [[-28, 344], [-11, 345], [0, 345], [11, 345], [28, 344]], 14, 2, [1]);
    brush(U, 'calm', 'paint', face).spot('#ff9d8a', 0.005, 66, 262, 10, 6, undefined, 12);
    // Os anéis do corpo
    const body = brush(U, 'body', 'paint', projector('corpo'));
    for (const [y, w] of [[187, 48], [149, 55], [111, 57], [72, 53]]) body.band(LINE, 0.004, [[-w, y + 5], [-w / 2, y], [0, y - 2], [w / 2, y], [w, y + 5]], [[-w, y + 6], [-w / 2, y + 3], [0, y + 1.5], [w / 2, y + 3], [w, y + 6]], 16, 1, [1]);
    // Nervuras e manchas claras iguais dos dois lados da asa
    for (const turn of [0, 180]) {
      const s = turn ? -1 : 1, b = brush(U, 'wing', 'paint', projector('asa', turn)), P = (p) => wing(p, s);
      const spot = (color, lift, t, v, len, wide) => b.band(color, lift, P([[t - len, v], [t - len * 0.7, v - wide * 0.7], [t, v - wide], [t + len * 0.7, v - wide * 0.7], [t + len, v]]), P([[t - len, v], [t - len * 0.7, v + wide * 0.7], [t, v + wide], [t + len * 0.7, v + wide * 0.7], [t + len, v]]), 14, 2, [1]);
      b.band('#ffe873', 0.004, P([[0.66, -0.9], [0.72, -0.4], [0.74, 0], [0.7, 0.4], [0.62, 0.9]]), P([[0.86, -0.74], [0.95, -0.4], [0.965, 0], [0.95, 0.4], [0.86, 0.74]]), 14, 3, [1]);
      spot('#fff6a6', 0.0065, 0.42, 0.52, 0.07, 0.17);
      spot('#fff6a6', 0.0065, 0.74, 0.55, 0.085, 0.14);
      spot('#fff6a6', 0.0065, 0.66, -0.5, 0.1, 0.17);
      const vein = (points, w = 3.6) => b.line('#b02a86', 0.0085, P(points), w, 14, [1]);
      vein([[0.06, 0], [0.18, -0.24], [0.34, -0.26], [0.48, 0]]);
      vein([[0.06, 0], [0.16, 0.22], [0.32, 0.26], [0.48, 0]]);
      vein([[0.48, 0], [0.62, 0.06], [0.78, 0.16], [0.93, 0.22]]);
      vein([[0.48, 0], [0.6, -0.18], [0.76, -0.26], [0.92, -0.3]]);
      vein([[0.36, 0.22], [0.5, 0.36], [0.62, 0.6], [0.7, 0.92]]);
      vein([[0.2, 0.2], [0.32, 0.44], [0.42, 0.72], [0.47, 0.88]], 3);
      vein([[0.32, -0.26], [0.44, -0.44], [0.54, -0.68], [0.6, -0.9]]);
    }
  },
});
