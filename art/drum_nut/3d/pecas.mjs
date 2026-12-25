// Baqueta: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, gem, crack, cut, look, GOLD } from '../../mobs/receita.mjs';

const RED = '#ee1a38', SKIN = '#ffd3a0', WOOL = '#fff4e4', DARK = '#4c2230', NIGHT = '#170c1e';
const WOOD = cut('#9c4a18', '#d07428', '#f29a48', '#ffbe78');
export default mob({
  size: 1.12,
  // O braço do malho gira pelo ombro
  parts: { swing: { pivot: [-0.216, 0.384, 0], role: 'arm' } },
  pieces: {
    chapeu: piece(RED, 0.25), chapeu_ouro: piece(GOLD, 0.25, { ink: 0.008 }),
    cabeca: piece(SKIN, 0.25), cabelo: piece(WOOL, 0.4, { pair: true }),
    casaco: piece(RED, 0.25), barra: piece(GOLD, 0.25, { ink: 0.007 }), cinto: piece(DARK, 0.25, { ink: 0.007 }), ouro: piece(GOLD, 0.35, { ink: 0.007 }),
    bota: piece(DARK, 0.4, { pair: true }),
    braco: piece(RED, 0.4), mao: piece(SKIN, 0.4), punho: piece(GOLD, 0.4, { ink: 0.007 }),
    braco2: piece(RED, 0.4, { part: 'swing' }), punho2: piece(GOLD, 0.4, { part: 'swing', ink: 0.007 }), mao2: piece(SKIN, 0.4, { part: 'swing' }),
    cabo: gem(WOOD, { part: 'swing' }), malho: gem(WOOD, { part: 'swing', ink: 0.012 }),
  },
  paint(tools) {
    const { projector, brush } = tools, face = projector('cabeca');
    brush(500, 'body', 'paint', projector('chapeu')).spot('#ff9aa6', 0.004, -56, 440, 17, 27, [1], 16);
    const skin = brush(500, 'body', 'paint', face);
    skin.spot('#ff6a72', 0.004, 78, 250, 17, 17, undefined, 16);
    brush(500, 'body', 'paint', projector('ouro')).band(NIGHT, 0.004, [[-17, 109], [17, 109]], [[-17, 131], [17, 131]], 2, 1, [1]);
    look(tools, 'cabeca', { x: 48, y: 286, rx: 21, ry: 22, iris: ['#5a2a1c', '#a85a30'], night: NIGHT, skin: SKIN, brow: 1.6 });
    // Dentes de quebra-nozes: cerrados na luta, em sorriso depois
    for (const [part, smile] of [['gaze', 0], ['calm', 1]]) {
      const b = brush(500, part, 'paint', face), up = (x) => 243 + smile * 9 * (x / 40) ** 2, low = (x) => 221 + smile * 16 * (x / 40) ** 2, X = [-40, -20, 0, 20, 40];
      b.band(NIGHT, 0.005, [-45, -22, 0, 22, 45].map((x) => [x, low(x * 0.9) - 5]), [-45, -22, 0, 22, 45].map((x) => [x, up(x * 0.9) + 5]), 12, 2, [1]);
      b.band('#ffffff', 0.008, X.map((x) => [x, low(x)]), X.map((x) => [x, up(x)]), 12, 2, [1]);
      for (const x of [-20, 0, 20]) b.band(NIGHT, 0.0105, [[x - 1.4, low(x)], [x - 1.4, up(x)]], [[x + 1.4, low(x)], [x + 1.4, up(x)]], 3, 1, [1]);
      b.band(NIGHT, 0.0105, X.map((x) => [x, (low(x) + up(x)) / 2 - 1.4]), X.map((x) => [x, (low(x) + up(x)) / 2 + 1.4]), 12, 1, [1]);
    }
    crack(tools, 'casaco', [
      [[-26, 206, 2], [-14, 194, 9], [0, 184, 12]],
      [[24, 206, 2], [12, 194, 8], [0, 184, 12]],
      [[0, 184, 12], [5, 168, 9], [-3, 150, 2]],
    ]);
  },
});
