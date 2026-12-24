// Baiacu de Pérola: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, GOLD, crack, crackY } from '../../mobs/receita.mjs';

const TEAL = '#08b2bb', CREAM = '#ffecc9', CORAL = '#ff7480', NAVY = '#14224a', C = 246;

const recipe = mob({
  size: 1.06,
  parts: {
    fin: { pivot: [0.33, 0.43, 0.07], role: 'wing', twin: true },
    tail: { pivot: [0, 0.464, -0.38], role: 'tail' },
  },
  pieces: {
    corpo: piece(CREAM, 0.4, { ink: 0.015 }),
    capa: piece(TEAL, 0.32, { ink: 0 }),
    perola_alta: piece(CREAM, 0.25),
    perolas: piece(CREAM, 0.25, { pair: true }),
    testa_aro: piece(GOLD, 0.3, { ink: 0.008 }),
    testa_perola: piece('#ffdbe6', 0.25, { ink: 0 }),
    boca: piece(CORAL, 0.4, { ink: 0.009 }),
    boca_funda: piece('#4a1626', 0.5, { ink: 0 }),
    nadadeira: piece(CORAL, 0.35, { part: 'fin' }),
    cauda: piece(CORAL, 0.35, { part: 'tail' }),
  },
  paint(tools) {
    const { projector, brush } = tools, up = (points) => points.map(([x, y]) => [x, y + C]);
    const skin = ['corpo', 'capa'];
    const front = brush(500, 'body', 'paint', projector(skin));
    const side = brush(500, 'body', 'paint', projector(skin, 90));
    const back = brush(500, 'body', 'paint', projector(skin, 180));
    // Olhos: brancos grandes, íris âmbar e cílio no canto de fora; na luta, a sobrancelha pesa
    for (const part of ['gaze', 'calm']) {
      const front = brush(500, part, 'paint', projector(skin));
      front.spot(NAVY, 0.004, 75, C + 14, 50, 45, undefined, 20);
      front.spot('#ffffff', 0.006, 74, C + 13, 45, 40, undefined, 20);
      front.spot(NAVY, 0.008, 62, C + 16, 29, 37, undefined, 18);
      front.spot('#8a4d08', 0.0105, 62, C + 16, 25, 33, undefined, 18);
      front.spot('#f4b513', 0.0145, 62, C + 1, 20, 17, undefined, 14);
      front.spot('#2a130c', 0.018, 62, C + 18, 13, 22, undefined, 14);
      for (const s of [1, -1]) front.spot('#ffffff', 0.022, s * 62 + 3, C + 32, 7, 8, [1], 10);
      front.band(NAVY, 0.012, up([[100, 46], [114, 38], [124, 18]]), up([[100, 56], [124, 50], [141, 56]]), 6, 1);
      if (part === 'gaze') front.zigzag(NAVY, 0.018, up([[27, 38], [78, 57], [128, 78]]), up([[25, 57], [70, 80], [113, 104]]), 8, 2);
      else front.band(NAVY, 0.018, up([[52, 70], [68, 78], [88, 79], [106, 70]]), up([[52, 74], [66, 87], [90, 88], [107, 74]]), 10, 1);
    }
    front.spot('#ff9d9d', 0.008, 116, C - 53, 30, 21, undefined, 16);
    // Luas nos flancos, vistas de perfil com a frente à esquerda
const moon = (x, k) => [
      up([[x - 74 * k, 142], [x - 12 * k, 124], [x, 70], [x - 36 * k, 36], [x - 92 * k, 33]]),
      up([[x - 74 * k, 142], [x - 42 * k, 118], [x - 36 * k, 84], [x - 56 * k, 52], [x - 92 * k, 33]]),
    ];
    side.band('#ffd21a', 0.005, ...moon(-12, 1), 16, 2);
    back.band('#ffd21a', 0.005, ...moon(-148, -0.92), 16, 2);
    brush(500, 'body', 'paint', projector('testa_perola')).spot('#ffffff', 0.004, -7, C + 126, 7, 7, [1], 10);
    const shine = (b, x) => b.band('#5fdcdc', 0.004, up([[x - 30, 122], [x - 14, 144], [x + 14, 154], [x + 30, 148]]), up([[x - 30, 122], [x - 8, 122], [x + 18, 132], [x + 30, 148]]), 8, 2, [1]);
    shine(front, -66);
    shine(back, -56);
    // Sulcos dos leques
    const fin = brush(500, 'fin', 'paint', projector('nadadeira', 44));
    const rib = (b, [x0, y0], [x1, y1], w, color = '#dc5860') => {
      const [nx, ny] = [y0 - y1, x1 - x0].map((v) => v / Math.hypot(x1 - x0, y1 - y0));
      const edge = (k) => [[x0, y0], [(x0 + x1) / 2 + nx * w * k, (y0 + y1) / 2 + ny * w * k], [x1 + nx * w * k * 0.6, y1 + ny * w * k * 0.6]];
      b.band(color, 0.005, edge(1), edge(-1), 6, 1, [1]);
    };
    for (const [y0, y1] of [[8, 46], [0, 0], [-8, -46]]) rib(fin, [158, C - 30 + y0], [268, C - 30 + y1], 4.5);
    for (const [y0, y1] of [[22, 72], [6, 24]]) rib(fin, [196, C - 26 + y0], [258, C - 26 + y1], 4, '#ffa6a6');
    const tail = brush(500, 'tail', 'paint', projector('cauda', 180));
    for (const x of [-1, 0, 1]) rib(tail, [x * 12, C - 52], [x * 38, C - 116 + Math.abs(x) * 12], 4.5);
    crack(tools, 'corpo', crackY(C - 100, 50, 52));
  },
});
// O contorno do corpo aparece também em volta do dorso, que é só uma pele fina
export default { ...recipe, keepWhole: ['corpo'] };
