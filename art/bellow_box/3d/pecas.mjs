// Fole: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, gem, crack, cut, look, GOLD } from '../../mobs/receita.mjs';

const WOOD = '#d87e38', NIGHT = '#2a1018', BOOT = '#6e3630';
const wood = cut('#9a4a1c', '#c86c2a', '#e08a40', '#f0a458'), red = cut('#9c0c34', '#d61c46', '#f83e5c', '#ff6a7c');
export default mob({
  size: 1.14,
  // A sanfona e a placa de trás encolhem para a frente e voltam
  parts: { bellows: { pivot: [0, 0.5, 0.13], role: 'tail' } },
  pieces: {
    placa: gem(wood, { ink: 0.012 }), placa_tras: gem(wood, { part: 'bellows', ink: 0.012 }), sanfona: gem(red, { part: 'bellows', ink: 0.01 }),
    bico: piece(GOLD, 0.3, { ink: 0.009 }), bico_fundo: gem(() => '#5a2410', { ink: 0 }),
    rebite: piece(GOLD, 0.35, { pair: true, ink: 0.007 }), rebite_tras: piece(GOLD, 0.35, { part: 'bellows', pair: true, ink: 0.007 }),
    perna: piece(BOOT, 0.4, { pair: true, ink: 0.007 }), tornozelo: piece(GOLD, 0.4, { pair: true, ink: 0.007 }), sapato: piece(BOOT, 0.35, { pair: true }),
  },
  paint(tools) {
    const { projector, brush } = tools, wall = brush(500, 'body', 'paint', projector('placa')), shoe = brush(500, 'body', 'paint', projector('sapato'));
    for (const [x, y0, y1] of [[-108, 200, 310], [-34, 330, 366], [30, 148, 158], [112, 210, 300]]) wall.band('#b45c22', 0.0025, [[x - 2, y0], [x - 3, (y0 + y1) / 2], [x - 1, y1]], [[x + 2, y0], [x + 2, (y0 + y1) / 2], [x + 2, y1]], 6, 1, [1]);
    shoe.spot('#b0685a', 0.004, 48, 46, 11, 7, undefined, 12);
    look(tools, 'placa', { x: 60, y: 304, rx: 27, ry: 36, iris: ['#a85a00', '#ffb81c'], night: NIGHT, skin: WOOD, mouth: { y: 188, w: 36, h: 54, cheer: true }, brow: 1.1 });
    crack(tools, 'placa', [
      [[-26, 368, 2], [-14, 359, 9], [0, 347, 12]],
      [[24, 369, 2], [12, 359, 8], [0, 347, 12]],
      [[0, 347, 12], [5, 333, 9], [-3, 316, 2]],
    ]);
  },
});
