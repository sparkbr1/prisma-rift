// Rolo: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, GOLD, crack, look } from '../../mobs/receita.mjs';

const ORANGE = '#ffa426', CREAM = '#ffeabf', SPINE = '#5a3f8a', INKY = '#8a42f0', NIGHT = '#1c0e2c';
const push = { part: 'push' }, pair = { pair: true };

export default mob({
  size: 1.2,
  parts: {
    spines: { pivot: [0, 0.4, -0.08], role: 'ear' },
    // Os dois braços e o rolo andam juntos
    push: { pivot: [0, 0.31, 0], role: 'arm' },
    roll: { pivot: [0, 0.096, 0.364], role: 'lights', on: 'push' },
  },
  pieces: {
    corpo: piece(ORANGE, 0.6),
    barriga: piece(CREAM, 0.4, { ink: 0.007 }),
    cara: piece(CREAM, 0.4, { ink: 0.007 }),
    nariz: piece('#2a1836', 0.3, { ink: 0 }),
    orelha: piece(ORANGE, 0.35, pair),
    pe: piece(CREAM, 0.4, pair),
    espinhos: piece(SPINE, 0.7, { part: 'spines' }),
    espinhos_lado: piece(SPINE, 0.7, { part: 'spines', ...pair }),
    braco: piece(ORANGE, 0.4, { ...push, ...pair }),
    mao: piece(CREAM, 0.35, { ...push, ...pair }),
    rolo: piece(INKY, 0.12, { part: 'roll' }),
    rolo_ouro: piece(GOLD, 0.3, { ...push, ink: 0.009 }),
  },
  paint(tools) {
    const { projector, brush } = tools;
    look(tools, 'corpo', { x: 46, y: 272, rx: 21, ry: 25, iris: ['#b44e04', '#ffa51e'], night: NIGHT, skin: ORANGE, brow: 1.2, laugh: true, mouth: { on: 'cara', y: 204, w: 26, h: 30 } });
    brush(500, 'body', 'paint', projector('orelha')).spot('#c4553a', 0.004, 82, 322, 19, 20, undefined, 14);
    // Riscos claros nos espinhos e brilho do rolo
    const roll = brush(500, 'roll', 'paint', projector('rolo'));
    roll.band('#c79bff', 0.004, [[-86, 70], [84, 70]], [[-86, 78], [84, 78]], 2, 1, [1]);
    roll.band('#5a1eb0', 0.004, [[-90, 16], [90, 16]], [[-90, 26], [90, 26]], 2, 1, [1]);
    crack(tools, 'corpo', [
      [[-26, 332, 2], [-18, 324, 8], [-4, 316, 11]],
      [[24, 332, 2], [12, 324, 8], [-4, 316, 11]],
      [[-4, 316, 11], [4, 304, 8], [-4, 290, 2]],
    ]);
  },
});
