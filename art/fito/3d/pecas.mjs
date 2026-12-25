// Fito: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 500;
const SAND = '#f8c46a', CREAM = '#ffeecf', NAVY = '#2a3680', GOLD = '#ffc91c', CYAN = '#5ce2ff', PINK = '#ff93ab', LINE = '#0f1238';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.6, 0];

export default {
  size: 1.02,
  drape: true,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 172, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ear: { pivot: [0.1, 0.88, -0.07], role: 'ear', twin: true },
    ...faces(HEAD),
    // As duas patas no mesmo ímã
    arms: { pivot: [0, 0.5, 0], role: 'arm' },
    // Solto: gruda no inimigo durante a técnica
    toy: { pivot: [0, 0.34, 0.18], role: 'hand', on: 'arms' },
    tail: { pivot: [0, 0.28, -0.1], role: 'tail' },
  },
  pieces: {
    cabeca: piece('head', SAND, 0.32, soft),
    bochechas: piece('head', CREAM, 0.32, soft),
    nariz: piece('head', '#ff7f9f', 0.2, soft),
    orelhas: piece('ear', CREAM, 0.28, soft),
    orelhas_pelo: piece('ear', CREAM, 0.25, soft),
    corpo: piece('body', SAND, 0.35, soft),
    pernas: piece('body', SAND, 0.35, { ...pair, ...soft }),
    pes: piece('body', CREAM, 0.35, { ...pair, ...soft }),
    coleira: piece('body', NAVY, 0.25, soft),
    guizo: piece('body', GOLD, 0.2, soft),
    bracos: piece('arms', SAND, 0.28, { ...pair, ...soft }),
    ima: piece('toy', GOLD, 0.2, soft),
    ima_pontas: piece('toy', CYAN, 0.2, soft),
    cauda: piece('tail', NAVY, 0.3, soft),
    cauda_meio: piece('tail', SAND, 0.3, soft),
    cauda_ponta: piece('tail', CREAM, 0.3, soft),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector(['cabeca', 'bochechas']), eyes = brush(U, 'gaze', 'paint', face), draw = brush(U, 'head', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 47, Y = 391;
    // Olhos azuis grandes
    eyes.spot(LINE, 0.006, X + 1, Y + 1, 28, 36);
    eyes.spot('#ffffff', 0.0088, X + 3, Y - 2, 24, 31);
    eyes.spot('#0b3f9c', 0.0116, X - 3, Y - 2, 19, 29);
    eyes.spot('#2fa4f5', 0.0144, X - 3, Y - 11, 16.5, 20);
    eyes.spot('#0a1238', 0.0172, X - 3, Y, 9.5, 18);
    for (const side of [1, -1]) { eyes.spot('#ffffff', 0.02, side * (X - 4) - 5, Y + 13, 7, 8.5, [1]); eyes.spot('#a5e4ff', 0.02, side * (X - 4) + 5, Y - 18, 4, 4, [1], 10); }
    // Sorriso aberto
    draw.band(LINE, 0.005, [[-1, 354], [8, 348], [18, 348], [28, 356]], [[-1, 349], [8, 343], [19, 343], [31, 354]], 8, 1);
    draw.band(LINE, 0.0052, [[0, 350], [10, 346], [24, 346]], [[0, 306], [13, 310], [24, 342]], 10, 3);
    draw.band('#8c1c44', 0.0068, [[0, 345], [9, 342], [19, 342]], [[0, 311], [10, 314], [19, 339]], 8, 2);
    draw.band('#ff7a90', 0.0084, [[0, 328], [8, 327], [14, 323]], [[0, 312], [8, 314], [14, 321]], 6, 1);
    // Orelha: rosa por dentro
    const t = (-22 * Math.PI) / 180, r = (26 * Math.PI) / 180, ex = 42 * Math.cos(r) + 34 * Math.sin(r);
    const oval = (rx, ry, cx, cy, from, to) => Array.from({ length: 9 }, (_, i) => { const g = from + ((to - from) * i) / 8, x = rx * Math.cos(g), y = ry * Math.sin(g); return [ex + cx + x * Math.cos(t) - y * Math.sin(t), 452 + cy + x * Math.sin(t) + y * Math.cos(t)]; });
    const ear = on('ear', 'orelhas', 26);
    const half = Math.PI / 2;
    ear.band(PINK, a, oval(72, 112, 90, 74, half * 3, half), oval(72, 112, 90, 74, -half, half), 18, 8, [1]);
    // Barriga clara e dedos
    on('body', 'corpo').spot(CREAM, a, 0, 188, 46, 66, [1]);
    const foot = on('body', 'pes');
    for (const x of [74, 112]) foot.band('#e58a8f', a, [[x - 2, 44], [x - 3, 28], [x - 1, 12]], [[x + 2, 44], [x + 1, 28], [x + 2, 12]], 4, 1);
    // Brilhos
    on('toy', 'ima').band('#fff1a0', a, [[-46, 200], [-46, 166], [-38, 138]], [[-40, 200], [-40, 168], [-33, 143]], 8, 1, [1]);
    on('body', 'guizo').spot('#fff6c0', a, -5, 270, 5, 6, [1]);
    moods('fito', decal, face, Y / U, LINE);
  },
};
