// Caranguejo Glacial: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, gem, goldCut, cut, GOLD, face, crack, crackY } from '../../mobs/receita.mjs';
const ice = cut('#1d86de', '#3aaaf2', '#6fd0ff', '#d4f4ff');

export default mob({
  size: 1.06,
  parts: { claw: { pivot: [0.45, 0.32, 0.06], role: 'wing', twin: true } },
  pieces: {
    prisma: gem(ice, { ink: 0.012 }),
    aro: gem(goldCut, { ink: 0.012 }),
    casco: piece('#2f4ccc', 0.8),
    casco_friso: piece(GOLD, 0.6),
    corpo: piece('#ffdfb0', 0.8),
    pernas: piece('#2f4ccc', 0.8, { pair: true }),
    pernas_pontas: piece(GOLD, 0.7, { pair: true }),
    pinca: piece('#5cc6fb', 0.6, { part: 'claw' }),
    punho: piece(GOLD, 0.6, { part: 'claw' }),
    fivela_moldura: gem(goldCut),
    fivela: gem(ice),
  },
  paint(tools) {
    const f = face(tools, 'corpo');
    f.band('#22388f', 0.003, [[0, 212], [40, 206], [90, 196], [128, 200]], [[0, 268], [40, 268], [90, 256], [128, 226]], 12, 3);
    const gaze = face(tools, 'corpo', 'gaze'), calm = face(tools, 'corpo', 'calm');
    gaze.eye(56, 214, 31, 30);
    gaze.brow('#ffe9c8', 28, 246, 88, 232, 10);
    gaze.line('#5a2a24', 0.005, [[-18, 160], [0, 168], [18, 160]], 6, 6, [1]);
    calm.eye(56, 214, 31, 30);
    calm.arch('#ffe9c8', 32, 82, 250, 6, 8);
    calm.spot('#ff9f8f', 0.006, 96, 176, 17, 10, undefined, 12);
    calm.grin('#6a2426', 152, 22, 20);
    crack(tools, 'prisma', crackY(470, 82, 96));
  },
});
