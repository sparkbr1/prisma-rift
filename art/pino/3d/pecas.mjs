// Pino: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 400;
const MEL = '#fba61e', CREME = '#ffe9a8', CACAU = '#6b3a50', OURO = '#ffd01e', LINE = '#1c0c3a';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, soft: true, ...more });
const HEAD = [0, 0.78, 0];

export default {
  size: 1,
  shield: true,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 170, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ear: { pivot: [0.23, 1.14, -0.01], role: 'ear', twin: true },
    ...faces(HEAD),
    arm: { pivot: [0.2, 0.67, 0.03], role: 'arm', twin: true },
    // A pilha vai no braço esquerdo e brilha na técnica
    cell: { pivot: [0, 0.45, 0.38], role: 'hand', on: 'arm' },
    tail: { pivot: [-0.02, 0.23, -0.24], role: 'tail' },
  },
  pieces: {
    corpo: piece('body', MEL, 0.55),
    barriga: piece('body', CREME, 0.4),
    cabeca: piece('head', MEL, 0.5),
    topete: piece('head', MEL, 0.35),
    orelha: piece('ear', MEL, 0.35),
    focinho: piece('head', CREME, 0.35, { ink: 0.005 }),
    nariz: piece('head', '#4a2a3c', 0.3),
    braco: piece('arm', MEL, 0.5),
    pata: piece('arm', CACAU, 0.45),
    pe: piece('body', CACAU, 0.5, { pair: true }),
    cauda: piece('tail', CACAU, 0.45),
    pilha: piece('cell', OURO, 0.1),
    pilha_faixa: piece('cell', '#eda00c', 0.1, { ink: 0 }),
    pilha_polo: piece('cell', '#cfdbec', 0.1),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 55, Y = 440;
    eyes.spot(LINE, 0.006, X, Y, 28, 35);
    eyes.spot('#ffffff', 0.0084, X, Y - 1, 24, 30);
    eyes.spot('#e07c08', 0.0108, X - 4, Y - 1, 18, 25);
    eyes.spot('#ffc02e', 0.0132, X - 4, Y - 12, 14, 12);
    eyes.spot('#2a0f1c', 0.0156, X - 4, Y + 1, 9, 14);
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.018, side * (X - 4) - 5, Y + 13, 7, 8, [1]);
    on('head', 'cabeca').band('#a35a10', a, [[30, 488], [50, 494], [74, 484]], [[31, 481], [50, 486], [72, 478]], 6, 1);
    // Boca aberta com os dois dentes
    const mouth = on('head', 'focinho');
    mouth.band('#7a1030', a, [[-34, 374], [-16, 368], [0, 372], [16, 368], [34, 374]], [[-28, 350], [-15, 324], [0, 316], [15, 324], [28, 350]], 14, 3, [1]);
    mouth.spot('#ff7d8d', 0.0065, 0, 328, 15, 9, [1]);
    mouth.band('#fffdf4', 0.0085, [[-14, 371], [0, 372], [14, 371]], [[-13, 350], [0, 348], [13, 350]], 4, 2, [1]);
    mouth.band('#8d90b8', 0.0105, [[-1, 371], [1, 371]], [[-1, 350], [1, 350]], 1, 2, [1]);
    on('ear', 'orelha').spot('#a8562a', a, 118, 482, 27, 28, [1]);
    // Dedos dos pés
    const toes = on('body', 'pe');
    for (const x of [71, 109]) toes.band('#3f1f33', a, [[x - 2, 42], [x - 2, 14]], [[x + 2, 42], [x + 2, 14]], 4, 1);
    // Grade da cauda, nas costas e na frente que aparece ao lado
    const T = (-26 * Math.PI) / 180;
    for (const turn of [0, 180]) {
      const plate = on('tail', 'cauda', turn), m = turn ? -1 : 1;
      const at = (x, y) => [m * (-70 + x * Math.cos(T) + y * Math.sin(T)), 90 + 0.97 * (y * Math.cos(T) - x * Math.sin(T))];
      const line = (p, q, w) => { const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d), n = [(-d[1] / l) * w, (d[0] / l) * w], f = (s) => [0, 0.5, 1].map((t) => at(p[0] + d[0] * t + n[0] * s, p[1] + d[1] * t + n[1] * s)); plate.band('#43203a', a, f(1), f(-1), 8, 1, [1]); };
      for (const x of [-44, 0, 44]) { const h = 122 * Math.sqrt(1 - (x / 96) ** 2); line([x, 120 - h], [x, 120 + h], 3); }
      for (const y of [44, 96, 148, 200]) { const h = 84 * Math.sqrt(1 - ((y - 120) / 136) ** 2); line([-h, y], [h, y], 3); }
    }
    // Raio e brilho da pilha
    const cell = on('cell', 'pilha');
    const bolt = (g, tone, lift) => {
      cell.band(tone, lift, [[-6 - g, 238 + g], [18 + g, 238 + g]], [[-30 - g * 1.4, 172 - g], [4 + g, 172 - g]], 4, 5, [1]);
      cell.band(tone, lift + 0.0005, [[-4 - g, 192 + g], [30 + g * 1.4, 192 + g]], [[-18 - g, 124 - g], [-14 + g, 124 - g]], 4, 5, [1]);
    };
    bolt(5, '#c47a04', a);
    bolt(0, '#fffbe2', 0.0062);
    cell.band('#fff08a', a, [[-52, 240], [-44, 240]], [[-52, 122], [-44, 122]], 2, 4, [1]);
    moods('pino', decal, face, Y / U, LINE);
  },
};
