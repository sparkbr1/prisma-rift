// Lobo de Brasa: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, gem, goldCut, cut, GOLD, face, crack, crackY } from '../../mobs/receita.mjs';
const COAL = '#4a4252', BEIGE = '#b8a398';

export default mob({
  size: 1.14,
  parts: { ear: { pivot: [0.2, 0.7, 0.19], role: 'ear', twin: true }, tail: { pivot: [0, 0.42, -0.52], role: 'tail' } },
  pieces: {
    cabeca: piece(COAL, 0.7),
    focinho: piece(BEIGE, 0.6, { ink: 0 }),
    nariz: piece('#1f1826', 0.5, { ink: 0 }),
    orelha: piece(COAL, 0.5, { part: 'ear' }),
    orelha_dentro: piece(BEIGE, 0.5, { part: 'ear', ink: 0 }),
    tronco: piece(COAL, 1.3),
    peito: piece(BEIGE, 0.8, { ink: 0 }),
    patas: piece('#ff8f22', 0.8, { pair: true }),
    crina: piece('#e94025', 1.6),
    crina_pontas: piece('#ffa62e', 1.2, { ink: 0 }),
    coleira: piece(GOLD, 1.2),
    cauda: piece(COAL, 0.7, { part: 'tail' }),
    cauda_brasa: piece('#ff7a22', 0.6, { part: 'tail', ink: 0 }),
    pingente_moldura: gem(goldCut),
    pingente: gem(cut('#c9300c', '#f2551a', '#ff7f2e', '#ffc06a')),
  },
  paint(tools) {
    const f = face(tools, ['cabeca', 'focinho']);
    f.eye(68, 272, 34, 32);
    f.band('#1d1626', 0.012, [[30, 290], [66, 304], [108, 280]], [[30, 296], [66, 314], [114, 282]], 8, 1);
    f.brow(BEIGE, 34, 322, 104, 304, 18);
    f.line('#3a2a30', 0.006, [[-22, 176], [0, 184], [22, 176]], 6, 6, [1]);
    crack(tools, ['cabeca', 'crina'], crackY(362, 54, 66));
  },
});
