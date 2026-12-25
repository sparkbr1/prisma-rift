// Vidrinho: o que é só dele na conversão feita por art/kitsune_sol/3d/montar.mjs. O vidro é opaco, com os brilhos pintados
import { mob, piece, crack, look, GOLD } from '../../mobs/receita.mjs';

const GLASS = '#2cc6f6', PALE = '#8cf2f0', NIGHT = '#081a4a', DEEP = '#119ae0', SHINE = '#e8feff';
export default mob({
  size: 1.1,
  parts: { curl: { pivot: [0.04, 0.33, -0.25], role: 'tail' }, wing: { pivot: [0.25, 0.32, 0], role: 'wing', twin: true } },
  pieces: {
    corpo: piece(GLASS, 0.3), cabeca: piece(GLASS, 0.3), topete: piece(GLASS, 0.35), cauda: piece(GLASS, 0.35, { part: 'curl' }),
    asa: piece(PALE, 0.35, { part: 'wing' }), bico: piece(GOLD, 0.35), boca: piece('#8a1838', 0.5, { ink: 0 }),
  },
  paint(tools) {
    const { projector, brush } = tools, body = brush(500, 'body', 'paint', projector('corpo')), head = brush(500, 'body', 'paint', projector('cabeca')), wing = brush(500, 'wing', 'paint', projector('asa', 60));
    // Reflexos: o escuro no meio, a borda clara embaixo e as janelas brancas
    body.spot(DEEP, 0.0055, 4, 118, 74, 50, [1], 24);
    body.band(PALE, 0.004, [[-84, 46], [-40, 24], [0, 18], [40, 24], [84, 46]], [[-80, 60], [-38, 40], [0, 34], [38, 40], [80, 60]], 16, 1, [1]);
    body.spot('#ffffff', 0.009, -66, 142, 13, 25, [1], 14); body.spot('#ffffff', 0.009, -50, 98, 7, 8, [1], 10);
    head.spot('#ffffff', 0.005, -44, 354, 22, 11, [1], 14); head.spot(SHINE, 0.005, -10, 364, 7, 5, [1], 10);
    look(tools, 'cabeca', { x: 53, y: 308, rx: 25, ry: 31, iris: ['#0a4ab8', '#2fa8ff'], night: NIGHT, skin: GLASS, brow: 1.2 });
    const tongue = brush(500, 'body', 'paint', projector('boca'));
    tongue.spot('#ff7a8c', 0.004, 0, 240, 20, 9, [1], 12);
    crack(tools, 'corpo', [
      [[8, 178, 2], [20, 166, 9], [34, 154, 12]],
      [[62, 176, 2], [48, 165, 8], [34, 154, 12]],
      [[34, 154, 12], [38, 138, 9], [30, 118, 2]],
    ]);
  },
});
