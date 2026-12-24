// Sylphina: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
const INK = 0.0095;
const SKIN = '#fde0c4', HAIR = '#f3eee8', GREEN = '#07875c', IVORY = '#f3ebdc', GOLD = '#fbbf2c', LIME = '#b4ee1c', LINE = '#1c1420';
const prism = (x, y, z) => (Math.abs(z) > 0.97 ? '#fbffe0' : y > 0 ? (x < 0 ? '#e6ff7a' : '#c8f53a') : x < 0 ? '#a5dc14' : '#84bd08');
const body = (layer, color, error, more) => ({ part: 'body', layer, color, ink: INK, error, ...more });
const at = (part, layer, color, error, more) => ({ ...body(layer, color, error, more), part });
const pair = { pair: true };

export default {
  size: 1.12,
  ink: LINE,
  haloSway: 0.05,
  keepWhole: ['asa_1', 'asa_2', 'asa_3'],
  layers: {
    skin: { color: SKIN, shade: 175, shadeSteps: 3, glow: 0.12 },
    ivory: { color: HAIR, shade: 168, shadeSteps: 3, glow: 0.14 },
    green: { color: GREEN, shade: 125, shadeSteps: 4, glow: 0.14 },
    gold: { color: GOLD, shade: 125, shadeSteps: 4, glow: 0.14 },
    lime: { color: LIME, shade: 170, shadeSteps: 3, glow: 0.3 },
    mint: { color: '#97e8ab', shade: 185, shadeSteps: 3, glow: 0.3 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: [0, 0.81, 0], role: 'head' },
    halo: { pivot: [0, 1.486, -0.016], role: 'halo' },
    wing: { pivot: [0.112, 0.704, -0.132], role: 'wing', twin: true },
    petals: { pivot: [0, 0.4, 0], role: 'orbiters' },
  },
  pieces: {
    cabeca: at('head', 'skin', SKIN, 0.35),
    cabelo: at('head', 'ivory', HAIR, 0.45),
    mechas: at('head', 'ivory', HAIR, 0.4, pair),
    mechas_tras: at('head', 'ivory', HAIR, 0.45, pair),
    franja: at('head', 'ivory', HAIR, 0.35, pair),
    diadema: at('head', 'gold', GOLD, 0.25, pair),
    halo: at('halo', 'gold', GOLD, 0.4),
    gola: body('green', GREEN, 0.4),
    gola_friso: body('gold', GOLD, 0.4),
    peito: body('ivory', IVORY, 0.4),
    decote: body('green', GREEN, 0.3, { ink: 0, pair: true }),
    saia: body('green', GREEN, 0.4),
    aba_frente: body('green', GREEN, 0.3, pair),
    aba_costas: body('green', GREEN, 0.3, pair),
    aba_frente_friso: body('gold', GOLD, 0.3, pair),
    aba_costas_friso: body('gold', GOLD, 0.3, pair),
    painel_frente_friso: body('gold', GOLD, 0.25),
    painel_frente: body('ivory', IVORY, 0.25, { ink: 0 }),
    painel_costas_friso: body('gold', GOLD, 0.25),
    painel_costas: body('ivory', IVORY, 0.25, { ink: 0 }),
    cinto: body('gold', GOLD, 0.3),
    prisma: body('paint', undefined, 0.05, { facets: prism }),
    prisma_costas: body('paint', undefined, 0.05, { facets: prism }),
    ombreiras: body('ivory', IVORY, 0.45, pair),
    ombreiras_friso: body('gold', GOLD, 0.45, pair),
    mangas: body('green', GREEN, 0.5, pair),
    bracos: body('skin', SKIN, 0.5, pair),
    bracadeiras: body('green', GREEN, 0.5, pair),
    bracadeiras_friso: body('gold', GOLD, 0.45, pair),
    calcao: body('green', GREEN, 0.6, pair),
    pernas: body('skin', SKIN, 0.6, pair),
    joelheiras: body('ivory', IVORY, 0.5, pair),
    botas: body('green', GREEN, 0.5, pair),
    botas_cano: body('gold', GOLD, 0.45, pair),
    botas_tornozelo: body('gold', GOLD, 0.45, pair),
    botas_biqueira: body('gold', GOLD, 0.45, { ink: INK * 0.7, pair: true }),
    botas_sola: body('gold', GOLD, 0.4, pair),
    asa_1: at('wing', 'green', GREEN, 0.3),
    asa_2: at('wing', 'green', GREEN, 0.1),
    asa_3: at('wing', 'green', GREEN, 0.1),
    asa_pontas: at('wing', 'lime', LIME, 0.3, { ink: 0 }),
    asa_frisos: at('wing', 'gold', GOLD, 0.45),
    petalas: at('petals', 'mint', '#97e8ab', 0.5),
    petalas_veio: at('petals', 'mint', '#3fae6c', 0.5, { ink: 0 }),
  },
  paint({ projector, brush }) {
    const { band, spot, line } = brush(500, 'head', 'paint', projector('cabeca'));
    [['#fffef6', 2, 0, 31, 34], ['#04512f', 0, 0, 22, 32], ['#118a34', 0, -1, 19.5, 29], ['#4cc41c', 0, -10, 17, 19], ['#b4f03a', 0, -17, 12, 10], ['#04301c', 0, 6, 7, 13]]
      .forEach(([color, dx, dy, rx, ry], i) => spot(color, 0.004 + i * 0.0014, 52 + dx, 492 + dy, rx, ry));
    for (const side of [1, -1]) {
      spot('#ffffff', 0.0128, side * 52 - 2, 510, 6, 8, [1]);
      spot('#ffffff', 0.0128, side * 52 + 7, 474, 2.8, 3.6, [1]);
    }
    band(LINE, 0.0136, [[27, 516], [38, 523], [54, 526], [73, 520], [89, 505]], [[26, 518], [37, 531], [55, 536], [78, 529], [100, 519]], 12, 2);
    band(LINE, 0.0136, [[90, 498], [96, 508], [108, 514]], [[84, 506], [94, 520], [110, 526]], 4, 1);
    band('#8d8078', 0.004, [[26, 552], [46, 560], [74, 552]], [[26, 557], [48, 567], [76, 554]], 6, 1);
    line('#8a4a3a', 0.004, [[0, 430], [10, 431], [19, 437]], 4, 6);
    // Mechas marcadas na nuca
    const back = brush(500, 'head', 'ivory', projector('cabelo', 180));
    back.line('#a99a96', 0.004, [[14, 684], [44, 600], [56, 500], [48, 430]], 5, 8);
    back.line('#a99a96', 0.004, [[40, 676], [94, 600], [114, 500], [104, 434]], 5, 8);
  },
};
