// Alba: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 400, LZ = -34;
const BLUE = '#1f5cf5', CREAM = '#fff0d6', GOLD = '#ffc31a', LINE = '#0a1038';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
// O corpo todo é a cabeça: o rosto muda sem uma peça a mais
const HEAD = [0, 0.5, 0];

export default {
  gait: 'float',
  size: 1.04,
  drape: true,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 165, shadeSteps: 3, glow: 0.2 },
    lit: { color: '#ffffff', shade: 235, shadeSteps: 3, glow: 0.45 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ...faces(HEAD),
    fin: { pivot: [0.3, 0.48, 0.15], role: 'arm', twin: true, on: 'head' },
    tail: { pivot: [0, 1.0, -0.55], role: 'tail', on: 'head' },
  },
  pieces: {
    corpo: piece('head', BLUE, 0.35, soft),
    barriga: piece('head', CREAM, 0.35, soft),
    cauda: piece('tail', BLUE, 0.35, soft),
    nadadeiras: piece('fin', BLUE, 0.3, soft),
    base: piece('head', GOLD, 0.2),
    torre: piece('head', CREAM, 0.25),
    sacada: piece('head', GOLD, 0.2),
    vidro: { ...piece('head', '#3fdcff', 0.2, { ink: 0 }), layer: 'lit' },
    teto: piece('head', GOLD, 0.2),
    bola: piece('head', GOLD, 0.25, soft),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, skin = ['corpo', 'barriga'], T = 36, SIN = Math.sin((T * Math.PI) / 180), COS = Math.cos((T * Math.PI) / 180);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    // Olhos nos lados: pintados de três quartos, um giro para cada lado
    const X = 80, Y = 268, OFF = 116 * COS - 128 * SIN - X, side = projector(skin, T), x0 = X + OFF;
    const eyes = brush(U, 'gaze', 'paint', side), other = brush(U, 'gaze', 'paint', projector(skin, -T));
    const eye = (color, lift, dx, dy, rx, ry) => { eyes.spot(color, lift, x0 + dx, Y + dy, rx, ry, [1]); other.spot(color, lift, -x0 - dx, Y + dy, rx, ry, [1]); };
    eye(LINE, 0.006, 0, 0, 43, 47);
    eye('#fffdf6', 0.0072, 2, -2, 37, 41);
    eye('#7a3206', 0.0084, -5, 0, 27, 36);
    eye('#ffa414', 0.0096, -5, -9, 23, 24);
    eye('#2b130a', 0.0108, -5, 3, 13, 21);
    for (const [b, s] of [[eyes, 1], [other, -1]]) { b.spot('#ffffff', 0.0122, s * (x0 - 5) - 8, Y + 17, 10, 11, [1]); b.spot('#ffe08a', 0.0122, s * (x0 - 5) + 7, Y - 18, 5, 5, [1], 10); }
    // Riscos da barriga
    const chin = on('head', 'barriga');
    for (const x of [0, 44, 88, 124]) { const at = (w) => [[x * 0.72 + w, 262 - x * 0.12], [x * 0.94 + w, 220], [x + w, 180], [x * 0.94 + w, 140], [x * 0.7 + w, 106]]; chin.band('#eaa964', a, at(2.6), at(-2.6), 12, 1, x ? undefined : [1]); }
    for (const [turn, s] of [[90, 1], [-90, -1]]) {
      const belly = on('head', 'barriga', turn);
      for (const [x, y] of [[-70, 0], [-20, 4], [34, 12]]) { const p = [[x, 176 + y], [x + 34, 146 + y * 1.4], [x + 74, 128 + y * 1.9]]; belly.band('#eaa964', a, p.map(([u, v]) => [s * u, v + 2.6]), p.map(([u, v]) => [s * u, v - 2.6]), 8, 1, [1]); }
      // Manchas claras perto da cauda
      const back = on('head', 'corpo', turn);
      for (const [x, y, rx, ry] of [[92, 248, 20, 13], [146, 268, 21, 17], [184, 304, 13, 16]]) back.spot('#35cfff', a, s * x, y, rx, ry, [1]);
    }
    const rear = on('head', 'corpo', 180);
    rear.spot('#35cfff', a, 0, 284, 13, 17, [1]);
    rear.spot('#35cfff', a, 0, 236, 17, 19, [1]);
    // Reflexo claro no alto da testa
    on('head', 'corpo').band('#58a8ff', a, [[-88, 346], [-46, 364], [0, 369], [46, 364], [88, 346]], [[-86, 338], [-46, 352], [0, 356], [46, 352], [86, 338]], 12, 1, [1]);
    // Borda dourada da cauda e das nadadeiras
    for (const turn of [0, 180]) {
      const s = turn ? -1 : 1;
      on('tail', 'cauda', turn).band(GOLD, a, [[0, 426], [30, 444], [70, 464], [104, 490], [134, 516]], [[0, 406], [34, 426], [76, 446], [112, 474], [138, 510]], 12, 2);
      const fin = on('fin', 'nadadeiras', turn), at = (p) => p.map(([x, y]) => [s * x, y]);
      fin.band('#ffb814', a, at([[142, 146], [180, 118], [222, 82], [262, 54], [286, 46]]), at([[146, 166], [188, 138], [230, 98], [264, 68], [286, 52]]), 12, 2, [1]);
      fin.band('#58a8ff', a, at([[158, 204], [196, 176], [236, 134]]), at([[156, 196], [192, 169], [230, 130]]), 8, 1, [1]);
    }
    // Janela e colunas do farol
    const dx = (deg) => LZ * Math.sin((deg * Math.PI) / 180);
    for (const deg of [0, 90, 180, 270]) {
      const c = -dx(deg), w = on('head', 'torre', deg);
      w.band('#d98a08', a, [[c - 19, 372], [c - 19, 402], [c - 11, 418], [c, 423]], [[c + 19, 372], [c + 19, 402], [c + 11, 418], [c, 423]], 8, 2, [1]);
      w.band('#28c8ff', 0.0055, [[c - 11, 379], [c - 11, 400], [c - 6, 411], [c, 414]], [[c + 11, 379], [c + 11, 400], [c + 6, 411], [c, 414]], 8, 2, [1]);
    }
    for (let i = 0; i < 6; i++) { const deg = i * 60 + 30, c = -dx(deg); on('head', 'vidro', deg).band('#e59a08', a, [[c - 5, 476], [c - 5, 524]], [[c + 5, 476], [c + 5, 524]], 2, 1, [1]); on('head', 'vidro', deg + 30, 'lit').band('#d6faff', a, [[-dx(deg + 30) - 10, 484], [-dx(deg + 30) - 2, 516]], [[-dx(deg + 30) - 2, 484], [-dx(deg + 30) + 6, 516]], 2, 1, [1]); }
    for (const deg of [35, 215]) for (const [p, y, h] of [['teto', 538, 6], ['sacada', 456, 10], ['base', 318, 15]]) on('head', p, deg).band('#ffe878', a, [[-dx(deg) - 12, y + h], [-dx(deg) + 14, y + h]], [[-dx(deg) - 12, y - h], [-dx(deg) + 14, y - h]], 3, 1, [1]);
    moods('alba', (name, group, layer, color, s, lift, from, [tx, ty]) => decal(name, group, layer, color, s, lift, from, [tx + OFF / U, ty]), side, Y / U, LINE);
  },
};
