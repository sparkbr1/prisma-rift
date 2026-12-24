// O que os cinco mobs padrão têm em comum na conversão feita por art/kitsune_sol/3d/montar.mjs. Medidas em pixels: 500 = 1 unidade
export const INK = 0.012;
export const GOLD = '#ffbc25', LINE = '#1d1626';

/** Cada face de cristal ou metal ganha um tom fixo, do escuro ao claro */
export const cut = (dark, base, light, white = light) => (x, y, z) => {
  const sun = x * -0.45 + y * 0.62 + z * 0.5;
  return sun > 0.78 ? white : sun > 0.45 ? light : sun > 0 ? base : dark;
};
export const goldCut = cut('#c97708', '#f2a015', GOLD, '#ffe27a');

const pair = { pair: true };
export const piece = (color, error, more) => ({ part: 'body', layer: 'skin', color, ink: INK, error, ...more });
export const gem = (facets, more) => ({ part: 'body', layer: 'paint', facets, ink: INK * 0.7, error: 0.05, ...more });

/** Placas e brasas ficam em partes próprias, que o jogo só mostra na variação certa; a fenda também sai inteira */
export const mob = ({ size, parts, pieces, paint }) => ({
  size,
  ink: LINE,
  // Uma camada só para todas as cores: menos chamadas de desenho com seis mobs na tela
  layers: { skin: { color: '#ffffff', shade: 150, shadeSteps: 3, glow: 0.16 }, paint: { color: '#ffffff', flat: true } },
  parts: {
    body: { pivot: [0, 0, 0] },
    // O olhar da luta e o de depois da libertação: o jogo mostra um de cada vez
    gaze: { pivot: [0, 0, 0], role: 'gaze' },
    calm: { pivot: [0, 0, 0], role: 'calm' },
    ...parts,
    crack: { pivot: [0, 0, 0], role: 'crack' },
    armor: { pivot: [0, 0, 0], role: 'armor' },
    embers: { pivot: [0, 0, 0], role: 'embers' },
  },
  pieces: {
    ...pieces,
    placas: gem(cut('#5d6b8c', '#8c9cbd', '#b8c6e0', '#eef4ff'), { part: 'armor', ink: INK, ...pair }),
    brasas: gem(cut('#e8341c', '#ff6a1e', '#ffa62e', '#ffe45c'), { part: 'embers' }),
  },
  paint,
});

