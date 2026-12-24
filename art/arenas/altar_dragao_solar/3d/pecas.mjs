// Altar do Dragão Solar: cores e partes móveis. Peças modeladas no 3D Builds, em unidades do mundo da batalha
import { arena } from '../../receita.mjs';
const STONE = ['#352c46', '#51455f', '#7a6880'], GOLD = ['#b8691c', '#eba444', '#ffd37a'], RED = ['#7c1a30', '#af2331', '#d8433c'], TILE = ['#241b30', '#3a2f46', '#5a4a64'];
const pair = { pair: true }, thin = { pair: true, line: 0.6 };

export default arena('arenaAltar', '#2a1430', { flameL: [-2.9, 1.68, -9.7], flameR: [2.9, 1.68, -9.7] }, {
  patamar: [STONE],
  patamar_friso: [GOLD, { pair: true, line: 0 }],
  escada: [['#40354f', '#67586f', '#a08a92'], { line: 0.6 }],
  escada_lados: [GOLD, thin],
  pedestais: [STONE, pair],
  pedestais_friso: [GOLD, thin],
  tacas: [GOLD, pair],
  chama_e: ['#ff8420', { part: 'flameL', line: 0 }],
  miolo_e: ['#ffe45c', { part: 'flameL', line: 0 }],
  chama_d: ['#ff8420', { part: 'flameR', line: 0 }],
  miolo_d: ['#ffe45c', { part: 'flameR', line: 0 }],
  postes: [STONE, thin],
  postes_topo: [GOLD, { pair: true, line: 0 }],
  grades: [RED, { pair: true, line: 0 }],
  colunas: [RED, thin],
  vigas: [RED, { line: 0.6 }],
  colunas_pe: [GOLD, { pair: true, line: 0 }],
  brasao: [GOLD, { line: 0 }],
  telhado_alto: [TILE, { error: 0.12 }],
  beiral_alto: [GOLD, { line: 0.6 }],
  telhado_medio: [TILE, { pair: true, error: 0.12 }],
  beiral_medio: [GOLD, thin],
  telhado_lado: [TILE, { pair: true, error: 0.12 }],
  beiral_lado: [GOLD, thin],
  ponteira: [GOLD, { line: 0.6 }],
  pedras: [['#4a3a58', '#6b5a74', '#8f7a90'], { pair: true, error: 0.2 }],
  moitas: [['#2a6a3e', '#3d9a45', '#6cba4c'], { pair: true, error: 0.3 }],
});
