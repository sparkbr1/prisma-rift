// Cristal Curativo: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { INK, allRound, boss, cut, gem, goldCut } from '../../chefes/receita.mjs';

const lilac = cut('#9a55b8', '#bd78dc', '#d896ed', '#f3d2ff');
const marble = cut('#cfc2cf', '#e9dee2', '#fff3e9', '#ffffff');
const green = cut('#2fb55c', '#4fe07a', '#61fa87', '#b9ffcb');
const solid = (part, facets) => gem(part, allRound(facets), { ink: INK });
const FLOAT = [0, 1.09, 0];

const totem = boss({
  size: 0.8,
  ink: '#241030',
  rooted: true,
  headPivot: FLOAT,
  crackPivot: FLOAT,
  crackOnHead: true,
  parts: { cross: { pivot: [0, 0.26, 0.26], role: 'lights' } },
  pieces: {
    base: solid('body', goldCut),
    pedestal: solid('body', marble),
    tampo: solid('body', goldCut),
    tampo_marmore: gem('body', marble, { ink: 0 }),
    cruz_moldura: solid('body', goldCut),
    cruz: gem('cross', green),
    prisma: solid('head', lilac),
  },
  paint({ projector, brush }) {
    // Veios do mármore
    const { line } = brush(500, 'body', 'paint', projector('pedestal'));
    line('#cbbcc9', 0.003, [[-150, 84], [-118, 112], [-92, 124], [-74, 160]], 7, 8, [1]);
    line('#cbbcc9', 0.003, [[78, 84], [96, 116], [126, 134]], 6, 6, [1]);
    line('#cbbcc9', 0.003, [[-120, 178], [-96, 190], [-78, 206]], 5, 5, [1]);
  },
});
// Não é chefe nem tem rosto: o prisma sobe e desce, o resto fica parado
const { head, gaze, calm, crack, deepCrack, ...parts } = totem.parts;
export default { ...totem, boss: false, parts: { ...parts, head: { pivot: FLOAT, role: 'head' }, crack, deepCrack } };
