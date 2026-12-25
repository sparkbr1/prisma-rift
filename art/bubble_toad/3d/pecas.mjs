// Bolão: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, crack, look } from '../../mobs/receita.mjs';

const GREEN = '#9ce024', LIME = '#dcf46c', PINK = '#ff5cb8', NIGHT = '#16203a', MOSS = '#5cae1c';
export default mob({
  size: 1.16,
  // A bolha do papo incha e murcha
  parts: { gum: { pivot: [0, 0.27, 0.13], role: 'tail' } },
  pieces: { corpo: piece(GREEN, 0.3), coxa: piece(GREEN, 0.35, { pair: true }), braco: piece(GREEN, 0.35, { pair: true }), dedo: piece(LIME, 0.4, { pair: true, ink: 0.008 }), bolha: piece(PINK, 0.25, { part: 'gum' }) },
  paint(tools) {
    const { projector, brush } = tools, skin = brush(500, 'body', 'paint', projector('corpo')), back = brush(500, 'body', 'paint', projector('corpo', 180)), gum = brush(500, 'gum', 'paint', projector('bolha')), thigh = brush(500, 'body', 'paint', projector('coxa'));
    skin.spot('#ffe88c', 0.003, 0, 112, 80, 78, [1], 24); skin.spot('#f4f07c', 0.003, 0, 206, 82, 28, [1], 22);
    for (const s of [-1, 1]) skin.spot(MOSS, 0.004, s * 132, 236, 11, 22, [1], 14);
    back.spot(MOSS, 0.004, 0, 172, 50, 52, [1], 24);
    for (const s of [-1, 1]) { back.spot(MOSS, 0.004, s * 88, 190, 15, 21, [1], 14); back.spot(MOSS, 0.004, s * 128, 238, 11, 22, [1], 14); }
    for (const x of [-14, 14]) skin.spot(NIGHT, 0.005, x, 290, 5, 4, [1], 8);
    thigh.spot(LIME, 0.004, 150, 144, 16, 9, undefined, 12);
    gum.spot('#ff8fd0', 0.0045, 22, 104, 32, 15, [1], 18);
    gum.spot('#ffffff', 0.006, -30, 162, 20, 11, [1], 14); gum.spot('#ffffff', 0.006, -56, 138, 5, 6, [1], 10);
    look(tools, 'corpo', { x: 70, y: 309, rx: 28, ry: 29, iris: ['#7a3c10', '#c87a22'], night: NIGHT, skin: GREEN, brow: 1.2, mouth: { y: 246, w: 62, h: 54, cheer: true, rows: 8 } });
    crack(tools, 'corpo', [
      [[-134, 226, 2], [-122, 216, 9], [-106, 206, 12]],
      [[-82, 232, 2], [-92, 218, 8], [-106, 206, 12]],
      [[-106, 206, 12], [-100, 190, 8], [-104, 174, 2]],
    ]);
  },
});
