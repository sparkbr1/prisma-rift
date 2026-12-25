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

/**
 * Rosto dos capítulos 7 e 8: olho grande com íris e brilho, na luta com sobrancelha brava e boca de quem reclama;
 * livre, com olho sorridente (`laugh`) ou aberto e boca de alegria. Medidas em pixels da prancha, `U` por unidade.
 */
export const look = ({ projector, brush }, on, { U = 500, x, y, rx, ry, iris, night, skin, mouth, laugh, sad, brow = 1, lift = 0, lash }) => {
  const surface = projector(on), mouthOn = mouth && projector(mouth.on ?? on), [dark, light] = iris;
  for (const part of ['gaze', 'calm']) {
    const b = brush(U, part, 'paint', surface), angry = part === 'gaze', e = rx * 0.12 + 2;
    if (angry || !laugh) {
      b.spot(night, 0.005 + lift, x, y, rx + e, ry + e, undefined, 20);
      b.spot('#ffffff', 0.0075 + lift, x, y - 1, rx, ry, undefined, 20);
      b.spot(dark, 0.01 + lift, x - rx * 0.12, y - 1, rx * 0.74, ry * 0.86, undefined, 18);
      b.spot(light, 0.0125 + lift, x - rx * 0.12, y - ry * 0.38, rx * 0.58, ry * 0.42, undefined, 14);
      b.spot(night, 0.015 + lift, x - rx * 0.12, y + 1, rx * 0.4, ry * 0.5, undefined, 14);
      for (const s of [1, -1]) b.spot('#ffffff', 0.018 + lift, s * (x - rx * 0.12) - rx * 0.2, y + ry * 0.42, rx * 0.26, ry * 0.24, [1], 10);
      if (angry && !sad) {
        const [a, c, w] = [x - rx * 1.25, x + rx * 1.3, rx * 0.34 * brow];
        b.band(skin, 0.0165 + lift, [[a, y + ry * 0.18], [x, y + ry * 0.55], [c, y + ry * 0.95]], [[a, y + ry * 1.2], [x, y + ry * 1.22], [c, y + ry * 1.25]], 10, 1);
        b.band(night, 0.0205 + lift, [[a - 2, y + ry * 0.12], [x, y + ry * 0.5], [c, y + ry * 0.92]], [[a + 2, y + ry * 0.12 + w], [x, y + ry * 0.5 + w * 1.15], [c + 4, y + ry * 0.92 + w * 0.8]], 10, 1);
      } else if (angry) b.band(night, 0.0085 + lift, [[x - rx * 0.9, y + ry * 1.62], [x, y + ry * 1.45], [x + rx * 1.1, y + ry * 1.12]], [[x - rx * 0.8, y + ry * 1.62 + rx * 0.24], [x, y + ry * 1.45 + rx * 0.28], [x + rx * 1.15, y + ry * 1.12 + rx * 0.12]], 8, 1);
      if (lash) b.band(night, 0.0195 + lift, [[x + rx * 0.7, y + ry * 0.62], [x + rx * 1.65, y + ry * 0.95]], [[x + rx * 0.35, y + ry * 0.95], [x + rx * 1.6, y + ry * 1.05]], 4, 1);
    } else b.band(night, 0.01 + lift, [[x - rx, y - ry * 0.18], [x - rx * 0.55, y + ry * 0.38], [x, y + ry * 0.52], [x + rx * 0.55, y + ry * 0.38], [x + rx, y - ry * 0.18]], [[x - rx * 1.2, y - ry * 0.02], [x - rx * 0.62, y + ry * 0.62], [x, y + ry * 0.82], [x + rx * 0.62, y + ry * 0.62], [x + rx * 1.2, y - ry * 0.02]], 14, 1);
    if (!mouth) continue;
    const m = brush(U, part, 'paint', mouthOn), { y: my, w, h } = mouth, wine = mouth.wine ?? '#7a1030'; // `cheer`: a boca já sorri na luta
    if (angry && !mouth.cheer) {
      m.band(wine, 0.0085, [[-w * 0.85, my - h * 0.42], [-w * 0.5, my + h * 0.36], [0, my + h * 0.5], [w * 0.5, my + h * 0.36], [w * 0.85, my - h * 0.42]], [[-w * 0.85, my - h * 0.46], [-w * 0.4, my - h * 0.36], [0, my - h * 0.32], [w * 0.4, my - h * 0.36], [w * 0.85, my - h * 0.46]], 14, 2, [1]);
      m.band('#ff7a82', 0.011, [[-w * 0.5, my - h * 0.3], [0, my + h * 0.1], [w * 0.5, my - h * 0.3]], [[-w * 0.5, my - h * 0.36], [0, my - h * 0.27], [w * 0.5, my - h * 0.36]], 10, 1, [1]);
    } else {
      m.band(wine, 0.0085, [[-w, my + h * 0.5], [0, my + h * 0.42], [w, my + h * 0.5]], [[-w, my + h * 0.46], [-w * 0.68, my - h * 0.3], [0, my - h * 0.6], [w * 0.68, my - h * 0.3], [w, my + h * 0.46]], 14, mouth.rows ?? 2, [1]);
      m.band('#ff7a82', 0.011, [[-w * 0.5, my - h * 0.26], [0, my - h * 0.04], [w * 0.5, my - h * 0.26]], [[-w * 0.46, my - h * 0.36], [0, my - h * 0.5], [w * 0.46, my - h * 0.36]], 10, mouth.rows ?? 1, [1]);
    }
  }
};
