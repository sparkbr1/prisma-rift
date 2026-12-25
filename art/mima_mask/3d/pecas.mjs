// Mima: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, crack, look, GOLD } from '../../mobs/receita.mjs';

const IVORY = '#fff3e0', MINT = '#2fe0a0', NIGHT = '#0c1040';
export default mob({
  size: 1.12,
  // A ponta da fita ondula sozinha, a partir de trás do queixo
  parts: { ribbon: { pivot: [0.02, 0.516, -0.066], role: 'tail' } },
  pieces: {
    mascara: piece(IVORY, 0.3),
    fita: piece(MINT, 0.35),
    ponta: piece(MINT, 0.35, { part: 'ribbon' }),
    argola: piece(GOLD, 0.35, { pair: true, ink: 0.007 }),
  },
  paint(tools) {
    look(tools, 'mascara', { x: 62, y: 372, rx: 29, ry: 31, iris: ['#0c9a78', '#4ff0b8'], night: NIGHT, skin: IVORY, mouth: { y: 284, w: 40, h: 50 }, laugh: true, brow: 1.2 });
    crack(tools, 'mascara', [
      [[-34, 432, 2], [-18, 422, 10], [0, 412, 13]],
      [[34, 434, 2], [16, 424, 9], [0, 412, 13]],
      [[0, 412, 13], [6, 394, 10], [-3, 374, 2]],
    ]);
  },
});