export const face = ({ projector, brush }, on, part = 'body') => {
  const surface = projector(on), b = brush(500, part, 'paint', surface);
  return {
    ...b,
    /** Olho grande com pupila; `dark` é a borda dos cílios */
    eye(x, y, rx, ry, { white = '#fff8ec', iris = ['#a8560a', '#f6a216', '#ffd45a'], dark = '#24140f' } = {}) {
      if (white) {
        b.spot(dark, 0.004, x + 1, y + 2, rx + 5, ry + 4, undefined, 14);
        b.spot(white, 0.006, x, y, rx, ry, undefined, 14);
      }
      const k = white ? 0.66 : 1;
      const [a, c] = [rx * k, ry * (white ? 0.88 : 1)], cx = white ? x - rx * 0.16 : x;
      b.spot(iris[0], 0.008, cx, y, a, c, undefined, 14);
      if (white) {
        b.spot(iris[1], 0.0095, cx, y - c * 0.22, a * 0.82, c * 0.72, undefined, 12);
        b.spot(iris[2], 0.011, cx, y - c * 0.5, a * 0.52, c * 0.34, undefined, 10);
        b.spot(dark, 0.0125, cx, y + c * 0.08, a * 0.42, c * 0.5, undefined, 10);
      }
      for (const side of [1, -1]) b.spot('#ffffff', 0.014, side * cx - a * 0.3, y + c * 0.48, a * 0.3, c * 0.26, [1], 8);
    },
    /** Olho fechado de quem ri, em arco para cima */
    laugh: (color, x, y, rx, h, w) => b.band(color, 0.012, [[x - rx, y - 2], [x - rx * 0.55, y + h * 0.8], [x, y + h], [x + rx * 0.55, y + h * 0.8], [x + rx, y - 2]], [[x - rx - w * 0.5, y + 1], [x - rx * 0.62, y + h * 0.8 + w * 0.9], [x, y + h + w], [x + rx * 0.62, y + h * 0.8 + w * 0.9], [x + rx + w * 0.5, y + 1]], 10, 1),
    /** Sobrancelha relaxada, em arco */
    arch: (color, x0, x1, y, h, w) => b.band(color, 0.008, [[x0, y], [(x0 + x1) / 2, y + h], [x1, y]], [[x0, y + w * 0.5], [(x0 + x1) / 2, y + h + w], [x1, y + w * 0.5]], 8, 1),
    /** Sorriso com os cantos para cima, centrado em x = 0 */
    smile: (color, y, w, h, width) => b.line(color, 0.012, [[-w, y + h], [-w * 0.55, y + h * 0.2], [0, y], [w * 0.55, y + h * 0.2], [w, y + h]], width, 10, [1]),
    /** Boca aberta de alegria, com a língua */
    grin(dark, y, w, h) {
      b.band(dark, 0.011, [[-w, y + h], [0, y + h * 0.82], [w, y + h]], [[-w, y + h - 1], [0, y - h * 0.5], [w, y + h - 1]], 12, 2, [1]);
      b.spot('#ff8f8a', 0.0135, 0, y + h * 0.28, w * 0.42, h * 0.24, [1], 10);
    },
    /** Sobrancelha preocupada: alta por dentro, caída por fora */
    brow: (color, x0, y0, x1, y1, w) => b.band(color, 0.008, [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 + w * 0.15], [x1, y1]], [[x0 + w * 0.3, y0 + w], [(x0 + x1) / 2 + w * 0.2, (y0 + y1) / 2 + w * 1.25], [x1 + 2, y1 + 2]], 6, 1),
  };
};

/** Fenda violeta em Y: `arms` são linhas [x, y, largura] em pixels, vistas de frente */
export const crack = ({ projector, paint }, on, arms, inner = '#f0b0ff') => {
  const surface = projector(on);
  for (const [color, grow, lift] of [['#9a1cf0', 1, 0.007], [inner, 0.45, 0.0095]]) for (const arm of arms) {
    const edge = (side) => arm.map(([x, y, w], i) => {
      const [a, b] = [arm[Math.max(0, i - 1)], arm[Math.min(arm.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [(x - (side * (b[1] - a[1]) * w * grow) / 2 / l) / 500, (y + (side * (b[0] - a[0]) * w * grow) / 2 / l) / 500];
    });
    const [from, to] = [edge(1), edge(-1)];
    const at = (points, u) => { const x = u * (points.length - 1), i = Math.min(points.length - 2, Math.floor(x)); return points[i].map((c, k) => c + (points[i + 1][k] - c) * (x - i)); };
    paint('crack', 'paint', color, surface, lift, (u, v) => { const p = at(from, u), q = at(to, u); return p.map((c, k) => c + (q[k] - c) * v); }, arm.length - 1, 1, [1]);
  }
};
/** O mesmo Y para todos, centrado em (0, y) e com meia largura `s` */
export const crackY = (y, s, down = s * 1.2) => [
  [[-s, y + s * 0.62, 3], [-s * 0.72, y + s * 0.26, s * 0.2], [-s * 0.42, y + s * 0.24, s * 0.22], [0, y - s * 0.08, s * 0.3]],
  [[s, y + s * 0.62, 3], [s * 0.7, y + s * 0.24, s * 0.2], [s * 0.4, y + s * 0.22, s * 0.22], [0, y - s * 0.08, s * 0.3]],
  [[0, y + s * 0.1, s * 0.3], [s * 0.1, y - down * 0.35, s * 0.24], [-s * 0.05, y - down * 0.6, s * 0.2], [0, y - down, 2]],
];
