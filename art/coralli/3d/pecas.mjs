// Coralli: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
import { stroke } from '../../rostos/3d/mechas.mjs';
const INK = 0.0095;
const BLUE = '#16a6f5', DEEP = '#0c74d2', CREAM = '#fff1e8', CORAL = '#fb7185', GROOVE = '#dc4e66', GOLD = '#fdbf2a', LINE = '#141a3c';
const prism = (x, y, z) => (Math.abs(z) > 0.97 ? '#ffe6e6' : y > 0 ? (x < 0 ? '#ffb3bb' : '#fb8593') : x < 0 ? '#f0607a' : '#cf3f5f');
const body = (layer, color, error, more) => ({ part: 'body', layer, color, ink: INK, error, ...more });
const at = (part, layer, color, error, more) => ({ ...body(layer, color, error, more), part });
const pair = { pair: true };
const flat = { ink: 0 };

export default {
  size: 1.02,
  ink: LINE,
  layers: {
    cream: { color: CREAM, shade: 172, shadeSteps: 3, glow: 0.12 },
    blue: { color: BLUE, shade: 130, shadeSteps: 4, glow: 0.14 },
    deep: { color: DEEP, shade: 130, shadeSteps: 4, glow: 0.14 },
    coral: { color: CORAL, shade: 150, shadeSteps: 4, glow: 0.14 },
    gold: { color: GOLD, shade: 125, shadeSteps: 4, glow: 0.14 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: [0, 0.82, 0], role: 'head' },
    ...faces([0, 0.82, 0]),
    ear: { pivot: [0.224, 1.024, -0.068], role: 'ear', twin: true },
    shell: { pivot: [0.124, 0.524, -0.144], role: 'wing', twin: true },
    tail: { pivot: [0.03, 0.41, -0.13], role: 'tail' },
  },
  pieces: {
    cabeca: at('head', 'blue', BLUE, 0.4),
    rosto: at('head', 'cream', CREAM, 0.3, flat),
    bochecha: at('head', 'blue', BLUE, 0.35, pair),
    chama_a: at('head', 'blue', BLUE, 0.4),
    chama_b: at('head', 'blue', BLUE, 0.4),
    chama_c: at('head', 'blue', BLUE, 0.45),
    tiara: at('head', 'gold', GOLD, 0.3),
    tiara_aro: at('head', 'gold', GOLD, 0.3),
    perola: at('head', 'cream', '#fff8f4', 0.3),
    barbatana: at('ear', 'coral', CORAL, 0.35),
    barbatana_raios: at('ear', 'coral', GROOVE, 1.1, flat),
    gola: body('cream', CREAM, 0.4),
    tunica: body('deep', DEEP, 0.4),
    tunica_barra: body('gold', GOLD, 0.35),
    mangas: body('deep', DEEP, 0.3, pair),
    punhos: body('gold', GOLD, 0.3, pair),
    maos: body('cream', CREAM, 0.4, pair),
    coroa: body('gold', GOLD, 0.3),
    coroa_perola: body('cream', '#fff8f4', 0.35),
    coroa_coral: body('coral', CORAL, 0.5),
    moldura: body('gold', GOLD, 0.1),
    prisma: body('paint', undefined, 0.05, { facets: prism, ink: 0 }),
    pernas: body('cream', CREAM, 0.6, pair),
    botas: body('deep', DEEP, 0.5, pair),
    botas_cano: body('gold', GOLD, 0.45, pair),
    botas_biqueira: body('gold', GOLD, 0.45, { ink: INK * 0.7, pair: true }),
    botas_sola: body('gold', GOLD, 0.4, pair),
    concha: at('shell', 'coral', CORAL, 0.75),
    concha_sulcos: at('shell', 'coral', GROOVE, 1.8, flat),
    cauda: at('tail', 'blue', BLUE, 0.25),
    cauda_ventre: at('tail', 'cream', CREAM, 0.2),
    cauda_leque: at('tail', 'coral', CORAL, 0.5),
    cauda_sulcos: at('tail', 'coral', GROOVE, 1.8, flat),
  },
  paint({ projector, brush, decal }) {
    const face = projector(['cabeca', 'rosto']), { band, spot, line } = brush(500, 'head', 'paint', face), eyes = brush(500, 'gaze', 'paint', face);
    [[LINE, 0, 1, 25, 36], ['#8f4a06', 0, 0, 21.5, 32.5], ['#d98a0c', 0, -4, 19, 27], ['#fdc02a', 0, -14, 15, 15], ['#3a1a0c', 0, 3, 7.5, 15]]
      .forEach(([color, dx, dy, rx, ry], i) => eyes.spot(color, 0.004 + i * 0.0014, 57 + dx, 512 + dy, rx, ry));
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.0122, side * 57 - 5, 527, 6.5, 8.5, [1]);
    eyes.band(LINE, 0.013, [[30, 536], [42, 544], [58, 547], [76, 541], [92, 526]], [[29, 538], [42, 552], [60, 557], [82, 551], [104, 541]], 12, 2);
    band('#0d7fd6', 0.004, [[34, 566], [48, 575], [66, 574]], [[32, 573], [48, 586], [70, 580]], 6, 1);
    band('#fb8b8f', 0.004, [[78, 466], [94, 464], [108, 474]], [[80, 474], [96, 480], [110, 482]], 5, 1);
    spot('#8a4a4a', 0.004, 13, 482, 2.6, 3.4, undefined, 8);
    line('#7a3c3c', 0.004, [[0, 458], [9, 453], [20, 453], [32, 461]], 4, 8);
    // Escamas em arcos e a onda dourada da túnica
    for (const turn of [0, 180]) {
      const cloth = brush(500, 'body', 'deep', projector('tunica', turn));
      for (const [y, xs] of [[196, [24, 72]], [218, [0, 48]], [240, [24, 62]]]) for (const x of xs) {
        const arc = [[x - 20, y + 8], [x - 10, y - 2], [x, y - 5], [x + 10, y - 2], [x + 20, y + 8]];
        cloth.line('#0959ad', 0.003, arc, 3.4, 4, x === 0 ? [1] : undefined);
      }
    }
    const wave = brush(500, 'body', 'gold', projector('tunica'));
    wave.line(GOLD, 0.0055, [[-46, 186], [-34, 192], [-24, 202], [-12, 204], [-8, 196], [-18, 192]], 6, 14, [1]);
    wave.line(GOLD, 0.0055, [[-20, 190], [0, 185], [14, 196], [28, 200], [38, 190], [52, 189]], 6, 14, [1]);
    // Olhos felizes e tontos
    // Mechas da chama, na frente e atrás, e escamas da nuca
    const flameFront = brush(500, 'head', 'blue', projector(['chama_a', 'chama_b', 'chama_c'])), flameBack = brush(500, 'head', 'blue', projector(['cabeca', 'chama_a', 'chama_b', 'chama_c'], 180));
    for (const [b, m] of [[flameFront, 1], [flameBack, -1]]) {
      const at = (p) => p.map(([x, y]) => [x * m, y]);
      stroke(b, '#8be0ff', 0.005, at([[-132, 640], [-112, 696], [-66, 742], [-6, 772]]), [2, 13, 11, 2], 10, [1]);
      stroke(b, DEEP, 0.005, at([[-64, 622], [-44, 676], [-2, 716], [40, 760]]), [2, 9, 8, 2], 10, [1]);
      stroke(b, DEEP, 0.005, at([[84, 628], [124, 660], [168, 704]]), [2, 9, 2], 8, [1]);
      stroke(b, '#8be0ff', 0.005, at([[118, 632], [158, 668], [194, 712]]), [2, 10, 2], 8, [1]);
    }
    for (const p of [[[-124, 560], [-66, 524], [0, 512]], [[-104, 508], [-54, 476], [0, 466]]]) stroke(flameBack, DEEP, 0.005, p, [2, 9, 7], 9);
    moods('coralli', decal, face, 513 / 500, LINE);
  },
};
