// Lagarta de Guizo: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, gem, goldCut, GOLD, face, crack } from '../../mobs/receita.mjs';

const INDIGO = '#482b9e', LILAC = '#a262de', CREAM = '#fff0e0', PEACH = '#ffd8c6', NIGHT = '#1a1040';
const pair = { pair: true };

export default mob({
  size: 1.34,
  parts: { tail: { pivot: [0, 0.42, -0.44], role: 'tail' } },
  pieces: {
    cabeca: piece(INDIGO, 0.6),
    focinho: piece(PEACH, 0.5, { ink: 0 }),
    antenas: piece(LILAC, 0.5, pair),
    testeira_estrela: gem(goldCut, { ink: 0.009 }),
    testeira: piece(GOLD, 0.3, { ink: 0.007, ...pair }),
    peito: piece(INDIGO, 0.6),
    gomo_meio: piece(INDIGO, 0.6),
    gomo_tras: piece(INDIGO, 0.6),
    gola: piece(CREAM, 0.6),
    patas: piece(GOLD, 0.5, pair),
    cauda: piece(INDIGO, 0.6, { part: 'tail' }),
    guizo_aro: piece(GOLD, 0.3, { part: 'tail', ink: 0.009 }),
    guizo: piece(GOLD, 0.5, { part: 'tail' }),
    guizo_faixa: piece('#ffd45e', 0.5, { part: 'tail', ink: 0.007 }),
  },
  paint(tools) {
    const { projector, brush } = tools;
    const view = (part, names, turn) => brush(500, part, 'paint', projector(names, turn));
    // Olhos verde-água sob a pálpebra zangada
    const { spot, band } = view('gaze', ['cabeca']);
    const muzzle = view('gaze', ['focinho']);
    const [x, y] = [66, 210];
    spot(NIGHT, 0.004, x, y, 40, 38, undefined, 20);
    spot('#a4f7e4', 0.006, x, y, 35, 33, undefined, 20);
    spot('#12a79c', 0.009, x - 5, y + 5, 21, 25, undefined, 18);
    spot('#0a5a66', 0.012, x - 5, y + 9, 13, 17, undefined, 14);
    spot('#5fe6d2', 0.0145, x - 5, y - 9, 11, 6, undefined, 10);
    for (const s of [1, -1]) spot('#ffffff', 0.018, s * x + 8, y + 16, 7, 7, [1], 10);
    band(INDIGO, 0.017, [[x - 48, y + 4], [x - 16, y + 18], [x + 14, y + 31], [x + 46, y + 40]], [[x - 46, y + 26], [x - 18, y + 46], [x + 14, y + 50], [x + 48, y + 46]], 12, 2);
    band(NIGHT, 0.02, [[x - 46, y - 2], [x - 16, y + 13], [x + 14, y + 26], [x + 52, y + 36]], [[x - 45, y + 8], [x - 18, y + 24], [x + 14, y + 38], [x + 52, y + 42]], 12, 1);
    muzzle.line('#7a3f52', 0.005, [[-13, 158], [-5, 166], [5, 166], [13, 158]], 4.5, 8, [1]);
    // Livre: os mesmos olhos bem abertos, com a pálpebra em arco
    const calm = view('calm', ['cabeca']), lips = face(tools, ['focinho'], 'calm');
    calm.spot(NIGHT, 0.004, x, y, 40, 40, undefined, 20);
    calm.spot('#a4f7e4', 0.006, x, y - 1, 35, 35, undefined, 20);
    calm.spot('#12a79c', 0.009, x - 4, y + 1, 24, 28, undefined, 18);
    calm.spot('#0a5a66', 0.012, x - 4, y + 5, 15, 19, undefined, 14);
    calm.spot('#5fe6d2', 0.0145, x - 4, y - 15, 13, 7, undefined, 10);
    for (const s of [1, -1]) calm.spot('#ffffff', 0.018, s * (x - 4) + 9, y + 14, 8, 8, [1], 10);
    calm.band(NIGHT, 0.02, [[x - 42, y + 14], [x - 2, y + 37], [x + 42, y + 12]], [[x - 45, y + 19], [x - 2, y + 49], [x + 50, y + 20]], 12, 1);
    lips.grin('#7a3040', 154, 15, 13);
    for (const part of ['gaze', 'calm']) view(part, ['focinho']).spot('#f2a596', 0.005, 0, 180, 5, 4, [1], 10);
    // Manchas lilás embaixo de cada gomo, brilho em cima e a estrela do flanco. Perfil: a frente fica à esquerda
    const star = (b, cx, cy) => {
      const [w, h, q] = [23, 36, 8.5];
      b.band('#ffb51f', 0.006, [[cx - w, cy], [cx - q, cy + q], [cx, cy + h], [cx + q, cy + q], [cx + w, cy]], [[cx - w, cy], [cx - q, cy - q], [cx, cy - h], [cx + q, cy - q], [cx + w, cy]], 16, 2);
      b.band('#ffe07a', 0.0075, [[cx - w * 0.9, cy], [cx - q, cy + q], [cx, cy + h * 0.9]], [[cx - w * 0.9, cy], [cx - q * 0.5, cy], [cx, cy]], 8, 1);
    };
    for (const [name, cx, cy, k] of [['peito', -34, 108, 0.9], ['gomo_meio', 62, 137, 1], ['gomo_tras', 172, 146, 1.08]]) {
      const b = view('body', [name], 90);
      // No gomo de trás, quem fecha a mancha é a vista de costas
      const at = (points) => points.slice(0, name === 'gomo_tras' ? 4 : 5).map(([px, py]) => [cx + px * k, cy + py * k]);
      b.band(LILAC, 0.005, at([[-50, -70], [-10, -62], [30, -44], [58, -8], [72, 36]]), at([[-50, -76], [-10, -94], [30, -84], [58, -54], [73, 28]]), 16, 2);
      if (name !== 'peito') {
        b.spot('#8450cc', 0.005, cx + 2, cy + 98 * k, 27, 13, undefined, 14);
        star(b, cx + (name === 'gomo_meio' ? 14 : 8), cy + 20);
      }
    }
    // Sulco entre os gomos
    view('body', ['gomo_tras'], 90).band(NIGHT, 0.004, [[113, 232], [113, 190], [113, 100], [113, 60]], [[115, 232], [119, 190], [119, 100], [115, 60]], 14, 1);
    // De costas: a mancha dá a volta por baixo da cauda
    const back = view('body', ['gomo_tras'], 180);
    back.band(LILAC, 0.005, [[-120, 176], [-104, 124], [-60, 90], [0, 78], [60, 90], [104, 124], [120, 176]], [[-122, 168], [-108, 86], [-60, 46], [0, 34], [60, 46], [108, 86], [122, 168]], 24, 2, [1]);
    // Dobras do pelo da gola
    for (const [turn, arcs] of [[0, [[0, 108, 34], [66, 122, 30]]], [90, [[-90, 118, 26], [-24, 134, 26], [34, 150, 20]]], [180, [[0, 150, 24], [62, 146, 24]]]])
      for (const [ax, ay, r] of arcs) view('body', ['gola'], turn).band('#e3c3b4', 0.004, [[ax - r, ay], [ax - r * 0.4, ay - r * 0.62], [ax + r * 0.4, ay - r * 0.62], [ax + r, ay]], [[ax - r, ay - 3], [ax - r * 0.5, ay - r * 0.95], [ax + r * 0.5, ay - r * 0.95], [ax + r, ay - 3]], 10, 1);
    // Luz da cabeça e das antenas
    view('body', ['cabeca']).band('#7140bd', 0.004, [[74, 290], [96, 268], [112, 240]], [[82, 298], [108, 276], [122, 244]], 8, 1);
    view('body', ['cabeca'], 180).band('#7140bd', 0.004, [[-84, 272], [-52, 294], [-10, 304]], [[-88, 282], [-54, 306], [-10, 317]], 10, 1, [1]);
    const antenna = view('body', ['antenas']);
    antenna.band('#c791f5', 0.004, [[50, 334], [64, 358], [92, 380], [124, 382]], [[50, 334], [54, 370], [90, 396], [124, 382]], 12, 2);
    // Guizo: a fresta em fechadura, na frente e atrás, e o brilho
    const [bx, by] = [106, 423];
    for (const turn of [0, 180]) {
      const s = turn ? -1 : 1, b = view('tail', ['guizo'], turn);
      b.spot('#4a2408', 0.006, s * (bx + 4), by - 22, 15, 15, [1], 16);
      b.band('#4a2408', 0.006, [[s * (bx + 6) - 6, by - 28], [s * (bx + 9) - 5, by - 46], [s * (bx + 14) - 3, by - 66]], [[s * (bx + 6) + 6, by - 28], [s * (bx + 9) + 5, by - 46], [s * (bx + 14) + 3, by - 66]], 6, 1, [1]);
      b.spot('#ffedaa', 0.005, s * bx - 22, by + 40, 13, 9, [1], 12);
    }
    crack(tools, 'cabeca', [
      [[-122, 256, 2], [-106, 262, 9], [-90, 252, 11]],
      [[-78, 290, 2], [-84, 272, 9], [-90, 252, 11]],
      [[-90, 252, 11], [-104, 236, 8], [-108, 214, 2]],
    ]);
  },
});
