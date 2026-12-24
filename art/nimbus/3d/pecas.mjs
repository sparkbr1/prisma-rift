// Nimbus: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0105, U = 480;
const WOOL = '#b6f8cd', LIGHT = '#eafff1', SHADE = '#8cedb6', FOLD = '#6fdca6', JADE = '#0d6a52', DEEP = '#084a3b', GOLD = '#ffc623', LIME = '#9be01c', LINE = '#201633';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.56, 0.12];

export default {
  size: 1,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 170, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ear: { pivot: [0.24, 0.71, 0.17], role: 'ear', twin: true },
    ...faces(HEAD),
    foreleg: { pivot: [0.13, 0.25, 0.2], role: 'leg', twin: true },
    hindleg: { pivot: [0.233, 0.25, -0.2], role: 'leg', twin: true },
    // O sino balança preso à argola
    bell: { pivot: [0, 0.44, 0.42], role: 'tail' },
  },
  pieces: {
    la: piece('body', WOOL, 0.55, soft),
    cauda: piece('body', WOOL, 0.45, soft),
    rosto: piece('head', JADE, 0.35, soft),
    franja: piece('head', WOOL, 0.5, soft),
    chifres: piece('head', JADE, 0.4, { ...pair, ...soft }),
    chifres_fio: piece('head', GOLD, 0.35, { ...pair, ...soft }),
    orelhas: piece('ear', JADE, 0.35, soft),
    folha: piece('head', LIME, 0.3, soft),
    coleira: piece('body', GOLD, 0.35, soft),
    sino: piece('bell', GOLD, 0.35, soft),
    patas_f: piece('foreleg', JADE, 0.45, soft),
    patas_f_casco: piece('foreleg', GOLD, 0.4, soft),
    patas_t: piece('hindleg', JADE, 0.45, soft),
    patas_t_casco: piece('hindleg', GOLD, 0.4, soft),
  },
  paint({ projector, brush, decal }) {
    const a = 0.005, face = projector('rosto'), eyes = brush(U, 'gaze', 'paint', face), draw = brush(U, 'head', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const stroke = (b, color, lift, pts, w, nu, sides) => {
      const side = (s) => pts.map((p, i) => { const q = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c[0] - q[0], c[1] - q[1]), h = (Array.isArray(w) ? w[i] : w) * s; return [p[0] - ((c[1] - q[1]) / l) * h, p[1] + ((c[0] - q[0]) / l) * h]; });
      b.band(color, lift, side(0.5), side(-0.5), nu, 1, sides);
    };
    const swirl = (b, color, lift, x, y, r, w, m = 1) => stroke(b, color, lift, Array.from({ length: 14 }, (_, i) => { const t = i / 13, q = r * (1 - t * 0.78), g = -0.5 + t * 5.6; return [x + m * Math.cos(g) * q, y + Math.sin(g) * q]; }), Array.from({ length: 14 }, (_, i) => w * (0.35 + Math.sin((i / 13) * Math.PI) * 0.9)), 26, [1]);
    const X = 67, Y = 312;
    // Olhos fechados de contente, bochechas, focinho e boca aberta
    stroke(eyes, '#0d0a20', 0.007, [[X - 33, Y - 12], [X - 24, Y + 4], [X, Y + 14], [X + 24, Y + 4], [X + 35, Y - 9]], [6, 11, 14, 12, 7], 16);
    stroke(eyes, '#0d0a20', 0.007, [[X + 27, Y + 1], [X + 37, Y + 2], [X + 44, Y + 9]], [10, 7, 2], 5);
    draw.spot('#ff8f94', a, 74, 286, 18, 10.5);
    draw.band('#0d0a20', a, [[0, 296], [5, 299], [9, 300]], [[0, 291], [4, 294], [9, 298]], 4, 1);
    draw.band('#3a0d20', 0.0065, [[0, 280], [10, 278], [21, 280]], [[0, 242], [12, 246], [20, 266]], 10, 3);
    draw.band('#ff7d86', 0.0085, [[0, 264], [8, 263], [15, 260]], [[0, 246], [9, 249], [14, 256]], 8, 2);
    stroke(draw, '#0d0a20', 0.01, [[0, 285], [8, 278], [18, 278], [27, 286]], [5, 6, 6, 4], 8);
    // Lã: um caracol na testa e outro atrás, luzes e dobras
    const wool = on('head', 'franja');
    swirl(wool, FOLD, a, 16, 420, 34, 7);
    wool.spot(LIGHT, a, -42, 462, 24, 13, [1]);
    wool.spot(LIGHT, a, -108, 446, 13, 17, [1]);
    wool.spot(LIGHT, a, 92, 452, 18, 12, [1]);
    swirl(on('body', 'la', 180), FOLD, a, 12, 400, 42, 8);
    swirl(on('body', 'cauda', 180), FOLD, a, 10, 205, 20, 6);
    // Cada gomo ganha uma meia-lua de sombra embaixo e um brilho em cima
    const puff = (b, x, y, rx, ry, sides, shine = 1, from = -165, to = -15) => {
      const at = (k) => Array.from({ length: 9 }, (_, n) => { const g = ((from + ((to - from) * n) / 8) * Math.PI) / 180, w = Math.sin((n / 8) * Math.PI); return [x + Math.cos(g) * rx, y + Math.sin(g) * ry * (1 - k * w)]; });
      b.band(SHADE, a, at(0), at(0.25), 16, 3, sides);
      if (shine) b.spot(LIGHT, a, x - rx * 0.28, y + ry * 0.45, rx * 0.27, ry * 0.17, sides);
    };
    puff(wool, 0, 412, 64, 56, [1], 0);
    puff(wool, 98, 402, 48, 48, undefined, 0);
    const coat = on('body', 'la');
    puff(coat, 146, 152, 70, 64);
    puff(coat, 212, 250, 58, 72, undefined, 0, -150, -10);
    for (const turn of [90, -90]) {
      const b = on('body', 'la', turn), m = turn > 0 ? 1 : -1;
      for (const [x, y, rx, ry, shine] of [[42, 250, 80, 76, 1], [-66, 152, 70, 64, 1], [125, 158, 74, 72, 0], [140, 340, 74, 78, 1]]) puff(b, m * x, y, rx, ry, [1], shine);
    }
    const back = on('body', 'la', 180);
    puff(back, 122, 340, 78, 76);
    puff(back, 128, 158, 76, 70, undefined, 0);
    puff(back, 0, 425, 88, 78, [1], 0);
    // Chifres: um brilho no alto
    on('head', 'chifres', 48).spot('#3fe09a', a, 92, 462, 24, 10);
    // Orelha por dentro
    on('ear', 'orelhas').band('#ff9d96', a, [[146, 316], [168, 304], [190, 286], [206, 270]], [[142, 304], [160, 286], [182, 272], [204, 266]], 10, 2, [1]);
    // Folha: nervura e metade mais escura
    for (const [turn, s] of [[40, 1], [220, -1]]) {
      // No plano da folha, com a origem no cabo
      const cx = -14 * Math.cos((40 * Math.PI) / 180) - 74 * Math.sin((40 * Math.PI) / 180), b = on('head', 'folha', turn), at = (p) => p.map(([x, y]) => [(x + cx) * s, y + 506]);
      b.band('#5fb80f', a, at([[-8, -4], [18, 44], [60, 82], [104, 128]]), at([[10, -4], [48, 24], [92, 72], [110, 124]]), 12, 3, [1]);
      stroke(b, '#2f8f1a', 0.0068, at([[-10, -8], [16, 42], [56, 78], [84, 100]]), [6, 7, 5, 2], 10, [1]);
      const [[x, y]] = at([[36, 86]]);
      b.spot('#dcff74', a, x, y, 15, 9, [1]);
    }
    // Sino: fenda e brilho
    const bell = on('bell', 'sino');
    bell.spot(LINE, a, 0, 138, 11, 11, [1]);
    bell.band(LINE, a, [[-3.5, 138], [-3.5, 112]], [[3.5, 138], [3.5, 112]], 4, 1, [1]);
    bell.spot('#fff3b0', a, -22, 184, 13, 8, [1]);
    for (const [part, x] of [['patas_f', 62], ['patas_t', 112]]) on(part === 'patas_f' ? 'foreleg' : 'hindleg', part + '_casco').spot('#fff3b0', a, x - 12, 28, 6, 8, [1]);
    moods('nimbus', decal, face, Y / U, '#0d0a20', '#0d0a20');
  },
};
