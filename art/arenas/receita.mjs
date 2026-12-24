// O que as três arenas têm em comum na conversão feita por art/kitsune_sol/3d/montar.mjs
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a, b, t) => '#' + channels(a).map((c, i) => Math.round(c + (channels(b)[i] - c) * t).toString(16).padStart(2, '0')).join('');

/** Três tons chapados por face, com sol vindo da direita e de cima: o cenário não gasta luz nem textura no jogo. */
export const tones = (shade, base, light) => (x, y, z) => {
  const sun = x * 0.5 + y * 0.72 + z * 0.48;
  return sun > 0.7 ? light : sun > 0.2 ? base : shade;
};

/** `unit`: 1 unidade do modelo = 12 unidades do mundo. `parts` são as partes que se mexem, com pivôs em unidades do mundo. */
export const arena = (module, ink, parts, pieces) => ({
  module,
  size: 12,
  ink,
  layers: { paint: { color: '#ffffff', flat: true } },
  parts: Object.fromEntries(Object.entries({ still: [0, 0, 0], ...parts }).map(([name, pivot]) => [name, { pivot: pivot.map((c) => c / 12) }])),
  view: { span: 1.75, center: [0, 0.1, -0.85], elevations: [4, 26, 50], turns: [-75, -45, -20, 0, 20, 45, 75] },
  pieces: Object.fromEntries(
    Object.entries(pieces).map(([name, [colors, { part = 'still', line = 1, error = 0.05, ...more } = {}]]) => [
      name,
      { part, layer: 'paint', ink: line * 0.0032, error, facets: typeof colors === 'function' ? colors : Array.isArray(colors) ? tones(...colors) : () => colors, ...more },
    ])
  ),
});
