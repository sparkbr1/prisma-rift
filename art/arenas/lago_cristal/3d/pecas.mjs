// Lago de Cristal: cores e partes móveis. Peças modeladas no 3D Builds, em unidades do mundo da batalha
import { arena } from '../../receita.mjs';
const GEM = (x, y, z) => (y > 0.55 ? '#e2fffb' : x > 0.6 ? '#7ff5ea' : x > 0.05 ? '#2edfd9' : x > -0.6 ? '#17b4cf' : '#0f86b8');
const ICE = ['#7cc6ee', '#a8e0f8', '#e6fbff'];

export default arena('arenaCrystal', '#1c3565', { floesA: [0, -0.5, -11], floesB: [0, -0.5, -11] }, {
  gemas: [GEM],
  rochas: [['#22386e', '#304d82', '#4a6ca6'], { error: 0.3 }],
  neve: [['#bfe0f6', '#e2f4fd', '#ffffff'], { line: 0, error: 0.3 }],
  paredao: [['#1f3a74', '#2f5394', '#4673b4'], { line: 0 }],
  geleira: [ICE, { line: 0.6 }],
  pingentes: [['#9fdcf6', '#c9f1ff', '#ffffff'], { line: 0 }],
  placas_a: [ICE, { part: 'floesA', line: 0.6 }],
  placas_b: [ICE, { part: 'floesB', line: 0.6 }],
  espuma: [['#cdeefc', '#eefaff', '#ffffff'], { line: 0 }],
});
