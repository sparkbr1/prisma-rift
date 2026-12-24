// Kaze: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 490;
const PINE = '#07604c', DARK = '#064b42', GREEN = '#008062', LEAF = '#00a876', MINT = '#62dcae', LIME = '#c4f232', MOSS = '#8fca1c', GOLD = '#ffc31c', CREAM = '#ffe9c9', BROWN = '#8f4d22', LINE = '#201633';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
// Sombra do tecido: o que olha para baixo fica verde-musgo
const cloth = (x, y) => (y < -0.22 ? MOSS : LIME);
// Tudo o que fica acima do joelho é medido na prancha e sobe 22 pixels, para as pernas ficarem compridas
const UP = 22, up = (points) => points.map(([x, y]) => [x, y + UP]);
const raised = (b) => ({
  band: (c, l, from, to, ...more) => b.band(c, l, up(from), up(to), ...more),
  zigzag: (c, l, from, to, ...more) => b.zigzag(c, l, up(from), up(to), ...more),
  line: (c, l, points, ...more) => b.line(c, l, up(points), ...more),
  spot: (c, l, x, y, ...more) => b.spot(c, l, x, y + UP, ...more),
});
const HEAD = [0, 0.945, -0.03];

export default {
  size: 1,
  drape: true,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 165, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ...faces(HEAD),
    wing: { pivot: [0.11, 0.865, -0.18], role: 'wing', twin: true },
    arm: { pivot: [0.13, 0.835, -0.04], role: 'arm', twin: true },
    ribbon: { pivot: [0.1, 0.905, -0.17], role: 'tail' },
    ribbon2: { pivot: [0.1, 0.88, -0.17], role: 'tail' },
  },
  pieces: {
    cranio: piece('head', PINE, 0.45, soft),
    cara: piece('head', CREAM, 0.35, soft),
    mascara: piece('head', MINT, 0.2, { ink: INK * 0.8 }),
    tiara: piece('head', GOLD, 0.15, { ink: INK * 0.8 }),
    tiara_lado: piece('head', GOLD, 0.15, { ...pair, ink: INK * 0.8 }),
    bico: piece('head', GOLD, 0.25, soft),
    penas: piece('head', PINE, 0.45, soft),
    crista_a: piece('head', PINE, 0.35, soft),
    crista_a_ponta: piece('head', LIME, 0.3, soft),
    crista_b: piece('head', PINE, 0.35, soft),
    crista_b_ponta: piece('head', LIME, 0.3, soft),
    gola: piece('body', LIME, 0.35, { facets: cloth }),
    fita_a: piece('ribbon', LIME, 0.25, { facets: cloth }),
    fita_b: piece('ribbon2', LIME, 0.25, { facets: cloth }),
    tunica: piece('body', GREEN, 0.35),
    tunica_friso: piece('body', GOLD, 0.25, { ink: INK * 0.7 }),
    correia: piece('body', BROWN, 0.25, { ink: INK * 0.8 }),
    fivela: piece('body', GOLD, 0.1),
    fivela_miolo: piece('body', BROWN, 0.1, { ink: INK * 0.6 }),
    estojo: piece('body', CREAM, 0.2),
    estojo_tampas: piece('body', GOLD, 0.2),
    bracos: piece('arm', GREEN, 0.35, soft),
    braceletes: piece('arm', GOLD, 0.2),
    luvas: piece('arm', DARK, 0.4, soft),
    asas: piece('wing', GREEN, 0.35, soft),
    asas_alto: piece('wing', PINE, 0.35, soft),
    asas_borda: piece('wing', GOLD, 0.25, soft),
    pernas: piece('body', CREAM, 0.5, { ...pair, ...soft }),
    botas: piece('body', GREEN, 0.45, { ...pair, ...soft }),
    botas_cano: piece('body', GOLD, 0.2, pair),
    botas_aro: piece('body', GOLD, 0.2, pair),
    botas_biqueira: piece('body', GOLD, 0.4, { ...pair, ...soft }),
  },
  paint({ projector, brush, decal }) {
    const face = projector(['cranio', 'cara', 'mascara']), eyes = raised(brush(U, 'gaze', 'paint', face)), a = 0.004;
    // Olhos âmbar com a pálpebra comprida
    eyes.band('#fffdf6', a, [[21, 502], [32, 490], [55, 485], [78, 495], [92, 519]], [[17, 520], [34, 531], [56, 543], [79, 551], [97, 553]], 12, 4);
    [['#6b2a06', 0, 0, 23, 28], ['#c96f08', 0, -1, 20, 25], ['#ffb01c', 0, -11, 15.5, 13.5], ['#32120a', 0, 3, 8.5, 15]]
      .forEach(([color, dx, dy, rx, ry], i) => eyes.spot(color, 0.0055 + i * 0.0013, 55 + dx, 515 + dy, rx, ry));
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.0112, side * 55 - 7, 527, 5.4, 6.6, [1]);
    eyes.band(LINE, 0.0125, [[13, 518], [33, 530], [57, 542], [81, 549], [101, 556]], [[11, 524], [31, 541], [57, 555], [83, 561], [104, 561]], 14, 2);
    const on = (part, piece, turn = 0) => raised(brush(U, part, 'skin', projector(piece, turn)));
    // Túnica: peito claro com a gola dourada em ziguezague, na frente e atrás
    for (const turn of [0, 180]) {
      const chest = on('body', 'tunica', turn);
      chest.zigzag(CREAM, a, [[0, 394], [0, 352], [0, 336], [0, 290]], [[36, 394], [24, 352], [36, 336], [1, 289]], 9, 3);
      chest.zigzag(GOLD, a, [[36, 394], [24, 352], [36, 336], [0, 290]], [[47, 394], [36, 354], [50, 338], [0, 270]], 9, 1);
    }
    // Penas: luz nas da asa, na crista e no alto da cabeça
    const wings = on('wing', 'asas', 180), cover = on('wing', 'asas_alto', 180);
    for (const [x0, y0, x1, y1, w] of [[196, 224, 184, 268, 9], [168, 206, 160, 250, 9], [133, 212, 128, 256, 8], [104, 240, 102, 276, 7]]) wings.band(LEAF, a, [[x0, y0], [(x0 + x1) / 2 - w / 2, (y0 + y1) / 2], [x1, y1]], [[x0, y0], [(x0 + x1) / 2 + w / 2, (y0 + y1) / 2], [x1, y1]], 6, 1, [-1]);
    for (const [x0, y0, x1, y1, w] of [[178, 296, 160, 336, 10], [138, 290, 128, 332, 9], [104, 316, 100, 346, 8]]) cover.band(GREEN, a, [[x0, y0], [(x0 + x1) / 2 - w, (y0 + y1) / 2], [x1, y1]], [[x0, y0], [(x0 + x1) / 2 + w, (y0 + y1) / 2], [x1, y1]], 6, 1, [-1]);
    const crown = on('head', 'cranio');
    crown.band('#0a9a72', a, [[-104, 618], [-86, 646], [-54, 670]], [[-96, 620], [-76, 642], [-54, 670]], 8, 1, [1]);
    for (const turn of [0, 180]) {
      const s = turn ? -1 : 1, plume = on('head', 'crista_a', turn), low = on('head', 'crista_b', turn);
      plume.band('#0a9a72', a, [[4, 716], [24, 742], [56, 764]], [[10, 712], [32, 734], [56, 764]], 8, 1, [s]);
      low.band('#0a9a72', a, [[80, 690], [104, 700], [130, 712]], [[82, 684], [108, 690], [130, 712]], 8, 1, [s]);
    }
    // Bico, tubo e botas
    on('head', 'bico').line('#a8540a', 0.0055, [[-15, 460], [0, 455], [15, 460]], 3, 8, [1]);
    on('body', 'estojo').band('#e3c394', a, [[92, 230], [78, 282]], [[104, 233], [90, 285]], 4, 1, [1]);
    const toe = brush(U, 'body', 'skin', projector('botas_biqueira'));
    toe.band('#fff07c', a, [[46, 30], [52, 42], [62, 48]], [[60, 32], [62, 42], [62, 48]], 6, 2);
    toe.band('#f0a00c', a, [[22, 3], [62, 3], [104, 3]], [[22, 12], [62, 12], [104, 12]], 8, 1);
    moods('kaze', decal, face, (516 + UP) / U, LINE);
  },
};
