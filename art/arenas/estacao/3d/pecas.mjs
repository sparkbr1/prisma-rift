// A Estação que Ninguém Ouvia (fases 26 a 30): cores e grupos. Peças modeladas no 3D Builds, em unidades do mundo da batalha.
// Cada fase mostra só os seus grupos: a lista fica em SEA_STAGES, em src/game/arenaScenery.ts.
// Flor, carta, trem e via são objetos da luta: o renderer3d.ts mostra e move cada um.
import { arena } from '../../receita.mjs';
const still = [0, 0, 0];
const TEAL = ['#0e3a48', '#1a6470', '#38a09c'], TELHA = ['#123f52', '#1f7280', '#4fb4ac'], COBRE = ['#7a3428', '#c8713c', '#f6b06a'];
const PEDRA = ['#7f7690', '#b9aab4', '#e8dcd6'], PISO = ['#a8949c', '#e4d2c4', '#fff4e4'], SAL = ['#a79fd2', '#e6e0f6', '#ffffff'];
const MADEIRA = ['#5e2c26', '#a9582e', '#e29450'], CACTO = ['#1f5a40', '#3a9a4a', '#8ed65c'], VIDRO = '#ffc85a', FERRO = ['#231f3a', '#3a3558', '#5d5784'];
const CRISTAL = ['#8a6cd0', '#c9b4f2', '#fbf4ff'];
const FLOR = { amarela: ['#f09a1c', '#ffd030', '#ffee7a'], rosa: ['#c02a86', '#f858b0', '#ff9ad2'], laranja: ['#cc3a1e', '#ff7a2c', '#ffb05c'] };
const TONS = {
  pedra: [PEDRA, 0.6], piso: [PISO, 0.4], verde: [TEAL, 0.7], cobre: [COBRE, 0.45], vidro: [VIDRO, 0.3], telha: [TELHA, 0.8], parede: [['#0b2f3d', '#14505c', '#27808a'], 0.4],
  madeira: [MADEIRA, 0.6], madeira2: [['#3a1c34', '#6a3436', '#96543c'], 0.4], ferro: [FERRO, 0.3], folha: [CACTO, 0.6], caldeira: [COBRE, 0.8], sal: [SAL, 0.6],
  ciano: [['#0899c0', '#1cd8f0', '#8af4ff'], 0], dobra: ['#c3aee0', 0], petala: ['#d8401c', 0],
  miolo: ['#fff0a0', 0], placa: [['#a81c2c', '#ec3a3a', '#ff7a62'], 0.7], faixa: ['#fff4e2', 0], aro: [FERRO, 0.4], lente: ['#ffd45a', 0],
  caixa: [['#a81c2c', '#e23a40', '#ff7a6a'], 0.9], carta: ['#fff6e6', 0.4], selo: ['#e8304a', 0], saco: [['#8a6448', '#cda070', '#f0d2a0'], 0.8],
  cacto: [CACTO, 0.7], rocha: [['#2b1c50', '#4a3478', '#7058a4'], 0.6], fundo: ['#1c1136', 0], brilho: ['#7a3c50', 0], cristal: [CRISTAL, 0.6], vagao: [FERRO, 0.8], dorm: [['#565070', '#7d7690', '#a59cae'], 0.3],
  ...Object.fromEntries(Object.entries(FLOR).map(([k, c]) => [k, [c, 0.5]])),
};
const PIVOS = { sinalA: [1.53, 3.44, -10.86], sinalB: [2.56, 2.55, -10.14], sinalC: [-4.83, 2.19, -9.72], sinalD: [0.03, 2.54, -11.22], sinalE: [4.4, 2.14, -9.72] };
const GRUPOS = { est: 'estacao', torre: 'torre', ponte: 'ponte', corr: 'correio', fim: 'fim', jar: 'jardim', tun: 'tunel', gru: 'gruta', lado: 'lados', flor: 'flor', carta: 'carta', trem: 'trem', via: 'via' };
const PECAS = `est_pedra est_piso est_verde est_cobre est_vidro est_telha est_parede est_madeira est_ferro est_folha est_rosa est_miolo est_caldeira est_sal torre_parede torre_cobre torre_vidro torre_telha torre_verde sinalA_placa sinalA_faixa sinalA_aro sinalA_lente sinalB_placa sinalB_faixa sinalB_aro sinalB_lente ponte_pedra ponte_piso ponte_cobre ponte_vidro ponte_sal corr_caixa corr_cobre corr_carta corr_selo corr_saco fim_verde fim_cobre fim_carta fim_ferro fim_madeira fim_placa jar_verde jar_cobre sinalC_placa sinalC_faixa sinalC_aro sinalC_lente sinalD_placa sinalD_faixa sinalD_aro sinalD_lente sinalE_placa sinalE_faixa sinalE_aro sinalE_lente jar_placa jar_faixa jar_aro jar_lente jar_cacto jar_amarela jar_miolo jar_rosa jar_laranja jar_sal tun_rocha tun_fundo tun_brilho tun_madeira2 tun_madeira tun_cobre tun_vidro tun_cristal tun_vagao tun_ferro tun_sal gru_cristal gru_rocha gru_sal lado_cobre lado_dorm lado_sal lado_cacto lado_amarela lado_miolo lado_rosa lado_laranja flor_laranja flor_petala flor_folha flor_amarela carta_carta carta_ciano carta_dobra carta_placa carta_amarela trem_ferro trem_verde trem_cobre trem_vidro trem_placa via_cobre`.split(' ');
export default arena('arenaStation', '#1d1a3e', { ...Object.fromEntries(Object.values(GRUPOS).map((g) => [g, still])), ...PIVOS }, Object.fromEntries(PECAS.map((id) => {
  const [grupo, tom] = id.split('_'), [cor, line] = TONS[tom];
  return [id, [cor, { part: GRUPOS[grupo] ?? grupo, line, flat: !line, error: ['sal', 'rocha', 'folha', 'cacto'].includes(tom) ? 0.3 : 0.05 }]];
})));
