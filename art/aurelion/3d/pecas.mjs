// Aurelion: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
const INK = 0.0095;
const CREAM = '#ffeed3', ORANGE = '#fba026', RUST = '#dc6a1c', GOLD = '#fdbb2a', NAVY = '#0b3272', LINE = '#3a1212';
const gem = (x, y, z) => (z > 0.97 ? '#f4fcff' : y > 0 ? (x < 0 ? '#c9efff' : '#86d2ff') : x < 0 ? '#5fb8fb' : '#3d8fee');
const body = (layer, color, error, more) => ({ part: 'body', layer, color, ink: INK, error, ...more });
const at = (part, layer, color, error, more) => ({ ...body(layer, color, error, more), part });
const pair = { pair: true };

export default {
  size: 1.12,
  ink: LINE,
  layers: {
    cream: { color: CREAM, shade: 175, shadeSteps: 3, glow: 0.12 },
    orange: { color: ORANGE, shade: 145, shadeSteps: 4, glow: 0.12 },
    gold: { color: GOLD, shade: 135, shadeSteps: 4, glow: 0.14 },
    navy: { color: NAVY, shade: 130, shadeSteps: 4, glow: 0.22 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: [0, 0.81, 0], role: 'head' },
    halo: { pivot: [0, 1.204, -0.356], role: 'halo' },
    wing: { pivot: [0.124, 0.6, -0.088], role: 'wing', twin: true },
    tail: { pivot: [0, 0.36, -0.13], role: 'tail' },
  },
  pieces: {
    cabeca: at('head', 'cream', CREAM, 0.3),
    tufos: at('head', 'cream', CREAM, 0.5, pair),
    capuz: at('head', 'orange', ORANGE, 0.45),
    escamas: at('head', 'orange', ORANGE, 0.55),
    escamas_baixo: at('head', 'orange', RUST, 0.6),
    chifres: at('head', 'gold', GOLD, 0.35, pair),
    estrela: at('head', 'paint', undefined, 0.05, { facets: gem }),
    aro: at('halo', 'gold', GOLD, 0.45),
    gola: body('navy', NAVY, 0.3),
    gola_friso: body('gold', GOLD, 0.25),
    tronco: body('navy', NAVY, 0.4),
    peitoral: body('gold', GOLD, 0.25, { ink: INK * 0.7 }),
    barra: body('gold', GOLD, 0.25),
    painel_friso: body('gold', GOLD, 0.25),
    painel: body('navy', NAVY, 0.25, { ink: 0 }),
    abertura: body('gold', GOLD, 0.25, { ink: 0, pair: true }),
    moldura: body('gold', GOLD, 0.05),
    prisma: body('paint', undefined, 0.05, { facets: gem, ink: INK * 0.8 }),
    bracos: body('cream', CREAM, 0.55, pair),
    braceletes: body('gold', GOLD, 0.35, pair),
    pernas: body('cream', CREAM, 0.5, pair),
    botas_cano: body('gold', GOLD, 0.35, pair),
    botas: body('orange', ORANGE, 0.45, pair),
    botas_biqueira: body('gold', GOLD, 0.35, { ink: INK * 0.7, pair: true }),
    botas_sola: body('gold', GOLD, 0.35, pair),
    asa_pele: at('wing', 'orange', '#c4520c', 0.2),
    asa_ossos: at('wing', 'gold', GOLD, 0.5),
    cauda: at('tail', 'cream', CREAM, 0.4),
    cauda_placas: at('tail', 'gold', GOLD, 0.35),
  },
  paint({ projector, brush }) {
    const { band, spot, line } = brush(500, 'head', 'paint', projector('cabeca'));
    // Olhos âmbar
    band('#fffdf6', 0.004, [[30, 490], [44, 470], [70, 464], [94, 482], [104, 512]], [[30, 496], [46, 514], [70, 524], [92, 526], [104, 518]], 12, 3);
    [['#5e2a06', 0, 0, 21, 28], ['#a85a08', 0, -1, 18.5, 25.5], ['#f0a316', 0, -10, 16, 16], ['#ffcc48', 0, -16, 11, 8], ['#2e1206', 0, 4, 8, 13]]
      .forEach(([color, dx, dy, rx, ry], i) => spot(color, 0.0054 + i * 0.0014, 61 + dx, 497 + dy, rx, ry));
    for (const side of [1, -1]) {
      spot('#ffffff', 0.0128, side * 61 - 1, 511, 5.5, 7.5, [1]);
      spot('#ffffff', 0.0128, side * 61 - 7, 484, 2.6, 3.4, [1]);
    }
    band(LINE, 0.0136, [[22, 494], [36, 512], [62, 524], [90, 521], [105, 496]], [[17, 500], [34, 521], [63, 535], [94, 534], [118, 544]], 14, 2);
    band(LINE, 0.0136, [[103, 486], [104, 512], [114, 544]], [[97, 478], [111, 500], [120, 545]], 5, 1);
    // Sobrancelhas, narinas e sorriso
    band(ORANGE, 0.004, [[26, 530], [60, 546], [98, 549]], [[28, 548], [62, 566], [104, 562]], 6, 1);
    band('#3a1a12', 0.004, [[11, 466], [15, 464], [20, 470]], [[13, 473], [18, 474], [22, 477]], 4, 1);
    line('#8a4a26', 0.004, [[12, 440], [22, 435], [32, 437], [40, 445]], 4, 6);
    // Reflexo comprido dos chifres
    const horn = brush(500, 'head', 'gold', projector('chifres'));
    horn.band('#ffe37e', 0.004, [[92, 606], [130, 668], [146, 722]], [[104, 606], [142, 668], [150, 722]], 8, 1);
  },
};
