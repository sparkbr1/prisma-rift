// A Vidraria do Amanhecer (fases 46 a 50). Peças modeladas no 3D Builds, em unidades do mundo da batalha.
// Cada fase mostra só os seus grupos: a lista fica em SEA_STAGES, em src/game/arenaScenery.ts.
import { arena } from '../../receita.mjs';
const TONS = {
  pedra: ['#262a44', 0], pedra2: ['#2e3350', 0.4], pedra3: [['#22263c', '#363b58', '#565c80'], 0.9], junta: ['#1b1e34', 0],
  cobre: [['#8a3416', '#d0642c', '#ffa066'], 0.9], cobre2: [['#74301a', '#b4562a', '#ea8c50'], 0.7], cobre3: [['#4c2420', '#7c3e2c', '#ae6440'], 0.6],
  ouro: [['#a86012', '#f0ae2c', '#ffe07c'], 0.8], ouro2: [['#8a4c14', '#cc8424', '#f4bc50'], 0.4], aco: [['#5a6480', '#98a4c0', '#dce6f8'], 0.3],
  brasa: ['#c43408', 0], fogo1: ['#ff8a14', 0], fogo2: ['#ffc42c', 0], fogo3: ['#fff2a8', 0], escuro: ['#2a1420', 0],
  ceu1: ['#c868c0', 0], ceu2: ['#f284b0', 0], ceu3: ['#ffa48c', 0], ceu4: ['#ffcc78', 0], sol: ['#fff0a0', 0],
  vulcao: ['#7c4a80', 0], vulcao2: ['#5c3468', 0], lava: ['#ff7a2c', 0], fumaca: ['#f8c0d4', 0], nuvem1: ['#e0a4dc', 0], nuvem2: ['#b880cc', 0],
  vidroA: [['#e86a10', '#ffa82c', '#ffe08a'], 0.7], vidroR: [['#b034b8', '#ee68d4', '#ffbcf0'], 0.7], vidroL: [['#1292b8', '#3cd0ec', '#b8f8ff'], 0.7],
  azul: [['#1492d0', '#48d0f8', '#c4f8ff'], 0.5], azul2: [['#1fb0c8', '#74ecec', '#e0ffff'], 0.5], brilho: ['#ffffff', 0],
  rosa: [['#d0409c', '#ff74c4', '#ffc4e8'], 0.4], verde: [['#2ca45c', '#6ce48c', '#ccffc8'], 0.4], ciano: [['#1c9cd4', '#54d8f8', '#ccf8ff'], 0.4], roxo: [['#6c34c4', '#a468f4', '#d8bcff'], 0.4], ouroclaro: [['#e89414', '#ffd048', '#fff4b0'], 0.4],
};
const PECAS = `muro_pedra2 muro_pedra muro_junta muro_cobre3 janela_ceu1 janela_ceu2 janela_ceu3 janela_ceu4 janela_sol janela_vulcao janela_vulcao2 janela_lava janela_fumaca janela_nuvem1 janela_nuvem2 janela_cobre3 janela_pedra2 lados_cobre lados_cobre2 lados_vidroA lados_ouro lados_cobre3 lados_vidroL lados_vidroR forno_pedra3 forno_cobre forno_cobre2 forno_brasa forno_fogo1 forno_fogo2 forno_fogo3 forno_ouro canos_cobre canos_cobre2 bancada_cobre2 bancada_cobre3 bancada_azul bancada_azul2 bancada_cobre bancada_aco bancada_fogo2 aro_ouro aro_ouro2 prisma_rosa prisma_azul prisma_verde prisma_ciano prisma_roxo prisma_ouroclaro bocas_cobre bocas_ouro bocas_fogo1 bocas_fogo2 bocas_escuro bocas_cobre2 vitral_pedra2 vitral_cobre vitral_rosa vitral_ouroclaro vitral_ciano vitral_verde vitral_azul vitral_roxo vitral_sol vitral_ouro bolhas_ciano bolhas_brilho bolhas_ouro2 bolhas_rosa bolhas_ouroclaro bolhas_ouro mesa_cobre mesa_cobre2 mesa_cobre3 mesa_pedra3 mesa_fogo1 mesa_fogo2 mesa_fogo3 mesa_ouro`.split(' ');
const grupos = [...new Set(PECAS.map((id) => id.split('_')[0]))];
export default arena('arenaGlassworks', '#120e22', Object.fromEntries(grupos.map((g) => [g, [0, 0, 0]])), Object.fromEntries(PECAS.map((id) => {
  const [part, tom] = id.split('_'), [cor, line] = TONS[tom];
  return [id, [cor, { part, line, flat: !line, error: 0.05 }]];
})));
