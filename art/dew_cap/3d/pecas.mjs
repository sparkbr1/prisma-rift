// Pingo: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, crack, look } from '../../mobs/receita.mjs';

const MILK = '#fffaf4', CAP = '#2a62ff', NIGHT = '#0c1040';

export default mob({
  size: 1.14,
  parts: { drop: { pivot: [0.02, 0.68, 0], role: 'tail' } },
  pieces: {
    corpo: piece(MILK, 0.4),
    pe: piece(MILK, 0.35, { pair: true }),
    chapeu: piece(CAP, 0.2),
    lamelas: piece('#d6c0ff', 0.2, { ink: 0 }),
    gota: piece('#34ccff', 0.35, { part: 'drop' }),
  },
  paint(tools) {
    const { projector, brush } = tools;
    look(tools, 'corpo', { x: 46, y: 108, rx: 20, ry: 28, iris: ['#0c6cc8', '#2cd4ff'], night: NIGHT, skin: MILK, mouth: { y: 66, w: 22, h: 28 } });
    const cap = brush(500, 'body', 'paint', projector('chapeu'));
    cap.spot('#ffffff', 0.004, -86, 288, 30, 17, [1], 16);
    cap.spot('#ffffff', 0.004, -42, 318, 11, 8, [1], 12);
    cap.spot('#5fa6ff', 0.004, 112, 232, 32, 17, [1], 16);
    brush(500, 'drop', 'paint', projector('gota')).spot('#d8f8ff', 0.004, -6, 388, 10, 14, [1], 12);
    crack(tools, 'chapeu', [
      [[-30, 280, 2], [-14, 264, 12], [6, 248, 15]],
      [[42, 276, 2], [26, 262, 11], [6, 248, 15]],
      [[6, 248, 15], [16, 230, 12], [4, 212, 2]],
    ]);
  },
});
