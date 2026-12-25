// Truque: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, crack, look } from '../../mobs/receita.mjs';

const PURPLE = '#7424cc', RED = '#ff1f48', NIGHT = '#170a38';
export default mob({
  size: 1.16,
  parts: {},
  pieces: {
    copa: piece(PURPLE, 0.25),
    fita: piece(RED, 0.25, { ink: 0.008 }),
    aba: piece(PURPLE, 0.25),
    pe: piece(RED, 0.35, { pair: true }),
  },
  paint(tools) {
    const { projector, brush } = tools, hat = brush(500, 'body', 'paint', projector('copa')), band = brush(500, 'body', 'paint', projector('fita'));
    hat.spot('#c88cff', 0.004, -92, 370, 34, 17, [1], 16);
    hat.band('#c88cff', 0.004, [[-116, 318], [-110, 290]], [[-104, 318], [-99, 290]], 4, 1, [1]);
    band.band('#ff8a9c', 0.004, [[-88, 190], [-86, 140]], [[-66, 190], [-65, 140]], 4, 1, [1]);
    look(tools, 'copa', { x: 52, y: 284, rx: 30, ry: 37, iris: ['#b86a00', '#ffc21c'], night: NIGHT, skin: PURPLE, mouth: { y: 230, w: 28, h: 38 }, brow: 1.1 });
    crack(tools, 'copa', [
      [[72, 384, 2], [84, 366, 11], [98, 350, 14]],
      [[128, 376, 2], [114, 364, 10], [98, 350, 14]],
      [[98, 350, 14], [94, 332, 10], [104, 316, 2]],
    ]);
  },
});
