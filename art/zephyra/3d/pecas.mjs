// Zephyra: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
import { stroke } from '../../rostos/3d/mechas.mjs';
const INK = 0.0095;
const SKIN = '#ffdcb8', HAIR = '#0b9f68', GREEN = '#0a8f5c', MINT = '#b4f7d9', GOLD = '#fdc41c', CREAM = '#f8f4de', LINE = '#14182a';
const prism = (x, y, z) => (z > 0.97 ? '#fff6b8' : y > 0 ? (x < 0 ? '#ffee7a' : '#ffd634') : x < 0 ? '#fbb912' : '#e99a08');
const body = (layer, color, error, more) => ({ part: 'body', layer, color, ink: INK, error, ...more });
const head = (layer, color, error, more) => ({ ...body(layer, color, error, more), part: 'head' });
const pair = { pair: true };

export default {
  size: 1.1,
  ink: LINE,
  layers: {
    skin: { color: SKIN, shade: 175, shadeSteps: 3, glow: 0.12 },
    green: { color: HAIR, shade: 125, shadeSteps: 4, glow: 0.14 },
    mint: { color: MINT, shade: 170, shadeSteps: 3, glow: 0.18 },
    gold: { color: GOLD, shade: 110, shadeSteps: 4, glow: 0.14 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: [0, 0.81, 0], role: 'head' },
    ...faces([0, 0.81, 0]),
    plume_e: { pivot: [-0.13, 1.37, -0.04], role: 'ear' },
    plume_d: { pivot: [0.07, 1.37, -0.03], role: 'ear' },
    wing: { pivot: [0.15, 0.62, -0.13], role: 'wing', twin: true },
  },
  pieces: {
    cabeca: head('skin', SKIN, 0.35),
    orelhas: head('skin', SKIN, 0.35, pair),
    cabelo: head('green', HAIR, 0.6),
    franja: head('green', HAIR, 0.4),
    cabelo_onda: head('green', HAIR, 0.45, pair),
    cabelo_mecha: head('green', HAIR, 0.45, pair),
    cabelo_lado: head('green', HAIR, 0.5, pair),
    cabelo_tras: head('green', HAIR, 0.6, { ink: 0 }),
    presilhas_e: head('gold', GOLD, 0.35),
    presilhas_d: head('gold', GOLD, 0.35),
    pluma_e: { ...body('mint', MINT, 0.35), part: 'plume_e' },
    pluma_d: { ...body('mint', MINT, 0.35), part: 'plume_d' },
    gola: body('mint', MINT, 0.4),
    lenco_ponta: body('mint', MINT, 0.4),
    tronco: body('green', GREEN, 0.6),
    mangas: body('green', GREEN, 0.5, pair),
    mangas_friso: body('gold', GOLD, 0.4, pair),
    bracos: body('skin', SKIN, 0.45, pair),
    pulseiras: body('green', '#4c9a34', 0.4, pair),
    saia: body('green', GREEN, 0.4, { ink: 0 }),
    anagua: body('mint', '#9cf0cf', 0.4),
    petala_frente_friso: body('gold', GOLD, 0.25),
    petala_costas_friso: body('gold', GOLD, 0.25),
    petala_frente: body('green', GREEN, 0.25, { ink: 0 }),
    petala_costas: body('green', GREEN, 0.25, { ink: 0 }),
    petala_lado_friso: body('gold', GOLD, 0.25, pair),
    petala_tras_friso: body('gold', GOLD, 0.25, pair),
    petala_lado: body('green', GREEN, 0.25, { ink: 0, pair: true }),
    petala_tras: body('green', GREEN, 0.25, { ink: 0, pair: true }),
    cinto: body('gold', GOLD, 0.3),
    suspensorio: body('gold', GOLD, 0.25, { ink: 0, pair: true }),
    prisma: { part: 'body', layer: 'paint', facets: prism, ink: INK, error: 0.05 },
    pernas: body('skin', SKIN, 0.5, pair),
    botas: body('green', GREEN, 0.45, pair),
    botas_cano: body('mint', CREAM, 0.45, pair),
    botas_biqueira: body('gold', GOLD, 0.35, { ink: INK * 0.7, pair: true }),
    botas_sola: body('gold', GOLD, 0.35, pair),
    asa_alta: { ...body('mint', MINT, 0.3), part: 'wing' },
    asa_media: { ...body('mint', MINT, 0.3), part: 'wing' },
    asa_baixa: { ...body('mint', MINT, 0.3), part: 'wing' },
    asa_base: { ...body('green', GREEN, 0.4), part: 'wing', ink: 0 },
  },
  keepWhole: [],
  paint({ projector, brush, decal }) {
    const face = projector('cabeca'), { band, spot, line } = brush(480, 'head', 'paint', face), eyes = brush(480, 'gaze', 'paint', face);
    [['#fffef6', 4, 1, 35, 37], ['#04512f', 0, 0, 23, 33], ['#0a8a52', 0, -1, 20.5, 30], ['#1fbd76', 0, -10, 18, 20], ['#74eda9', 0, -18, 12, 10], ['#043021', 0, 5, 8, 14]]
      .forEach(([color, dx, dy, rx, ry], i) => eyes.spot(color, 0.004 + i * 0.0014, 55 + dx, 474 + dy, rx, ry));
    for (const side of [1, -1]) {
      eyes.spot('#ffffff', 0.0128, side * 55 - 3, 491, 6.5, 9, [1]);
      eyes.spot('#ffffff', 0.0128, side * 55 + 7, 456, 2.8, 3.6, [1]);
    }
    eyes.band(LINE, 0.0136, [[20, 490], [34, 507], [55, 513], [80, 506], [104, 484]], [[18, 493], [32, 517], [56, 526], [88, 519], [114, 499]], 12, 2);
    line('#0b7a50', 0.004, [[36, 540], [52, 545], [70, 541]], 7, 5);
    line('#8a3b28', 0.004, [[0, 422], [10, 424], [20, 432]], 4, 6);
    spot('#f3ab84', 0.004, 0, 452, 6, 3.5);
    band('#4fd9a0', 0.004, [[68, 446], [86, 444], [104, 446]], [[68, 446], [82, 432], [92, 430]], 4, 1);
    // Brilhos do cabelo
    const shine = brush(480, 'head', 'green', projector(['cabelo', 'franja', 'cabelo_onda']));
    shine.band('#3fe3a4', 0.004, [[-26, 588], [0, 582], [26, 588]], [[-22, 602], [0, 600], [22, 602]], 5, 1, [1]);
    shine.band('#3fe3a4', 0.004, [[66, 602], [90, 590], [108, 570]], [[68, 616], [100, 602], [118, 574]], 5, 1);
    const back = brush(480, 'head', 'green', projector('cabelo', 180));
    back.band('#3fe3a4', 0.004, [[-80, 562], [-40, 574], [6, 566]], [[-66, 592], [-34, 600], [4, 590]], 6, 1, [1]);
    for (const turn of [0, 180]) {
      const flip = turn ? -1 : 1, on = (part, piece) => brush(480, part, 'mint', projector(piece, turn));
      // Raiz verde das plumas
      on('plume_e', 'pluma_e').band('#74e3b2', 0.004, [[-92, 676], [-124, 716], [-128, 764]].map(([x, y]) => [x * flip, y]), [[-70, 676], [-88, 706], [-112, 764]].map(([x, y]) => [x * flip, y]), 5, 1, [1]);
      on('plume_d', 'pluma_d').band('#74e3b2', 0.004, [[52, 676], [84, 700], [130, 728]].map(([x, y]) => [x * flip, y]), [[46, 682], [78, 724], [126, 740]].map(([x, y]) => [x * flip, y]), 5, 1, [1]);
    }
    back.line('#077048', 0.004, [[-70, 520], [-52, 470], [-22, 432]], 5, 5);
    // Olhos felizes e tontos
    // Mechas da nuca, que descem da coroa, com brilho largo no alto
    const locks = brush(480, 'head', 'green', projector(['cabelo', 'cabelo_tras', 'cabelo_onda', 'cabelo_lado'], 180));
    for (const p of [[[-26, 634], [-58, 566], [-70, 490], [-52, 424]], [[-74, 612], [-122, 548], [-146, 478], [-150, 430]], [[-14, 560], [-22, 500], [-6, 424]]]) stroke(locks, '#056a45', 0.005, p, [2, 7, 8, 2], 10);
    for (const p of [[[-28, 630], [-44, 608], [-52, 584]], [[-66, 618], [-90, 592], [-100, 566]], [[-104, 590], [-122, 568], [-132, 544]]]) stroke(locks, '#3fe3a4', 0.005, p, [1, 7, 1], 6);
    stroke(locks, '#3fe3a4', 0.005, [[-96, 500], [-104, 466], [-98, 432]], [2, 8, 2], 6);
    moods('zephyra', decal, face, 476 / 480, LINE);
  },
};
