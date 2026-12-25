// Caldo: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 400;
const BRANCO = '#fcfdff', AZUL = '#1f95ff', CEU = '#5cc6ff', OURO = '#ffbe14', MAR = '#2350e8', LINE = '#0b0f4a';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, soft: true, ...more });
const pair = { pair: true };
const HEAD = [0, 0.9, 0.02];

export default {
  size: 1,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 172, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    crest: { pivot: [0, 1.28, -0.04], role: 'ear' },
    ...faces(HEAD),
    arm: { pivot: [0.2, 0.72, 0], role: 'arm', twin: true },
    ladle: { pivot: [0.44, 0.44, 0.18], role: 'hand', on: 'arm' },
    tail: { pivot: [0, 0.42, -0.32], role: 'tail' },
  },
  pieces: {
    corpo: piece('body', BRANCO, 0.55),
    cabeca: piece('head', BRANCO, 0.5),
    topete: piece('crest', CEU, 0.32),
    bico: piece('head', OURO, 0.35),
    papo: piece('head', OURO, 0.5),
    boca: piece('head', '#5a2a08', 0.3, { ink: 0 }),
    asa: piece('arm', BRANCO, 0.5),
    asa_ponta: piece('arm', AZUL, 0.35),
    cauda: piece('tail', AZUL, 0.35),
    pes: piece('body', OURO, 0.4, pair),
    concha: piece('ladle', MAR, 0.25),
    concha_cabo: piece('ladle', MAR, 0.3),
    concha_friso: piece('ladle', '#ffcf2e', 0.12),
    caldo: piece('ladle', '#ff8a2a', 0.12, { ink: 0 }),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 44, Y = 474;
    eyes.spot(LINE, 0.006, X, Y, 26, 33);
    eyes.spot('#ffffff', 0.0084, X, Y - 1, 22, 28);
    eyes.spot('#1560e0', 0.0108, X - 3, Y - 2, 17, 23);
    eyes.spot('#36c6ff', 0.0132, X - 3, Y - 11, 13, 12);
    eyes.spot('#0a0f3c', 0.0156, X - 3, Y, 8.5, 13);
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.018, side * (X - 3) - 5, Y + 11, 6.5, 7.5, [1]);
    const head = on('head', 'cabeca');
    head.band('#5a78d8', a, [[26, 526], [44, 530], [64, 519]], [[27, 520], [44, 524], [62, 514]], 6, 1);
    // Narinas e brilho do bico
    const beak = on('head', 'bico');
    beak.spot('#7a4306', a, 16, 436, 4.5, 6);
    on('head', 'papo').spot('#ffdf6a', a, -36, 350, 13, 22, [1]);
    // Penas da asa
    const wing = on('arm', 'asa', 90);
    for (const pts of [[[-30, 220], [-34, 194], [-44, 168]], [[24, 214], [28, 186], [32, 162]]]) wing.band('#b9c6f4', a, pts.map(([x, y]) => [x - 3, y]), pts.map(([x, y]) => [x + 3, y]), 6, 1);
    // Dedos
    const toes = on('body', 'pes');
    for (const x of [56, 91]) toes.band('#b86a06', a, [[x - 2, 36], [x - 2, 12]], [[x + 2, 36], [x + 2, 12]], 4, 1);
    on('ladle', 'concha').spot('#6f94ff', a, 160, 72, 8, 12, [1]);
    moods('caldo', decal, face, Y / U, LINE);
  },
};
