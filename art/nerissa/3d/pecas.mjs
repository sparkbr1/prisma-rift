// Nerissa: o que é só dela na conversão feita por art/kitsune_sol/3d/montar.mjs
import { faces, moods } from '../../rostos/3d/rosto.mjs';
import { mantle, SKIRT } from './manto.mjs';
const INK = 0.0095;
const SKIN = '#ffad77', HAIR = '#322f9f', BLUE = '#1047eb', MID = '#0b86f7', CYAN = '#19cdff', LILAC = '#cfcbfb', PALE = '#efeeff', WHITE = '#fbfaff', GOLD = '#ffcd40', LINE = '#141040';
const gem = (x, y, z) => (y > 0.55 ? '#5fc2ff' : y > -0.25 ? '#1668ee' : '#0b3fc4');
const sheen = (x, y, z) => (y > 0.42 && z > -0.5 ? '#4743c6' : HAIR);
const piece = (part, color, error, more) => ({ part, layer: 'skin', color, ink: INK, error, ...more });
const pair = { pair: true }, soft = { soft: true };
const HEAD = [0, 0.84, 0];

export default {
  size: 1,
  drape: true,
  ink: LINE,
  layers: {
    skin: { color: '#ffffff', shade: 165, shadeSteps: 3, glow: 0.16 },
    paint: { color: '#ffffff', flat: true },
  },
  parts: {
    body: { pivot: [0, 0, 0] },
    head: { pivot: HEAD, role: 'head' },
    ...faces(HEAD),
    wing: { pivot: [0.24, 1.1, -0.1], role: 'wing', twin: true, onHead: true },
    arm: { pivot: [0.1, 0.78, 0], role: 'arm', twin: true },
    tail: { pivot: [0, 0.52, -0.26], role: 'tail' },
  },
  pieces: {
    capuz: piece('head', BLUE, 0.4, { ink: 0 }),
    capuz_crista: piece('head', BLUE, 0.8, soft),
    capuz_tras: piece('head', BLUE, 0.4, { ink: 0 }),
    capuz_forro: piece('head', LILAC, 0.8, { ink: 0 }),
    capuz_barra: piece('head', GOLD, 0.25, soft),
    capuz_barra_tras: piece('head', GOLD, 0.6, soft),
    rolo: piece('head', CYAN, 0.35, pair),
    rolo_borda: piece('head', WHITE, 0.35, { ...pair, ink: INK * 0.5 }),
    rolo_dentro: piece('head', LILAC, 0.35, pair),
    tiara_aro: piece('head', GOLD, 0.25),
    tiara_gema: { part: 'head', layer: 'paint', facets: gem, ink: INK * 0.7, error: 0.15 },
    cabeca: piece('head', SKIN, 0.22),
    cabelo: piece('head', HAIR, 0.7, soft),
    cabelo_tras: piece('head', HAIR, 0.45, soft),
    franja: piece('head', HAIR, 0.35, { ...soft, facets: sheen }),
    mechas: piece('head', HAIR, 0.4, { ...pair, ...soft, facets: sheen }),
    asa: piece('wing', BLUE, 0.25),
    asa_frente: piece('wing', BLUE, 0.2),
    asa_crista: piece('wing', BLUE, 0.3, soft),
    asa_ponta: piece('wing', BLUE, 0.4),
    asa_forro: piece('wing', LILAC, 0.8, { ink: 0 }),
    asa_barra: piece('wing', GOLD, 0.25, soft),
    busto: piece('body', SKIN, 0.4),
    colar: piece('body', GOLD, 0.35),
    pingente_aro: piece('body', GOLD, 0.25, { ink: INK * 0.7 }),
    pingente_gema: { part: 'body', layer: 'paint', facets: gem, ink: INK * 0.6, error: 0.15 },
    corpete: piece('body', BLUE, 0.35),
    corpete_barra: piece('body', GOLD, 0.3),
    saia_cima: piece('body', BLUE, 0.35),
    saia_cima_barra: piece('body', GOLD, 0.22),
    saia_baixo: piece('body', BLUE, 0.35),
    saia_baixo_barra: piece('body', GOLD, 0.22),
    anagua: piece('body', '#8f8df0', 0.6, { ink: 0 }),
    bracos: piece('arm', SKIN, 0.4),
    pulseiras: piece('arm', GOLD, 0.35),
    maos: piece('arm', SKIN, 0.4),
    pernas: piece('body', SKIN, 0.45, pair),
    fitas: piece('body', GOLD, 0.5, { ...pair, ...soft, ink: INK * 0.6 }),
    sapatilhas: piece('body', BLUE, 0.4, pair),
    sapatilhas_barra: piece('body', GOLD, 0.25, { ...pair, ...soft }),
    cauda: piece('tail', BLUE, 0.35, soft),
    cauda_gota: piece('tail', GOLD, 0.35),
  },
  paint({ projector, brush, decal }) {
    const face = projector('cabeca'), { band, line } = brush(500, 'head', 'paint', face), eyes = brush(500, 'gaze', 'paint', face);
    // Olhos safira
    [['#fbfaff', 4, 0, 27, 28.5], ['#141a6e', 0, 0, 17.5, 26], ['#1a4fe0', 0, 0, 15, 23.5], ['#1f9cf5', 0, -9, 13, 14], ['#46dcff', 0, -15, 9, 7.5], ['#10167a', 0, 2, 6, 10]]
      .forEach(([color, dx, dy, rx, ry], i) => eyes.spot(color, 0.004 + i * 0.0014, 47 + dx, 502 + dy, rx, ry));
    for (const side of [1, -1]) eyes.spot('#ffffff', 0.0136, side * 47 - 4, 514, 6, 7, [1]);
    eyes.band(LINE, 0.0145, [[21, 512], [29, 526], [45, 532], [62, 528], [75, 514], [80, 497]], [[19, 512], [28, 531], [45, 540], [65, 536], [82, 521], [88, 508]], 14, 2);
    eyes.band(LINE, 0.0145, [[72, 519], [82, 518], [92, 521]], [[70, 526], [80, 525], [93, 523]], 4, 1);
    line(LINE, 0.004, [[27, 551], [40, 557], [54, 551]], 4, 6);
    // Boca aberta, sorrindo
    band('#8c1f2c', 0.004, [[0, 447], [9, 449], [16, 460], [18.5, 474]], [[0, 473], [6, 473], [12, 474], [18.5, 475]], 8, 3);
    band('#ff7d72', 0.0055, [[0, 448], [7, 449.5], [12, 455]], [[0, 463], [6, 462], [12, 457]], 6, 2);
    line(LINE, 0.0065, [[0, 474], [9, 474], [19, 477]], 3.5, 5);
    eyes.spot('#f98f77', 0.0035, 62, 466, 10, 6.5);
    // Manto: ciano na crista, azul médio abaixo, pintas junto à barra
    const flat = (from, to, w, N) => Array.from({ length: N + 1 }, (_, i) => mantle(from + ((to - from) * i) / N, w).slice(0, 2));
    for (const [group, name, turn, from, to, sides] of [['head', 'capuz', 0, 0, 3.17, undefined], ['wing', ['asa_frente', 'asa_crista', 'asa_ponta'], 0, 3.05, 10.3, [1]], ['head', 'capuz_tras', 180, 0, 3.17, undefined], ['wing', ['asa', 'asa_crista', 'asa_ponta'], 180, 3.05, 10.3, [-1]]]) {
      const back = turn === 180, b = brush(500, group, 'skin', projector(name, turn));
      const crest = 0.385, tones = back ? [[0.415, 0.57, MID], [0.415, 0.5, CYAN]] : [[crest, 0.25, MID], [crest, 0.31, CYAN]];
      for (const [i, [w0, w1, color]] of tones.entries()) {
        if (group === 'wing') b.band(color, (back ? 0.006 : 0.0045) + i * 0.0015, flat(from, to, w0, 14), flat(from, to, w1, 14), 26, 3, sides);
        // No capuz a faixa nasce em ponta e alarga até encontrar a da asa
        else for (const s of [1, -1]) b.band(color, (back ? 0.006 : 0.0045) + i * 0.0015, flat(s * 1.7, s * 3.1, w0, 10), Array.from({ length: 11 }, (_, k) => { const [x, y] = mantle(s * (1.7 + 0.14 * k), w0 + (w1 - w0) * Math.sin((k * Math.PI) / 20)); return [x * (1), y]; }), 14, 3);
      }
      // Filete claro ao lado da barra
      if (back) b.band(WHITE, 0.006, flat(from, Math.min(to, 9), 0.985, 12), flat(from, Math.min(to, 9), 0.955, 12), 20, 1, sides);
      else b.band(WHITE, 0.006, flat(from, to, 0.03, 12), flat(from, to, 0.062, 12), 22, 1, sides);
      if (group !== 'wing') continue;
      const dots = back
        ? [[5.2, 0.9, 6], [5.8, 0.87, 10], [6.5, 0.84, 14], [7.1, 0.8, 17], [7.7, 0.74, 16], [8.3, 0.68, 14], [8.9, 0.62, 10]]
        : [[3.6, 0.15, 8], [4.15, 0.15, 10], [4.7, 0.14, 7], [5.9, 0.16, 7], [6.6, 0.16, 13], [7.6, 0.17, 15], [8.5, 0.18, 12], [9.2, 0.19, 9], [9.8, 0.2, 6]];
      for (const [c, w, r] of dots) { const [x, y] = mantle(c, w); b.spot(WHITE, 0.0085, x, y, r, r, sides, 14); }
    }
    // Pontinho do nariz
    eyes.spot('#d9663f', 0.004, 0, 487, 2.6, 2.2);
    // Saia: azul claro no alto de cada babado
    for (const turn of [0, 180]) for (const [name, tier, t0, t1] of [['saia_cima', SKIRT[0], 0.3, 0.55], ['saia_baixo', SKIRT[1], 0.42, 0.64]]) {
      const edge = (t) => Array.from({ length: 17 }, (_, i) => { const a = -1.05 + (2.1 * i) / 16, [x, y] = tier(a + (turn * Math.PI) / 180, t); return [turn ? -x : x, y]; });
      brush(500, 'body', 'skin', projector(name, turn)).band(MID, 0.005, edge(t0), edge(t1), 24, 2);
    }
    // Forro: faixas claras em leque
    const lining = brush(500, 'wing', 'skin', projector('asa_forro'));
    lining.band(PALE, 0.004, [[128, 412], [170, 402], [212, 384], [246, 362]], [[128, 411], [166, 384], [204, 350], [232, 312]], 16, 3, [1]);
    lining.band(PALE, 0.004, [[126, 384], [150, 366], [176, 338], [200, 302]], [[126, 383], [140, 356], [154, 326], [166, 288]], 16, 3, [1]);
    moods('nerissa', decal, face, 500 / 500, LINE);
  },
};
