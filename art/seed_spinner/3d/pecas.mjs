// Pião: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, crack, look } from '../../mobs/receita.mjs';

const SHELL = '#c2452a', LEAF = '#9af034', NIGHT = '#200c14';

export default mob({
  size: 1.18,
  parts: { blades: { pivot: [0, 0.56, 0], role: 'tail' } },
  pieces: {
    corpo: piece(SHELL, 0.45),
    barriga: piece('#ffd088', 0.4, { ink: 0.006 }),
    pe: piece('#9c3c26', 0.35, { pair: true }),
    haste: piece('#74d41e', 0.35, { part: 'blades' }),
    folha: piece(LEAF, 0.35, { part: 'blades', pair: true }),
  },
  paint(tools) {
    const { projector, brush } = tools;
    look(tools, 'corpo', { x: 50, y: 142, rx: 26, ry: 34, iris: ['#b85a06', '#ffb928'], night: NIGHT, skin: SHELL, laugh: true, lift: 0.004, mouth: { on: 'barriga', y: 92, w: 24, h: 30 } });
    const shell = brush(500, 'body', 'paint', projector('corpo'));
    shell.band('#ff9a7a', 0.004, [[-74, 176], [-62, 192], [-46, 204]], [[-82, 182], [-68, 200], [-50, 210]], 8, 1, [1]);
    // Nervura das folhas, em cima e embaixo da curva
    const blade = brush(500, 'blades', 'paint', projector('folha'));
    blade.band('#4f9e10', 0.004, [[30, 304], [92, 338], [150, 346], [192, 337]], [[30, 308], [92, 343], [150, 351], [192, 340]], 12, 1);
    crack(tools, 'corpo', [
      [[74, 196, 2], [84, 180, 10], [98, 166, 13]],
      [[116, 178, 2], [108, 172, 9], [98, 166, 13]],
      [[98, 166, 13], [100, 146, 10], [112, 130, 2]],
    ]);
  },
});
