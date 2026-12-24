// O que os chefes têm em comum na conversão feita por art/kitsune_sol/3d/montar.mjs. Medidas em pixels: 500 = 1 unidade
import { cut } from '../mobs/receita.mjs';
export { cut, goldCut } from '../mobs/receita.mjs';

/** Tons para figuras vistas dos dois lados: as costas recebem a mesma luz da frente */
export const allRound = (facets) => (x, y, z) => facets(z < 0 ? -x : x, y, Math.abs(z));

export const INK = 0.0095;
export const pair = { pair: true };
export const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
export const gem = (part, facets, more) => ({ part, layer: 'paint', facets, ink: INK * 0.7, error: 0.05, ...more });
export const ice = cut('#1b8fdc', '#27c9ff', '#8defff', '#e6fcff');

export const rift = (part, color) => ({ part, layer: 'rift', color, ink: 0, error: 0.8 });

/** `gaze` é o olhar da batalha, `calm` o de depois do resgate; a rachadura e os ramos da fúria são peças soltas */
export const boss = ({ size, ink, rooted, layers, parts, pieces, crackPivot, crackOnHead, headPivot, paint }) => ({
  size,
  ink,
  boss: true,
  rooted,
  layers: {
    skin: { color: '#ffffff', shade: 150, shadeSteps: 3, glow: 0.16 },
    ...layers,
    paint: { color: '#ffffff', flat: true },
    rift: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: headPivot, role: 'head' },
    gaze: { pivot: headPivot, role: 'gaze' },
    calm: { pivot: headPivot, role: 'calm' },
    ...parts,
    crack: { pivot: crackPivot, role: 'crack', onHead: crackOnHead },
    deepCrack: { pivot: crackPivot, role: 'deepCrack', onHead: crackOnHead },
  },
  pieces: {
    ...pieces,
    rachadura: rift('crack', '#a51cf5'),
    rachadura_luz: rift('crack', '#ffd9ff'),
    rachadura_funda: rift('deepCrack', '#a51cf5'),
    rachadura_funda_luz: rift('deepCrack', '#ffd9ff'),
  },
  paint,
});
