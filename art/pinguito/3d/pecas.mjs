// Pinguito: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 440;
const NAVY = '#33315a', CYAN = '#12b8ff', SHEEN = '#62e8ff', DEEP = '#0a7ff0', GOLD = '#ffc31a', AMBER = '#f09a12', WHITE = '#fffaf0', BLUE = '#1c45ee', STEEL = '#cdd8ea', LINE = '#141040';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const gems = { from: 'pedras', ink: INK * 0.7 };
const HEAD = [0, 0.88, -0.03];

export default {
  size: 1.02,
  drape: true,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 165, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ...faces(HEAD),
    // Nadadeiras diferentes: a direita traz a pulseira e o pingente de gelo
    armR: { pivot: [-0.24, 0.76, -0.03], role: 'arm' },
    armL: { pivot: [0.24, 0.76, -0.03], role: 'arm' },
    tail: { pivot: [0, 0.45, -0.18], role: 'tail' },
  },
  pieces: {
    cabeca: piece('head', NAVY, 0.32, soft),
    bico: piece('head', GOLD, 0.25, soft),
    crista: piece('head', CYAN, 0.55, soft),
    tiara: piece('head', GOLD, 0.3),
    aros: piece('head', GOLD, 0.25, pair),
    losango: piece('head', GOLD, 0.2),
    pedras_rosto: piece('head', SHEEN, 0.15, { ...gems, only: (x, y) => y > 1 }),
    corpo: piece('body', WHITE, 0.45, soft),
    casaco: piece('body', BLUE, 0.4, pair),
    casaco_friso: piece('body', GOLD, 0.25, pair),
    colete_friso: piece('body', GOLD, 0.2),
    botoes: piece('body', GOLD, 0.25, { ...soft, ink: INK * 0.8 }),
    gola: piece('body', WHITE, 0.4, soft),
    broche: piece('body', GOLD, 0.2),
    capa: piece('body', BLUE, 0.45),
    capa_barra: piece('body', GOLD, 0.3),
    cauda: piece('tail', NAVY, 0.4, soft),
    nadadeira_e: piece('armL', NAVY, 0.4, soft),
    nadadeira_d: piece('armR', NAVY, 0.4, soft),
    pulseira: piece('armR', GOLD, 0.25),
    // Pingente de gelo de brinquedo: maciço e de ponta redonda. Fica no mesmo arquivo das outras pedras
    gelo: piece('armR', SHEEN, 0.3, { from: 'pedras', only: (x, y) => y < 1 && x < -0.35 }),
    pernas: piece('body', NAVY, 0.4, { ...pair, ...soft }),
    botas: piece('body', BLUE, 0.45, { ...pair, ...soft }),
    botas_cano: piece('body', GOLD, 0.35, { ...pair, ...soft }),
    pedras_corpo: piece('body', SHEEN, 0.15, { ...gems, only: (x, y) => y < 1 && x > -0.35 }),
    sola: piece('body', GOLD, 0.35, pair),
    patins: piece('body', STEEL, 0.4, { ...pair, ...soft }),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face), draw = brush(U, 'head', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    // Máscara branca em coração, com o bico no encontro dos dois lados
    draw.band(WHITE, 0.0055, [[0, 402], [38, 400], [80, 404], [112, 422], [127, 452]], [[0, 474], [16, 492], [30, 532], [64, 556], [100, 540], [120, 502], [127, 456]].filter((_, i) => i !== 6), 22, 8);
    // Olhos âmbar grandes, com cílios
    const X = 62, Y = 487;
    eyes.spot(LINE, 0.008, X, Y, 26, 36);
    eyes.spot('#a85a08', 0.0093, X, Y - 1, 22.5, 32.5);
    eyes.spot('#ffb01c', 0.0106, X, Y - 11, 17.5, 20.5);
    eyes.spot('#4a2206', 0.0119, X, Y + 3, 11.5, 20);
    for (const side of [1, -1]) { eyes.spot('#ffffff', 0.014, side * X - 6, Y + 14, 7.5, 9, [1]); eyes.spot('#ffffff', 0.014, side * X + 7, Y - 13, 3.6, 4.4, [1], 10); }
    eyes.band('#130d1c', 0.0132, [[34, 498], [42, 514], [60, 521], [80, 513], [92, 497]], [[31, 503], [41, 522], [61, 530], [84, 521], [98, 505]], 14, 2);
    eyes.band('#130d1c', 0.0132, [[82, 510], [96, 508], [108, 516]], [[84, 519], [98, 518], [109, 518]], 5, 1);
    eyes.band('#130d1c', 0.0132, [[88, 499], [100, 496], [112, 501]], [[90, 508], [102, 504], [113, 503]], 5, 1);
    draw.spot('#ffa3a8', 0.008, 99, 440, 18, 10);
    // Boca aberta sob o bico
    draw.band('#120c1a', 0.008, [[0, 397], [14, 400], [26, 414], [36, 443]], [[0, 452], [12, 452], [24, 452], [37, 447]], 12, 4);
    draw.band('#b3202f', 0.0095, [[0, 402], [12, 404], [22, 416], [30, 442]], [[0, 450], [10, 450], [20, 449], [31, 445]], 12, 4);
    draw.band('#ff8f97', 0.011, [[0, 402], [11, 404], [20, 414]], [[0, 421], [11, 419], [20, 415]], 7, 2);
    // Crista: brilhos e riscos que separam as mechas
    const crest = on('head', 'crista');
    crest.band(SHEEN, a, [[56, 646], [88, 682], [78, 718], [44, 746]], [[48, 660], [68, 686], [60, 716], [36, 744]], 10, 2, [1]);
    crest.band(SHEEN, a, [[-54, 646], [-88, 664], [-118, 674], [-134, 696]], [[-60, 658], [-92, 676], [-116, 686], [-133, 700]], 10, 2, [1]);
    crest.band(SHEEN, a, [[-120, 604], [-152, 612], [-176, 630]], [[-122, 612], [-150, 620], [-174, 634]], 8, 1, [1]);
    crest.band(DEEP, a, [[-32, 620], [-8, 640], [4, 668]], [[-32, 616], [-3, 635], [7, 669]], 8, 1, [1]);
    crest.band(DEEP, a, [[-66, 604], [-98, 618], [-128, 622]], [[-66, 600], [-98, 613], [-128, 620]], 8, 1, [1]);
    // De lado: x cresce para trás no lado esquerdo dele, e para a frente no direito
    for (const [turn, s] of [[90, 1], [270, -1]]) {
      const side = on('head', 'crista', turn), at = (list) => list.map(([x, y]) => [x * s, y]);
      if (s > 0) side.band(SHEEN, a, at([[20, 660], [44, 706], [78, 742]]), at([[34, 656], [58, 700], [84, 738]]), 8, 1, [1]);
    }
    // Atrás: um brilho fino em S em cada mecha e o risco fundo que as separa, saindo do V da nuca
    const back = on('head', 'crista', 180);
    const curl = (color, points, width) => {
      const edge = (side) => points.map(([x, y], i) => [x + side * width * Math.sin((Math.PI * (i + 0.15)) / (points.length - 0.7)), y]);
      back.band(color, a, edge(-1), edge(1), 14, 1, [1]);
    };
    curl(SHEEN, [[-36, 552], [-78, 600], [-92, 660], [-66, 724]], 5);
    curl(SHEEN, [[24, 560], [38, 610], [76, 654], [120, 678]], 4);
    curl(SHEEN, [[60, 522], [110, 560], [156, 594], [186, 622]], 4);
    curl(SHEEN, [[-66, 518], [-108, 556], [-138, 594]], 4);
    curl(DEEP, [[2, 486], [-4, 540], [-14, 604], [10, 660]], 3.5);
    curl(DEEP, [[4, 486], [40, 528], [70, 574], [98, 616]], 3.5);
    curl(DEEP, [[-4, 486], [-34, 524], [-76, 566], [-110, 612]], 3.5);
    // Dobras da capa nas costas
    const cape = on('body', 'capa', 180);
    for (const [x, y] of [[34, 226], [88, 214]]) cape.band('#1230b8', a, [[x * 0.62 - 2, 340], [x * 0.85 - 5, 280], [x - 7, y]], [[x * 0.62 + 1, 340], [x * 0.85 + 3, 280], [x + 5, y]], 8, 1);
    // Pingente de gelo: um reflexo branco comprido
    const ice = on('armR', 'gelo'), at = (k, d) => [-188 - 0.4 * k + d * 0.75, 234 - 0.453 * k - d * 0.66];
    ice.band('#eafdff', a, [at(34, -10), at(80, -12), at(130, -9), at(166, -4)], [at(34, -4), at(80, -3), at(130, -3), at(166, -3)], 10, 1, [1]);
    moods('pinguito', decal, face, Y / U, '#130d1c');
  },
};
