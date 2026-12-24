// Kirion: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095;
const GOLD = '#ffca10', LIGHT = '#fff0a0', SHADE = '#e39a08', SHINE = '#ffee92', NAVY = '#292052', CREAM = '#ffeed6', ICE = '#29e4ff', LINE = '#201633', CURL = '#8a4a08';
const gem = (x, y, z) => (z > 0.95 ? '#e8fdff' : y > 0.15 ? (x < 0 ? '#9af3ff' : '#35dcfb') : x < 0 ? '#29c4f0' : '#0f9fdc');
// Galhada: cada plano do chanfro tem um tom, claro em cima e escuro embaixo, como na prancha
const horn = (x, y, z) => (Math.abs(x * 0.695 + z * 0.719) > 0.93 ? GOLD : y > 0.05 ? '#ffe45c' : '#e79a06');
// Pelo: a face de baixo de cada mecha é dourado escuro
const fur = (x, y) => (y < -0.38 ? SHADE : GOLD);
// Uma só camada de pele: as cores ficam nos vértices e cada parte móvel custa duas chamadas de desenho
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true };
// Mechas sobrepostas: soldadas, os vincos não travam a simplificação
const fluff = { soft: true };
const HEAD = [0, 0.8, 0.06];

/** Traço de largura constante ao longo de uma curva, como as duas bordas que `band` pede */
const stroke = (points, width) => {
  const edge = (side) => points.map(([x, y], i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const w = (width / 2) * side * (i === 0 || i === points.length - 1 ? 0.35 : 1);
    return [x - ((b[1] - a[1]) / l) * w, y + ((b[0] - a[0]) / l) * w];
  });
  return [edge(-1), edge(1)];
};
const curl = (cx, cy, r, from, turns, tail = []) => [...tail, ...Array.from({ length: 14 }, (_, i) => {
  const f = i / 13, a = from + f * turns * Math.PI * 2, q = r * (1 - 0.78 * f);
  return [cx + Math.cos(a) * q, cy + Math.sin(a) * q];
})];

