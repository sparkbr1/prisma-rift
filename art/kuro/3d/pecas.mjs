// Kuro: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 430;
const FUR = '#3a2f47', SHEEN = '#5d4f75', RED = '#ec2530', DEEP = '#b3142a', GOLD = '#ffc31a', BLACK = '#262130', WHITE = '#fff6e6', CREAM = '#ffe3c2', PINK = '#ff9a94', LINE = '#1c1428';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.86, -0.02], RAD = Math.PI / 180;
// Linha do meio da faixa em volta da cabeça, igual à do modelo, em pontos igualmente espaçados: [x, y, z]
const loop = (rad) => {
  const c = Math.cos(rad), y = 512 + 37 * c * c + 14 * c + 8 * Math.sin(rad), k = Math.sqrt(1 - ((y - 488) / 129) ** 2);
  return [(145 * k + 10) * Math.sin(rad), y, -14 + (116 * k + 10) * c];
};
const WAVES = 19, STEPS = 720, path = [0];
const point = (i) => loop((i / STEPS) * 2 * Math.PI);
for (let i = 1; i <= STEPS; i++) { const [p, q] = [point(i - 1), point(i)]; path.push(path[i - 1] + Math.hypot(p[0] - q[0], p[2] - q[2])); }

export default {
  size: 1.02,
  drape: true,
  keepWhole: ['pelos'],
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 165, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
    // Luz do lampião: miolo, meio e a cor do papel na borda
    lamp: { color: '#ffffff', flat: true, core: ['#ffcb45', '#ff7a1c'] },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ear: { pivot: [0.21, 1.3, -0.04], role: 'ear', twin: true },
    ...faces(HEAD),
    arm: { pivot: [0.13, 0.76, 0], role: 'arm', twin: true },
    tail: { pivot: [0.06, 0.6, -0.12], role: 'tail' },
    // Lampião, gancho e pingente, pendurados na ponta da cauda
    pendant: { pivot: [0.68, 1.5, -0.71], role: 'pendant' },
  },
  pieces: {
    cabeca: piece('head', FUR, 0.3, soft),
    pelos: piece('head', FUR, 0.6, { ...pair, ...soft }),
    topete: piece('head', FUR, 0.3, soft),
    orelhas: piece('ear', FUR, 0.42, soft),
    faixa: piece('head', RED, 0.3),
    faixa_no: piece('head', RED, 0.45, soft),
    casaco: piece('body', RED, 0.5),
    gola: piece('body', BLACK, 0.35, { ink: INK * 0.6 }),
    gola_friso: piece('body', GOLD, 0.2, { ink: INK * 0.6 }),
    saia: piece('body', RED, 0.35, pair),
    saia_barra: piece('body', GOLD, 0.25, pair),
    saia_borda: piece('body', BLACK, 0.2, { ...pair, ink: INK * 0.6 }),
    cinto: piece('body', WHITE, 0.3),
    cinto_no: piece('body', WHITE, 0.35, soft),
    cinto_pontas: piece('body', WHITE, 0.4, soft),
    mangas: piece('arm', RED, 0.42),
    mangas_barra: piece('arm', GOLD, 0.2),
    patas: piece('arm', FUR, 0.45, soft),
    calcao: piece('body', BLACK, 0.45, pair),
    calcao_barra: piece('body', GOLD, 0.2, pair),
    canelas: piece('body', FUR, 0.4, { ...pair, ...soft }),
    meias: piece('body', WHITE, 0.45, { ...pair, ...soft }),
    sola: piece('body', GOLD, 0.35, pair),
    tiras: piece('body', BLACK, 0.5, { ...pair, ...soft, ink: INK * 0.7 }),
    tiras_friso: piece('body', GOLD, 0.25, { ...pair, ...soft, ink: INK * 0.7 }),
    cauda: piece('tail', FUR, 0.55, soft),
    lampiao: { part: 'pendant', layer: 'lamp', color: '#f02a22', ink: INK, error: 0.6 },
    lampiao_metal: piece('pendant', GOLD, 0.5, { layer: 'paint' }),
    pingente: { part: 'pendant', layer: 'paint', color: RED, ink: INK, error: 0.35, soft: true },
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face), draw = brush(U, 'head', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    // Olhos âmbar meio cerrados, com a pálpebra grossa e confiante
    eyes.band('#fffaf0', 0.006, [[33, 452], [42, 437], [62, 430], [84, 438], [104, 470]], [[33, 456], [48, 469], [66, 476], [86, 481], [106, 484]], 12, 4);
    [['#4a2206', 0, -1, 20, 24.5], ['#c77a08', 0, -1, 17.5, 22], ['#ffc021', 0, -8, 15, 15], ['#1c0f14', 0, 1, 6.5, 15]]
      .forEach(([color, dx, dy, rx, ry], i) => eyes.spot(color, 0.0085 + i * 0.0013, 58 + dx, 455 + dy, rx, ry));
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.014, side * 58 - 5, 465, 4.8, 5.5, [1]);
    eyes.band('#130d1c', 0.0155, [[22, 449], [40, 461], [62, 468], [86, 473], [112, 478]], [[20, 459], [40, 474], [62, 483], [88, 490], [119, 500]], 14, 3);
    eyes.band('#130d1c', 0.0155, [[100, 460], [108, 470], [112, 480]], [[104, 456], [114, 468], [119, 482]], 4, 1);
    // Focinho, boca aberta com as duas presas e marcas vermelhas
    draw.band('#120c1a', 0.008, [[0, 424], [6, 429], [12, 437]], [[0, 441], [7, 441], [12, 438]], 5, 2);
    draw.band('#120c1a', 0.007, [[0, 366], [16, 368], [32, 382], [46, 409]], [[0, 418], [14, 412], [28, 411], [46, 415]], 12, 4);
    draw.band('#8a1730', 0.0085, [[0, 371], [15, 373], [28, 385], [38, 406]], [[0, 411], [14, 406], [27, 405], [38, 407]], 12, 4);
    draw.band('#ff8f97', 0.0118, [[0, 372], [12, 374], [22, 382]], [[0, 395], [12, 393], [22, 383]], 7, 2);
    draw.zigzag('#fff8ec', 0.0145, [[23, 407], [28, 393], [34, 408]], [[23, 409], [28, 409], [34, 410]], 2, 1);
    draw.band('#ff2b36', 0.0045, [[72, 414], [92, 417], [115, 410]], [[72, 416], [94, 430], [117, 413]], 8, 2);
    draw.band('#ff2b36', 0.0045, [[68, 391], [86, 397], [106, 393]], [[68, 393], [86, 409], [108, 396]], 8, 2);
    // Brilho do topete
    const curl = on('head', 'topete', 40);
    curl.band(SHEEN, a, [[-34, 628], [-46, 652], [-36, 674]], [[-26, 632], [-36, 652], [-32, 672]], 6, 1, [1]);
    // Orelha é parte espelhada: a pintura vai só no lado modelado ([1])
    const ear = on('ear', 'orelhas', 46), E = 92 * Math.cos(46 * RAD) + 16 * Math.sin(46 * RAD), at = (list) => list.map(([x, y]) => [E + x, y]);
    ear.band(LINE, a, at([[-34, 566], [-20, 618], [14, 678]]), at([[42, 566], [38, 616], [18, 679]]), 10, 4, [1]);
    ear.band(CREAM, 0.0055, at([[-28, 566], [-14, 618], [14, 669]]), at([[36, 566], [32, 616], [17, 670]]), 10, 4, [1]);
    ear.zigzag('#e8a68c', 0.007, at([[-14, 584], [-4, 606], [2, 594], [10, 618], [14, 594], [24, 600]]), at([[-10, 584], [-4, 614], [3, 601], [10, 627], [17, 600], [28, 603]]), 10, 1, [1]);
    // Ondas da faixa: escamas concêntricas em volta da cabeça, menos no nó
    for (let w = 0; w < WAVES; w++) {
      const i = path.findIndex((d) => d >= (path[STEPS] * w) / WAVES), [p, q, m] = [point(i - 4), point(i + 4), point(i)];
      const run = Math.hypot(q[0] - p[0], q[2] - p[2]), turn = Math.atan2(p[2] - q[2], q[0] - p[0]), slope = (q[1] - p[1]) / run;
      if (Math.hypot(m[0] - 136, m[2] - 32) < 40) continue;
      const wave = on('head', 'faixa', turn / RAD), x0 = m[0] * Math.cos(turn) - m[2] * Math.sin(turn), y0 = m[1] - 13;
      const arc = (r, k) => [0, 30, 60, 90, 120, 150, 180].map((g) => { const x = r * Math.cos(g * RAD); return [x0 + x, y0 + k * Math.sin(g * RAD) + slope * x]; });
      wave.band(WHITE, a, arc(22, 28), arc(16.5, 21.5), 6, 1, [1]);
      wave.band(WHITE, a, arc(11, 14.5), arc(5.5, 8), 4, 1, [1]);
    }
    // Peito escuro no decote e dobras do casaco
    const coat = on('body', 'casaco');
    coat.band(BLACK, a, [[-51, 346], [-28, 314], [0, 286], [28, 314], [51, 346]], [[-42, 366], [-22, 366], [0, 366], [22, 366], [42, 366]], 8, 3, [1]);
    // Chamas das abas: uma língua grande e uma pequena por motivo
    for (const deg of [31, 68, 106, 146]) {
      const flame = on('body', 'saia', deg), s = deg > 90 ? -1 : 1;
      const tongue = (x, k, h) => flame.band(GOLD, a, [[x - 17 * k * s, 154], [x - 21 * k * s, 168], [x - 12 * k * s, 154 + h * 0.5], [x - 13 * k * s, 154 + h * 0.78], [x - 2 * k * s, 154 + h]], [[x + 17 * k * s, 154], [x + 13 * k * s, 166], [x + 7 * k * s, 154 + h * 0.4], [x + 5 * k * s, 154 + h * 0.7], [x - 2 * k * s, 154 + h]], 10, 2);
      tongue(-9 * s, 1, 56);
      tongue(18 * s, 0.75, 32);
    }
    // Almofadas das patas, na ponta de cada dedo
    const paw = on('arm', 'patas');
    for (const [x, y] of [[182, 215], [170, 190], [146, 183]]) paw.spot(PINK, a, x, y, 8.5, 9.5, [1], 14);
    on('arm', 'patas', 90).line(LINE, a, [[-10, 180], [-9, 192], [-7, 204]].map(([x, y]) => [x, y]), 3, 3, [1]);
    // Dobras das meias
    const sock = on('body', 'meias');
    for (const y of [59]) sock.line('#cdb7a6', a, [[34, y], [60, y - 3], [86, y]], 3.5, 8);
    // Cauda: brilho na curva de cima, dos dois lados
    for (const [turn, s] of [[45, 1], [225, -1]]) {
      const tail = on('tail', 'cauda', turn), off = 12 * Math.SQRT1_2;
      tail.band(SHEEN, a, [[252, 642], [266, 682], [306, 719], [352, 734]].map(([x, y]) => [(x + off) * s, y]), [[259, 640], [273, 677], [309, 711], [352, 725]].map(([x, y]) => [(x + off) * s, y]), 12, 1, [1]);
    }
    // Lampião: só as nervuras são pintadas, em quatro lados. A luz do meio vem da camada `lamp`, sempre de frente para a câmera
    const D = 414;
    for (const turn of [0, 90, 180, 270]) {
      const paper = on('pendant', 'lampiao', turn, 'paint'), r = turn * RAD, z = -12 - D * Math.SQRT1_2, x = D * Math.SQRT1_2 * Math.cos(r) - z * Math.sin(r);
      for (const [y, half] of [[573, 57], [546, 69], [518, 74], [488, 74], [460, 69], [433, 57]]) paper.line('#a3122a', 0.004, [[x - half, y], [x, y], [x + half, y]], 5, 5, [1]);
    }
    // A chama amarela do pingente nos dois lados
    const off = 12 * Math.SQRT1_2, X = D + off;
    for (const [turn, s] of [[45, 1], [225, -1]]) on('pendant', 'pingente', turn, 'paint').band('#ffd02e', a, [[X - 13, 300], [X - 23, 314], [X - 14, 333], [X - 7, 348]].map(([x, y]) => [x * s, y]), [[X + 4, 287], [X + 7, 304], [X - 2, 323], [X - 7, 348]].map(([x, y]) => [x * s, y]), 10, 2, [1]);
    moods('kuro', decal, face, 456 / U, '#130d1c', '#ffc93c');
  },
};
