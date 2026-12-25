// Toco: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, GOLD, crack, look } from '../../mobs/receita.mjs';

const DARK = '#463c62', WHITE = '#fffaf2', FIRE = '#ff2a44', NIGHT = '#140e26';
const pair = { pair: true };

export default mob({
  size: 1.2,
  parts: {
    crest: { pivot: [0, 0.66, -0.02], role: 'ear' },
    wing: { pivot: [0.15, 0.4, -0.02], role: 'wing', twin: true },
    tail: { pivot: [0, 0.2, -0.17], role: 'tail' },
  },
  pieces: {
    corpo: piece(DARK, 0.45),
    rosto: piece(WHITE, 0.4, { ink: 0.007 }),
    peito: piece(WHITE, 0.4, { ink: 0.007 }),
    topete: piece(FIRE, 0.4, { part: 'crest' }),
    bico: piece(GOLD, 0.35),
    asa: piece(DARK, 0.4, { part: 'wing' }),
    asa_faixa: piece(WHITE, 0.35, { part: 'wing', ink: 0.006 }),
    cauda: piece(DARK, 0.4, { part: 'tail' }),
    pe: piece(GOLD, 0.4, pair),
  },
  paint(tools) {
    const { projector, brush } = tools;
    look(tools, 'rosto', { x: 44, y: 280, rx: 21, ry: 22, iris: ['#b4560a', '#ffae20'], night: NIGHT, skin: WHITE, brow: 1.7, laugh: true });
    // Linha do bico: séria na luta, aberta em sorriso depois
    const beak = projector('bico');
    for (const side of [1]) {
      brush(500, 'gaze', 'paint', beak).band('#8a4a04', 0.004, [[-28, 246], [0, 250], [28, 246]], [[-28, 242], [0, 246], [28, 242]], 8, 1, [side]);
      brush(500, 'calm', 'paint', beak).band('#7a1030', 0.004, [[-30, 252], [0, 246], [30, 252]], [[-26, 242], [0, 232], [26, 242]], 8, 1, [side]);
    }
    crack(tools, 'peito', [
      [[-34, 214, 2], [-22, 202, 10], [-4, 190, 13]],
      [[34, 212, 2], [16, 200, 10], [-4, 190, 13]],
      [[-4, 190, 13], [6, 172, 10], [-4, 154, 2]],
    ]);
  },
});