export default {
  size: 1,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 150, shadeSteps: 3, glow: 0.16 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ...faces(HEAD),
    ear: { pivot: [0.12, 1.02, 0.14], role: 'ear', twin: true },
    tail: { pivot: [0, 0.65, -0.26], role: 'tail' },
    foreleg: { pivot: [0.12, 0.42, 0.24], role: 'leg', twin: true },
    hindleg: { pivot: [0.21, 0.42, -0.28], role: 'leg', twin: true },
  },
  pieces: {
    cabeca: piece('head', CREAM, 0.4, fluff),
    nariz: { part: 'head', layer: 'paint', color: LINE, ink: 0, error: 0.2 },
    topete: piece('head', GOLD, 0.35, { ...fluff, facets: fur }),
    nuca: piece('head', GOLD, 0.35, { ...fluff, facets: fur }),
    topete_luz: piece('head', SHINE, 0.35, { ...fluff, ink: 0 }),
    nuca_luz: piece('head', SHINE, 0.35, { ...fluff, ink: 0 }),
    galhada: piece('head', GOLD, 0.08, { ...pair, facets: horn }),
    galhada_canal: { part: 'head', layer: 'paint', color: ICE, ink: 0, error: 0.08, pair: true },
    orelha: piece('ear', CREAM, 0.35),
    orelha_dentro: piece('ear', '#eec3ab', 0.35, { ink: 0 }),
    juba: piece('body', GOLD, 0.35, { ...fluff, facets: fur }),
    juba_frente: piece('body', GOLD, 0.35, fluff),
    juba_luz: piece('body', SHINE, 0.35, { ...fluff, ink: 0 }),
    frente_sombra: piece('body', SHADE, 0.35, { ...fluff, ink: 0 }),
    frente_luz: piece('body', SHINE, 0.35, { ...fluff, ink: 0 }),
    peito: piece('body', CREAM, 0.4),
    moldura: piece('body', GOLD, 0.05),
    gema: { part: 'body', layer: 'paint', facets: gem, ink: INK * 0.8, error: 0.05 },
    tronco: piece('body', NAVY, 0.6),
    barriga: piece('body', CREAM, 0.45, { ink: 0 }),
    coxa: piece('body', CREAM, 0.4, pair),
    cauda_luz: piece('tail', SHINE, 0.35, { ...fluff, ink: 0 }),
    cauda_sombra: piece('tail', SHADE, 0.35, { ...fluff, ink: 0 }),
    cauda: piece('tail', GOLD, 0.35, fluff),
    cauda_baixo: piece('tail', GOLD, 0.35, fluff),
    ...Object.fromEntries([['frente', 'foreleg'], ['tras', 'hindleg']].flatMap(([name, part]) => [
      [`pernas_${name}`, piece(part, NAVY, 0.45)],
      [`aros_${name}`, piece(part, GOLD, 0.35)],
      [`cascos_${name}`, piece(part, GOLD, 0.45)],
    ])),
  },
  paint({ projector, brush, decal }) {
    const face = projector(['cabeca']);
    const { band, line, zigzag } = brush(500, 'head', 'paint', face), skin = brush(500, 'head', 'skin', face), eyes = brush(500, 'gaze', 'paint', face);
    // Testa dourada, que desce em bico entre os olhos
    skin.band(GOLD, 0.003, [[0, 488], [16, 510], [46, 532], [94, 536]], [[0, 580], [16, 580], [46, 576], [84, 556]], 8, 5);
    // Olhos gelo, amendoados: o canto de dentro desce, o de fora sobe e o cílio passa dele
    eyes.band('#fffdf6', 0.0045, [[16, 466], [28, 457], [48, 452], [68, 459], [84, 486]], [[16, 472], [26, 490], [44, 504], [66, 508], [86, 506]], 14, 3);
    [['#0b6f96', 0, 0, 20.5, 27], ['#19b9e2', 0, -1, 18, 24.5], ['#7df0ff', 0, -12, 13, 11], [LINE, 0, 1, 6.4, 16]]
      .forEach(([color, dx, dy, rx, ry], i) => eyes.spot(color, 0.006 + i * 0.0014, 47 + dx, 480 + dy, rx, ry, undefined, 14));
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.012, side * 47 - 7, 489, 5.5, 6.5, [1]);
    // A linha de cima nasce fina no canto de dentro, sobe para fora e acaba no cílio
    eyes.band(LINE, 0.0134, [[13, 463], [21, 481], [34, 494], [50, 500], [68, 501], [84, 506], [105, 531]], [[11, 466], [18, 485], [32, 500], [49, 507.5], [69, 510], [88, 516], [106, 534]], 18, 2);
    eyes.band(LINE, 0.005, [[14, 465], [27, 454.5], [48, 449], [70, 455.5], [90, 490], [92, 508]], [[16, 467], [29, 457], [48, 452], [68, 459.5], [84, 488], [84, 508]], 14, 1);
    // Boca
    line(LINE, 0.004, [[0, 441], [7, 434], [15, 433], [23, 440]], 4, 8);
    // Raios da testa e das bochechas
    zigzag(LINE, 0.0095, [[-4, 496], [-20, 532], [-2, 537], [-8, 574]], [[0, 496], [22, 544], [10, 551], [26, 580]], 12, 2, [1]);
    zigzag(LINE, 0.008, [[50, 421], [66, 440], [56, 444], [88, 465]], [[53, 418], [85, 436], [76, 443], [100, 457]], 16, 3);
    // Raios dos dois flancos, desenhados sobre o perfil
    for (const [turn, side] of [[90, 1], [-90, -1]]) {
      const flank = brush(500, 'body', 'skin', projector(['tronco'], turn));
      flank.zigzag(GOLD, 0.009, [[-118, 298], [-91, 216], [-19, 280], [-3, 240], [82, 306]], [[-101, 310], [-88, 258], [-14, 304], [3, 276], [78, 324]], 24, 3, [side]);
      flank.zigzag(GOLD, 0.0095, [[98, 328], [82, 260], [108, 258], [106, 206]], [[136, 322], [119, 276], [148, 277], [110, 206]], 14, 3, [side]);
      const cloud = brush(500, 'tail', 'skin', projector(['cauda', 'cauda_baixo', 'cauda_luz', 'cauda_sombra'], turn));
      const draw = (points, width) => cloud.band(CURL, 0.006, ...stroke(points, width), 18, 1, [side]);
      draw(curl(166, 394, 27, 1.2, 1.25), 7);
      draw(curl(252, 340, 30, 2.6, 1.3), 8);
    }
    // A mesma espiral vista de trás
    const rear = brush(500, 'tail', 'skin', projector(['cauda', 'cauda_baixo', 'cauda_luz', 'cauda_sombra'], 180));
    for (const [cx, cy, r, from] of [[-32, 420, 19, 1.2], [-24, 340, 30, 2.6]]) rear.band(CURL, 0.007, ...stroke(curl(cx, cy, r, from, 1.3), 8), 18, 1, [1]);
    // Reflexos nos cascos e nos aros
    for (const [name, part, x] of [['frente', 'foreleg', 61], ['tras', 'hindleg', 115]]) {
      const metal = brush(500, part, 'skin', projector([`cascos_${name}`, `aros_${name}`]));
      for (const [y0, y1] of [[14, 40], [95, 110]]) metal.band(LIGHT, 0.004, [[x - 26, y0], [x - 26, y1]], [[x - 14, y0], [x - 14, y1]], 4, 1, [1]);
    }
    moods('kirion', decal, face, 480 / 500, LINE);
  },
};
