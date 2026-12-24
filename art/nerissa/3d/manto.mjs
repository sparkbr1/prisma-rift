// Forma do manto da Nerissa, em pixels da prancha (500 por unidade): x para a direita, y para cima, z para a frente.
// É uma folha só. `c` vai do meio (0) à ponta da asa (11); `w` sai da barra dourada (0), passa pela crista (0.4) e desce pelas costas (1).
const TOP = [[0, 640, 5], [50, 632, 5], [95, 624, -10], [141, 608, -60], [165, 562, -105], [191, 537, -140], [221, 527, -165], [243, 536, -192], [256, 555, -225], [262, 576, -242], [264, 591, -249], [266, 604, -252]];
const HEM = [[0, 562, 98], [51, 592, 80], [91, 583, 40], [131, 543, -32], [161, 495, -84], [191, 445, -125], [226, 417, -160], [261, 417, -212], [296, 437, -256], [313, 485, -274], [301, 540, -270], [272, 594, -250]];
const LOW = [[0, 226, -150], [28, 266, -150], [75, 286, -165], [125, 276, -182], [170, 260, -198], [215, 286, -215], [250, 333, -240], [282, 390, -266], [304, 440, -284], [313, 487, -292], [302, 541, -287], [272, 596, -262]];
const BULGE = [138, 128, 105, 75, 50, 38, 30, 24, 14, 6, 2, 0];
const along = (points, t) => {
  const n = points.length, x = Math.min(n - 1, Math.max(0, t)), i = Math.min(n - 2, Math.floor(x)), f = x - i;
  // O meio é um espelho, para a folha cruzar o centro sem bico
  const at = (k) => (k < 0 ? points[-k].map((v, a) => (a === 0 && points[0].length === 3 ? -v : v)) : points[Math.min(n - 1, k)]);
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f));
};
export const CREST = 0.4;
export const mantle = (c, w) => {
  const side = c < 0 ? -1 : 1, k = Math.abs(c), top = along(TOP, k), bulge = along(BULGE.map((v) => [v]), k)[0];
  const front = w <= CREST, t = front ? w / CREST : (w - CREST) / (1 - CREST), end = along(front ? HEM : LOW, k);
  const s = Math.sin(Math.PI * t), fade = Math.max(0, 1 - k / 9);
  // A aba da frente estufa para cima e para a frente; as costas estufam para trás
  const p = front ? end.map((v, a) => v + (top[a] - v) * t + [0, 12, 16][a] * s * fade) : top.map((v, a) => v + (end[a] - v) * t - (a === 2 ? bulge * Math.sin(Math.PI * (1 - (1 - t) ** 1.4)) : 0));
  return [p[0] * side, p[1], p[2]];
};

// Babado da saia: `a` dá a volta (0 é a frente), `t` desce da cintura à barra, em cinco ondas
export const tier=(y0,rx0,rz0,y1,rx1,rz1,amp,ph=0)=>(a,t,l=0)=>{const q=.5*t**1.2+.5*Math.sin(t*Math.PI/2),k=Math.cos(5*(a+ph)),m=t*t,s=Math.sin(a),c=Math.cos(a),r=1+.035*m*k;return[((rx0+(rx1-rx0)*q)*r+l)*s,y0+(y1-y0)*t-amp*m*k-(l?0:0),((rz0+(rz1-rz0)*q)*r+l)*c-6]};
export const SKIRT = [tier(324,36,31,264,106,92,18), tier(296,60,50,208,138,116,20)];
