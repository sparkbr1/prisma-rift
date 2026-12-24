// Soberano da Tempestade: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { INK, boss, cut, gem, pair, piece } from '../../chefes/receita.mjs';

const CLOUD = '#7434cc', DARK = '#4a1d8c', SILVER = '#cfcbe2', NIGHT = '#10091c', DEEP = '#35126e', LIGHT = '#a25ff0';
const silver = cut('#7f7a9c', '#a9a5c2', '#d6d3e6', '#ffffff');
const bolt = (part) => ({ part, layer: 'paint', color: '#f4fdff', ink: 0, error: 0.05 });
const edge = (part) => ({ ...bolt(part), color: '#2f9dff', ink: INK * 0.8 });

export default boss({
  size: 1.04,
  ink: '#12081f',
  layers: { cloud: { color: '#ffffff', shade: 112, shadeSteps: 4, glow: 0.1 } },
  headPivot: [0, 1.02, -0.02],
  crackPivot: [0, 0.91, 0.3],
  parts: {
    arm: { pivot: [0.36, 0.94, -0.03], role: 'arm', twin: true },
    crown: { pivot: [0, 1.34, 0.08], role: 'lights' },
    drift: { pivot: [-0.6, 1.17, 0.06], role: 'drifter' },
  },
  pieces: {
    rosto: piece('head', NIGHT, 0.4),
    capuz: piece('head', CLOUD, 0.9, { layer: 'cloud' }),
    ombros: piece('body', CLOUD, 0.9, { layer: 'cloud', ...pair }),
    costas: piece('body', CLOUD, 0.9, { layer: 'cloud' }),
    tronco: piece('body', DARK, 0.8),
    saia: piece('body', CLOUD, 0.9, { layer: 'cloud' }),
    cinto: piece('body', SILVER, 0.3),
    fivela: gem('body', silver, { ink: INK }),
    avental_friso: piece('body', SILVER, 0.2),
    avental: piece('body', DARK, 0.2, { ink: 0 }),
    barra: piece('body', SILVER, 0.4),
    moldura: gem('body', silver, { ink: INK }),
    nucleo: piece('body', NIGHT, 0.05, { ink: 0, layer: 'paint' }),
    bracos: piece('arm', '#5b27a8', 0.7),
    punhos: piece('arm', SILVER, 0.4),
    botas: piece('body', DARK, 0.6, pair),
    botas_cano: piece('body', SILVER, 0.4, pair),
    botas_sola: piece('body', SILVER, 0.3, pair),
    coroa: piece('head', SILVER, 0.25),
    coroa_joia: gem('head', silver),
    ...Object.fromEntries(['centro', 'direito', 'esquerdo'].flatMap((id) => [[`raio_${id}`, bolt('crown')], [`raio_${id}_borda`, edge('crown')]])),
    raio_solto: bolt('drift'),
    raio_solto_borda: edge('drift'),
  },
  paint({ projector, brush }) {
    const face = projector('rosto');
    for (const [part, calm] of [['gaze', false], ['calm', true]]) {
      const { band, spot } = brush(500, part, 'paint', face);
      if (calm) {
        spot('#5cc4ff', 0.006, 29, 590, 17, 14, undefined, 14);
        spot('#f4fdff', 0.008, 29, 590, 12, 10, undefined, 14);
        band(NIGHT, 0.01, [[8, 598], [29, 602], [50, 597]], [[8, 612], [29, 614], [50, 611]], 6, 1);
      } else {
        band('#5cc4ff', 0.006, [[9, 582], [26, 571], [50, 586], [58, 612]], [[9, 582], [22, 597], [42, 610], [58, 612]], 10, 2);
        band('#f4fdff', 0.008, [[14, 583], [27, 577], [46, 590], [53, 606]], [[14, 583], [24, 594], [41, 604], [53, 606]], 10, 2);
      }
    }
    // Espirais: um traço escuro que se enrola e uma faixa clara por cima da nuvem
    const curl = (b, cx, cy, r, sides, flip = 1) => {
      const at = (t, k) => { const a = 2.5 - t * 7.4, q = r * (1 - t * 0.82) * k; return [cx + flip * Math.cos(a) * q, cy + Math.sin(a) * q]; };
      const T = Array.from({ length: 15 }, (_, i) => i / 14), w = (t) => 0.02 + 0.16 * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.05));
      b.band(DEEP, 0.006, T.map((t) => at(t, 1 - w(t))), T.map((t) => at(t, 1 + w(t) * 0.5)), 34, 1, sides);
      const H = [0.02, 0.09, 0.16, 0.24, 0.32];
      b.band(LIGHT, 0.005, H.map((t, i) => at(t, 0.92 - [0.02, 0.16, 0.22, 0.16, 0.02][i])), H.map((t) => at(t, 0.9)), 12, 1, sides);
    };
    curl(brush(500, 'body', 'paint', projector('ombros')), 128, 516, 62);
    curl(brush(500, 'body', 'paint', projector('costas', 180)), 0, 484, 104, [1]);
    curl(brush(500, 'body', 'paint', projector('ombros', 90)), -2, 500, 70, [1]);
    curl(brush(500, 'body', 'paint', projector('ombros', -90)), 2, 500, 70, [1], -1);
    // Brilho em meia-lua no alto das nuvens
    const shine = (part, on, turn, list, sides) => {
      const b = brush(500, part, 'paint', projector(on, turn));
      for (const [x, y, w, h] of list) b.band(LIGHT, 0.005, [[x - w, y - h], [x - w * 0.45, y - h * 0.1], [x + w * 0.3, y - h * 0.02], [x + w, y - h * 0.9]], [[x - w, y - h], [x - w * 0.5, y + h * 0.5], [x + w * 0.3, y + h * 0.6], [x + w, y - h * 0.9]], 10, 1, sides);
    };
    shine('body', 'ombros', 0, [[222, 548, 36, 16], [232, 478, 28, 14], [160, 436, 48, 14], [226, 388, 28, 12]]);
    shine('body', 'saia', 0, [[88, 312, 36, 13], [122, 224, 42, 16]]);
    shine('body', 'saia', 180, [[84, 236, 48, 14], [0, 308, 60, 14]]);
    shine('head', 'capuz', 0, [[128, 652, 34, 16], [54, 662, 30, 10], [-22, 722, 40, 12]], [1]);
    shine('head', 'capuz', 0, [[-128, 652, 34, 16], [-54, 662, 30, 10]], [1]);
    shine('head', 'capuz', 180, [[40, 700, 46, 16], [-70, 682, 44, 14], [130, 640, 32, 14], [-130, 640, 32, 14]], [1]);
  },
});
