// Giro: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 400;
const GREEN = '#8bd44a', VEST = '#0e8f6a', GOLD = '#ffc31a', CREAM = '#fff0d0', LINE = '#14142a', MINT = '#8df5c0', JADE = '#0fa37a';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.78, -0.03];
const HUB = [238, 430, 80];

export default {
  size: 1.02,
  drape: true,
  shield: true,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 165, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ear: { pivot: [0.2, 1.28, -0.09], role: 'ear', twin: true },
    ...faces(HEAD),
    armR: { pivot: [-0.24, 0.67, 0], role: 'arm' },
    armL: { pivot: [0.24, 0.67, 0], role: 'arm' },
    // A hélice gira sozinha no pivô, presa ao braço esquerdo
    wheel: { pivot: HUB.map((v) => v / U), role: 'halo', on: 'armL' },
  },
  pieces: {
    cabeca: piece('head', GREEN, 0.32, soft),
    dentes: piece('head', '#fffaf0', 0.2, { ...pair, ...soft }),
    orelhas: piece('ear', GREEN, 0.3, soft),
    corpo: piece('body', GREEN, 0.4, soft),
    barriga: piece('body', CREAM, 0.35, soft),
    pernas: piece('body', GREEN, 0.4, { ...pair, ...soft }),
    dedos: piece('body', GOLD, 0.3, { ...pair, ...soft }),
    colete: piece('body', VEST, 0.35),
    colete_friso: piece('body', GOLD, 0.25, pair),
    gola: piece('body', GOLD, 0.25),
    manga_d: piece('armR', VEST, 0.35, soft),
    manga_e: piece('armL', VEST, 0.35, soft),
    punho_d: piece('armR', GOLD, 0.25),
    punho_e: piece('armL', GOLD, 0.25),
    mao_d: piece('armR', GREEN, 0.35, soft),
    mao_e: piece('armL', GREEN, 0.35, soft),
    haste: piece('armL', '#6dbb35', 0.25, soft),
    haste_pe: piece('armL', GOLD, 0.25, soft),
    pas: piece('wheel', MINT, 0.2),
    pas_borda: piece('wheel', GOLD, 0.25, soft),
    pivo: piece('wheel', GOLD, 0.25, soft),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face), draw = brush(U, 'head', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 56, Y = 502;
    // Olhos verdes em cima do focinho
    eyes.spot(LINE, 0.006, X, Y, 34, 36);
    eyes.spot('#fffdf6', 0.0072, X + 2, Y - 1, 30, 31);
    eyes.spot('#0c5a2c', 0.0084, X - 4, Y - 1, 22, 30);
    eyes.spot('#35b83f', 0.0096, X - 4, Y - 8, 18, 20);
    eyes.spot('#0c2417', 0.0108, X - 4, Y + 1, 10, 17);
    for (const side of [1, -1]) { eyes.spot('#ffffff', 0.0122, side * (X - 4) - 6, Y + 14, 7.5, 8.5, [1]); eyes.spot('#b6f07a', 0.0122, side * (X - 4) + 5, Y - 16, 4, 4, [1], 10); }
    // Narinas e bochechas
    draw.spot('#2c6a22', a, 46, 434, 9, 6);
    for (const turn of [70, -70]) on('head', 'cabeca', turn).spot('#ffeaa8', a, turn > 0 ? 24 : -24, 430, 20, 16, [1]);
    // Bocarra sorrindo, com a língua
    draw.band(LINE, 0.005, [[0, 382], [34, 386], [70, 382], [90, 392], [104, 402]], [[0, 296], [34, 299], [66, 314], [88, 346], [104, 398]], 16, 5);
    draw.band('#8e1d3f', 0.0066, [[0, 378], [34, 382], [70, 378], [86, 386], [96, 392]], [[0, 302], [32, 305], [62, 319], [83, 350], [97, 388]], 14, 4);
    draw.band('#f06a70', 0.0082, [[0, 338], [24, 340], [48, 336], [66, 330]], [[0, 303], [30, 306], [52, 313], [68, 326]], 10, 2);
    // Queixo claro
    on('head', 'cabeca').band(CREAM, 0.003, [[0, 292], [40, 296], [76, 312]], [[0, 284], [38, 286], [80, 302]], 8, 1);
    on('ear', 'orelhas').spot('#ff7d7a', a, 100, 552, 27, 28, [1]);
    // Catavento: metade escura em cada pá, dos dois lados, e brilho no pivô
    const rot = ([x, y], q) => { const g = (q * Math.PI) / 2; x *= 0.87; y *= 0.87; return [HUB[0] + x * Math.cos(g) - y * Math.sin(g), HUB[1] + x * Math.sin(g) + y * Math.cos(g)]; };
    for (const [turn, s] of [[0, 1], [180, -1]]) {
      const w = on('wheel', 'pas', turn), at = (p, q) => p.map((v) => rot(v, q)).map(([x, y]) => [s * x, y]);
      for (let q = 0; q < 4; q++) w.band(JADE, 0.003, at([[-8, 18], [-40, 28], [-56, 52], [-54, 84]], q), at([[2, 26], [-14, 46], [-24, 66], [-52, 86]], q), 10, 3, [1]);
    }
    on('wheel', 'pivo').spot('#fff0a0', a, HUB[0] - 6, HUB[1] + 8, 9, 7, [1]);
    moods('giro', decal, face, Y / U, LINE);
  },
};
