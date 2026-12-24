// Planície de Brisa: cores e partes móveis. Peças modeladas no 3D Builds, em unidades do mundo da batalha
import { arena } from '../../receita.mjs';
const LEAF = ['#5da32a', '#86cc34', '#b4e64c'], BUSH = ['#1f7050', '#2c9048', '#52b648'], WOOD = ['#7d4a22', '#a86a30', '#d09a50'];

export default arena('arenaMeadow', '#1d4a3e', { rotor: [4.2, 2.379, -11.2], crown: [1.55, 1.4, -11.6] }, {
  colinas: [['#5fae3c', '#86cc48', '#a6de58'], { line: 0, error: 0.5 }],
  torre: [['#d9bd92', '#f3dfba', '#fff4dc']],
  pedras: [['#d3b98c', '#e2cda4', '#eddcb8'], { line: 0 }],
  cupula: [['#8c2a2a', '#b84130', '#dc6340']],
  porta: [['#6a3818', '#8a4a22', '#a86030'], { line: 0.7 }],
  pas: [WOOD, { part: 'rotor', line: 0.7 }],
  cubo: [['#d98a14', '#ffc22e', '#ffe27a'], { part: 'rotor', line: 0.7 }],
  tronco: [WOOD, { error: 0.25 }],
  copa: [LEAF, { part: 'crown', error: 0.3 }],
  cerca: [WOOD, { line: 0.7 }],
  rochas: [['#7f8a8a', '#b0b2a8', '#d9d5c4'], { error: 0.3 }],
  arbustos: [BUSH, { error: 0.4 }],
  flores_rosa: [['#e0608e', '#ff94b8', '#ffb6cf'], { line: 0 }],
  capim: [['#23804a', '#36a340', '#5cc04a'], { line: 0 }],
  margaridas: ['#ffffff', { line: 0 }],
  miolos: ['#ffb81f', { line: 0 }],
});
