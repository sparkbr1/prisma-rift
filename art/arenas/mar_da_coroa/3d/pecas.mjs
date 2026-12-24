// Mar da Coroa das Marés (fases 16 a 20): cores e grupos. Peças modeladas no 3D Builds, em unidades do mundo da batalha.
// Cada fase mostra só os seus grupos: a lista fica em SEA_STAGES, em src/game/arenaScenery.ts.
import { arena } from '../../receita.mjs';
const still = [0, 0, 0];
const SAND = ['#b89a78', '#e6cfa2', '#fff0cf'], GRASS = ['#3d9a45', '#7cc342', '#aee05a'], CORAL = ['#b8304a', '#e8505a', '#ff8a86'], GOLD = ['#b97a22', '#eab744', '#ffe08a'];
const at = (part, more = {}) => ({ part, ...more });

export default arena('arenaSea', '#22335e', { baia: still, costa: still, recife: still, fundo: still, farol: still, orla: still }, {
  baia_rocha: [SAND, at('baia', { error: 0.3 })],
  baia_mato: [GRASS, at('baia', { line: 0.6, error: 0.3 })],
  baia_borda: [['#c9a878', '#f2dcb0', '#fff4d8'], at('baia', { line: 0.7 })],
  baia_gruta: [['#3e3352', '#57466a', '#6d5a80'], at('baia', { line: 0 })],
  baia_buzios: [['#d9785a', '#ffb48a', '#ffe0c0'], at('baia', { line: 0.7 })],
  baia_laje: [SAND, at('baia', { line: 0.7, error: 0.3 })],
  costa_rocha: [SAND, at('costa', { error: 0.3 })],
  costa_mato: [GRASS, at('costa', { line: 0.6, error: 0.3 })],
  costa_conchas: [['#d9828e', '#f6b0b0', '#ffd9cf'], at('costa')],
  costa_fresta: [GOLD, at('costa', { line: 0 })],
  recife_arcos: [SAND, at('recife', { error: 0.2 })],
  recife_corais: [CORAL, at('recife', { line: 0.6 })],
  recife_pedras: [SAND, at('recife', { line: 0.7, error: 0.3 })],
  fundo_rocha: [['#57567f', '#7f80aa', '#aab2d4'], at('fundo', { error: 0.3 })],
  farol_ilha: [['#5f5a86', '#8c86ac', '#b9b2cc'], at('farol', { error: 0.3 })],
  farol_torre: [['#b3a4c4', '#efe2e2', '#fffaf0'], at('farol')],
  farol_ouro: [GOLD, at('farol', { line: 0.5 })],
  farol_cupula: [['#2c4a94', '#4372c0', '#74a4e4'], at('farol')],
  farol_lampada: [['#4e5a82', '#7484ac', '#9fb0d0'], at('farol', { line: 0.4 })],
  farol_porta: [['#352a50', '#4a3a66', '#5e4c7c'], at('farol', { line: 0 })],
  farol_pier: [['#8d80a8', '#b9acc6', '#d8cedc'], at('farol', { line: 0.7 })],
  farol_concha: [['#d9708e', '#ff9fb0', '#ffd0d0'], at('farol', { line: 0.7 })],
  farol_pedestal: [GOLD, at('farol', { line: 0.7 })],
  orla_pedras: [SAND, at('orla', { error: 0.3 })],
  orla_corais: [CORAL, at('orla', { line: 0.6 })],
  orla_conchas: [['#e089a8', '#ffc0d0', '#ffe6e6'], at('orla', { line: 0.6 })],
  frente_conchas: [['#e089a8', '#ffc0d0', '#ffe6e6'], at('orla', { line: 0.6 })],
  orla_estrelas: ['#ffa83a', at('orla', { line: 0.6 })],
});
