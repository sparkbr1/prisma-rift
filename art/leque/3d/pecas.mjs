// Leque: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 440;
const VERDE = '#ace628', FOLHA = '#43a820', CREME = '#f6f4a8', JADE = '#17d392', OURO = '#ffc824', LINE = '#0a1238';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, soft: true, ...more });
const pair = { pair: true };
const HEAD = [0, 0.86, -0.01];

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
    ear: { pivot: [0.06, 1.15, -0.08], role: 'ear', twin: true },
    ...faces(HEAD),
    armR: { pivot: [-0.15, 0.7, 0.03], role: 'arm' },
    armL: { pivot: [0.15, 0.7, 0.03], role: 'arm' },
    // Um leque só: fecha estreitando, abre na técnica
    fan: { pivot: [0.377, 0.595, 0.27], role: 'hand', on: 'armL' },
    shell: { pivot: [0.06, 0.76, -0.1], role: 'tail', twin: true },
  },
  pieces: {
    cabeca: piece('head', VERDE, 0.42),
    antenas: piece('ear', VERDE, 0.3),
    corpo: piece('body', VERDE, 0.42),
    ventre: piece('body', CREME, 0.4),
    elitros: piece('shell', FOLHA, 0.35),
    perna: piece('body', VERDE, 0.42, pair),
    braco_d: piece('armR', VERDE, 0.38),
    braco_e: piece('armL', VERDE, 0.38),
    leque: piece('fan', JADE, 0.1, { soft: false }),
    leque_ouro: piece('fan', OURO, 0.1, { soft: false }),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 72, Y = 468, head = on('head', 'cabeca');
    // Focinho claro e máscara verde-escura em volta dos olhos
    head.spot('#f6f4a8', 0.0075, 0, 412, 74, 38, [1]);
    head.spot('#1f7a2c', 0.0085, X + 6, Y, 51, 53);
    eyes.spot(LINE, 0.0105, X + 1, Y, 45, 48);
    eyes.spot('#fdfbd0', 0.0125, X + 2, Y, 40, 43);
    eyes.spot('#1f8a2a', 0.0148, X - 4, Y - 1, 27, 34);
    eyes.spot('#74d42a', 0.017, X - 4, Y - 15, 20, 17);
    eyes.spot('#08240f', 0.0195, X - 4, Y + 2, 13, 20);
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.022, side * (X - 4) - 7, Y + 17, 9.5, 10.5, [1]);
    // Boca aberta
    head.band('#7a1026', 0.0105, [[-30, 420], [-14, 416], [0, 414], [14, 416], [30, 420]], [[-25, 408], [-13, 392], [0, 386], [13, 392], [25, 408]], 14, 3, [1]);
    head.spot('#ff7d8d', 0.013, 0, 395, 12, 7, [1]);
    // Divisão dos pés
    const foot = on('body', 'perna');
    foot.band('#4e8f10', a, [[127, 48], [125, 30], [126, 12]], [[133, 48], [131, 30], [132, 12]], 6, 1);
    // Vincos do leque, na frente e atrás
    for (const turn of [0, 180]) {
      const fan = on('fan', 'leque', turn), gold = on('fan', 'leque_ouro', turn), m = turn ? -1 : 1;
      const at = (r, t) => [m * (166 + Math.sin(t) * r), 262 + Math.cos(t) * r];
      for (let i = 0; i < 8; i++) {
        const t0 = -0.54 + i * 0.2275, t1 = t0 + 0.114;
        if (i < 8) fan.band('#0c9c74', a, [at(66, t0), at(105, t0), at(145, t0)], [at(66, t1), at(105, t1), at(145, t1)], 6, 2, [1]);
        gold.band('#c07a08', a, [at(20, t0 + 0.05), at(52, t0 + 0.05)], [at(20, t0 + 0.09), at(52, t0 + 0.09)], 3, 1, [1]);
      }
    }
    // Costas: nervura das asas dobradas
    const back = on('shell', 'elitros', 180);
    back.band('#7fd43a', a, [[-52, 300], [-62, 240], [-54, 180]], [[-46, 300], [-55, 240], [-48, 180]], 8, 1);
    moods('leque', decal, face, Y / U, LINE, '#f8f6b4', 0.005);
  },
};
