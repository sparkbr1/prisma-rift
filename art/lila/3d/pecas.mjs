// Lila: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 370, CZ = -112;
const LILAC = '#cd9cf6', GOLD = '#ffc31a', THREAD = '#9d2ee6', LINE = '#201040', CREAM = '#ffe9cb';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.5, 0.26];

export default {
  gait: 'glide',
  size: 1.02,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 170, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ear: { pivot: [0.12, 0.95, 0.32], role: 'ear', twin: true },
    ...faces(HEAD),
    // O carretel gira no lugar quando ela puxa a linha
    spool: { pivot: [0, 0.34, CZ / U], role: 'hand' },
    tail: { pivot: [0.09, 0.9, (CZ - 168) / U], role: 'tail' },
  },
  pieces: {
    corpo: piece('body', LILAC, 0.35, soft),
    sola: piece('body', '#f8c6dd', 0.35, { ...soft, ink: INK }),
    cabeca: piece('head', LILAC, 0.32, soft),
    antenas: piece('ear', LILAC, 0.3, soft),
    aba_cima: piece('spool', GOLD, 0.16),
    aba_baixo: piece('spool', GOLD, 0.16),
    furo: piece('spool', '#a5560f', 0.16, { ink: INK * 0.5 }),
    fio: piece('spool', THREAD, 0.3, soft),
    ponta: piece('tail', '#a93bee', 0.3, soft),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face), draw = brush(U, 'head', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 68, Y = 280;
    // Focinho claro que desce para o peito
    on('head', 'cabeca').band(CREAM, 0.004, [[0, 262], [26, 262], [46, 250], [62, 236], [78, 218]], [[0, 172], [30, 172], [52, 176], [70, 184], [82, 200]], 14, 6);
    // Olhos roxos
    eyes.spot(LINE, 0.006, X + 3, Y + 1, 41, 46);
    eyes.spot('#fffdf6', 0.0072, X + 7, Y - 4, 36, 40);
    eyes.spot('#4a0f86', 0.0084, X - 1, Y, 31, 41);
    eyes.spot('#a03be6', 0.0096, X - 1, Y - 9, 26, 29);
    eyes.spot('#1c0b33', 0.0108, X - 1, Y + 2, 15, 24);
    for (const side of [1, -1]) { eyes.spot('#ffffff', 0.0122, side * (X - 2) - 8, Y + 17, 10, 11, [1]); eyes.spot('#e0a8ff', 0.0122, side * (X - 2) + 7, Y - 19, 6, 6, [1], 10); }
    draw.spot('#5a1a86', a, 0, 262, 9, 6);
    // Sorriso aberto
    draw.band(LINE, 0.005, [[0, 244], [12, 245], [25, 250], [37, 251]], [[0, 192], [15, 197], [28, 214], [37, 246]], 12, 4);
    draw.band('#c62a38', 0.0066, [[0, 238], [14, 239], [30, 243]], [[0, 198], [13, 202], [29, 236]], 10, 3);
    draw.band('#ff8a80', 0.0082, [[0, 216], [10, 214], [18, 210]], [[0, 199], [9, 202], [17, 209]], 8, 2);
    for (const turn of [90, -90]) on('head', 'cabeca', turn).spot('#e6c4ff', a, turn > 0 ? -118 : 118, 250, 14, 16, [1]);
    // Peito claro
    on('body', 'corpo').band(CREAM, 0.008, [[0, 186], [30, 186], [52, 176], [64, 160]], [[0, 44], [44, 44], [84, 48], [112, 60]], 12, 8);
    // Bolinhas dos lados
    for (const [turn, s] of [[90, 1], [-90, -1]]) {
      const side = on('body', 'corpo', turn);
      for (const [x, y, r] of [[-68, 116, 26], [4, 84, 17], [78, 80, 15]]) side.spot('#e6c4ff', a, s * x, y, r, r * 0.92, [1]);
    }
    for (const x of [1, -1]) on('body', 'corpo', 180).spot('#e6c4ff', a, x * 112, 82, 16, 13, [1]);
    // Voltas do fio: um traço escuro em cada sulco e um brilho no meio de cada volta
    const R = 154, h = 252 / 5;
    for (let t = 0; t < 6; t++) {
      const deg = t * 60 + 30, r = (deg * Math.PI) / 180, w = on('spool', 'fio', deg);
      const at = (y, k, lift) => [-0.53, -0.26, 0, 0.26, 0.53].map((g) => { const c = g + r; return [R * Math.sin(g) - CZ * Math.sin(r), y + 30 * Math.sin(c - 0.6) * k + lift]; });
      for (let i = 1; i < 5; i++) w.band('#5a129c', 0.007, at(188 + h * i, 1, 3.5), at(188 + h * i, 1, -3.5), 4, 1, [1]);
      for (let i = 0; i < 4; i++) { const k = i ? 1 : 0.7; w.band('#c45cff', 0.009, at(188 + h * (i + 0.72), k, 4), at(188 + h * (i + 0.72), k, -5), 4, 1, [1]); }
    }
    // Facetas claras nas abas
    for (const [piece, y, rr] of [['aba_cima', 473, 186], ['aba_baixo', 161, 190]]) for (const deg of [40, 130, 215, 310]) {
      const r = (deg * Math.PI) / 180;
      on('spool', piece, deg).band('#ffe878', a, [[-24 - CZ * Math.sin(r), y + 25], [24 - CZ * Math.sin(r), y + 25]], [[-24 - CZ * Math.sin(r), y - 25], [24 - CZ * Math.sin(r), y - 25]], 3, 1, [1]);
    }
    for (const x of [1, -1]) on('ear', 'antenas').spot('#ffffff', a, 82, 488, 12, 10, [1]);
    moods('lila', decal, face, Y / U, LINE);
  },
};
