// Ignis Rex: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
import { stroke } from '../../rostos/3d/mechas.mjs';
const INK = 0.0095;
const RED = '#dc2626', DEEP = '#bb1c24', CREAM = '#fdf0d2', GOLD = '#fbbf24', LINE = '#3a0a14';
const prism = (x, y, z) => (z > 0.97 ? '#fffbe0' : y > 0 ? (x < 0 ? '#fff0a0' : '#ffd84a') : x < 0 ? '#fbb81c' : '#ec9606');
const body = (layer, color, error, more) => ({ part: 'body', layer, color, ink: INK, error, ...more });
const at = (part, layer, color, error, more) => ({ ...body(layer, color, error, more), part });
const pair = { pair: true };

export default {
  size: 1.12,
  ink: LINE,
  layers: {
    cream: { color: CREAM, shade: 170, shadeSteps: 3, glow: 0.12 },
    red: { color: RED, shade: 130, shadeSteps: 4, glow: 0.16 },
    gold: { color: GOLD, shade: 130, shadeSteps: 4, glow: 0.14 },
    halo: { color: '#f98a1a', shade: 185, shadeSteps: 3, glow: 0.3 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: [0, 0.82, 0], role: 'head' },
    ...faces([0, 0.82, 0]),
    halo: { pivot: [0, 1.3, -0.276], role: 'halo' },
    wing: { pivot: [0.112, 0.784, -0.132], role: 'wing', twin: true },
  },
  pieces: {
    cabeca: at('head', 'cream', CREAM, 0.35),
    bochechas: at('head', 'cream', CREAM, 0.45, pair),
    bico: at('head', 'gold', GOLD, 0.3),
    capuz: at('head', 'red', RED, 0.65),
    crista: at('head', 'red', RED, 0.45),
    crista_lado: at('head', 'red', RED, 0.5, pair),
    crista_tras: at('head', 'red', RED, 0.5),
    crista_tras2: at('head', 'red', RED, 0.5),
    penas_lado: at('head', 'red', DEEP, 0.6, pair),
    chifres: at('head', 'gold', GOLD, 0.4, pair),
    aro: at('halo', 'halo', '#f98a1a', 0.45),
    gola: body('cream', CREAM, 0.6),
    tronco: body('red', RED, 0.45),
    barra: body('gold', GOLD, 0.25),
    fendas: body('gold', GOLD, 0.25, { ink: 0, pair: true }),
    painel_frente_friso: body('gold', GOLD, 0.25),
    painel_frente: body('red', RED, 0.25, { ink: 0 }),
    painel_frente_fivela: body('gold', GOLD, 0.25),
    painel_costas_friso: body('gold', GOLD, 0.25),
    painel_costas: body('red', RED, 0.25, { ink: 0 }),
    painel_costas_fivela: body('gold', GOLD, 0.25),
    cinto: body('gold', GOLD, 0.3),
    moldura: body('gold', '#e79a12', 0.05),
    prisma: body('paint', undefined, 0.05, { facets: prism, ink: INK * 0.6 }),
    mangas: body('red', '#dd3f1c', 0.5, pair),
    punhos: body('gold', GOLD, 0.45, pair),
    maos: body('cream', CREAM, 0.65, pair),
    pernas: body('cream', CREAM, 0.5, pair),
    botas: body('red', RED, 0.5, pair),
    botas_cano: body('gold', GOLD, 0.4, pair),
    garras: body('gold', GOLD, 0.6, pair),
    solas: body('gold', GOLD, 0.35, pair),
    ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((i) => [`pena${i}`, at('wing', 'red', i < 5 ? RED : DEEP, 0.5)])),
    penas_laranja: at('wing', 'red', '#fb861c', 0.5, { ink: 0 }),
    penas_amarelas: at('wing', 'gold', '#ffd02e', 0.5, { ink: 0 }),
  },
  paint({ projector, brush, decal }) {
    const face = projector('cabeca'), { band, spot } = brush(500, 'gaze', 'paint', face);
    // Olhos âmbar, bravos
    band('#fffdf6', 0.004, [[24, 478], [40, 464], [62, 460], [84, 472], [96, 500]], [[24, 480], [42, 494], [62, 504], [82, 512], [96, 508]], 12, 3);
    [['#5e2206', 0, 0, 19, 24], ['#b05a08', 0, -1, 16.5, 21.5], ['#f0a316', 0, -8, 14.5, 14], ['#ffcc48', 0, -13, 10, 7], ['#2e0c06', 0, 3, 7.5, 11.5]]
      .forEach(([color, dx, dy, rx, ry], i) => spot(color, 0.0054 + i * 0.0014, 54 + dx, 482 + dy, rx, ry));
    for (const side of [1, -1]) spot('#ffffff', 0.0128, side * 54 - 2, 493, 5, 6.5, [1]);
    band(LINE, 0.0136, [[16, 482], [34, 490], [58, 502], [84, 511], [98, 490]], [[14, 492], [34, 503], [58, 516], [88, 527], [116, 536]], 14, 2);
    band(LINE, 0.0136, [[97, 476], [99, 500], [112, 534]], [[89, 470], [104, 494], [118, 535]], 5, 1);
    // Riscos vermelhos sob as sobrancelhas
    band('#c81e2a', 0.004, [[22, 502], [54, 522], [92, 536]], [[30, 514], [60, 536], [104, 548]], 6, 1);
    // Brilho da crista
    const crest = brush(500, 'head', 'red', projector('crista'));
    crest.band('#ff6b5c', 0.004, [[14, 596], [34, 634], [42, 676]], [[24, 596], [50, 634], [48, 676]], 7, 1, [1]);
    // Olhos felizes e tontos
    // Camadas de penas da nuca
    const nape = brush(500, 'head', 'red', projector(['capuz', 'crista', 'crista_lado', 'crista_tras', 'crista_tras2'], 180));
    for (const [p, light] of [[[[-24, 668], [-72, 644], [-112, 596]], 0], [[[-24, 600], [-76, 566], [-122, 512]], 0], [[[-24, 532], [-66, 498], [-100, 450]], 0], [[[-30, 646], [-68, 622], [-98, 584]], 1], [[[-32, 574], [-74, 540], [-108, 498]], 1]]) stroke(nape, light ? '#ff6b5c' : '#8f1018', 0.006, p, [2, light ? 7 : 9, 2], 8);
    moods('ignis_rex', decal, face, 487 / 500, LINE);
  },
};
