// O Avesso da Árvore (fases 36 a 40). Peças modeladas no 3D Builds, em unidades do mundo da batalha.
// Cada fase mostra só os seus grupos: a lista fica em SEA_STAGES, em src/game/arenaScenery.ts.
// Gotinha, abrigo, laço e luzinha são objetos da luta: src/game/floorMarks.ts mostra e move cada um.
import { arena } from '../../receita.mjs';
const still = [0, 0, 0];
const TONS = {
  casca: [['#4a1f2c', '#94492f', '#d98148'], 1], casca2: [['#33203c', '#6a3440', '#a35a44'], 0.7], placa: [['#6e2c2a', '#b4603a', '#e8975a'], 0.5],
  musgo: [['#17503f', '#2f8a4e', '#86cc5c'], 0.6], talo: [['#6aa4e8', '#a8d8ff', '#e8fbff'], 0.5], brilho: ['#7ff0ff', 0], chapeu: [['#1746b8', '#2a86f6', '#74ccff'], 0.8], pinta: ['#d8f8ff', 0],
  seiva: [['#e07a08', '#ffb01c', '#ffe27a'], 0.5], brasa: ['#7a2410', 0], claro: ['#fff2b0', 0], agua: [['#0e8ec8', '#34d0f0', '#c0fbff'], 0.6],
  aro: [['#7c3a26', '#d08a4c', '#ffc884'], 0.6], oco: ['#4a1a1c', 0], fundo: ['#2a0e1c', 0], serragem: [['#b07444', '#eabd80', '#fff0c8'], 0.5],
  ambar: ['#c86a10', 0], ouro: [['#f0a010', '#ffd23a', '#fff2a0'], 0.7], luz: ['#fffbe0', 0], raizouro: [['#a8540e', '#f0a024', '#ffdc70'], 0.7], azul: [['#0c56c8', '#2ca4ff', '#c0f4ff'], 0.7],
};
const PIVOS = { gotaA: [2.12, 2.18, -10], gotaB: [3.59, 2.74, -10], gotaC: [5.2, 3.33, -10.1] };
const PECAS = `copa_casca copa_casca2 copa_seiva copa_musgo copa_talo copa_brilho copa_chapeu copa_pinta tronco_casca tronco_placa fenda_brasa fenda_seiva fenda_claro furos_aro furos_oco furos_brasa furos_fundo furos_serragem chuva_casca chuva_musgo chuva_talo chuva_brilho chuva_chapeu chuva_pinta gotaA_agua gotaA_claro gotaB_agua gotaB_claro gotaC_agua gotaC_claro berco_casca berco_musgo berco_brasa berco_ambar berco_ouro berco_luz berco_talo berco_brilho berco_chapeu raizmae_casca raizmae_casca2 raizmae_raizouro raizmae_ouro raizmae_luz raizmae_azul raizmae_talo raizmae_brilho raizmae_chapeu gotinha_agua gotinha_claro abrigo_ouro abrigo_luz abrigo_raizouro laco_casca luzinha_ouro luzinha_luz luzinha_casca`.split(' ');
const grupos = [...new Set(PECAS.map((id) => id.split('_')[0]))];
export default arena('arenaTree', '#120f2c', { ...Object.fromEntries(grupos.map((g) => [g, still])), ...PIVOS }, Object.fromEntries(PECAS.map((id) => {
  const [part, tom] = id.split('_'), [cor, line] = TONS[tom];
  // A água das gotas pequenas e o claro sobre ela seguem a mesma cor em toda a árvore
  return [id, [id === 'gotinha_claro' || /^gota.*claro$/.test(id) ? '#f0ffff' : cor, { part, line, flat: !line, error: 0.05 }]];
})));
