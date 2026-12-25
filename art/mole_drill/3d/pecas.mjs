// Bitola: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { mob, piece, GOLD, crack } from '../../mobs/receita.mjs';

const FUR = '#74483f', NIGHT = '#23121c', CREAM = '#fff4dc';
const pair = { pair: true };

const recipe = mob({
  size: 1.2,
  parts: { arm: { pivot: [0.2, 0.3, 0.03], role: 'arm', twin: true } },
  pieces: {
    corpo: piece(FUR, 0.45),
    colete: piece('#ff9c14', 0.4),
    pes: piece(FUR, 0.4, pair),
    braco: piece(FUR, 0.4, { part: 'arm' }),
    garras: piece('#fff0d2', 0.35, { part: 'arm' }),
    cabeca: piece(FUR, 0.4, { part: 'head' }),
    focinho: piece('#ffd3a0', 0.4, { part: 'head', ink: 0.005 }),
    nariz: piece('#ff7083', 0.3, { part: 'head', ink: 0.009 }),
    aba: piece('#5f9fee', 0.35, { part: 'head' }),
    copa: piece('#2473cc', 0.4, { part: 'head' }),
    rebites: piece('#e6ecff', 0.25, { part: 'head', ink: 0.007, ...pair }),
    fivelas: piece(GOLD, 0.12, { part: 'head', ink: 0.009, ...pair }),
    cone: piece('#d3d6f6', 0.35, { part: 'head' }),
  },
  paint(tools) {
    const { projector, brush } = tools;
    const fur = projector(['cabeca', 'focinho']);
    for (const part of ['gaze', 'calm']) {
      const b = brush(500, part, 'paint', fur), angry = part === 'gaze', [x, y] = [51, 199];
      b.spot(NIGHT, 0.006, x, y, 32, 27, undefined, 20);
      b.spot('#ffffff', 0.008, x, y, 28, 23, undefined, 20);
      b.spot('#7a3406', 0.0105, x - 6, y, 16, 20, undefined, 16);
      b.spot('#ffa51e', 0.0125, x - 6, y - 5, 13, 14, undefined, 14);
      b.spot(NIGHT, 0.0145, x - 6, y + 1, 7, 13, undefined, 12);
      for (const s of [1, -1]) b.spot('#ffffff', 0.017, s * (x - 6) - 4, y + 9, 5, 5, [1], 10);
      if (angry) {
        b.band(FUR, 0.0155, [[14, 201], [44, 211], [86, 227]], [[14, 226], [44, 230], [86, 233]], 10, 1);
        b.band(NIGHT, 0.019, [[13, 194], [44, 206], [85, 222]], [[14, 203], [44, 218], [87, 231]], 10, 1);
      } else b.band(NIGHT, 0.019, [[x - 30, y + 9], [x, y + 25], [x + 31, y + 6]], [[x - 32, y + 13], [x, y + 31], [x + 36, y + 11]], 10, 1);
    }
    const skin = brush(500, 'gaze', 'paint', projector(['focinho', 'cabeca']));
    skin.line(NIGHT, 0.006, [[-32, 151], [-17, 141], [0, 138], [17, 141], [32, 151]], 5, 12, [1]);
    const smile = brush(500, 'calm', 'paint', projector(['focinho', 'cabeca']));
    // Boca aberta e redonda, com a língua
    smile.band('#6b1a28', 0.011, [[-25, 150], [0, 148], [25, 150]], [[-25, 148], [-18, 130], [0, 122], [18, 130], [25, 148]], 14, 2, [1]);
    smile.band('#ff6f78', 0.0135, [[-14, 130], [0, 135], [14, 130]], [[-12, 129], [0, 126], [12, 129]], 10, 1, [1]);
    // Bigodes nas bochechas
    const cheek = brush(500, 'head', 'paint', fur);
    for (const [y0, y1] of [[172, 176], [158, 154]]) cheek.line(NIGHT, 0.005, [[68, y0], [80, (y0 + y1) / 2 + 1], [92, y1]], 4, 4);
    // Faixa refletiva do colete, em volta
    const vest = (turn) => brush(500, 'body', 'paint', projector('colete', turn));
    vest(180).band(CREAM, 0.004, [[-112, 128], [-60, 154], [0, 162], [60, 154], [112, 128]], [[-116, 98], [-62, 124], [0, 132], [62, 124], [116, 98]], 22, 2, [1]);
    vest(0).band(CREAM, 0.004, [[42, 92], [66, 98], [86, 104]], [[38, 68], [64, 72], [84, 76]], 8, 1);
    // Faixa escura e luz do capacete
    for (const turn of [0, 180]) {
      const hat = brush(500, 'head', 'paint', projector('copa', turn)), y = turn ? -14 : 0;
      hat.band('#8cc0ff', 0.004, [[-60, 290 + y * 0.4], [-34, 298 + y * 0.4], [-6, 301 + y * 0.4]], [[-60, 283 + y * 0.4], [-34, 291 + y * 0.4], [-6, 294 + y * 0.4]], 8, 1, [1]);
    }
    // Sombra sob a borda de cada gomo do cone, que se inclina para trás
    for (const [t, r] of [[0.25, 68], [0.49, 54], [0.71, 39], [0.89, 24]]) for (const turn of [0, 90, 180, 270]) {
      const q = (turn * Math.PI) / 180, b = brush(500, 'head', 'paint', projector('cone', turn));
      const edge = (d, k) => [-46, -23, 0, 23, 46].map((g) => { const a = q + (g * Math.PI) / 180, x = r * k * Math.sin(a), z = 44 - 54 * (t - d) + 0.93 * r * k * Math.cos(a); return [x * Math.cos(q) - z * Math.sin(q), 290 + 134 * (t - d) + 0.37 * r * k * Math.cos(a) + 4.6 * Math.sin(a)]; });
      b.band('#8f94cc', 0.003, edge(-0.012, 0.97), edge(0.065, 0.94), 8, 1, [1]);
    }
    const claws = brush(500, 'arm', 'paint', projector('garras'));
    for (const x of [84, 122, 160]) claws.spot('#ffffff', 0.004, x - 5, 46, 7, 10, [1], 10);
    crack(tools, 'cone', [
      [[-44, 352, 2], [-28, 340, 9], [-8, 334, 13]],
      [[26, 356, 2], [14, 342, 9], [-8, 334, 13]],
      [[-8, 334, 13], [-14, 320, 11], [-2, 306, 2]],
    ]);
  },
});
// O rosto e a fenda do cone acompanham a cabeça, que por isso vem antes deles
const HEAD = [0, 0.3, 0.06];
const { body, gaze, calm, crack: rift, ...rest } = recipe.parts;
export default { ...recipe, parts: { body, head: { pivot: HEAD, role: 'head' }, gaze: { ...gaze, pivot: HEAD }, calm: { ...calm, pivot: HEAD }, crack: { ...rift, pivot: HEAD, onHead: true }, ...rest } };
