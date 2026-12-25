// Boia: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 400;
const BLUE = '#4a7af5', ICE = '#b4e7ff', IVORY = '#fff2cd', TEAL = '#14cdbd', WHITE = '#ffffff', GOLD = '#ffc81c', LINE = '#0a1040';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.7, -0.06];

export default {
  size: 0.95,
  drape: true,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 170, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ...faces(HEAD),
    armR: { pivot: [-0.32, 0.78, -0.06], role: 'arm' },
    armL: { pivot: [0.32, 0.78, -0.06], role: 'arm' },
    // Solta: sobe pela cabeça na técnica
    toy: { pivot: [0, 0.345, 0], role: 'hand' },
  },
  pieces: {
    corpo: piece('body', BLUE, 0.4, soft),
    pes: piece('body', BLUE, 0.35, { ...pair, ...soft }),
    nadadeira_d: piece('armR', BLUE, 0.32, soft),
    nadadeira_e: piece('armL', BLUE, 0.32, soft),
    cabeca: piece('head', BLUE, 0.4, soft),
    sobrancelhas: piece('head', ICE, 0.28, { ...pair, ...soft }),
    bigode: piece('head', ICE, 0.32, { ...pair, ...soft }),
    nariz: piece('head', '#1a2566', 0.2, soft),
    boca: piece('head', '#8f1a38', 0.3, { ...soft, ink: 0 }),
    labio: piece('head', '#ffc0d6', 0.25, { ...soft, ink: 0 }),
    presas: piece('head', IVORY, 0.25, { ...pair, ...soft }),
    boia_verde: piece('toy', TEAL, 0.3, soft),
    boia_branca: piece('toy', WHITE, 0.3, soft),
    boia_ouro: piece('toy', GOLD, 0.25, soft),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 52, Y = 474;
    // Olhos azuis, atentos sob as sobrancelhas
    eyes.spot(LINE, 0.006, X + 4, Y, 38, 35);
    eyes.spot('#ffffff', 0.0088, X + 5, Y - 1, 34, 31);
    eyes.spot('#0b4a86', 0.0116, X - 5, Y, 21, 26);
    eyes.spot('#1cb4e8', 0.0144, X - 5, Y - 7, 17, 17);
    eyes.spot('#0a1238', 0.0172, X - 5, Y + 1, 9.5, 15);
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.02, side * (X - 5) - 6, Y + 11, 6.5, 7, [1]);
    // Língua
    on('head', 'boca').spot('#ff6f7e', a, 0, 348, 34, 22, [1]);
    // Barriga clara
    on('body', 'corpo').spot('#7d9ffb', a, 0, 236, 84, 62, [1]);
    // Dedos
    const toes = on('body', 'pes');
    for (const x of [116, 156]) toes.band('#2346b0', a, [[x - 3, 48], [x - 6, 34], [x - 4, 16]], [[x + 1, 48], [x - 2, 34], [x, 16]], 5, 1);
    // Brilhos do aro
    for (const turn of [0, 90, 180, -90]) on('toy', 'boia_ouro', turn).spot('#fff3ac', a, -4, 168, 8, 10, [1]);
    on('head', 'nariz').spot('#7884d0', a, -13, 450, 7, 4, [1]);
    moods('boia', decal, face, Y / U, LINE);
  },
};
