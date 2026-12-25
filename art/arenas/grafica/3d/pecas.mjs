// Gráfica das Salinas (fases 31 a 35): o que se soma ao arquivo da estação. Peças modeladas no 3D Builds, em unidades do mundo da batalha.
// Cada fase mostra só os seus grupos: a lista fica em SEA_STAGES, em src/game/arenaScenery.ts.
// Alavancas, chapa e cópia são objetos da luta: src/game/floorMarks.ts mostra e move cada um.
import { arena } from '../../receita.mjs';
const still = [0, 0, 0];
const TEAL = ['#0e3a48', '#1a6470', '#38a09c'], COBRE = ['#7a3428', '#c8713c', '#f6b06a'], FERRO = ['#231f3a', '#3a3558', '#5d5784'];
const TONS = {
  verde: [TEAL, 0.7], cobre: [COBRE, 0.45], vidro: ['#ffc85a', 0.3], telha: [['#123f52', '#1f7280', '#4fb4ac'], 0.8], parede: [['#0b2f3d', '#14505c', '#27808a'], 0.4],
  pedra: [['#7f7690', '#b9aab4', '#e8dcd6'], 0.6], madeira: [['#5e2c26', '#a9582e', '#e29450'], 0.6], madeira2: [['#3a1c34', '#8a4a34', '#c87c44'], 0.6], gaveta: [['#6a3a2e', '#b8703c', '#eaa860'], 0.4],
  rubro: [['#8a1038', '#d8264e', '#ff6a7c'], 0.7], azul: [['#0f4a86', '#1f86c4', '#5cc4ec'], 0.7], roxo: [['#3c2496', '#6a48dc', '#a488ff'], 0.7], ciano: [['#0a7490', '#1cb4c4', '#7aeaea'], 0.7],
  papel: [['#b8accc', '#f4ecf4', '#ffffff'], 0.6], dobra: ['#c3aee0', 0], letra: ['#6a5a8c', 0], selo: ['#e8304a', 0], sal: [['#a79fd2', '#e6e0f6', '#ffffff'], 0.6],
  ferro: [FERRO, 0.7], amarela: [['#d88a14', '#ffc928', '#ffec7a'], 0.8],
};
const PIVOS = { roda: [-2.8, 1.66, -9.45], dente: [-1.86, 0.88, -9.4], folhasA: [0, 2.22, -10], folhasB: [0, 2.67, -12.6] };
const GRUPOS = { pre: 'prensa', var: 'varal', arq: 'arquivo' };
const PECAS = `pre_verde pre_cobre pre_rubro pre_azul pre_roxo pre_papel pre_letra pre_selo pre_dobra roda_cobre dente_cobre mesa_madeira mesa_papel mesa_ciano mesa_cobre mesa_rubro mesa_roxo var_verde var_cobre folhasB_papel folhasB_letra folhasB_cobre folhasB_selo folhasA_papel folhasA_letra folhasA_cobre folhasA_selo var_sal var_papel rolos_rubro rolos_cobre rolos_azul rolos_roxo rolos_verde rolos_madeira rolos_papel arq_pedra arq_cobre arq_parede arq_verde arq_telha arq_vidro arq_madeira arq_gaveta arq_rubro arq_azul arq_roxo arq_papel arq_madeira2 arq_sal guarda_amarela guarda_cobre alavancaA_ferro alavancaA_cobre caboA_cobre caboA_selo alavancaB_ferro alavancaB_cobre caboB_cobre caboB_selo chapa_ferro chapa_cobre chapa_papel chapa_letra copia_papel copia_ciano copia_letra`.split(' ');
const grupos = [...new Set(PECAS.map((id) => id.split('_')[0]))].map((g) => GRUPOS[g] ?? g);
export default arena('arenaPress', '#1d1a3e', { ...Object.fromEntries(grupos.map((g) => [g, still])), ...PIVOS }, Object.fromEntries(PECAS.map((id) => {
  const [grupo, tom] = id.split('_'), [cor, line] = TONS[tom];
  return [id, [cor, { part: GRUPOS[grupo] ?? grupo, line, flat: !line, error: tom === 'sal' ? 0.3 : 0.05 }]];
})));
