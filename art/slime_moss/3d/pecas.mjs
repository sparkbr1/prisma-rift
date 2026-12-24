// Slime de Musgo: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, gem, goldCut, cut, face, crack, crackY } from '../../mobs/receita.mjs';

export default mob({
  size: 1.16,
  parts: { sprout: { pivot: [0, 0.81, 0], role: 'tail' } },
  pieces: {
    gel: piece('#4fd9a0', 0.7),
    musgo: piece('#acd321', 0.6),
    broto: piece('#b9e02a', 0.5, { part: 'sprout' }),
    prisma_moldura: gem(goldCut),
    prisma: gem(cut('#3f9a12', '#5fc41e', '#8ae83a', '#d6ff9a')),
  },
  paint(tools) {
    const f = face(tools, 'gel'), gaze = face(tools, 'gel', 'gaze'), calm = face(tools, 'gel', 'calm');
    gaze.eye(74, 150, 32, 42, { white: null, iris: ['#1c1a24'] });
    gaze.brow('#1c1a24', 46, 196, 122, 172, 7);
    gaze.band('#1c1a24', 0.009, [[38, 178], [70, 188], [120, 168]], [[40, 186], [72, 199], [128, 172]], 6, 1);
    calm.laugh('#1c1a24', 74, 140, 32, 24, 12);
    calm.spot('#ff9fa6', 0.006, 122, 112, 20, 12, undefined, 12);
    f.spot('#d9ffe9', 0.004, 168, 130, 17, 34);
    f.band('#9ff2c8', 0.004, [[0, 34], [90, 40], [180, 34], [232, 40]], [[0, 46], [90, 54], [180, 50], [226, 62]], 14, 1);
    for (const x of [58]) f.zigzag('#ffbc25', 0.006, [[x - 13, 84], [x, 71], [x + 13, 84]], [[x - 13, 84], [x, 97], [x + 13, 84]], 2, 1);
    crack(tools, ['musgo', 'gel'], crackY(312, 92, 100));
  },
});
