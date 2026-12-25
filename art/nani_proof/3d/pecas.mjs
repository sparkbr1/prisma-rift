// Cópia de Nani: a mesma polva da chefe, com chapéu roxo, cara brava e malha mais leve (são duas por batalha)
import { LINE, paint, parts, pieces } from '../../boss_nani/3d/pecas.mjs';

const pivot = [0, 0.66, 0];
export default {
  size: 1.02,
  ink: LINE,
  layers: { skin: { color: '#ffffff', shade: 150, shadeSteps: 3, glow: 0.16 }, paint: { color: '#ffffff', flat: true } },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot, role: 'head' },
    gaze: { pivot, role: 'gaze' },
    calm: { pivot, role: 'calm' },
    ...parts,
  },
  pieces: pieces(['#5414a8', '#7420d8', '#9438f6', '#b46cff'], 2.6),
  paint: paint('brava'),
};
