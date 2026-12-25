// Malho: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 400;
const RED = '#f5324a', PURPLE = '#5f2b8a', IRON = '#4d465c', STEEL = '#d6c6f2', GOLD = '#ffc81c', IVORY = '#fff2cd', LINE = '#160a26';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.56, 0.22];

export default {
  size: 0.95,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 170, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ear: { pivot: [0.25, 0.77, 0.37], role: 'ear', twin: true },
    ...faces(HEAD),
    foreleg: { pivot: [0.26, 0.42, 0.25], role: 'leg', twin: true },
    hindleg: { pivot: [0.28, 0.42, -0.33], role: 'leg', twin: true },
    tail: { pivot: [0, 0.7, -0.38], role: 'tail' },
    // Solta: salta do lombo na técnica
    anvil: { pivot: [0, 0.84, -0.065], role: 'hand' },
  },
  pieces: {
    corpo: piece('body', RED, 0.45, soft),
    manta: piece('body', IRON, 0.4, soft),
    tiras: piece('body', GOLD, 0.35, soft),
    cabeca: piece('head', RED, 0.45, soft),
    focinho: piece('head', '#ffaba2', 0.3, soft),
    presas: piece('head', IVORY, 0.3, { ...pair, ...soft }),
    orelha: piece('ear', RED, 0.3, soft),
    crina: piece('head', PURPLE, 0.45, soft),
    sobrancelhas: piece('head', '#2c0c22', 0.25, { ...pair, ...soft, ink: 0 }),
    cauda: piece('tail', PURPLE, 0.45, soft),
    pata_f: piece('foreleg', RED, 0.4, soft),
    anel_f: piece('foreleg', GOLD, 0.35, soft),
    casco_f: piece('foreleg', '#6b5566', 0.4, soft),
    pata_t: piece('hindleg', RED, 0.4, soft),
    anel_t: piece('hindleg', GOLD, 0.35, soft),
    casco_t: piece('hindleg', '#6b5566', 0.4, soft),
    base: piece('anvil', GOLD, 0.1),
    bigorna: piece('anvil', IRON, 0.1),
    mesa: piece('anvil', STEEL, 0.1),
    chifre: piece('anvil', '#8f7cc0', 0.35, soft),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 58, Y = 234;
    // Olhos dourados, firmes sob as sobrancelhas
    eyes.spot(LINE, 0.006, X + 3, Y, 38, 35);
    eyes.spot('#fff6dc', 0.0088, X + 4, Y - 1, 34, 31);
    eyes.spot('#b8620a', 0.0116, X - 4, Y, 21, 25);
    eyes.spot('#ffb414', 0.0144, X - 4, Y - 5, 17, 17);
    eyes.spot('#1c0a18', 0.0172, X - 4, Y + 1, 8.5, 13);
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.02, side * (X - 4) - 6, Y + 9, 6, 6.5, [1]);
    // Narinas
    const snout = on('head', 'focinho');
    snout.spot('#7a1530', a, 21, 166, 11, 17);
    snout.spot('#ffd2c8', a, -20, 202, 17, 6, [1]);
    // Orelha por dentro
    on('ear', 'orelha').band('#a3123a', a, [[104, 322], [118, 350], [136, 382]], [[122, 318], [136, 344], [142, 376]], 8, 2, [1]);
    // Mechas mais claras na crina
    const mane = on('head', 'crina');
    for (const side of [1, -1]) mane.band('#8449b4', a, [[60, 378], [100, 402], [140, 400]], [[64, 368], [102, 390], [136, 394]], 8, 1, [side]);
    mane.band('#8449b4', a, [[-16, 376], [-18, 420], [-16, 452]], [[-2, 376], [-6, 420], [-12, 452]], 8, 1, [1]);
    // Fendas dos cascos
    for (const [part, id, x] of [['foreleg', 'casco_f', 108], ['hindleg', 'casco_t', 114]]) on(part, id).band('#33232f', a, [[x - 3, 48], [x - 5, 28], [x - 5, 10]], [[x + 3, 48], [x + 5, 28], [x + 5, 10]], 6, 1);
    // Veios de calor na frente e atrás: laranja por fora, amarelo no meio
    for (const turn of [0, 180]) {
      const b = on('anvil', 'bigorna', turn), m = turn ? -1 : 1;
      const vein = (color, lift, w) => {
        const line = (pts) => { const side = (s) => pts.map((p, i) => { const q = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c[0] - q[0], c[1] - q[1]) || 1; return [m * (p[0] - ((c[1] - q[1]) / l) * w * s), p[1] + ((c[0] - q[0]) / l) * w * s]; }); b.band(color, lift, side(0.5 * m), side(-0.5 * m), 10, 1, [1]); };
        line([[52, 402], [52, 440], [52, 482]]);
        line([[52, 482], [20, 502], [-14, 524]]);
        line([[-14, 524], [-14, 545], [-14, 566]]);
        line([[52, 482], [100, 518], [160, 556]]);
      };
      vein('#ff7a14', 0.005, 19);
      vein('#ffe03a', 0.008, 10);
    }
    on('anvil', 'chifre').band('#c9b8f0', a, [[-110, 556], [-150, 556], [-190, 554]], [[-110, 542], [-150, 546], [-190, 550]], 8, 1, [1]);
    on('anvil', 'base').spot('#fff3ac', a, -110, 368, 26, 6, [1]);
    moods('malho', decal, face, Y / U, LINE);
  },
};
