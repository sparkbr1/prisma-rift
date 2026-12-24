// Fagulha Celeste: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, gem, goldCut, cut, face, crack, crackY } from '../../mobs/receita.mjs';

export default mob({
  size: 1.08,
  parts: { bolt: { pivot: [0.37, 0.46, 0], role: 'wing', twin: true }, crest: { pivot: [0, 0.8, 0.04], role: 'tail' } },
  pieces: {
    nucleo: piece('#2b3f94', 0.6),
    crista: piece('#ffcb19', 0.5, { part: 'crest' }),
    raio: gem(cut('#d98a08', '#f7b210', '#ffd42e', '#fff08a'), { part: 'bolt', ink: 0.012 }),
    topazio_moldura: gem(goldCut),
    topazio: gem(cut('#c95e08', '#f0861a', '#ffb03a', '#ffe08a')),
  },
  paint(tools) {
    const f = face(tools, 'nucleo');
    const gaze = face(tools, 'nucleo', 'gaze'), calm = face(tools, 'nucleo', 'calm');
    gaze.eye(70, 226, 43, 45);
    gaze.brow('#ffe9c0', 34, 290, 126, 262, 18);
    calm.laugh('#ffe9c0', 70, 214, 38, 30, 14);
    calm.spot('#ff9fb4', 0.006, 126, 176, 21, 12, undefined, 12);
    f.spot('#7f9df0', 0.004, -104, 344, 30, 17, [1]);
    crack(tools, 'nucleo', crackY(336, 62, 76), '#ffffff');
  },
});
