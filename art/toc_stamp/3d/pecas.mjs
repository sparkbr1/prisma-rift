// Toc: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, GOLD, crack, look } from '../../mobs/receita.mjs';

const RED = '#ff2c46', NIGHT = '#1a0c1e';

export default mob({
  size: 1.2,
  parts: {},
  pieces: {
    cabo: piece(RED, 0.4),
    aro: piece(GOLD, 0.35, { ink: 0.009 }),
    madeira: piece('#ffab3e', 0.12),
    borracha: piece('#cc1a34', 0.12, { ink: 0.009 }),
    pe: piece(RED, 0.35, { pair: true }),
  },
  paint(tools) {
    const { projector, brush } = tools;
    look(tools, 'cabo', { x: 42, y: 306, rx: 24, ry: 33, iris: ['#c05a04', '#ffb41e'], night: NIGHT, skin: RED, laugh: true, mouth: { y: 254, w: 24, h: 34 } });
    brush(500, 'body', 'paint', projector('cabo')).spot('#ff9aa6', 0.004, -58, 366, 22, 12, [1], 14);
    // Veios da madeira, em toda a volta
    for (const turn of [0, 90, 180, 270]) {
      const wood = brush(500, 'body', 'paint', projector('madeira', turn)), W = turn % 180 ? 66 : 122;
      for (const [y, h, a, b] of [[148, 8, -1, 0.55], [128, -9, -0.6, 1], [106, 7, -1, 0.7]]) {
        const row = (o) => [0, 0.25, 0.5, 0.75, 1].map((t) => [W * (a + (b - a) * t), y + h * Math.sin(t * 5 + turn) + o * Math.sin(Math.PI * Math.min(1, t * 1.1))]);
        wood.band('#d9781a', 0.004, row(-3.2), row(3.2), 14, 1, [1]);
      }
    }
    crack(tools, 'madeira', [
      [[-118, 160, 2], [-104, 142, 11], [-88, 126, 14]],
      [[-62, 158, 2], [-72, 142, 10], [-88, 126, 14]],
      [[-88, 126, 14], [-82, 108, 11], [-94, 94, 2]],
    ]);
  },
});
