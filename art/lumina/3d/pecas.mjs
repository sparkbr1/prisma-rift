// Lumina: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095;
const SKIN = '#ffe3cb', HAIR = '#ffd93f', BLUE = '#0aa6f0', WHITE = '#fbfbff', GOLD = '#ffc322', CREAM = '#fff1cf', CYAN = '#38bdf8', LINE = '#2a1420';
const prism = (x, y, z) => (Math.abs(z) > 0.97 ? '#f2fdff' : y > 0 ? (x < 0 ? '#a9f0ff' : '#5fd3fb') : x < 0 ? '#27b3f3' : '#0a86d6');
const star = (x, y, z) => (x * y > 0 ? '#ffb51c' : '#ffe36a');
const body = (layer, color, error, more) => ({ part: 'body', layer, color, ink: INK, error, ...more });
const at = (part, layer, color, error, more) => ({ ...body(layer, color, error, more), part });
const pair = { pair: true };

export default {
  size: 1.02,
  ink: LINE,
  haloSway: 0.05,
  layers: {
    skin: { color: SKIN, shade: 175, shadeSteps: 3, glow: 0.12 },
    hair: { color: HAIR, shade: 150, shadeSteps: 4, glow: 0.14 },
    white: { color: WHITE, shade: 180, shadeSteps: 3, glow: 0.12 },
    blue: { color: BLUE, shade: 130, shadeSteps: 4, glow: 0.14 },
    gold: { color: GOLD, shade: 130, shadeSteps: 4, glow: 0.14 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: [0, 0.79, 0], role: 'head' },
    ...faces([0, 0.79, 0]),
    halo: { pivot: [0, 1.46, -0.016], role: 'halo' },
    wing: { pivot: [0.144, 0.66, -0.172], role: 'wing', twin: true },
  },
  pieces: {
    cabeca: at('head', 'skin', SKIN, 0.35),
    cabelo: at('head', 'hair', HAIR, 0.45),
    franja: at('head', 'hair', HAIR, 0.4),
    mechas: at('head', 'hair', HAIR, 0.4, pair),
    mechas_tras: at('head', 'hair', HAIR, 0.45, pair),
    aro_ouro: at('halo', 'gold', GOLD, 0.35),
    aro_azul: at('halo', 'blue', CYAN, 0.35),
    estrela: at('halo', 'paint', undefined, 0.05, { facets: star }),
    vestido: body('blue', BLUE, 0.4),
    vestido_barra: body('gold', GOLD, 0.35),
    painel_frente: body('white', WHITE, 0.3, { ink: INK * 0.6 }),
    painel_costas: body('white', WHITE, 0.3, { ink: INK * 0.6 }),
    manto: body('blue', BLUE, 0.4),
    manto_gola: body('gold', GOLD, 0.35),
    manto_barra: body('gold', GOLD, 0.35),
    moldura: body('gold', GOLD, 0.1),
    prisma: body('paint', undefined, 0.05, { facets: prism, ink: 0 }),
    mangas: body('white', WHITE, 0.45, pair),
    mangas_barra: body('gold', GOLD, 0.45, pair),
    maos: body('skin', SKIN, 0.45, pair),
    pernas: body('skin', SKIN, 0.6, pair),
    meias: body('white', CREAM, 0.5, pair),
    botas: body('gold', GOLD, 0.5, pair),
    botas_sola: body('gold', GOLD, 0.4, pair),
    asa: at('wing', 'white', WHITE, 0.45),
    asa_baixo: at('wing', 'white', '#dbe9ff', 0.45),
  },
  paint({ projector, paint, brush, decal }) {
    const face = projector('cabeca'), { band, line } = brush(500, 'head', 'paint', face), eyes = brush(500, 'gaze', 'paint', face);
    [['#fffef8', 2, 0, 30, 32], ['#7a3a08', 0, 0, 21, 30.5], ['#c9780c', 0, -3, 18.5, 26], ['#fdb91e', 0, -12, 15.5, 16], ['#ffe06a', 0, -19, 10, 8], ['#4a200c', 0, 5, 7, 12]]
      .forEach(([color, dx, dy, rx, ry], i) => eyes.spot(color, 0.004 + i * 0.0014, 51 + dx, 480 + dy, rx, ry));
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.0136, side * 51 - 2, 496, 6, 8, [1]);
    eyes.band(LINE, 0.0145, [[26, 503], [37, 510], [53, 513], [71, 507], [86, 492]], [[25, 505], [36, 518], [54, 523], [76, 516], [97, 505]], 12, 2);
    line('#a14c3c', 0.004, [[0, 427], [9, 428], [18, 435]], 4, 6);
    band('#ffb9a6', 0.0035, [[66, 440], [80, 437], [94, 444]], [[66, 448], [80, 453], [94, 450]], 5, 1);
    // Faixa de brilho e divisões do cabelo
    const front = brush(500, 'head', 'paint', projector(['cabelo', 'franja']));
    front.band('#fff2a0', 0.003, [[0, 606], [40, 604], [80, 594]], [[0, 622], [40, 619], [84, 606]], 8, 1);
    front.line('#c98a14', 0.004, [[27, 536], [30, 566], [24, 596]].map(([x, y]) => [x, y]), 4, 1);
    const back = brush(500, 'head', 'paint', projector('cabelo', 180));
    back.band('#fff2a0', 0.003, [[0, 604], [50, 601], [100, 586]], [[0, 624], [50, 620], [104, 602]], 10, 1);
    for (const x of [34, 92]) paint('head', 'paint', '#c98a14', projector('cabelo', 180), 0.004, (u, v) => { const y = 420 + 170 * u; return [(x * (1.25 - 0.45 * u) + (v - 0.5) * 5 * Math.sin(Math.PI * Math.min(1, u + 0.08))) / 500, y / 500]; }, 8, 1);
    // Estrelas de quatro pontas do tecido
    const stamp = (surface, x, y, w, h, sides) => paint('body', 'gold', GOLD, surface, 0.0055, (u, v) => {
      const i = Math.round(u * 8), a = (i / 8) * Math.PI * 2, r = (i % 2 ? 0.34 : 1) * v;
      return [(x + Math.sin(a) * w * r) / 500, (y + Math.cos(a) * h * r) / 500];
    }, 8, 2, sides);
    stamp(projector('painel_frente'), 0, 194, 34, 40, [1]);
    stamp(projector('painel_costas', 180), 0, 196, 36, 42, [1]);
    stamp(projector('manto'), 84, 345, 19, 21);
    stamp(projector('manto', 180), 0, 345, 24, 27, [1]);
    // Olhos felizes e tontos
    moods('lumina', decal, face, 481 / 500, LINE);
  },
};
