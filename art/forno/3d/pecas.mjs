// Forno: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 400;
const LARANJA = '#ff9350', CREME = '#fff3cc', VERMELHO = '#f52a44', OURO = '#ffc81c', LINE = '#260a3a';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, soft: true, ...more });
const HEAD = [0, 0.64, 0.12];

export default {
  size: 1.04,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 170, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ear: { pivot: [0.27, 0.98, 0.22], role: 'ear', twin: true },
    ...faces(HEAD),
    foreleg: { pivot: [0.29, 0.42, 0.2], role: 'leg', twin: true },
    hindleg: { pivot: [0.29, 0.42, -0.3], role: 'leg', twin: true },
    tail: { pivot: [0, 0.44, -0.44], role: 'tail' },
    // A luva calça a pata esquerda e sobe com ela
    glove: { pivot: [0.3, 0.24, 0.22], role: 'hand', on: 'foreleg' },
  },
  pieces: {
    corpo: piece('body', LARANJA, 0.45),
    barriga: piece('body', CREME, 0.4),
    cabeca: piece('head', LARANJA, 0.45),
    chifre: piece('head', CREME, 0.35),
    orelha: piece('ear', LARANJA, 0.4),
    placas: piece('body', VERMELHO, 0.4),
    cauda: piece('tail', LARANJA, 0.4),
    pata_f: piece('foreleg', LARANJA, 0.45),
    unhas_f: piece('foreleg', CREME, 0.35),
    pata_t: piece('hindleg', LARANJA, 0.45),
    unhas_t: piece('hindleg', CREME, 0.35),
    luva: piece('glove', VERMELHO, 0.4),
    punho: piece('glove', OURO, 0.35),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 73, Y = 336;
    eyes.spot(LINE, 0.006, X, Y, 39, 46);
    eyes.spot('#ffffff', 0.0088, X + 2, Y, 34, 41);
    eyes.spot('#6a1fc4', 0.0116, X - 3, Y, 25, 34);
    eyes.spot('#a45cf0', 0.0144, X - 3, Y - 14, 18, 16);
    eyes.spot('#1e0838', 0.0172, X - 3, Y + 2, 12, 19);
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.02, side * (X - 3) - 7, Y + 16, 9, 10, [1]);
    // Sorriso fechado
    const head = on('head', 'cabeca');
    head.band('#7c2230', a, [[-34, 286], [-22, 272], [0, 266], [22, 272], [34, 286]], [[-30, 290], [-20, 279], [0, 274], [20, 279], [30, 290]], 14, 1, [1]);
    // Orelha por dentro
    on('ear', 'orelha').spot('#ff8f9e', a, 144, 446, 32, 42, [1]);
    on('head', 'chifre').band('#ffffff', a, [[-16, 392], [-12, 428], [-6, 462]], [[-4, 394], [-2, 430], [0, 462]], 8, 1, [1]);
    // Costura em losangos na luva
    const mitt = on('glove', 'luva');
    for (const [p, q] of [[[62, 34], [118, 84]], [[92, 12], [168, 80]], [[134, 12], [190, 58]], [[70, 70], [126, 12]], [[104, 84], [168, 14]], [[146, 84], [192, 36]]]) {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(-(q[1] - p[1]) / l) * 2.2, ((q[0] - p[0]) / l) * 2.2], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const side = (s) => [p, m, q].map(([x, y]) => [x + n[0] * s, y + n[1] * s]);
      mitt.band('#a80f34', a, side(1), side(-1), 8, 1, [1]);
    }
    moods('forno', decal, face, Y / U, LINE);
  },
};
