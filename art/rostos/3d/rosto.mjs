// Olhos felizes, tontos e cansados: peças planas do projeto "Rostos dos heróis" no 3D Builds, deitadas sobre o rosto de cada herói.
// Na cartela, cada herói ocupa uma casa de 90 mm, na ordem abaixo; os olhos tontos ficam 50 mm abaixo dos felizes e os cansados, 220 mm.
const ORDER = ['kitsune_sol', 'glacius', 'zephyra', 'voltlynx', 'raijin_kiba', 'tsukimi', 'pyropup', 'coralli', 'lumina', 'ignis_rex'];
const cell = (id) => { const i = ORDER.indexOf(id); return [((i % 5) - 2) * 90, 170 - Math.floor(i / 5) * 110]; };

const IRIS = { kitsune_sol: '#d98a18', glacius: '#2f7fe0', zephyra: '#1fbd76', voltlynx: '#e89a08', raijin_kiba: '#d89406', tsukimi: '#1f9fe6', pyropup: '#cf8412', coralli: '#d98a0c', lumina: '#c9780c', ignis_rex: '#f0a316' };

/** As quatro partes que se revezam no rosto, com o mesmo pivô da cabeça */
export const faces = (pivot) => ({ gaze: { pivot, face: 'gaze' }, glad: { pivot, face: 'glad' }, dizzy: { pivot, face: 'dizzy' }, tired: { pivot, face: 'tired' } });

/** `surface` é o rosto e `y`, a altura dos olhos em unidades do jogo */
export const moods = (id, decal, surface, y, ink) => {
  const [x, z] = cell(id);
  decal(`${id}_feliz`, 'glad', 'paint', ink, surface, 0.008, [x, z], [0, y]);
  decal(`${id}_tonto_fundo`, 'dizzy', 'paint', '#fffdf6', surface, 0.006, [x, z - 50], [0, y]);
  decal(`${id}_tonto`, 'dizzy', 'paint', ink, surface, 0.01, [x, z - 50], [0, y]);
  const tired = (piece, color, lift) => decal(`${id}_cansado${piece}`, 'tired', 'paint', color, surface, lift, [x, z - 220], [0, y]);
  tired('_fundo', '#fffdf6', 0.006);
  tired('_iris', IRIS[id], 0.008);
  tired('_pupila', ink, 0.01);
  tired('', ink, 0.012);
};

/** Sobrancelhas erguidas, para quem tem as de batalha em relevo e bravas */
export const brows = (id, decal, surface, y, color) => {
  for (const part of ['glad', 'dizzy', 'tired']) decal(`${id}_sobrancelhas`, part, 'paint', color, surface, 0.012, cell(id), [0, y]);
};
