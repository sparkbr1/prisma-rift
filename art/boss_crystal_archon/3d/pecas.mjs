// Arconte de Cristal: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { INK, boss, cut, gem, goldCut, ice, pair, piece } from '../../chefes/receita.mjs';

const GOLD = '#ffbc25', NIGHT = '#152c5a', TEAL = '#0a6b7c';
const gold = (part, more) => gem(part, goldCut, { ink: INK, ...more });
// As faces de trás também alternam entre claro e escuro
const diamond = (x, y, z) => {
  const side = x * -0.5 + Math.abs(z) * 0.55;
  if (y > 0) return side > 0.55 ? '#d5f7ff' : side > 0.2 ? '#7fd2ff' : '#3fa2f2';
  return side > 0.5 ? '#3a9df0' : side > 0.2 ? '#2482e4' : side > -0.2 ? '#1767c8' : '#0f4fa8';
};
const eyes = (b, calm) => {
  const { band, spot } = b;
  const y = calm ? 566 : 564, tall = calm ? 13 : 17;
  spot('#0a4f8c', 0.004, 41, y, 21, tall + 4, undefined, 14);
  spot('#1fb4f5', 0.006, 41, y, 18, tall, undefined, 14);
  spot('#9df1ff', 0.008, 41, y - 5, 12, tall * 0.55, undefined, 12);
  for (const side of [1, -1]) spot('#ffffff', 0.01, side * 41 - 5, y + 6, 5, 5, [1], 8);
  // Pálpebra: caída por fora na tristeza, arco tranquilo depois do resgate
  if (calm) band(NIGHT, 0.011, [[17, 572], [41, 579], [65, 570]], [[17, 590], [41, 594], [66, 588]], 8, 1);
  else band(NIGHT, 0.011, [[17, 586], [41, 576], [65, 560]], [[17, 594], [42, 594], [68, 588]], 8, 1);
  if (calm) band(GOLD, 0.008, [[20, 590], [42, 597], [66, 588]], [[20, 598], [42, 606], [68, 590]], 8, 1);
  else band(GOLD, 0.008, [[13, 594], [40, 590], [66, 572]], [[14, 606], [44, 601], [69, 574]], 8, 1);
  if (calm) band('#ffd98a', 0.006, [[-18, 540], [0, 533], [18, 540]], [[-18, 541], [0, 538], [18, 541]], 8, 1, [1]);
};

export default boss({
  size: 1.06,
  ink: '#0b1430',
  headPivot: [0, 1.0, -0.02],
  crackPivot: [0, 0.62, 0.2],
  parts: {
    halo: { pivot: [0, 1.274, -0.208], role: 'halo' },
    shards: { pivot: [0, 0, 0], role: 'orbiters' },
  },
  pieces: {
    corpo: gem('body', diamond, { ink: INK }),
    cabeca: piece('head', NIGHT, 0.35),
    tiara: piece('head', GOLD, 0.3),
    protetores: piece('head', GOLD, 0.35, pair),
    coroa_centro: gem('head', ice),
    coroa_lado: gem('head', ice, pair),
    diadema: gold('head'),
    diadema_joia: gem('head', ice, { ink: INK * 0.5 }),
    aro: piece('halo', GOLD, 0.6),
    capa: piece('body', TEAL, 0.35),
    capa_barra: piece('body', GOLD, 0.35),
    gola: piece('body', TEAL, 0.3),
    gola_friso: piece('body', GOLD, 0.3),
    broche: gold('body'),
    broche_joia: gem('body', ice, { ink: INK * 0.5 }),
    lasca_a1: gem('shards', ice), lasca_a2: gem('shards', ice), lasca_b1: gem('shards', ice), lasca_b2: gem('shards', ice),
  },
  paint({ projector, brush }) {
    const face = projector('cabeca');
    eyes(brush(500, 'gaze', 'paint', face), false);
    eyes(brush(500, 'calm', 'paint', face), true);
  },
});
