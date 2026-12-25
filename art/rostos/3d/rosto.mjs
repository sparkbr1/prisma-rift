// Olhos felizes, tontos e cansados: peças planas do projeto "Rostos dos heróis" no 3D Builds, deitadas sobre o rosto de cada herói.
// Na cartela, cada herói ocupa uma casa de 90 mm, na ordem abaixo, dez à esquerda e os novos em colunas à direita; os olhos tontos ficam 50 mm abaixo dos felizes e os cansados, 220 mm.
const ORDER = ['kitsune_sol', 'glacius', 'zephyra', 'voltlynx', 'raijin_kiba', 'tsukimi', 'pyropup', 'coralli', 'lumina', 'ignis_rex', 'kirion', 'nerissa', 'noctis', 'mochi', 'rokuro', 'kaze', 'salamira', 'kuro', 'pinguito', 'folhito', 'nimbus', 'zizi', 'lila', 'bule', 'alba', 'giro', 'nalu', 'vico', 'tuca', 'fito', 'boia', 'malho', 'vulco', 'solon', 'forno', 'caldo', 'leque', 'pino', 'soneca', 'garoa'];
const cell = (id) => { const i = ORDER.indexOf(id); return i < 10 ? [((i % 5) - 2) * 90, 170 - Math.floor(i / 5) * 110] : [(3 + Math.floor((i - 10) / 2)) * 90, 170 - (i % 2) * 110]; };

const IRIS = { kitsune_sol: '#d98a18', glacius: '#2f7fe0', zephyra: '#1fbd76', voltlynx: '#e89a08', raijin_kiba: '#d89406', tsukimi: '#1f9fe6', pyropup: '#cf8412', coralli: '#d98a0c', lumina: '#c9780c', ignis_rex: '#f0a316', kirion: '#1cb4dd', nerissa: '#1668ee', noctis: '#e58a10', mochi: '#8a4fd0', rokuro: '#17b9dc', kaze: '#c9780c', salamira: '#d98a0c', kuro: '#f0a316', pinguito: '#c9780c', folhito: '#2fbf2a', nimbus: '#5fe0a0', zizi: '#12a594', lila: '#a03be6', bule: '#d9720c', alba: '#e8960c', giro: '#1f9a3c', nalu: '#1a9be0', vico: '#e42fae', tuca: '#5cb81c', fito: '#2f9cf0', boia: '#12a5d8', malho: '#ffa50a', vulco: '#ff5a1c', solon: '#c92ad0', forno: '#8a3fe0', caldo: '#1e78ea', leque: '#3a9c2a', pino: '#e8890c', soneca: '#8a5cf0', garoa: '#6a3fd0' };

/** As quatro partes que se revezam no rosto, com o mesmo pivô da cabeça */
export const faces = (pivot) => ({ gaze: { pivot, face: 'gaze' }, glad: { pivot, face: 'glad' }, dizzy: { pivot, face: 'dizzy' }, tired: { pivot, face: 'tired' } });

/** `glad` clareia os arcos felizes de quem tem o rosto escuro. `surface` é o rosto e `y`, a altura dos olhos em unidades do jogo; `raise` levanta tudo sobre uma máscara pintada */
export const moods = (id, decal, surface, y, ink, glad = ink, raise = 0) => {
  const [x, z] = cell(id);
  decal(`${id}_feliz`, 'glad', 'paint', glad, surface, 0.008 + raise, [x, z], [0, y]);
  decal(`${id}_tonto_fundo`, 'dizzy', 'paint', '#fffdf6', surface, 0.006 + raise, [x, z - 50], [0, y]);
  decal(`${id}_tonto`, 'dizzy', 'paint', ink, surface, 0.01 + raise, [x, z - 50], [0, y]);
  const tired = (piece, color, lift) => decal(`${id}_cansado${piece}`, 'tired', 'paint', color, surface, lift + raise, [x, z - 220], [0, y]);
  tired('_fundo', '#fffdf6', 0.006);
  tired('_iris', IRIS[id], 0.008);
  tired('_pupila', ink, 0.01);
  tired('', ink, 0.012);
};

/** Sobrancelhas erguidas, para quem tem as de batalha em relevo e bravas */
export const brows = (id, decal, surface, y, color) => {
  for (const part of ['glad', 'dizzy', 'tired']) decal(`${id}_sobrancelhas`, part, 'paint', color, surface, 0.012, cell(id), [0, y]);
};
