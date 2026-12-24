// Noctis: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095;
const NIGHT = '#2b1b66', EDGE = '#3d2f96', IVORY = '#fff6dc', AMBER = '#ffb018', GOLD = '#ffc014', BRONZE = '#dd8608', ORANGE = '#dd760c', LINE = '#201633';
const gem = (x, y, z) => (y > 0.35 ? '#9cf0ff' : x > 0.35 ? '#1684ee' : y < -0.35 ? '#0f6ae0' : '#25ccff');
const metal = (x, y) => (y < -0.45 ? BRONZE : GOLD);
// Lapidação da lente: um tom por fatia
const lens = (x, y, z) => ['#25ccff', '#b4f3ff', '#1a8ff2', '#25ccff', '#0f6ae0', '#5fdcff'][Math.floor((Math.atan2(y - 0.42, x - z * 0.6 - 0.45) / Math.PI + 1) * 2.99)];
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.9, 0];

export default {
  size: 0.94,
  drape: true,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 165, shadeSteps: 3, glow: 0.16 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ...faces(HEAD),
    wing: { pivot: [0.12, 0.76, -0.05], role: 'wing', twin: true },
    // As duas mãos e a luneta andam juntas
    scope: { pivot: [0, 0.66, 0.15], role: 'arm' },
  },
  pieces: {
    cranio: piece('head', AMBER, 0.28, soft),
    disco: piece('head', IVORY, 0.3, soft),
    bico: piece('head', GOLD, 0.15, { facets: metal }),
    sobrancelhas: piece('head', NIGHT, 0.35, { ...pair, ...soft }),
    penas_claras: piece('head', IVORY, 0.4, { ...pair, ...soft }),
    penas_rosto: piece('head', AMBER, 0.4, { ...pair, ...soft }),
    monoculo: piece('head', GOLD, 0.3, soft),
    corrente: piece('head', GOLD, 0.5, { ...soft, ink: INK * 0.7 }),
    manto: piece('body', NIGHT, 0.3),
    manto_barra: piece('body', GOLD, 0.25),
    broche: piece('body', GOLD, 0.15),
    broche_gema: { part: 'body', layer: 'paint', facets: gem, ink: INK * 0.6, error: 0.15 },
    capa: piece('wing', NIGHT, 0.3),
    capa_barra: piece('wing', GOLD, 0.25),
    capa_borda: piece('wing', GOLD, 0.25),
    capa_fenda: piece('wing', GOLD, 0.25),
    capa_forro: piece('wing', '#d2660c', 0.5, { ink: 0 }),
    tunica: piece('body', NIGHT, 0.5),
    tunica_barra: piece('body', GOLD, 0.4),
    faixa: piece('body', GOLD, 0.25),
    barriga: piece('body', IVORY, 0.8, soft),
    mao_direita: piece('scope', IVORY, 0.4, { ...soft }),
    mao_esquerda: piece('scope', IVORY, 0.4, { ...soft }),
    luneta_haste: piece('scope', AMBER, 0.2),
    luneta_ouro: piece('scope', GOLD, 0.2),
    luneta_tubo: piece('scope', NIGHT, 0.2),
    luneta_lente: { part: 'scope', layer: 'paint', facets: lens, ink: INK * 0.6, error: 0.1 },
    pes: piece('body', GOLD, 0.45, { ...pair, ...soft }),
    garras: piece('body', EDGE, 0.4, { ...pair, ...soft }),
  },
  paint({ projector, brush, decal }) {
    const face = projector('disco'), eyes = brush(500, 'gaze', 'paint', face);
    // Traço de largura constante ao longo de uma curva
    const stroke = (b, color, lift, pts, w, nu, sides) => {
      const side = (s) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]); return [p[0] - ((c[1] - a[1]) / l) * w * s, p[1] + ((c[0] - a[0]) / l) * w * s]; });
      b.band(color, lift, side(0.5), side(-0.5), nu, 1, sides);
    };
    const star = (b, color, lift, x, y, w, h, sides) => { const q = [w * 0.2, h * 0.17], half = (s) => [[x - w, y], [x - q[0], y + s * q[1]], [x, y + s * h], [x + q[0], y + s * q[1]], [x + w, y]]; b.zigzag(color, lift, half(1), half(-1), 8, 2, sides); };
    // Olhos âmbar
    [['#fffdf6', 3, 0, 37, 38], ['#7c2a05', 0, 0, 28, 36], ['#c65a08', 0, -3, 25, 31], ['#f79a12', 0, -13, 21, 20], ['#ffd23a', 0, -21, 14, 10], ['#3c1206', 0, 4, 11, 17]]
      .forEach(([color, dx, dy, rx, ry], i) => eyes.spot(color, 0.004 + i * 0.0014, 63 + dx, 560 + dy, rx, ry));
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.0136, side * 63 - 6, 577, 8.5, 9, [1]);
    eyes.band(LINE, 0.0145, [[25, 566], [35, 586], [55, 598], [77, 596], [95, 582], [104, 564]], [[22, 564], [31, 594], [53, 609], [79, 608], [101, 595], [111, 572]], 16, 2);
    eyes.band(LINE, 0.0145, [[93, 585], [105, 588], [119, 598]], [[91, 598], [105, 601], [120, 600]], 4, 1);
    stroke(eyes, LINE, 0.0035, [[26, 543], [40, 525], [62, 520], [84, 526], [98, 545]], 4, 10);
    // Penas do alto da cabeça
    const crown = projector('cranio'), top = brush(500, 'head', 'skin', crown);
    top.band('#ffd75a', 0.005, [[0, 733], [30, 729], [58, 716]], [[0, 712], [26, 708], [50, 698]], 10, 2);
    stroke(top, '#d2700a', 0.006, [[-62, 716], [-34, 706], [-8, 680], [4, 640]], 5, 10, [1]);
    const back = brush(500, 'head', 'skin', projector('cranio', 180));
    back.band('#ffd75a', 0.005, [[0, 730], [30, 726], [60, 712]], [[0, 700], [28, 706], [52, 698]], 10, 2);
    const seam = '#c96a08';
    stroke(back, seam, 0.006, [[0, 738], [44, 722], [78, 680], [90, 626], [80, 580]], 4, 12);
    stroke(back, seam, 0.006, [[88, 612], [60, 582], [30, 564], [0, 552]], 4, 10);
    const side = brush(500, 'head', 'skin', projector('cranio', 90));
    stroke(side, seam, 0.006, [[-4, 692], [44, 690], [92, 664], [126, 622]], 4, 10, [1]);
    stroke(brush(500, 'head', 'skin', projector('cranio', -90)), seam, 0.006, [[4, 692], [-44, 690], [-92, 664], [-126, 622]], 4, 10, [1]);
    // Manto e capa: estrelas de quatro pontas e constelações
    star(brush(500, 'body', 'skin', projector('manto')), GOLD, 0.006, 124, 410, 18, 21);
    const net = (turn, sides, nodes, links, stars) => {
      const b = brush(500, 'wing', 'skin', projector('capa', turn));
      for (const pts of links) stroke(b, GOLD, 0.006, pts, 4.5, 8, sides);
      for (const [x, y] of nodes) b.spot(GOLD, 0.0075, x, y, 7.5, 7.5, sides, 10);
      for (const [x, y, w, h] of stars) star(b, '#ffd23a', 0.0075, x, y, w, h, sides);
    };
    net(0, [1], [[156, 270], [188, 260], [206, 216], [188, 180]], [[[156, 270], [172, 272], [188, 260]], [[188, 260], [202, 240], [206, 216]], [[206, 216], [202, 196], [188, 180]], [[188, 180], [166, 176], [146, 188]], [[188, 260], [182, 290], [170, 318]]], [[174, 222, 21, 29]]);
    // De lado: a frente fica à esquerda
    net(90, [1], [[52, 308], [88, 322], [108, 246], [134, 256], [134, 186]], [[[-4, 268], [22, 290], [52, 308]], [[52, 308], [70, 318], [88, 322]], [[88, 322], [118, 294], [134, 256]], [[134, 256], [122, 250], [108, 246]], [[52, 308], [84, 282], [108, 246]], [[108, 246], [124, 218], [134, 186]], [[134, 186], [70, 160], [4, 178]], [[134, 186], [160, 172], [184, 160]]], [[56, 218, 32, 38]]);
    net(180, [-1], [[40, 278], [115, 240], [190, 228], [178, 170], [84, 134], [62, 187]],
      [[[34, 320], [40, 278]], [[40, 278], [76, 250], [115, 240]], [[115, 240], [154, 242], [190, 228]], [[190, 228], [182, 200], [178, 170]], [[178, 170], [134, 146], [84, 134]], [[84, 134], [70, 160], [62, 187]], [[62, 187], [50, 232], [40, 278]]],
      [[112, 292, 26, 32], [118, 190, 28, 38]]);
    // Túnica aberta e faixa laranja com estrela
    const robe = brush(500, 'body', 'skin', projector('tunica'));
    robe.band(GOLD, 0.006, [[56, 290], [66, 200], [74, 112]], [[72, 290], [84, 200], [94, 112]], 8, 1);
    const sash = brush(500, 'body', 'skin', projector('faixa'));
    sash.zigzag(ORANGE, 0.005, [[8, 292], [20, 240], [30, 180], [36, 146]], [[0, 292], [0, 240], [0, 180], [0, 122]], 8, 1);
    star(sash, '#ffd95a', 0.0075, 0, 190, 25, 44, [1]);
    // Penas das mãos e luz das sobrancelhas
    const quill = (name, lines) => { const b = brush(500, 'scope', 'skin', projector(name)); for (const pts of lines) stroke(b, '#d3a067', 0.006, pts, 4, 8, [1]); };
    quill('mao_direita', [[[-130, 300], [-88, 306], [-40, 300]], [[-126, 278], [-92, 279], [-56, 272]]]);
    quill('mao_esquerda', [[[190, 318], [154, 328], [118, 324]], [[186, 292], [150, 299], [114, 294]]]);
    brush(500, 'head', 'skin', projector('sobrancelhas')).band('#4637a6', 0.005, [[14, 602], [38, 636], [74, 662], [104, 686], [122, 714]], [[19, 598], [44, 628], [80, 652], [110, 678], [127, 710]], 14, 1);
    // Luneta: estrela no corpo
    const tube = brush(500, 'scope', 'skin', projector('luneta_tubo'));
    star(tube, GOLD, 0.006, 176, 408, 19, 21, [1]);
    moods('noctis', decal, face, 560 / 500, LINE);
  },
};
