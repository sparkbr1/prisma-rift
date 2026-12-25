// Vico: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 400;
const PURPLE = '#7d47c8', DEEP = '#5b2ca0', LILAC = '#a573ea', LAV = '#d9b8fb', GOLD = '#ffcf14', MAG = '#ee3bb8', LINE = '#1e0c3c', PINK = '#ff5f9c';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.5, 0];

export default {
  gait: 'float',
  size: 1.04,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 172, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ear: { pivot: [0.16, 0.75, -0.09], role: 'ear', twin: true },
    ...faces(HEAD),
    wing: { pivot: [0.14, 0.48, -0.07], role: 'wing', twin: true },
    // Solto das patas: vai e volta na técnica
    toy: { pivot: [0.02, 0.29, 0.24], role: 'hand' },
  },
  pieces: {
    cabeca: piece('head', PURPLE, 0.32, soft),
    bochechas: piece('head', PURPLE, 0.3, { ...pair, ...soft }),
    topete: piece('head', LILAC, 0.3, soft),
    tufos: piece('head', LILAC, 0.3, { ...pair, ...soft }),
    orelhas: piece('ear', PURPLE, 0.25, soft),
    orelhas_ouro: piece('ear', GOLD, 0.25, soft),
    corpo: piece('body', PURPLE, 0.35, soft),
    pes: piece('body', PURPLE, 0.3, { ...pair, ...soft }),
    rabo: piece('body', PURPLE, 0.3, soft),
    patas: piece('body', '#8850d4', 0.28, { ...pair, ...soft }),
    asas: piece('wing', MAG, 0.2),
    asas_ouro: piece('wing', GOLD, 0.22, soft),
    bumerangue: piece('toy', GOLD, 0.2, soft),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face), draw = brush(U, 'head', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 50, Y = 266;
    // Máscara lilás: uma volta clara em cada olho e o focinho
    const skin = on('head', 'cabeca');
    skin.band(LAV, 0.0042, [[0, 250], [14, 268], [26, 312], [52, 326], [80, 312], [94, 276]], [[0, 192], [22, 188], [48, 190], [70, 200], [86, 218], [96, 250]], 24, 10);
    draw.band(PURPLE, 0.0056, [[26, 312], [34, 316], [44, 314]], [[26, 310], [34, 310], [44, 311]], 6, 1);
    eyes.spot(LINE, 0.006, X + 1, Y + 2, 35, 38);
    eyes.spot('#fffafd', 0.0088, X + 3, Y - 2, 30, 33);
    eyes.spot('#8e0f70', 0.0116, X - 4, Y - 2, 23, 31);
    eyes.spot('#ee2fa6', 0.0144, X - 4, Y - 10, 19, 21);
    eyes.spot('#2c0a34', 0.0172, X - 4, Y, 10.5, 18);
    for (const side of [1, -1]) { eyes.spot('#ffffff', 0.02, side * (X - 5) - 6, Y + 13, 8, 9, [1]); eyes.spot('#ff9ddb', 0.02, side * (X - 5) + 6, Y - 18, 4.5, 4.5, [1], 10); }
    eyes.band(LINE, 0.0074, [[X + 26, Y + 14], [X + 38, Y + 20], [X + 50, Y + 26]], [[X + 30, Y - 2], [X + 40, Y + 8], [X + 51, Y + 24]], 6, 1);
    // Narizinho e boca aberta, de gato
    draw.spot('#8a2f8a', 0.005, 0, 252, 7, 4.5, [1]);
    draw.band(LINE, 0.005, [[-1, 243], [7, 238], [15, 238], [24, 246]], [[-1, 238], [7, 233], [16, 233], [27, 244]], 8, 1);
    draw.band(LINE, 0.0052, [[0, 240], [10, 236], [23, 237]], [[0, 192], [12, 197], [23, 234]], 10, 3);
    draw.band('#c4183a', 0.0068, [[0, 235], [9, 232], [18, 233]], [[0, 197], [9, 201], [18, 230]], 8, 2);
    draw.band('#ff7a86', 0.0084, [[0, 215], [7, 214], [13, 210]], [[0, 198], [7, 201], [13, 208]], 6, 1);
    // Presinha
    draw.band('#ffffff', 0.0084, [[11, 234], [14, 233.5], [18, 234]], [[14, 225], [14.5, 224], [15, 225]], 4, 1, [1]);
    // Peito e barriga claros
    const chest = on('body', 'corpo');
    chest.band(LAV, a, [[0, 190], [16, 184], [34, 172]], [[0, 134], [14, 144], [34, 170]], 8, 3);
    chest.spot(LAV, a, 0, 86, 40, 46, [1]);
    on('body', 'corpo', 180).band(DEEP, a, [[0, 172], [24, 166], [46, 152]], [[0, 128], [20, 144], [44, 140]], 10, 2);
    // Orelhas: rosa por dentro
    const r = (30 * Math.PI) / 180, ex = 30 * Math.cos(r) + 34 * Math.sin(r), up = (p) => p.map(([x, y]) => [x + ex, y + 300]);
    const ear = on('ear', 'orelhas', 30);
    ear.band(PINK, a, up([[40, 16], [26, 70], [42, 138], [80, 192], [88, 206]]), up([[118, 4], [148, 44], [147, 90], [121, 152], [90, 206]]), 14, 6, [1]);
    ear.band('#ff8fbc', 0.006, up([[52, 34], [54, 74], [66, 104]]), up([[108, 30], [116, 70], [100, 104]]), 8, 4, [1]);
    // Asas: faixa escura junto ao braço e os dedos da membrana, na frente e atrás
    const wx = 56 * Math.cos(r) + 30 * Math.sin(r);
    const stroke = (b, color, lift, pts, w, nu, sides) => {
      const side = (s) => pts.map((p, i) => { const q = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c[0] - q[0], c[1] - q[1]), h = (Array.isArray(w) ? w[i] : w) * s; return [p[0] - ((c[1] - q[1]) / l) * h, p[1] + ((c[0] - q[0]) / l) * h]; });
      b.band(color, lift, side(0.5), side(-0.5), nu, 1, sides);
    };
    for (const [turn, s] of [[30, 1], [210, -1]]) {
      const w = on('wing', 'asas', turn), at = (p) => p.map(([x, y]) => [s * (x + wx), y + 200]);
      const fill = (hi, lo, nu, nv) => (s > 0 ? w.band('#a3209a', 0.0025, at(hi), at(lo), nu, nv, [1]) : w.band('#a3209a', 0.0025, at(lo), at(hi), nu, nv, [1]));
      fill([[14, 0], [60, 22], [110, 46], [126, 56]], [[14, -46], [44, -30], [86, -36], [108, -60]], 10, 4);
      fill([[126, 56], [150, 70], [172, 78]], [[108, -58], [146, -6], [204, -28]], 8, 5);
      fill([[172, 78], [226, 82], [276, 58]], [[204, -28], [224, 30], [272, 50]], 8, 4);
      stroke(w, '#4b0f55', a, at([[126, 54], [106, -36], [89, -122]]), [6, 5, 2], 8, [1]);
      stroke(w, '#4b0f55', a, at([[172, 78], [206, -10], [221, -76]]), [6, 5, 2], 8, [1]);
    }
    // Brilho do bumerangue
    on('toy', 'bumerangue').band('#fff2a0', a, [[-58, 104], [-22, 144], [18, 156], [54, 138]], [[-56, 100], [-18, 134], [18, 144], [54, 134]], 12, 1, [1]);
    moods('vico', decal, face, Y / U, LINE);
  },
};
