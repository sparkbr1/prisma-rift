// Nalu: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 310;
const WHITE = '#fdfcff', SKY = '#7aa9ff', LINE = '#0b0f3a';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const soft = { soft: true };
const HEAD = [0, 0.45, 0.02];

export default {
  gait: 'glide',
  size: 1.04,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 178, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ...faces(HEAD),
    flipper: { pivot: [0.36, 0.26, 0.12], role: 'arm', twin: true },
    tail: { pivot: [0, 0.3, -0.74], role: 'tail' },
    // A concha fica solta: sobe e canta na técnica
    shell: { pivot: [0, 0.13, 0.67], role: 'hand' },
  },
  pieces: {
    corpo: piece('body', WHITE, 0.35, soft),
    cabeca: piece('head', WHITE, 0.32, soft),
    nariz: piece('head', '#14163f', 0.22, soft),
    nadadeiras: piece('flipper', WHITE, 0.2, soft),
    pontas: piece('flipper', SKY, 0.2, soft),
    cauda: piece('tail', WHITE, 0.3, soft),
    cauda_pontas: piece('tail', SKY, 0.3, soft),
    concha_azul: piece('shell', '#1747ee', 0.14),
    concha_ouro: piece('shell', '#ffca2c', 0.14),
    concha_ciano: piece('shell', '#2ce4ff', 0.14),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face), draw = brush(U, 'head', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 68, Y = 262;
    eyes.spot(LINE, 0.006, X + 2, Y + 2, 39, 42);
    eyes.spot('#fffdfb', 0.0088, X + 6, Y - 4, 34, 37);
    eyes.spot('#0a3f8c', 0.0116, X - 3, Y - 3, 28, 36);
    eyes.spot('#1fa2ea', 0.0144, X - 3, Y - 13, 23, 24);
    eyes.spot('#0a1038', 0.0172, X - 3, Y, 13, 22);
    for (const side of [1, -1]) { eyes.spot('#ffffff', 0.02, side * (X - 4) - 6, Y + 14, 10, 11, [1]); eyes.spot('#a8f0ff', 0.02, side * (X - 4) + 7, Y - 22, 5, 5, [1], 10); }
    eyes.band(LINE, 0.0074, [[X + 32, Y - 4], [X + 42, Y - 15], [X + 54, Y - 18]], [[X + 28, Y - 16], [X + 40, Y - 21], [X + 54, Y - 19]], 6, 1);
    // Sorriso aberto sob o nariz
    draw.band(LINE, 0.005, [[-1, 232], [3, 232], [4, 226]], [[-1, 214], [3, 214], [4, 214]], 3, 1);
    draw.band(LINE, 0.0052, [[-1, 222], [14, 216], [28, 217], [38, 226], [43, 230]], [[-1, 215], [14, 209], [30, 210], [43, 219], [46, 226]], 10, 1);
    draw.band(LINE, 0.005, [[0, 218], [12, 214], [25, 213], [36, 214]], [[0, 153], [15, 157], [28, 173], [36, 208]], 12, 4);
    draw.band('#a81c28', 0.0066, [[0, 212], [14, 209], [31, 208]], [[0, 158], [13, 162], [30, 200]], 10, 3);
    draw.band('#ff7a78', 0.0082, [[0, 189], [12, 187], [23, 180]], [[0, 159], [11, 162], [22, 177]], 8, 2);
    // Bigodes
    draw.band(LINE, 0.005, [[78, 208], [100, 212], [128, 208]], [[78, 205], [100, 207], [128, 207]], 8, 1);
    draw.band(LINE, 0.005, [[78, 194], [100, 187], [122, 170]], [[77, 191], [99, 182], [121, 169]], 8, 1);
    // Manchas da testa
    draw.spot(SKY, a, 0, 359, 37, 14, [1]);
    draw.spot(SKY, 0.0046, 0, 343, 15, 15, [1]);
    draw.spot(SKY, a, 60, 334, 14, 9);
    brush(U, 'head', 'paint', projector('nariz')).spot('#6a70b8', a, -7, 250, 8, 4, [1]);
    moods('nalu', decal, face, Y / U, LINE);
  },
};
