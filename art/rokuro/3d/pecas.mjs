// Rokuro: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 470;
const GOLD = '#ffcc12', LIGHT = '#fff07c', AMBER = '#f3a206', NAVY = '#22204c', SHEEN = '#5a4fa0', RED = '#e62a38', SKIN = '#ffd8b6', LINE = '#201633';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.86, 0.06];

export default {
  size: 1.06,
  drape: true,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 165, shadeSteps: 3, glow: 0.24 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ...faces(HEAD),
    // Ombreiras, braço e mão giram juntos no ombro
    arm: { pivot: [0.3, 0.98, -0.07], role: 'arm', twin: true },
  },
  pieces: {
    rosto: piece('head', NAVY, 0.35, soft),
    elmo: piece('head', GOLD, 0.3),
    elmo_abas: piece('head', GOLD, 0.25, { ...pair, ...soft }),
    mascara: piece('head', GOLD, 0.2),
    chifre: piece('head', GOLD, 0.2, soft),
    dorso: piece('body', GOLD, 0.4),
    carapaca: piece('body', GOLD, 0.5, soft),
    tronco: piece('body', NAVY, 0.7, soft),
    peitoral: piece('body', GOLD, 0.35, soft),
    peitoral_lado: piece('body', GOLD, 0.35, { ...pair, ...soft }),
    ventre: piece('body', GOLD, 0.5, soft),
    corda: piece('body', RED, 0.35, { ...pair, ...soft }),
    laco: piece('body', RED, 0.3, { ...pair, ...soft }),
    no: piece('body', RED, 0.3, soft),
    pingentes: piece('body', RED, 0.3, { ...pair, ...soft }),
    pingentes_anel: piece('body', GOLD, 0.2, pair),
    saia_barra: piece('body', GOLD, 0.25, pair),
    saia: piece('body', NAVY, 0.25, { ...pair, ink: INK * 0.5 }),
    ombreiras: piece('arm', NAVY, 0.3),
    ombreiras_friso: piece('arm', GOLD, 0.25),
    bracos: piece('arm', NAVY, 0.45, soft),
    punhos: piece('arm', GOLD, 0.25),
    maos: piece('arm', SKIN, 0.35, soft),
    pernas: piece('body', NAVY, 0.6, { ...pair, ...soft }),
    tornozeleiras: piece('body', GOLD, 0.25, pair),
    botas: piece('body', GOLD, 0.45, { ...pair, ...soft }),
  },
  paint({ projector, brush, decal }) {
    const face = projector('rosto'), eyes = brush(U, 'gaze', 'paint', face);
    eyes.band('#fffdf6', 0.004, [[13, 462], [20, 449], [35, 442], [49, 447], [58, 462]], [[13, 466], [22, 474], [36, 484], [49, 492], [62, 498]], 12, 4);
    [['#0e6f9c', 0, 0, 15, 22], ['#17b9dc', 0, -1, 13, 20], ['#42ecff', 0, -7, 10, 12], ['#0b2a4c', 0, 3, 5.5, 12]]
      .forEach(([color, dx, dy, rx, ry], i) => eyes.spot(color, 0.0055 + i * 0.0013, 34 + dx, 463 + dy, rx, ry));
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.0115, side * 34 - 5, 470, 3.6, 4.4, [1]);
    const on = (part, piece, turn = 0) => brush(U, part, 'skin', projector(piece, turn));
    const SEAM = '#8a4a08', a = 0.004, b = 0.0055;
    // Chifre: sombra por baixo das pontas, luz na quilha e no alto
    for (const turn of [0, 180]) {
      const horn = on('head', 'chifre', turn);
      horn.band(AMBER, a, [[25, 482], [33, 545], [50, 592], [84, 622], [127, 645], [174, 661], [224, 670]], [[10, 474], [18, 550], [36, 608], [76, 652], [124, 678], [174, 690], [230, 674]], 16, 3);
      horn.band(LIGHT, a, [[124, 716], [150, 748], [150, 782], [118, 812]], [[166, 706], [186, 732], [178, 768], [118, 814]], 10, 3);
      if (!turn) horn.band(LIGHT, a, [[0, 652], [18, 662], [44, 680]], [[0, 588], [14, 634], [44, 681]], 6, 3);
    }
    const helm = on('head', 'elmo');
    helm.line(LIGHT, a, [[16, 468], [48, 491], [82, 508]], 6, 8);
    for (const [turn, sides] of [[90, [1]], [-90, [-1]]]) on('head', 'elmo', turn).band(LIGHT, a, [[-54, 520], [-40, 556], [-16, 576]], [[-30, 516], [-22, 546], [-16, 576]].map(([x, y]) => [x, y]), 6, 2, sides);
    const mask = on('head', 'mascara');
    mask.band(AMBER, a, [[0, 374], [38, 392], [66, 407]], [[0, 383], [38, 401], [66, 414]], 8, 1);
    mask.band(LIGHT, a, [[20, 400], [44, 407], [66, 417]], [[20, 405], [44, 412], [66, 421]], 8, 1);
    // Peitoral com quilha em V
    const chest = on('body', 'peitoral');
    chest.zigzag(LIGHT, a, [[0, 378], [22, 392], [46, 398]], [[0, 334], [12, 372], [46, 397]], 6, 3);
    chest.band(AMBER, a, [[2, 306], [30, 322], [60, 338], [84, 360]], [[2, 324], [28, 340], [58, 352], [84, 368]], 8, 2);
    chest.band(SEAM, b, [[76, 338], [82, 368], [74, 402]], [[79, 337], [85.5, 368], [77, 403]], 8, 1);
    // Torção da corda e dedos fechados
    const rope = on('body', 'corda');
    for (const x of [34, 66, 94]) rope.band('#a3142c', b, [[x, 281], [x + 10, 295], [x + 14, 309]], [[x + 3, 281], [x + 13, 295], [x + 17, 309]], 4, 1);
    const fist = on('arm', 'maos');
    fist.line(LINE, b, [[136, 222], [154, 222], [176, 226]], 3.5, 8, [1]);
    fist.band(LINE, b, [[176, 252], [184, 234], [180, 206]], [[179, 253], [187.5, 234], [183, 205]], 8, 1, [1]);
    // Gomos do ventre
    const belly = on('body', 'ventre');
    belly.band(AMBER, a, [[0, 78], [40, 86], [74, 108], [100, 144]], [[0, 94], [40, 104], [76, 126], [104, 160]], 10, 2);
    for (const y of [122, 164]) belly.line(SEAM, b, [[0, y], [40, y + 4], [76, y + 14], [104, y + 30]], 4, 10);
    // Costas: placa alta e as duas asas duras fechadas
    const back = on('body', 'dorso', 180);
    back.band(AMBER, a, [[0, 450], [50, 453], [100, 462], [140, 474]], [[0, 468], [50, 474], [100, 486], [140, 502]], 12, 2);
    back.band(LIGHT, a, [[-78, 522], [-60, 566], [-36, 588]], [[-44, 512], [-34, 552], [-36, 588]], 8, 3, [1]);
    back.line(SEAM, b, [[112, 472], [116, 508], [102, 552], [70, 588]], 4, 12);
    const shell = on('body', 'carapaca', 180);
    shell.band(AMBER, a, [[8, 96], [50, 124], [100, 186], [132, 250], [146, 318]], [[8, 174], [50, 190], [88, 220], [122, 268], [146, 320]], 14, 3);
    shell.band(LIGHT, a, [[-104, 372], [-92, 412], [-62, 432]], [[-68, 344], [-50, 392], [-62, 432]], 8, 3, [1]);
    shell.band(LIGHT, a, [[40, 432], [46, 392], [66, 344]], [[56, 434], [84, 412], [92, 366]], 8, 3, [1]);
    shell.band(LINE, b, [[-3.5, 90], [-3.5, 260], [-3.5, 440]], [[3.5, 90], [3.5, 260], [3.5, 440]], 14, 1, [1]);
    // Braço é parte espelhada: a pintura vai só no lado modelado ([1])
    // Ombreiras: dobra dourada na frente e brilho no laqueado
    const guard = on('arm', 'ombreiras'), outer = on('arm', 'ombreiras', 90);
    guard.band(SHEEN, a, [[150, 462], [166, 432]], [[168, 456], [186, 428]], 4, 1, [1]);
    for (const [y0, y1] of [[462, 422], [382, 358]]) for (const [x, w] of [[-14, 24], [18, 8]]) outer.band(SHEEN, a, [[x, y0], [x - 4, y1]], [[x + w, y0], [x + w - 2, y1]], 4, 1, [1]);
    const trims = on('arm', 'ombreiras_friso', 90);
    for (const y of [400, 344]) trims.band(LIGHT, a, [[-20, y - 6], [-20, y + 6]], [[16, y - 6], [18, y + 6]], 1, 3, [1]);
    // Braçadeiras, tornozeleiras e biqueiras
    const cuff = on('arm', 'punhos');
    cuff.band(LIGHT, a, [[176, 268], [174, 298]], [[196, 269], [194, 299]], 3, 2, [1]);
    const ankle = on('body', 'tornozeleiras');
    ankle.band(LIGHT, a, [[100, 82], [97, 108]], [[118, 82], [114, 108]], 3, 2);
    const boot = on('body', 'botas');
    boot.band(LIGHT, a, [[118, 34], [124, 52], [138, 62]], [[138, 36], [140, 52], [138, 62]], 6, 2);
    boot.band(AMBER, a, [[84, 4], [130, 4], [188, 4]], [[82, 16], [130, 15], [190, 16]], 8, 1);
    moods('rokuro', decal, face, 451 / U, LINE, '#8df4ff');
  },
};
