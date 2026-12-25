// Garoa: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 400;
const ROSA = '#ff6a7c', CLARO = '#ffe0c6', ROXO = '#543092', CEU = '#46d0ff', AZUL = '#1590ea', OURO = '#ffcb24', LINE = '#1a0c3e';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, soft: true, ...more });
const HEAD = [0, 1.04, 0.01];

export default {
  size: 1,
  shield: true,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 172, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ...faces(HEAD),
    wingR: { pivot: [-0.2, 0.74, 0], role: 'arm' },
    wingL: { pivot: [0.2, 0.72, 0], role: 'arm' },
    umbrella: { pivot: [0.465, 0.69, 0.205], role: 'hand', on: 'wingL' },
    leg: { pivot: [-0.12, 0.48, 0.08], role: 'tail' },
  },
  pieces: {
    corpo: piece('body', ROSA, 0.55),
    cabeca: piece('head', ROSA, 0.5),
    topete: piece('head', ROSA, 0.55),
    bico: piece('head', CLARO, 0.3),
    bico_ponta: piece('head', ROXO, 0.3),
    perna: piece('body', ROSA, 0.5),
    perna_dobrada: piece('leg', ROSA, 0.5),
    asa_d: piece('wingR', CLARO, 0.5),
    asa_d_ponta: piece('wingR', ROSA, 0.5),
    asa_e: piece('wingL', CLARO, 0.5),
    asa_e_ponta: piece('wingL', ROSA, 0.5),
    haste: piece('umbrella', OURO, 0.35),
    copa: piece('umbrella', CEU, 0.2),
    forro: piece('umbrella', AZUL, 0.25, { ink: 0 }),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 46, Y = 488;
    eyes.spot(LINE, 0.006, X, Y, 24, 31);
    eyes.spot('#ffffff', 0.0084, X, Y - 1, 20, 26);
    eyes.spot('#5a34c8', 0.0108, X - 3, Y - 1, 16, 22);
    eyes.spot('#a48cff', 0.0132, X - 3, Y - 11, 12, 10);
    eyes.spot('#160a38', 0.0156, X - 3, Y + 1, 8, 13);
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.018, side * (X - 3) - 4, Y + 11, 6, 7, [1]);
    on('head', 'bico').spot('#b8705a', a, 14, 486, 4, 5);
    // Dedos do pé largo
    const toes = on('body', 'perna');
    for (const x of [-9, 33]) toes.band('#c42a48', a, [[x - 2, 38], [x - 2, 12]], [[x + 2, 38], [x + 2, 12]], 4, 1, [1]);
    // Gomos pintados da copa, em toda a volta
    for (const turn of [0, 90, 180, 270]) {
      const dome = on('umbrella', 'copa', turn), cx = { 0: 186, 90: -82, 180: -186, 270: 82 }[turn];
      for (const s of [0, Math.SQRT1_2]) {
        const rib = (o) => [[cx + s * 33 + o, 612], [cx + s * 80 + o, 597], [cx + s * 115 + o, 573], [cx + s * 134 + o, 548]];
        dome.band('#1a86cc', a, rib(-1.6), rib(1.6), 8, 1, [1]);
      }
      if (!turn) dome.band('#c8f4ff', a, [[cx - 40, 590], [cx - 62, 572], [cx - 80, 554]], [[cx - 32, 586], [cx - 54, 567], [cx - 72, 550]], 6, 1, [1]);
    }
    moods('garoa', decal, face, Y / U, LINE);
  },
};
