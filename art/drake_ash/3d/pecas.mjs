// Draco de Cinzas: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, gem, goldCut, cut, GOLD, face, crack, crackY } from '../../mobs/receita.mjs';
const RED = '#df352c', rock = cut('#352838', '#4e3d50', '#67546a', '#8a7690');

export default mob({
  size: 1.16,
  parts: { wing: { pivot: [0.19, 0.5, -0.02], role: 'wing', twin: true }, tail: { pivot: [0, 0.3, -0.4], role: 'tail' } },
  pieces: {
    cabeca: piece(RED, 0.7),
    queixo: piece('#edbc95', 0.7, { ink: 0 }),
    tronco: piece(RED, 1.4),
    ventre: piece('#edbc95', 0.8, { ink: 0 }),
    cauda: piece(RED, 0.8, { part: 'tail' }),
    garras: piece('#4e3d50', 0.9, { ink: 0, pair: true }),
    placas_dorso: gem(rock, { ink: 0.01 }),
    placas_cauda: gem(rock, { part: 'tail', ink: 0.01 }),
    placas_lado: gem(rock, { ink: 0.01, pair: true }),
    asa: piece('#c02430', 0.4, { part: 'wing' }),
    asa_ossos: piece('#f2523f', 0.4, { part: 'wing', ink: 0 }),
    coleira: piece(GOLD, 1.2),
    rubi_moldura: gem(goldCut),
    rubi: gem(cut('#a80c2c', '#dc1a38', '#ff4a5c', '#ff9aa4')),
  },
  paint(tools) {
    const f = face(tools, 'cabeca');
    const on = ['cabeca', 'queixo'], gaze = face(tools, 'cabeca', 'gaze'), calm = face(tools, 'cabeca', 'calm'), jaw = face(tools, on, 'calm');
    gaze.eye(70, 392, 34, 30);
    gaze.band('#2a0f18', 0.012, [[32, 408], [68, 420], [110, 398]], [[32, 414], [68, 430], [118, 400]], 8, 1);
    gaze.brow('#f7b58c', 34, 438, 108, 418, 14);
    calm.eye(70, 392, 34, 30);
    calm.band('#2a0f18', 0.012, [[32, 402], [68, 421], [110, 402]], [[30, 406], [68, 432], [116, 408]], 8, 1);
    calm.arch('#f7b58c', 42, 100, 438, 10, 12);
    jaw.smile('#7c1420', 318, 50, 16, 8);
    f.spot('#7c1420', 0.004, 26, 348, 6, 9);
    f.zigzag('#ffc22e', 0.004, [[118, 352], [140, 344], [160, 372]], [[122, 384], [142, 376], [166, 392]], 4, 1);
    const legs = face(tools, 'tronco');
    legs.zigzag('#ffc22e', 0.005, [[78, 128], [124, 158], [172, 128]], [[78, 156], [124, 188], [172, 156]], 8, 1);
    crack(tools, ['cabeca', 'placas_dorso'], crackY(446, 60, 66), '#ffffff');
  },
});
