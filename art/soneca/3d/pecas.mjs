// Soneca: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
const INK = 0.0095, U = 400;
const LILAS = '#ecdcff', ROXO = '#b088ff', FUNDO = '#7450ee', CORPO = '#c3a6ff', LUA = '#ffd826', LINE = '#1c0c4a';
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, soft: true, ...more });
const HEAD = [0, 0.74, 0];

export default {
  size: 1,
  gait: 'float',
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 178, shadeSteps: 3, glow: 0.26 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ...faces(HEAD),
    // Os três blocos balançam juntos
    fringe: { pivot: [0, 0.72, 0], role: 'tail' },
    arm: { pivot: [0.22, 0.7, 0.13], role: 'arm', twin: true },
    // O travesseiro se solta na técnica
    moon: { pivot: [0.21, 0.43, 0.375], role: 'hand' },
  },
  pieces: {
    sino: piece('head', LILAS, 0.25),
    capa: piece('head', ROXO, 0.2, { ink: 0 }),
    saia: piece('body', FUNDO, 0.25),
    blocos: piece('fringe', CORPO, 0.35),
    braco: piece('arm', LILAS, 0.35),
    lua: piece('moon', LUA, 0.3),
  },
  paint({ projector, brush, decal }) {
    const a = 0.004, face = projector('sino'), eyes = brush(U, 'gaze', 'paint', face);
    const on = (part, piece, turn = 0, layer = 'skin') => brush(U, part, layer, projector(piece, turn));
    const X = 70, Y = 362;
    // Pálpebras fechadas com cílios
    eyes.band(LINE, 0.007, [[X - 40, Y + 6], [X - 20, Y - 5], [X, Y - 8], [X + 22, Y - 4], [X + 42, Y + 9]], [[X - 38, Y + 1], [X - 20, Y - 15], [X, Y - 20], [X + 22, Y - 15], [X + 40, Y + 2]], 12, 2);
    for (const [x, y, dx, dy] of [[26, -10, 12, -14], [35, -4, 16, -9], [41, 4, 16, -2]]) eyes.band(LINE, 0.0072, [[X + x - 3, Y + y + 4], [X + x + dx, Y + y + dy + 1]], [[X + x + 1, Y + y - 4], [X + x + dx, Y + y + dy - 1]], 4, 1);
    const head = on('head', 'sino');
    head.spot('#ffb4dc', a, 102, 332, 20, 11);
    head.band('#8a1038', a, [[-19, 345], [0, 341], [19, 345]], [[-13, 325], [0, 319], [13, 325]], 8, 2, [1]);
    head.spot('#ff7d8d', 0.006, 0, 327, 8, 5, [1]);
    // Brilhos do capuz
    const hood = on('head', 'capa');
    hood.spot('#e2d0ff', a, -52, 508, 30, 13, [1]);
    hood.spot('#e2d0ff', a, 74, 494, 16, 9, [1]);
    // Brilho de cada bloco
    const drops = on('fringe', 'blocos');
    for (const [x, y] of [[-92, 92], [0, 84], [92, 92]]) drops.spot('#efe2ff', a, x, y, 20, 32, [1]);
    on('moon', 'lua').spot('#fff6a8', a, 144, 194, 8, 22, [1]);
    moods('soneca', decal, face, Y / U, LINE);
  },
};
