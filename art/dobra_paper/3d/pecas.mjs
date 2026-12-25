// Dobra: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, gem, cut, crack, look } from '../../mobs/receita.mjs';

const BLUE = '#4a62f0', NIGHT = '#0c1038', Y = 46;
const both = (facets) => (x, y, z) => facets(z < 0 ? -x : x, y, Math.abs(z));
const paper = gem(both(cut('#07a884', '#12cfa2', '#54f2c8', '#a8ffe6')), { part: 'wing', pair: false, ink: 0.012 });

export default mob({
  size: 1.22,
  parts: {
    wing: { pivot: [0.08, 0.46, -0.03], role: 'wing', twin: true },
    feeler: { pivot: [0, 0.66, 0.02], role: 'tail' },
  },
  pieces: {
    corpo: piece(BLUE, 0.4),
    antena: piece(BLUE, 0.35, { part: 'feeler', pair: true }),
    asa_cima: paper,
    asa_baixo: paper,
  },
  paint(tools) {
    look(tools, 'corpo', { x: 32, y: 240 + Y, rx: 19, ry: 29, iris: ['#0a7cb4', '#22d6ee'], night: NIGHT, skin: BLUE, mouth: { y: 200 + Y, w: 19, h: 24 } });
    tools.brush(500, 'body', 'paint', tools.projector('corpo')).spot('#9db0ff', 0.004, -36, 286 + Y, 14, 8, [1], 12);
    crack(tools, 'corpo', [
      [[-26, 154 + Y, 2], [-16, 140 + Y, 9], [-2, 126 + Y, 12]],
      [[24, 152 + Y, 2], [12, 138 + Y, 9], [-2, 126 + Y, 12]],
      [[-2, 126 + Y, 12], [6, 108 + Y, 9], [-4, 90 + Y, 2]],
    ]);
  },
});
