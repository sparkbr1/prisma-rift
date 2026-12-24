// Kitsune Sol: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095;
const CORAL = '#fc6650', CREAM = '#fff1df', GOLD = '#fdc62c', DARK = '#a63a34', SHADE = '#c84536', LINE = '#231a33';
const N = 0.78; // as medidas do rosto partem do pescoço
const prism = (x, y, z) => (z > 0.98 ? '#fff0a0' : z < 0.2 ? '#e8930c' : y > 0 ? (x < 0 ? '#ffe04a' : '#ffcb2e') : x < 0 ? '#f9ae18' : '#ec980f');

export default {
  size: 1.1,
  ink: LINE,
  // shade e shadeSteps: tom da sombra (0 a 255) e quantos dos 8 passos de luz ficam nela
  layers: {
    coral: { color: CORAL, shade: 95, shadeSteps: 4, glow: 0.06 },
    cream: { color: CREAM, shade: 150, shadeSteps: 3, glow: 0.14 },
    gold: { color: GOLD, shade: 95, shadeSteps: 4, glow: 0.16 },
    paint: { color: '#ffffff', flat: true },
  },
  // twin: a mesma malha também aparece espelhada, como outra parte móvel
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: [0, N, 0], role: 'head' },
    ...faces([0, N, 0]),
    tailSide: { pivot: [0, 0.33, -0.15], role: 'tail', twin: true },
    tailMiddle: { pivot: [0, 0.33, -0.15], role: 'tail' },
  },
  // error: desvio máximo da simplificação, em mm. pair: peça modelada de um lado só e espelhada dentro da mesma parte
  pieces: {
    capuz: { part: 'head', layer: 'coral', color: CORAL, ink: INK, error: 0.27 },
    orelhas: { part: 'head', layer: 'coral', color: CORAL, ink: INK, error: 0.27, pair: true },
    franja: { part: 'head', layer: 'coral', color: CORAL, ink: INK, error: 0.24 },
    mechas: { part: 'head', layer: 'coral', color: CORAL, ink: INK, error: 0.24, pair: true },
    cabelo: { part: 'head', layer: 'coral', color: CORAL, ink: INK, error: 0.24 },
    forro: { part: 'head', layer: 'coral', color: DARK, error: 0.68 },
    orelhas_forro: { part: 'head', layer: 'coral', color: '#b93a36', error: 0.42, pair: true },
    aros: { part: 'head', layer: 'gold', color: GOLD, ink: INK * 0.5, error: 0.24 },
    aros_orelhas: { part: 'head', layer: 'gold', color: GOLD, ink: INK * 0.75, error: 0.24, pair: true },
    pelos: { part: 'head', layer: 'cream', color: CREAM, error: 0.17, pair: true },
    cabeca: { part: 'head', layer: 'cream', color: CREAM, ink: INK * 0.75, error: 0.12 },
    nariz: { part: 'head', layer: 'paint', color: '#3a1c22', error: 0.14 },
    tunica: { part: 'body', layer: 'coral', color: CORAL, ink: INK, error: 0.27 },
    painel: { part: 'body', layer: 'coral', color: CORAL, error: 0.2 },
    filetes: { part: 'body', layer: 'gold', color: GOLD, ink: INK * 1.3, error: 0.27 },
    filetes_frente: { part: 'body', layer: 'gold', color: GOLD, ink: INK * 0.4, error: 0.2 },
    laterais: { part: 'body', layer: 'gold', color: GOLD, ink: INK * 0.4, error: 0.2, pair: true },
    prisma: { part: 'body', layer: 'paint', facets: prism, ink: INK, error: 0.09 },
    lenco: { part: 'body', layer: 'cream', color: CREAM, ink: INK, error: 0.2 },
    lenco_ponta: { part: 'body', layer: 'cream', color: CREAM, ink: INK, error: 0.25 },
    mangas: { part: 'body', layer: 'coral', color: CORAL, ink: INK, error: 0.27, pair: true },
    patas: { part: 'body', layer: 'cream', color: CREAM, ink: INK, error: 0.27, pair: true },
    punhos: { part: 'body', layer: 'cream', color: CREAM, ink: INK * 0.99, error: 0.27, pair: true },
    botas: { part: 'body', layer: 'coral', color: CORAL, ink: INK, error: 0.27, pair: true },
    biqueiras: { part: 'body', layer: 'gold', color: GOLD, ink: INK, error: 0.27, pair: true },
    cauda_lado: { part: 'tailSide', layer: 'coral', color: CORAL, ink: INK + 0.01, error: 0.34 },
    cauda_lado_ponta: { part: 'tailSide', layer: 'gold', color: GOLD, error: 0.24 },
    cauda_lado_base: { part: 'tailSide', layer: 'coral', color: SHADE, error: 0.27 },
    cauda_meio: { part: 'tailMiddle', layer: 'coral', color: CORAL, ink: INK + 0.01, error: 0.34 },
    cauda_meio_ponta: { part: 'tailMiddle', layer: 'gold', color: GOLD, error: 0.24 },
    cauda_meio_base: { part: 'tailMiddle', layer: 'coral', color: SHADE, error: 0.27 },
  },
  keepWhole: ['cauda_lado', 'cauda_meio', 'orelhas', 'tunica'],
  paint({ projector, paint, strip, disc, decal }) {
    const onFace = projector('cabeca'), onHood = projector('capuz'), onPaw = projector('patas');
    const lifted = (points) => points.map(([x, y]) => [x, y + N]);
    const faceStrip = (color, lift, from, to, nu, nv, layer = 'paint', part = 'head') => paint(part, layer, color, onFace, lift, strip(lifted(from), lifted(to)), nu, nv);

    // Máscara coral que desce pela testa até o focinho
    faceStrip(CORAL, 0.003,
      [[0, 0.165], [0.03, 0.225], [0.055, 0.3], [0.1, 0.345], [0.16, 0.33], [0.22, 0.262]],
      [[0, 0.415], [0.04, 0.412], [0.08, 0.402], [0.12, 0.385], [0.17, 0.352], [0.222, 0.285]], 14, 6, 'coral');
    // Olhos âmbar, em camadas
    const eye = [0.119, 0.174];
    [['#fffdf8', 0.006, 0.004, 0.066, 0.062], [ '#5a2a12', 0, 0, 0.0475, 0.067], ['#a85a0a', 0, -0.001, 0.0415, 0.061], ['#e09310', 0, -0.018, 0.037, 0.041],
     ['#fcc52e', 0, -0.034, 0.027, 0.0215], ['#4a210f', 0, 0.014, 0.0155, 0.029]]
      .forEach(([color, dx, dy, rx, ry], i) => paint('gaze', 'paint', color, onFace, 0.004 + i * 0.0014, disc(eye[0] + dx, N + eye[1] + dy, rx, ry), 18, 2));
    for (const side of [1, -1]) {
      paint('gaze', 'paint', '#ffffff', onFace, 0.0128, disc(side * eye[0] + 0.004, N + eye[1] + 0.031, 0.0135, 0.0195), 12, 1, [1]);
      paint('gaze', 'paint', '#ffffff', onFace, 0.0128, disc(side * eye[0] - 0.018, N + eye[1] - 0.026, 0.0055, 0.0075), 8, 1, [1]);
    }
    // Cílios com ponta alongada
    faceStrip(LINE, 0.0136,
      [[0.056, 0.184], [0.08, 0.222], [0.121, 0.239], [0.164, 0.222], [0.196, 0.182]],
      [[0.054, 0.188], [0.078, 0.242], [0.124, 0.266], [0.178, 0.254], [0.238, 0.224]], 14, 2, 'paint', 'gaze');
    faceStrip(LINE, 0.0136, [[0.186, 0.235], [0.206, 0.243], [0.228, 0.258]], [[0.206, 0.222], [0.217, 0.234], [0.228, 0.258]], 4, 1, 'paint', 'gaze');
    // Sobrancelhas e duas marcas em cada bochecha
    faceStrip(CORAL, 0.004, [[0.074, 0.292], [0.094, 0.308], [0.12, 0.31], [0.148, 0.288]], [[0.074, 0.292], [0.09, 0.322], [0.122, 0.33], [0.148, 0.288]], 8, 1);
    faceStrip(CORAL, 0.004, [[0.134, 0.094], [0.17, 0.086], [0.206, 0.085]], [[0.134, 0.094], [0.17, 0.104], [0.212, 0.112]], 6, 1);
    faceStrip(CORAL, 0.004, [[0.15, 0.073], [0.17, 0.059], [0.186, 0.041]], [[0.15, 0.073], [0.179, 0.071], [0.204, 0.068]], 6, 1);
    // Sorriso felino
    const smile = [[0, 0.106], [0.006, 0.092], [0.02, 0.085], [0.034, 0.09], [0.042, 0.103]];
    faceStrip('#3a1c22', 0.004, smile.map(([x, y]) => [x, y - 0.0034]), smile.map(([x, y]) => [x, y + 0.0034]), 12, 1);
    // Pinceladas creme no alto do capuz
    paint('head', 'cream', CREAM, onHood, 0.004, strip(
      lifted([[0.068, 0.497], [0.11, 0.492], [0.16, 0.47], [0.21, 0.452]]), lifted([[0.068, 0.497], [0.1, 0.527], [0.155, 0.52], [0.21, 0.452]])), 10, 3);
    // Sombras chapadas nas dobras do lenço, como na prancha
    const onScarf = projector('lenco'), scarfBack = projector('lenco', 180), FOLD = '#e9c9a6';
    for (const [surface, from, to] of [
      [onScarf, [[-0.17, 0.688], [-0.08, 0.69], [0.03, 0.712]], [[-0.17, 0.688], [-0.09, 0.672], [0.03, 0.712]]],
      [onScarf, [[-0.02, 0.747], [0.08, 0.755], [0.17, 0.762]], [[-0.02, 0.747], [0.09, 0.737], [0.17, 0.762]]],
      [onScarf, [[0.03, 0.668], [0.1, 0.69], [0.176, 0.7]], [[0.03, 0.668], [0.11, 0.668], [0.176, 0.7]]],
      [scarfBack, [[-0.16, 0.7], [-0.05, 0.722], [0.08, 0.72]], [[-0.16, 0.7], [-0.04, 0.7], [0.08, 0.72]]],
    ]) paint('body', 'cream', FOLD, surface, 0.003, strip(from, to), 8, 1, [1]);
    // Almofadas das patas
    for (const [x, y, rx, ry] of [[0.264, 0.432, 0.0285, 0.024], [0.2185, 0.425, 0.0105, 0.013], [0.3095, 0.425, 0.0105, 0.013], [0.236, 0.392, 0.0095, 0.011], [0.264, 0.382, 0.0095, 0.011], [0.292, 0.393, 0.0095, 0.011]]) {
      paint('body', 'paint', '#ff6f5a', onPaw, 0.004, disc(x, y, rx, ry), 12, 1);
    }
    // Olhos felizes e tontos
    moods('kitsune_sol', decal, onFace, N + 0.174, LINE);
  },
};
