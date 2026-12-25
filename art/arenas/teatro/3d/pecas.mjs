// O Teatro do Avesso (fases 41 a 45). Peças modeladas no 3D Builds, em unidades do mundo da batalha.
// Cada fase mostra só os seus grupos: a lista fica em SEA_STAGES, em src/game/arenaScenery.ts.
// O biombo é objeto da luta: src/game/floorMarks.ts o mostra e coloca no lugar.
import { arena } from '../../receita.mjs';
const TONS = {
  ouro: [['#a85a14', '#eda42a', '#ffdc72'], 1], ouro2: [['#8a4414', '#c87a22', '#f0b048'], 0.7], claro: ['#fff0b4', 0],
  veludo: [['#8c0f2c', '#cf1c3a', '#f2485a'], 0.9], veludo2: ['#8f1230', 0], quente: [['#d8741a', '#ffb52e', '#ffe68a'], 0.9],
  madeira: [['#3a1a24', '#5c2c2e', '#7e4236'], 0.6], madeira2: [['#2e1420', '#4a2228', '#6a342e'], 0.4], palco: [['#6a3420', '#a85c2c', '#e09a4a'], 0.8],
  creme: ['#ffe2a8', 0], roxo: ['#5a2ab0', 0.5], lilas: ['#8a58e0', 0], sombra: ['#1c0f3c', 0], luz: ['#ffd83c', 0],
  escuro: ['#2a1028', 0], vidroR: [['#d81e5a', '#ff4c84', '#ffa4c0'], 0.7], vidroV: [['#3f9a28', '#7cd63e', '#d2ff8a'], 0.6], vidroA: [['#1478d8', '#38b0ff', '#a8e8ff'], 0.6],
  rocha: [['#33204c', '#523468', '#79507e'], 0.9], rocha2: [['#3a2048', '#68385c', '#a8604e'], 0.9],
  tabua: ['#3f2c58', 0.4], tabua2: ['#493464', 0.4], viga: [['#5a3a34', '#8a5638', '#bc8048'], 0.7],
  lona: ['#a08cae', 0.6], sarrafo: [['#8a5430', '#c8843e', '#eab468'], 0.6], lua: [['#d09018', '#ffd040', '#fff09a'], 0.9], corda: [['#7a5a3c', '#b48c58', '#dcb880'], 0.35], nuvem: [['#7a88c8', '#b4c4f4', '#e4ecff'], 0.8], saco: [['#7a5a48', '#b08c68', '#d8b88e'], 0.7],
  vidro: ['#8fd0ec', 0], azul: [['#0e6c84', '#1ea6b0', '#7ce8dc'], 0.9], folha: [['#1c6a44', '#2f9c54', '#80d468'], 0.5],
};
const PECAS = `arco_ouro arco_ouro2 arco_claro arco_veludo arco_veludo2 arco_madeira arco_madeira2 arco_palco panos_veludo panos_ouro tela_ouro2 tela_ouro tela_creme tela_claro roxa_ouro2 roxa_ouro roxa_roxo roxa_lilas roxa_sombra ribalta_ouro ribalta_luz ribalta_claro lados_escuro lados_veludo lados_ouro lados_ouro2 lados_vidroR lados_vidroV lados_vidroA lados_rocha lados_rocha2 plateia_ouro plateia_veludo plateia_quente cortina_veludo cortina_ouro cortina_veludo2 cortina_claro parede_tabua2 parede_tabua parede_viga coxia_lona coxia_sarrafo coxia_lua coxia_corda coxia_nuvem coxia_saco camarim_ouro camarim_vidro camarim_claro camarim_luz camarim_roxo camarim_lilas camarim_madeira camarim_madeira2 camarim_veludo camarim_azul camarim_quente flores_veludo flores_claro flores_folha flores_quente flores_lilas biombo_azul biombo_ouro biombo_claro`.split(' ');
const grupos = [...new Set(PECAS.map((id) => id.split('_')[0]))];
export default arena('arenaStage', '#160a26', Object.fromEntries(grupos.map((g) => [g, [0, 0, 0]])), Object.fromEntries(PECAS.map((id) => {
  const [part, tom] = id.split('_'), [cor, line] = TONS[tom];
  return [id, [cor, { part, line, flat: !line, error: 0.05 }]];
})));
