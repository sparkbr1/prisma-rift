// Dona Nani: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { allRound, boss, cut, gem, pair, piece } from '../../chefes/receita.mjs';

export const PINK = '#cc2a9c', LINE = '#0d0b2c', U = 500 / 1.9;
const CREAM = '#ffcf9c', PALE = '#fff4cc', GOLD = '#ffcb25', WINE = '#5c0a3c';
const head = [0, 0.62, 0];

/** `fold` são os tons do papel do chapéu e `q` a folga da malha: a cópia usa os dois */
export const pieces = (fold, q = 1) => {
  const paper = gem('head', allRound(cut(...fold)), { ink: 0.0095 });
  return {
    corpo: piece('body', PINK, 0.7 * q),
    lado: piece('body', PINK, 0.6 * q, pair),
    tras: piece('body', PINK, 0.6 * q, pair),
    frente: piece('leg', PINK, 0.6 * q),
    frente_creme: piece('leg', CREAM, 0.3 * q, { ink: 0.006 }),
    frente_bola: piece('leg', PALE, 0.4 * q, { ink: 0.005 }),
    caracol: piece('curl', PINK, 0.6 * q),
    caracol_creme: piece('curl', CREAM, 0.3 * q, { ink: 0.006 }),
    caracol_bola: piece('curl', PALE, 0.4 * q, { ink: 0.005 }),
    cabeca: piece('head', PINK, 0.7 * q),
    olho: piece('head', '#ffffff', 0.5 * q, { layer: 'paint', ink: 0 }),
    oculos: piece('head', GOLD, 0.4 * q, { ...pair, ink: 0.0075 }),
    aba: paper,
    bico: paper,
  };
};
export const parts = {
  leg: { pivot: [0.13, 0.58, 0], role: 'arm', twin: true },
  curl: { pivot: [0.2, 0.55, 0], role: 'wing', twin: true },
};

/** `mood` é a cara da luta: preocupada na Nani, brava na cópia; livre, ela sempre sorri */
export const paint = (mood) => ({ projector, brush }) => {
  const [eye, skin] = [projector('olho'), projector('cabeca')];
  for (const [part, now] of [['gaze', mood], ['calm', 'feliz']]) {
    const b = brush(U, part, 'paint', eye), x = now === 'preocupada' ? 47 : 45, y = now === 'brava' ? 232 : 237;
    b.spot('#7a14b8', 0.004, x, y, 19, 22, undefined, 22);
    b.spot('#c65cff', 0.007, x, y - 9, 14, 11, undefined, 16);
    b.spot(LINE, 0.01, x, y + 1, 10, 13.5, undefined, 16);
    for (const s of [1, -1]) b.spot('#ffffff', 0.014, s * x - 6, y + 10, 6, 6.5, [1], 12);
    const f = brush(U, part, 'paint', skin);
    if (now === 'brava') {
      b.band(PINK, 0.017, [[22, 240], [48, 254], [76, 264]], [[22, 262], [48, 272], [70, 266]], 12, 1);
      b.band(LINE, 0.02, [[19, 238], [48, 252], [78, 262]], [[21, 249], [48, 264], [74, 269]], 12, 1);
      f.band(WINE, 0.006, [[-16, 184], [0, 193], [16, 184]], [[-15, 180], [0, 185], [15, 180]], 10, 1, [1]);
    } else if (now === 'preocupada') {
      f.band(LINE, 0.006, [[22, 294], [36, 286], [54, 281]], [[24, 300], [38, 293], [54, 284]], 10, 1);
      f.band(WINE, 0.006, [[-19, 178], [-12, 194], [0, 200], [12, 194], [19, 178]], [[-19, 176], [-8, 179], [0, 180], [8, 179], [19, 176]], 12, 1, [1]);
      f.band('#ff7a82', 0.009, [[-13, 180], [0, 190], [13, 180]], [[-13, 178], [0, 181], [13, 178]], 10, 1, [1]);
    } else {
      f.band(LINE, 0.006, [[24, 284], [40, 291], [58, 284]], [[24, 288], [40, 297], [60, 287]], 10, 1);
      f.band(WINE, 0.006, [[-24, 200], [0, 197], [24, 200]], [[-24, 198], [-17, 176], [0, 168], [17, 176], [24, 198]], 14, 2, [1]);
      f.band('#ff7a82', 0.009, [[-14, 180], [0, 186], [14, 180]], [[-14, 178], [0, 171], [14, 178]], 10, 1, [1]);
    }
    f.spot('#f58ad0', 0.004, -70, 278, 13, 8, [1], 12);
  }
  // O branco dos olhos continua na cabeça até o aro dos óculos
  brush(U, 'head', 'paint', skin).spot('#ffffff', 0.004, 49, 236, 41, 41, undefined, 22);
};

export default boss({
  size: 1.02,
  ink: LINE,
  headPivot: head,
  crackPivot: [-0.34, 0.33, 0.45],
  parts,
  pieces: pieces(['#c6b4e0', '#e4d8f6', '#f6f0ff', '#ffffff']),
  paint: paint('preocupada'),
});
