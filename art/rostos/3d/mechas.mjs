// Pinceladas de mecha, pena e brilho: fitas que afinam nas pontas, usadas por vários heróis
/** `w` é a largura em cada ponto de `pts`, em pixels da prancha; sem `sides`, vale para os dois lados */
export const stroke = (b, color, lift, pts, w, nu = 9, sides) => {
  const side = (s) => pts.map((p, i) => {
    const q = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c[0] - q[0], c[1] - q[1]);
    return [p[0] - ((c[1] - q[1]) / l) * w[i] * s, p[1] + ((c[0] - q[0]) / l) * w[i] * s];
  });
  b.band(color, lift, side(0.5), side(-0.5), nu, 1, sides);
};
