// Vulco: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 470;
const COAL = '#5d4f69', RED = '#f5243c', GOLD = '#ffc81c', TUSK = '#ffe27a', FIRE = '#ff7414', LINE = '#1a0c1c';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.74, 0.28];

export default {
  size: 1,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 170, shadeSteps: 3, glow: 0.2 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ear: { pivot: [0.15, 0.82, 0.31], role: 'ear', twin: true },
    ...faces(HEAD),
    foreleg: { pivot: [0.24, 0.5, 0.2], role: 'leg', twin: true },
    hindleg: { pivot: [0.24, 0.5, -0.32], role: 'leg', twin: true },
    // A chama cresce e a tromba se ergue por conta própria, presas à cabeça
    flame: { pivot: [0.03, 0.92, 0.32], role: 'hand', on: 'head' },
    trunk: { pivot: [0, 0.69, 0.55], role: 'hand', on: 'head' },
  },
  pieces: {
    corpo: piece('body', COAL, 0.45, soft),
    manta: piece('body', RED, 0.4, soft),
    barra: piece('body', GOLD, 0.35, soft),
    friso: piece('body', GOLD, 0.35, soft),
    fornalha: piece('body', RED, 0.4, soft),
    aros: piece('body', GOLD, 0.35, soft),
    gargalo: piece('body', '#9a4a1e', 0.35, soft),
    tampa: piece('body', GOLD, 0.35, soft),
    cabeca: piece('head', COAL, 0.45, soft),
    presas: piece('head', TUSK, 0.3, { ...pair, ...soft }),
    testeira: piece('head', GOLD, 0.3, soft),
    gema: piece('head', '#ff4334', 0.1),
    tromba: piece('trunk', COAL, 0.4, soft),
    forro: piece('trunk', GOLD, 0.35, soft),
    chama: piece('flame', FIRE, 0.4, soft),
    orelha: piece('ear', GOLD, 0.35, soft),
    orelha_pano: piece('ear', RED, 0.35, { ...soft, ink: 0 }),
    pata_f: piece('foreleg', COAL, 0.45, soft),
    pe_f: piece('foreleg', RED, 0.45, soft),
    anel_f: piece('foreleg', GOLD, 0.4, soft),
    unhas_f: piece('foreleg', GOLD, 0.35, soft),
    pata_t: piece('hindleg', COAL, 0.45, soft),
    pe_t: piece('hindleg', RED, 0.45, soft),
    anel_t: piece('hindleg', GOLD, 0.4, soft),
    unhas_t: piece('hindleg', GOLD, 0.35, soft),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('cabeca'), eyes = brush(U, 'gaze', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 58, Y = 374;
    // Olhos de brasa, imperiais sob a testeira
    eyes.spot(LINE, 0.006, X + 3, Y, 33, 31);
    eyes.spot('#fff0b8', 0.0088, X + 4, Y - 1, 29, 27);
    eyes.spot('#a3140c', 0.0116, X - 3, Y, 18, 22);
    eyes.spot('#ff5a1c', 0.0144, X - 3, Y - 5, 14.5, 15);
    eyes.spot('#24060c', 0.0172, X - 3, Y + 1, 7.5, 12);
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.02, side * (X - 3) - 5, Y + 8, 5.5, 6, [1]);
    // Pálpebra pesada, que desce para o meio
    eyes.band('#2a1626', 0.022, [[27, 390], [56, 408], [94, 416]], [[27, 374], [56, 391], [92, 402]], 8, 1);
    // Chama: miolo laranja e coração amarelo, na frente e atrás
    for (const turn of [0, 180]) {
      const f = on('flame', 'chama', turn), m = turn ? -1 : 1, at = (pts) => pts.map(([x, y]) => [m * x, y]);
      const tongue = (color, lift, l, r) => f.band(color, lift, at(m > 0 ? l : r), at(m > 0 ? r : l), 12, 2, [1]);
      tongue('#ffa61c', a, [[-24, 452], [-28, 520], [6, 590], [46, 640]], [[60, 452], [56, 520], [50, 580], [52, 638]]);
      tongue('#ffe23c', 0.0075, [[-4, 446], [-8, 510], [14, 560], [30, 596]], [[44, 446], [44, 500], [42, 550], [36, 594]]);
    }
    // Fornalha: meio sol dos lados e atrás
    for (const turn of [90, -90, 180]) {
      const b = on('body', 'fornalha', turn), c = turn === 180 ? 0 : turn > 0 ? 96 : -96;
      b.spot('#ff7a1c', a, c, 462, 70, 62, [1]);
      const ray = (g, r) => { const q = (g * Math.PI) / 180, w = 0.17; const p = (s, k) => [c + Math.cos(q + s) * k, 446 + Math.sin(q + s) * k]; b.band('#ffe23c', 0.0075, [p(w, 28), p(0.02, r)], [p(-w, 28), p(-0.02, r)], 5, 1, [1]); };
      for (const g of [12, 38, 64, 90, 116, 142, 168]) ray(g, 62);
      b.spot('#fff08a', 0.011, c, 452, 32, 32, [1]);
    }
    // Orelha: dobras do pano
    const ear = on('ear', 'orelha_pano', 24);
    for (const [x, y, x2, y2] of [[116, 372, 172, 274], [130, 392, 216, 306]]) ear.band('#a90f2e', a, [[x, y], [(x + x2) / 2 + 5, (y + y2) / 2 + 5], [x2, y2]], [[x, y - 6], [(x + x2) / 2 - 3, (y + y2) / 2 - 4], [x2 - 2, y2]], 8, 1, [1]);
    // Dobrinhas da tromba, brilho da gema e da tampa
    const trunk = on('trunk', 'tromba');
    for (const [x, y] of [[-144, 396], [-142, 430], [-134, 464]]) trunk.band('#40354b', a, [[x - 22, y + 2], [x, y - 3], [x + 20, y - 2]], [[x - 22, y - 2], [x, y - 8], [x + 20, y - 5]], 6, 1, [1]);
    on('head', 'gema').band('#ffb09a', a, [[-14, 438], [-2, 453]], [[-7, 436], [-1, 442]], 3, 1, [1]);
    for (const turn of [0, 180]) on('body', 'tampa', turn).spot('#fff3ac', a, -32, 602, 16, 6, [1]);
    moods('vulco', decal, face, Y / U, '#1a0c1c', '#ffd23c');
  },
};
