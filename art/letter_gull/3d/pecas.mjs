// Selinho: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, gem, goldCut, cut, crack } from '../../mobs/receita.mjs';

const NIGHT = '#141540', FOLD = '#a58bcb', Y = 70;
// O verso recebe a mesma luz da frente
const both = (facets) => (x, y, z) => facets(z < 0 ? -x : x, y, Math.abs(z));
const up = (points) => points.map(([x, y]) => [x, y + Y]);

export default mob({
  size: 1.3,
  parts: { wing: { pivot: [0.31, 0.67, -0.1], role: 'wing', twin: true } },
  pieces: {
    corpo: gem(both(cut('#d9c6ea', '#efe3f1', '#fff4df', '#fffdf6')), { ink: 0.012 }),
    abas: gem(cut('#a98fd0', '#bda6dc', '#d3c1ea'), { ink: 0.009, pair: true }),
    pontas: gem(both(cut('#0497b6', '#07bfd4', '#17e4f0', '#8ffaff')), { part: 'wing', ink: 0.012 }),
    lacre: piece('#ec2434', 0.4, { ink: 0.009 }),
    lacre_estrela: gem(goldCut, { ink: 0 }),
  },
  paint(tools) {
    const { projector, brush } = tools, paper = projector(['corpo']);
    // Olhos turquesa; na luta, a sobrancelha desce para o meio
    for (const part of ['gaze', 'calm']) {
      const b = brush(500, part, 'paint', paper), angry = part === 'gaze';
      const [x, y] = angry ? [54, 186 + Y] : [56, 194 + Y], ry = angry ? 31 : 37;
      b.spot(NIGHT, 0.005, x + 1, y, 34, ry + 3, undefined, 20);
      b.spot('#ffffff', 0.007, x + 1, y - 1, 30, ry - 1, undefined, 20);
      b.spot('#0a5a7c', 0.009, x - 5, y - 1, 21, ry - 4, undefined, 18);
      b.spot('#18b4c8', 0.011, x - 5, y - 11, 17, ry * 0.46, undefined, 14);
      b.spot(NIGHT, 0.013, x - 5, y + 3, 11, ry * 0.5, undefined, 14);
      for (const s of [1, -1]) b.spot('#ffffff', 0.016, s * (x - 5) - 6, y + ry * 0.42, 8, 8, [1], 10);
      if (angry) {
        b.band('#fff4df', 0.0145, [[18, y + 12], [40, y + 20], [90, y + 38]], [[18, y + 26], [40, y + 37], [90, y + 42]], 10, 1);
        b.band(NIGHT, 0.018, [[13, y + 4], [44, y + 17], [96, y + 34]], [[15, y + 15], [44, y + 31], [101, y + 44]], 10, 1);
        b.band(NIGHT, 0.008, up([[0, 143], [16, 139], [33, 126]]), up([[0, 136], [14, 132], [31, 122]]), 8, 1);
      } else b.band(NIGHT, 0.018, [[x - 34, y + 12], [x, y + 36], [x + 38, y + 8]], [[x - 36, y + 17], [x, y + 46], [x + 47, y + 15]], 12, 1);
    }
    const smile = brush(500, 'calm', 'paint', paper);
    // Boca aberta e redonda, com a língua
    smile.band('#6b1230', 0.011, [[-28, 220], [0, 218], [28, 220]], [[-28, 218], [-20, 190], [0, 178], [20, 190], [28, 218]], 14, 2, [1]);
    smile.band('#ff6f78', 0.0135, [[-15, 191], [0, 198], [15, 191]], [[-14, 188], [0, 182], [14, 188]], 10, 1, [1]);
    // Vincos do papel: do lacre às pontas e, no verso, o Y do envelope
    const front = brush(500, 'body', 'paint', paper), back = brush(500, 'body', 'paint', projector(['corpo'], 180));
    front.band(FOLD, 0.004, up([[36, 252], [110, 232], [194, 214]]), up([[36, 246], [110, 226], [194, 209]]), 10, 1);
    front.band('#e7d6ee', 0.003, up([[0, 58], [30, 74], [56, 96]]), up([[0, 4], [40, 44], [84, 90]]), 8, 2);
    back.band(FOLD, 0.004, up([[0, 142], [90, 176], [190, 212]]), up([[0, 135], [90, 169], [192, 206]]), 10, 1);
    back.band('#cdb8e2', 0.0035, up([[0, 134], [28, 112], [58, 90]]), up([[0, 34], [20, 50], [50, 80]]), 8, 2);
    crack(tools, 'corpo', [
      [[-140, 294 + Y, 2], [-122, 282 + Y, 11], [-104, 270 + Y, 14]],
      [[-72, 284 + Y, 2], [-86, 280 + Y, 10], [-104, 270 + Y, 14]],
      [[-104, 270 + Y, 14], [-116, 256 + Y, 11], [-108, 246 + Y, 9], [-122, 234 + Y, 2]],
    ]);
  },
});
