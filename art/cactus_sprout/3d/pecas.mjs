// Brotim: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, GOLD, crack } from '../../mobs/receita.mjs';

const GREEN = '#35cf4c', LIGHT = '#a8f540', NIGHT = '#10183a';
const pair = { pair: true };

export default mob({
  size: 1.24,
  parts: {
    armR: { pivot: [-0.18, 0.38, 0], role: 'arm' },
    armL: { pivot: [0.18, 0.42, 0], role: 'arm' },
    flower: { pivot: [0, 0.66, 0.02], role: 'tail' },
  },
  pieces: {
    corpo: piece(GREEN, 0.4),
    braco_d: piece(GREEN, 0.4, { part: 'armR' }),
    braco_e: piece(GREEN, 0.4, { part: 'armL' }),
    bota: piece('#9c4f2c', 0.4, pair),
    cano: piece(GOLD, 0.35, pair),
    petalas: piece('#ff6d12', 0.35, { part: 'flower' }),
    miolo: piece('#ffe02a', 0.35, { part: 'flower', ink: 0.008 }),
  },
  paint(tools) {
    const { projector, brush } = tools;
    // Gomos claros em volta do corpo inteiro, cada um pintado de frente
    const H = [84, 110, 160, 215, 270, 312, 336], W = [9, 13, 19, 21, 19, 13, 6];
    for (const turn of [22.5, 67.5, 112.5, 157.5]) {
      const b = brush(500, 'body', 'paint', projector('corpo', turn));
      const edge = (s) => H.map((y, i) => [s * W[i], y]);
      b.band(LIGHT, 0.004, edge(1), edge(-1), 16, 1);
    }
    for (const [part, pts, w] of [['armL', [[128, 190], [170, 216], [178, 280], [172, 342]], 15], ['armR', [[-120, 160], [-158, 172], [-168, 206], [-164, 244]], 13]]) {
      const b = brush(500, part, 'paint', projector(part === 'armL' ? 'braco_e' : 'braco_d'));
      const side = (s) => pts.map(([x, y], i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]), k = (i === 0 || i === pts.length - 1 ? 0.35 : 1) * w * s; return [x - ((c[1] - a[1]) / l) * k, y + ((c[0] - a[0]) / l) * k]; });
      b.band(LIGHT, 0.004, side(1), side(-1), 14, 2, [1]);
    }
    for (const part of ['gaze', 'calm']) {
      const b = brush(500, part, 'paint', projector('corpo')), angry = part === 'gaze';
      const [x, y] = angry ? [47, 252] : [52, 262], [rx, ry] = angry ? [27, 26] : [25, 33];
      b.spot(NIGHT, 0.007, x, y, rx + 3, ry + 3, undefined, 20);
      if (angry) b.spot('#ffffff', 0.009, x, y, rx, ry, undefined, 20);
      const cx = angry ? x - 5 : x, ir = angry ? 18 : 23, ih = angry ? 23 : 30;
      b.spot('#0b4a78', 0.011, cx, y, ir, ih, undefined, 18);
      b.spot('#16b2cc', 0.013, cx, y - ih * 0.42, ir * 0.8, ih * 0.48, undefined, 14);
      b.spot(NIGHT, 0.015, cx, y + 2, ir * 0.58, ih * 0.55, undefined, 14);
      for (const s of [1, -1]) b.spot('#ffffff', 0.018, s * cx - 5, y + ih * 0.45, 7.5, 8.5, [1], 10);
      b.spot('#ff9a94', 0.0075, 79, 214, 18, 12, undefined, 14);
      if (angry) {
        b.band(GREEN, 0.0165, [[12, 262], [40, 270], [82, 286]], [[12, 284], [40, 292], [80, 298]], 10, 1);
        b.band(NIGHT, 0.02, [[8, 254], [40, 267], [83, 281]], [[12, 268], [40, 283], [86, 293]], 10, 1);
        b.band('#7a1030', 0.008, [[-32, 176], [-20, 206], [0, 213], [20, 206], [32, 176]], [[-32, 174], [-16, 178], [0, 180], [16, 178], [32, 174]], 14, 2, [1]);
        b.band('#ff6a70', 0.0105, [[-20, 178], [0, 194], [20, 178]], [[-20, 177], [0, 181], [20, 177]], 10, 1, [1]);
      }
    }
    const smile = brush(500, 'calm', 'paint', projector('corpo'));
    // Boca aberta e redonda, com a língua
    smile.band('#7a1030', 0.011, [[-28, 224], [0, 222], [28, 224]], [[-28, 222], [-20, 194], [0, 182], [20, 194], [28, 222]], 14, 2, [1]);
    smile.band('#ff6f78', 0.0135, [[-15, 195], [0, 202], [15, 195]], [[-14, 192], [0, 186], [14, 192]], 10, 1, [1]);
    // Vinco no meio das pétalas de cima e sola das botas
    const petal = brush(500, 'flower', 'paint', projector('petalas'));
    petal.band('#d94400', 0.004, [[22, 392], [42, 402], [60, 408]], [[24, 387], [44, 396], [60, 406]], 6, 1, [1]);
    petal.band('#d94400', 0.004, [[-40, 392], [-58, 402], [-76, 408]], [[-42, 387], [-60, 396], [-76, 406]], 6, 1, [1]);
    brush(500, 'body', 'paint', projector('bota')).spot('#c9774a', 0.004, 50, 52, 22, 10, undefined, 14);
    crack(tools, 'corpo', [
      [[-82, 158, 2], [-66, 146, 10], [-50, 138, 14]],
      [[-24, 160, 2], [-34, 148, 10], [-50, 138, 14]],
      [[-50, 138, 14], [-44, 116, 11], [-52, 96, 2]],
    ]);
  },
});
