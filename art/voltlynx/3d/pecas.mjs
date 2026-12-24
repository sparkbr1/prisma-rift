// Voltlynx: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
import { stroke } from '../../rostos/3d/mechas.mjs';
const INK = 0.0095;
const ORANGE = '#fba61f', YELLOW = '#fdd61b', CREAM = '#fdf0dc', NAVY = '#34344c', DARK = '#371d33', GOLD = '#fdb92c', LINE = '#2a1430';
const gem = (x, y, z) => (z > 0.97 ? '#e8fbff' : y > 0 ? (x < 0 ? '#8fe4ff' : '#4fcbfd') : x < 0 ? '#29b4f6' : '#0f8fe0');
const body = (layer, color, error, more) => ({ part: 'body', layer, color, ink: INK, error, ...more });
const head = (layer, color, error, more) => ({ ...body(layer, color, error, more), part: 'head' });
const pair = { pair: true };

export default {
  size: 1.1,
  ink: LINE,
  layers: {
    orange: { color: ORANGE, shade: 145, shadeSteps: 4, glow: 0.12 },
    yellow: { color: YELLOW, shade: 150, shadeSteps: 4, glow: 0.14 },
    cream: { color: CREAM, shade: 170, shadeSteps: 3, glow: 0.12 },
    navy: { color: NAVY, shade: 130, shadeSteps: 4, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: [0, 0.8, 0], role: 'head' },
    ...faces([0, 0.8, 0]),
    ear: { pivot: [0.22, 1.16, -0.11], role: 'ear', twin: true },
    tail: { pivot: [0.04, 0.43, -0.11], role: 'tail' },
  },
  pieces: {
    cabeca: head('orange', ORANGE, 0.4),
    focinho: head('cream', CREAM, 0.35, { ink: 0 }),
    nariz: head('paint', DARK, 0.25, { ink: 0 }),
    bochecha: head('cream', CREAM, 0.35, pair),
    nuca: head('orange', ORANGE, 0.45),
    topete: head('yellow', YELLOW, 0.4),
    orelhas: { ...body('orange', ORANGE, 0.35), part: 'ear' },
    orelhas_pincel: { ...body('navy', DARK, 0.35), part: 'ear' },
    juba: body('yellow', YELLOW, 0.3),
    juba_cima: body('yellow', YELLOW, 0.3),
    tronco: body('navy', NAVY, 0.4),
    faixas_v: body('orange', GOLD, 0.25, { ink: 0, pair: true }),
    quadril: body('orange', ORANGE, 0.25, { ink: 0, pair: true }),
    calcao: body('navy', NAVY, 0.5, pair),
    calcao_lado: body('orange', ORANGE, 0.45, { ink: 0, pair: true }),
    mangas: body('navy', NAVY, 0.45, pair),
    mangas_friso: body('orange', GOLD, 0.35, pair),
    bracos: body('orange', ORANGE, 0.45, pair),
    punhos: body('orange', GOLD, 0.35, pair),
    bracadeiras: body('navy', NAVY, 0.45, pair),
    maos: body('cream', CREAM, 0.4, pair),
    moldura: body('orange', GOLD, 0.05),
    prisma: { part: 'body', layer: 'paint', facets: gem, ink: INK * 0.8, error: 0.05 },
    pernas: body('orange', ORANGE, 0.5, pair),
    botas_cano: body('yellow', '#ffd663', 0.35, pair),
    botas: body('navy', NAVY, 0.45, pair),
    botas_biqueira: body('yellow', YELLOW, 0.35, { ink: INK * 0.7, pair: true }),
    botas_sola: body('orange', GOLD, 0.35, pair),
    cauda: { ...body('paint', '#29b6f8', 0.2), part: 'tail' },
    cauda_ponta: { ...body('yellow', YELLOW, 0.2), part: 'tail' },
  },
  paint({ projector, brush, decal }) {
    const face = projector(['cabeca', 'focinho']), { band, line, zigzag } = brush(500, 'head', 'paint', face), eyes = brush(500, 'gaze', 'paint', face);
    // Máscara clara acima dos olhos
    band(CREAM, 0.003, [[30, 520], [60, 534], [100, 540]], [[34, 540], [62, 564], [96, 548]], 6, 2);
    // Olhos âmbar, de olhar esperto
    eyes.band(LINE, 0.004, [[20, 486], [36, 460], [66, 453], [96, 470], [120, 520]], [[20, 494], [44, 512], [76, 526], [104, 532], [130, 536]], 12, 4);
    eyes.band('#fffdf6', 0.0054, [[30, 482], [42, 465], [66, 459], [92, 474], [106, 504]], [[30, 487], [48, 499], [72, 507], [94, 510], [106, 507]], 12, 3);
    [['#7a4306', 0, 0, 21, 25], ['#e89a08', 0, -1, 18, 22], ['#ffd12e', 0, -10, 14, 11], ['#3a1a08', 0, 3, 6.5, 14]]
      .forEach(([color, dx, dy, rx, ry], i) => eyes.spot(color, 0.0068 + i * 0.0014, 60 + dx, 483 + dy, rx, ry));
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.0128, side * 60 - 6, 493, 5.5, 7, [1]);
    // Pálpebra por cima da íris
    eyes.band(LINE, 0.0142, [[20, 489], [48, 501], [76, 510], [108, 514]], [[20, 496], [44, 514], [76, 528], [130, 538]], 10, 2);
    line('#4a2030', 0.004, [[0, 440], [8, 434], [18, 433], [28, 441]], 4.5, 8);
    // Raios da testa e das bochechas
    zigzag(DARK, 0.006, [[14, 516], [34, 556], [26, 560], [48, 604]], [[15, 516], [50, 566], [40, 570], [70, 622]], 9, 1, [1]);
    brush(500, 'head', 'paint', projector(['focinho', 'bochecha'])).zigzag(DARK, 0.007, [[74, 428], [96, 434], [92, 442], [116, 446]], [[74, 429], [112, 446], [106, 454], [134, 466]], 9, 1);
    const ear = brush(500, 'ear', 'cream', projector('orelhas'));
    ear.band(CREAM, 0.004, [[92, 604], [84, 640], [104, 690], [126, 730]], [[120, 596], [156, 640], [154, 690], [130, 730]], 9, 4, [1]);
    // Raio único da nuca
    const back = brush(500, 'head', 'paint', projector(['cabeca', 'nuca'], 180));
    back.zigzag(DARK, 0.012, [[-2, 414], [-24, 486], [-4, 488], [-40, 548], [-18, 550], [6, 640]], [[2, 414], [30, 502], [10, 504], [22, 566], [0, 568], [12, 640]], 20, 1, [1]);
    // Reflexos do topete e da juba
    const hair = brush(500, 'head', 'yellow', projector('topete'));
    hair.band('#fff07a', 0.004, [[-84, 606], [-50, 632], [-6, 640]], [[-76, 618], [-46, 646], [-8, 648]], 5, 1, [1]);
    const mane = brush(500, 'body', 'yellow', projector('juba'));
    mane.band('#fff07a', 0.004, [[30, 362], [56, 366], [84, 362]], [[36, 370], [58, 378], [82, 372]], 4, 1);
    // Olhos felizes e tontos
    // Pelo da nuca
    const fur = brush(500, 'head', 'orange', projector(['cabeca', 'nuca'], 180));
    for (const p of [[[-62, 634], [-92, 566], [-104, 486]], [[-126, 598], [-156, 540], [-160, 470]], [[-44, 500], [-58, 456], [-46, 416]]]) stroke(fur, '#d9760c', 0.006, p, [2, 9, 2], 8);
    for (const p of [[[-88, 618], [-120, 556], [-128, 492]], [[-34, 640], [-52, 590], [-60, 530]]]) stroke(fur, '#ffd27a', 0.006, p, [2, 8, 2], 7);
    moods('voltlynx', decal, face, 488 / 500, LINE);
  },
};
