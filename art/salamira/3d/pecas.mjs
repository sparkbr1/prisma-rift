// Salamira: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 500;
const CORAL = '#fb5f55', CREAM = '#ffecc8', RED = '#cb2233', YEL = '#ffc91a', ORANGE = '#ff9020', GREEN = '#55b527', WINE = '#532238', BROWN = '#a5674a', LINE = '#201633';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 1.05, -0.05];
// A mesma linha central e as mesmas grossuras da cauda no modelo, no plano dela, que está girado 37 graus
const LEAN = 37, OFF = 46 * Math.sin((LEAN * Math.PI) / 180);
const TAIL = [[0, 252], [80, 224], [172, 212], [262, 236], [326, 304], [344, 390], [306, 456], [248, 468]], WIDE = [104, 114, 120, 114, 98, 80, 64, 50];
const edge = (from, to, k) => TAIL.slice(from, to).map(([x, y], i) => { const j = from + i, a = TAIL[Math.max(0, j - 1)], b = TAIL[Math.min(TAIL.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), r = (WIDE[j] / 2) * k; return [x + ((b[1] - a[1]) / l) * r, y - ((b[0] - a[0]) / l) * r]; });

export default {
  size: 1,
  drape: true,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 165, shadeSteps: 3, glow: 0.18 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ...faces(HEAD),
    // As duas mãos seguram o frasco: os braços se movem juntos
    arms: { pivot: [0, 0.86, 0], role: 'arm' },
    tail: { pivot: [0, 0.5, -0.12], role: 'tail' },
  },
  pieces: {
    cabeca: piece('head', CORAL, 0.26, soft),
    cilios: piece('gaze', LINE, 0.2, { ...pair, ...soft, layer: 'paint', ink: 0 }),
    gola: piece('body', CREAM, 0.6),
    capuz: piece('body', CREAM, 0.5, soft),
    broche: piece('body', YEL, 0.2, soft),
    broche_gema: piece('body', ORANGE, 0.2, { ...soft, ink: INK * 0.6 }),
    vestido: piece('body', RED, 0.6),
    vestido_barra: piece('body', YEL, 0.4),
    alca: piece('body', '#8f1a30', 0.25, { ink: INK * 0.7 }),
    avental: piece('body', CREAM, 0.15),
    cinto: piece('body', CREAM, 0.25),
    laco: piece('body', CREAM, 0.5, soft),
    bolsa: piece('body', RED, 0.3, soft),
    bolsa_friso: piece('body', YEL, 0.25, { ...soft, ink: INK * 0.8 }),
    bolsa_aba: piece('body', RED, 0.2, { ...soft, ink: INK * 0.6 }),
    bolsa_fecho: piece('body', YEL, 0.15, { ...soft, ink: INK * 0.8 }),
    bolsa_gema: piece('body', ORANGE, 0.15, { ...soft, ink: 0 }),
    bracos: piece('arms', CORAL, 0.6, soft),
    mangas: piece('arms', RED, 0.35, { ...pair, ...soft }),
    mangas_barra: piece('arms', YEL, 0.2, pair),
    pocao: piece('arms', ORANGE, 0.4),
    vidro: piece('arms', '#cdbfe8', 0.35),
    gargalo: piece('arms', YEL, 0.2),
    folhas: piece('arms', GREEN, 0.35, soft),
    cauda: piece('tail', CORAL, 0.55, soft),
    fogo: { part: 'tail', layer: 'paint', color: '#ff7d1a', ink: INK, error: 0.45, soft: true },
    fogo_miolo: { part: 'tail', layer: 'paint', color: '#ffdf38', ink: 0, error: 0.4, soft: true },
    pernas: piece('body', CORAL, 0.4, { ...pair, ...soft }),
    botas: piece('body', RED, 0.55, { ...pair, ...soft }),
    botas_cano: piece('body', YEL, 0.2, pair),
    botas_sola: piece('body', YEL, 0.35, pair),
  },
  paint({ projector, brush, decal, paint, disc }) {
    const a = 0.004, face = projector('cabeca'), skin = brush(U, 'head', 'skin', face), draw = brush(U, 'head', 'paint', face), eyes = brush(U, 'gaze', 'paint', face);
    // Focinho e bochechas claros, com um aro claro em volta de cada olho
    skin.band(CREAM, 0.0035, [[0, 528], [28, 529], [56, 533], [84, 540], [108, 549], [126, 560], [138, 572]], [[0, 634], [20, 632], [44, 622], [78, 616], [112, 616], [136, 602], [142, 576]], 20, 8);
    paint('head', 'skin', CREAM, face, 0.004, disc(84 / U, 666 / U, 60 / U, 62 / U), 22, 5);
    // Olhos âmbar
    eyes.band('#fffdf6', 0.0075, [[46, 660], [52, 630], [80, 606], [114, 620], [134, 660]], [[47, 664], [56, 690], [80, 703], [108, 699], [135, 664]], 14, 4);
    [['#4a2206', 0, 0, 31, 45], ['#a85c08', 0, 0, 28, 42], ['#ffbd1c', 0, -14, 24, 26], ['#32120a', 0, 1, 11.5, 22]]
      .forEach(([color, dx, dy, rx, ry], i) => eyes.spot(color, 0.0095 + i * 0.0013, 80 + dx, 654 + dy, rx, ry, undefined, 22));
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.0148, side * 80 - 3, 676, 9.5, 12, [1]);
    eyes.band(LINE, 0.016, [[44, 668], [54, 688], [74, 701], [100, 702], [122, 690], [139, 668]], [[42, 671], [52, 697], [74, 714], [104, 718], [132, 710], [151, 702]], 18, 3);
    // Narinas, bochechas e boca aberta
    draw.spot(LINE, 0.008, 17, 611, 4.5, 3.5);
    draw.spot('#ff8d80', 0.0075, 121, 592, 20, 12);
    draw.band('#8a1c33', 0.0078, [[0, 541], [16, 545], [30, 556], [42, 573], [51, 592]], [[0, 586], [14, 583], [28, 584], [40, 588], [51, 592]], 12, 4);
    draw.band('#ff8f8d', 0.0095, [[0, 543.5], [13, 546], [25, 554], [30, 562]], [[0, 567], [13, 566], [24, 563], [30, 562]], 8, 2);
    draw.band(LINE, 0.011, [[0, 583], [14, 580], [28, 581], [40, 585], [53, 593]], [[0, 588], [14, 585], [28, 586.5], [41, 591], [56, 598]], 12, 1);
    // Manchas da pele: testa, lados e nuca
    skin.spot(WINE, a, 0, 762, 43, 19, [1]);
    skin.spot(WINE, a, 0, 722, 17, 12, [1]);
    const turned = (part, piece, turn) => brush(U, part, 'skin', projector(piece, turn));
    const side = turned('head', 'cabeca', 90), nape = turned('head', 'cabeca', 180);
    for (const [x, y, rx, ry] of [[52, 748, 27, 19], [148, 690, 16, 23], [92, 630, 35, 38], [26, 690, 13, 16]]) side.spot(WINE, a, x, y, rx, ry);
    for (const [x, y, rx, ry] of [[0, 752, 50, 24], [74, 684, 15, 18]]) nape.spot(WINE, a, x, y, rx, ry, x ? undefined : [1]);
    skin.band('#ff9a8c', a, [[-88, 738], [-74, 752], [-56, 762]], [[-80, 736], [-66, 747], [-56, 762]], 6, 1, [1]);
    // Avental: bolso costurado e ramo de duas folhas
    const cloth = brush(U, 'body', 'skin', projector('avental'));
    cloth.band(BROWN, a, [[0, 218], [36, 220], [56, 236], [58, 262], [52, 294]], [[0, 222], [34, 224], [52, 238], [54, 262], [48, 294]], 16, 1);
    cloth.line(BROWN, a, [[0, 294], [26, 294], [51, 293]], 4, 6);
    cloth.band(GREEN, a, [[3, 248], [20, 250], [32, 260], [38, 277]], [[3, 248], [10, 264], [22, 274], [38, 277]], 8, 2);
    cloth.band(GREEN, a, [[0, 238], [3, 246], [6, 254]], [[-3, 238], [-1, 246], [2, 254]], 3, 1, [1]);
    // Poção: brilho no nível, bolhas e luz do vidro
    const potion = brush(U, 'arms', 'paint', projector('pocao')), glass = brush(U, 'arms', 'paint', projector('vidro'));
    potion.band('#ffd23c', a, [[-86, 404], [-62, 396], [-34, 404], [-4, 398], [26, 404]], [[-86, 408], [-60, 411], [-32, 412], [-4, 411], [26, 408]], 12, 2, [1]);
    for (const [x, y, r] of [[-34, 366, 11], [-8, 380, 6], [-56, 378, 5], [-16, 350, 5]]) potion.spot('#ffd84a', a, x, y, r, r, [1], 12);
    glass.spot('#ffffff', a, -58, 436, 14, 9, [1], 14);
    glass.spot('#ffffff', a, -4, 444, 7, 5, [1], 12);
    // Cauda: barriga clara por fora da curva e manchas, dos dois lados
    for (const [turn, s] of [[LEAN, 1], [LEAN + 180, -1]]) {
      const tail = turned('tail', 'cauda', turn), flip = (points) => points.map(([x, y]) => [(x + OFF) * s, y]);
      tail.band(CREAM, a, flip(edge(1, 6, 0.93)), flip(edge(1, 6, 0.42).map((p, i, all) => (i === all.length - 1 ? edge(5, 6, 0.9)[0] : p))), 18, 2, [1]);
      for (const [x, y, rx, ry] of [[238, 246, 27, 20], [326, 346, 13, 26], [140, 234, 24, 17]]) tail.spot(WINE, 0.005, (x + OFF) * s, y, rx, ry, [1]);
    }
    turned('tail', 'cauda', LEAN + 90).band(CREAM, 0.0045, [[OFF - 20, 172], [OFF - 30, 226], [OFF - 28, 290], [OFF - 18, 374]], [[OFF + 20, 172], [OFF + 30, 226], [OFF + 28, 290], [OFF + 18, 374]], 10, 3, [1]);
    // Pernas, braços e botas
    const legs = brush(U, 'body', 'skin', projector('pernas'));
    legs.spot(WINE, a, 98, 142, 12, 16);
    legs.spot(WINE, a, 80, 128, 6, 8);
    const boots = brush(U, 'body', 'skin', projector('botas'));
    boots.spot('#ee6a62', a, 98, 56, 15, 8);
    moods('salamira', decal, face, 654 / U, LINE);
  },
};
