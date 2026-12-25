// Converte as peças de uma criatura feitas no 3D Builds no módulo src/game/<nome>Mesh.ts.
//
//   1. No 3D Builds, exporte as malhas com posições e normais: --built built.json (mm, Z para cima, frente em -Y)
//   2. npm install --no-save meshoptimizer
//   3. node art/kitsune_sol/3d/montar.mjs <id> built.json [rostos.json]
//      Os dez heróis pedem também rostos.json, a exportação do projeto "Rostos dos heróis" (art/rostos/3d/rosto.mjs).
//
// Os cenários usam o mesmo caminho, com <id> = arenas/<pasta>.
// O que muda de uma criatura para outra fica em art/<id>/3d/pecas.mjs: partes móveis, materiais, peças e pinturas.
// Para usar o módulo novo no jogo, basta incluí-lo em MESH_FILES, no src/game/creatureMeshes.ts.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const [id, input, facesInput] = process.argv.slice(2);
const { default: creature } = await import(new URL(`../../${id}/3d/pecas.mjs`, import.meta.url));
const name = creature.module ?? id.replace(/_(.)/g, (_, c) => c.toUpperCase());
const output = fileURLToPath(new URL(`../../../src/game/${name}Mesh.ts`, import.meta.url));
const { MeshoptSimplifier } = await import(pathToFileURL(createRequire(process.env.MESHOPT_FROM ?? import.meta.url).resolve('meshoptimizer')));
await MeshoptSimplifier.ready;

const SCALE = 5000; // passos do Int16 por unidade do jogo (1 unidade = 100 mm)
const { parts: PARTS, pieces: PIECES } = creature;
const KEEP_WHOLE = new Set(creature.keepWhole); // o contorno destas aparece mesmo onde outra peça cobre a superfície

// De onde a câmera olha: criaturas giram, cenários só são vistos de frente
const VIEW = creature.view ?? { span: 2.3, center: [0, 0.8, 0], elevations: [-25, 0, 25, 50, 75], turns: Array.from({ length: 18 }, (_, i) => i * 20) };

const built = JSON.parse(fs.readFileSync(input, 'utf8'));
const facesBuilt = facesInput && JSON.parse(fs.readFileSync(facesInput, 'utf8'));
const bytes = (b64) => { const b = Buffer.from(b64, 'base64'); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const load = (name, from = built) => {
  const body = from.bodies.find((b) => b.id === `main.asm#${name}`);
  if (!body) throw new Error(`peça ausente: ${name}`);
  const s = from.shapes[body.shape];
  const swap = (a) => { for (let i = 0; i < a.length; i += 3) [a[i + 1], a[i + 2]] = [a[i + 2], -a[i + 1]]; return a; };
  const position = swap(new Float32Array(bytes(s.positions)));
  for (let i = 0; i < position.length; i++) position[i] /= 100;
  return { position, normal: swap(new Float32Array(bytes(s.normals))), index: new Uint32Array(bytes(s.indices)) };
};

const chunks = [];
const add = (group, layer, color, ink, position, normal, index, pair = false) => {
  const { pivot } = PARTS[group];
  const seen = new Map();
  const pos = [], nor = [], idx = [];
  for (let t = 0; t < index.length; t += 3) {
    const tri = [0, 1, 2].map((k) => {
      const v = index[t + k];
      const n = [0, 1, 2].map((c) => normal[v * 3 + c]);
      const l = Math.hypot(...n) || 1;
      const data = [0, 1, 2].map((c) => Math.round((position[v * 3 + c] - pivot[c]) * SCALE)).concat(n.map((c) => Math.round((c / l) * 127)));
      return { key: data.join(), data };
    });
    // Descartado antes de guardar os vértices: um vértice sem uso desalinha os códigos dos índices
    if (new Set(tri.map((v) => v.key)).size < 3) continue;
    for (const { key, data } of tri) {
      if (!seen.has(key)) { seen.set(key, pos.length / 3); pos.push(...data.slice(0, 3)); nor.push(...data.slice(3)); }
      idx.push(seen.get(key));
    }
  }
  if (pos.length / 3 > 65535) throw new Error('bloco grande demais');
  if (idx.length) chunks.push({ group, layer, color, ink, pair, pos, nor, idx });
};

/** Junta os vértices de mesma posição, com a normal média. Os vincos entre mechas de pelo impediriam a simplificação. */
const weld = ({ position, normal, index }) => {
  const seen = new Map(), pos = [], nor = [];
  const to = Array.from({ length: position.length / 3 }, (_, v) => {
    const p = [0, 1, 2].map((c) => position[v * 3 + c]), key = p.map((c) => Math.round(c * 1e5)).join();
    if (!seen.has(key)) { seen.set(key, pos.length / 3); pos.push(...p); nor.push(0, 0, 0); }
    const at = seen.get(key);
    for (let c = 0; c < 3; c++) nor[at * 3 + c] += normal[v * 3 + c];
    return at;
  });
  for (let v = 0; v < nor.length; v += 3) { const l = Math.hypot(nor[v], nor[v + 1], nor[v + 2]) || 1; for (let c = 0; c < 3; c++) nor[v + c] /= l; }
  return { position: Float32Array.from(pos), normal: Float32Array.from(nor), index: index.map((v) => to[v]) };
};

const sources = {}, simplified = {};
// `from` tira a peça de um arquivo com várias, e `only` diz quais triângulos são dela, pelo centro (x, y, z) em unidades do jogo
const pick = ({ position, normal, index }, only) => ({ position, normal, index: index.filter((_, i) => only(...[0, 1, 2].map((c) => (position[index[i - (i % 3)] * 3 + c] + position[index[i - (i % 3) + 1] * 3 + c] + position[index[i - (i % 3) + 2] * 3 + c]) / 3))) });
for (const [name, { error, soft, from, only }] of Object.entries(PIECES)) {
  const whole = only ? pick(load(from), only) : load(name);
  const mesh = (sources[name] = soft ? weld(whole) : whole);
  const extent = MeshoptSimplifier.getScale(mesh.position, 3);
  [simplified[name]] = MeshoptSimplifier.simplifyWithAttributes(
    mesh.index, mesh.position, 3, mesh.normal, 3, [0.003, 0.003, 0.003].map((w) => w / extent), null, 0, error / 100 / extent, []
  );
}

// Recortes planos de cenário (`flat`): só a face da frente interessa, lados e costas saem
for (const [name, { flat }] of Object.entries(PIECES)) {
  if (!flat) continue;
  const { normal } = sources[name], index = simplified[name];
  simplified[name] = index.filter((_, i) => normal[index[i - (i % 3)] * 3 + 2] > 0.5);
}

/** Remove o que nenhuma direção de câmera alcança. Só peças da mesma parte móvel escondem umas às outras. */
const cullHidden = (names) => {
  const SIZE = 900, EPS = 0.004;
  const { span: SPAN, center: C0, elevations, turns } = VIEW;
  const tris = names.flatMap((name) => {
    const { position: p } = sources[name], index = simplified[name], list = [];
    for (let t = 0; t < index.length; t += 3) list.push({ name, t, v: [0, 1, 2].map((k) => Array.from(p.subarray(index[t + k] * 3, index[t + k] * 3 + 3))), seen: false });
    return list;
  });
  const depth = new Float32Array(SIZE * SIZE);
  for (const elevation of elevations) for (const turn of turns) {
    const a = (turn * Math.PI) / 180, e = (elevation * Math.PI) / 180;
    const right = [Math.cos(a), 0, -Math.sin(a)], to = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
    const top = [-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e)];
    const dot = (u, v) => u[0] * v[0] + (u[1] - C0[1]) * v[1] + (u[2] - C0[2]) * v[2];
    depth.fill(-9);
    const at = (x, y) => Math.round(y) * SIZE + Math.round(x);
    for (const tri of tris) {
      const s = (tri.s = tri.v.map((p) => [(dot(p, right) / SPAN + 0.5) * SIZE, (dot(p, top) / SPAN + 0.5) * SIZE, dot(p, to)]));
      const [A, B, C] = s, area = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
      tri.front = area > 0;
      if (Math.abs(area) < 1e-9) continue;
      const xs = s.map((q) => q[0]), ys = s.map((q) => q[1]);
      for (let y = Math.ceil(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.ceil(Math.min(...xs)); x <= Math.max(...xs); x++) {
        const u = ((x - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (y - A[1])) / area, v = ((B[0] - A[0]) * (y - A[1]) - (x - A[0]) * (B[1] - A[1])) / area;
        if (u < 0 || v < 0 || u + v > 1) continue;
        const z = A[2] + u * (B[2] - A[2]) + v * (C[2] - A[2]), k = y * SIZE + x;
        if (z > depth[k]) depth[k] = z;
      }
    }
    for (const tri of tris) {
      if (tri.seen || !tri.front) continue;
      const [A, B, C] = tri.s, mix = (u, v) => [0, 1, 2].map((k) => A[k] * (1 - u - v) + B[k] * u + C[k] * v);
      for (const [u, v] of [[0, 0], [1, 0], [0, 1], [0.33, 0.33], [0.5, 0], [0, 0.5], [0.5, 0.5], [0.15, 0.15], [0.7, 0.15], [0.15, 0.7]]) {
        const [x, y, z] = mix(u, v);
        if (z >= depth[at(x, y)] - EPS) { tri.seen = true; break; }
      }
    }
  }
  for (const name of names) {
    const full = simplified[name];
    simplified[name] = Uint32Array.from(tris.filter((q) => q.name === name && (q.seen || KEEP_WHOLE.has(name))).flatMap((q) => [full[q.t], full[q.t + 1], full[q.t + 2]]));
    console.log(name.padEnd(18), String(sources[name].index.length / 3).padStart(6), '->', String(full.length / 3).padStart(5), '->', simplified[name].length / 3);
  }
};
for (const group of Object.keys(PARTS)) cullHidden(Object.keys(PIECES).filter((name) => PIECES[name].part === group));

for (const [name, { part, layer, color, ink = 0, pair, facets }] of Object.entries(PIECES)) {
  const mesh = sources[name], index = simplified[name];
  if (!facets) { add(part, layer, color, ink, mesh.position, mesh.normal, index, pair); continue; }
  // Cristal: cada faceta tem um tom fixo, como na prancha
  const tones = new Map();
  for (let t = 0; t < index.length; t += 3) {
    const v = index[t] * 3, tone = facets(mesh.normal[v], mesh.normal[v + 1], mesh.normal[v + 2]);
    tones.set(tone, [...(tones.get(tone) ?? []), index[t], index[t + 1], index[t + 2]]);
  }
  for (const [tone, list] of tones) add(part, layer, tone, ink, mesh.position, mesh.normal, list, pair);
}

// --- Pinturas -------------------------------------------------------------------------------------------------
/** Primeiro ponto das peças `names` em (x, y), vistas de frente ou, com `turn`, de outro lado (graus em volta do eixo vertical). */
const projector = (names, turn = 0) => {
  const position = [], index = [];
  for (const name of [names].flat()) {
    const first = position.length / 3;
    for (const c of sources[name].position) position.push(c);
    for (const i of sources[name].index) index.push(first + i);
  }
  const p = Float32Array.from(position);
  const cos = Math.cos((turn * Math.PI) / 180), sin = Math.sin((turn * Math.PI) / 180);
  for (let i = 0; i < p.length; i += 3) [p[i], p[i + 2]] = [position[i] * cos - position[i + 2] * sin, position[i] * sin + position[i + 2] * cos];
  // Grade de busca: cada casa guarda os triângulos que passam por ela, na ordem original
  const CELL = 0.02, grid = new Map(), house = (v) => Math.floor(v / CELL);
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t] * 3, index[t + 1] * 3, index[t + 2] * 3], pad = 1e-4;
    const range = (axis) => [house(Math.min(p[a + axis], p[b + axis], p[c + axis]) - pad), house(Math.max(p[a + axis], p[b + axis], p[c + axis]) + pad)];
    const [x0, x1] = range(0), [y0, y1] = range(1);
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) {
      const key = `${i},${j}`;
      if (grid.has(key)) grid.get(key).push(t); else grid.set(key, [t]);
    }
  }
  const hit = (x, y) => {
    let best = null;
    for (const t of grid.get(`${house(x)},${house(y)}`) ?? []) {
      const [a, b, c] = [index[t] * 3, index[t + 1] * 3, index[t + 2] * 3];
      const d = (p[b] - p[a]) * (p[c + 1] - p[a + 1]) - (p[c] - p[a]) * (p[b + 1] - p[a + 1]);
      if (d <= 1e-12) continue;
      const u = ((x - p[a]) * (p[c + 1] - p[a + 1]) - (p[c] - p[a]) * (y - p[a + 1])) / d;
      const v = ((p[b] - p[a]) * (y - p[a + 1]) - (x - p[a]) * (p[b + 1] - p[a + 1])) / d;
      if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
      const z = p[a + 2] + u * (p[b + 2] - p[a + 2]) + v * (p[c + 2] - p[a + 2]);
      if (!best || z > best[2]) best = [x, y, z];
    }
    return best;
  };
  const cache = new Map();
  const surface = (x, y) => {
    const key = `${x.toFixed(5)},${y.toFixed(5)}`;
    // Fora da silhueta, encosta na borda mais próxima
    for (let k = 0; !cache.has(key) && k < 60; k++) { const h = hit(x * (1 - k * 0.004), y); if (h) cache.set(key, h); }
    if (!cache.has(key)) throw new Error(`pintura fora de ${names}: ${key}`);
    return cache.get(key);
  };
  return Object.assign(surface, { back: ([x, y, z]) => [x * cos + z * sin, y, z * cos - x * sin] });
};
const spline = (points, t) => {
  const n = points.length, x = Math.min(1, Math.max(0, t)) * (n - 1), i = Math.min(n - 2, Math.floor(x)), f = x - i;
  const at = (k) => points[Math.min(n - 1, Math.max(0, k))];
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f));
};
/** Malha de uma pintura: `shape(u, v)` dá pontos 2D vistos do lado de `surface`; sem `sides`, vale para os dois lados. */
const paint = (group, layer, color, surface, lift, shape, nu, nv, sides) => {
  for (const side of sides ?? [1]) {
    const pos = [], nor = [], idx = [], flat = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const [x, y] = shape(i / nu, j / nv), e = 0.004;
      const p = surface(x * side, y), px = surface(x * side + e, y), mx = surface(x * side - e, y), py = surface(x * side, y + e), my = surface(x * side, y - e);
      let n = [-(px[2] - mx[2]) / (px[0] - mx[0] || 1e-6), -(py[2] - my[2]) / (2 * e), 1];
      n[0] = Math.max(-4, Math.min(4, n[0])); n[1] = Math.max(-4, Math.min(4, n[1]));
      const l = Math.hypot(...n); n = n.map((c) => c / l);
      pos.push(...surface.back(p.map((c, k) => c + n[k] * lift))); nor.push(...surface.back(n)); flat.push(x * side, y);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, quad = [a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1];
      for (let t = 0; t < 6; t += 3) {
        const [p, q, r] = [quad[t], quad[t + 1], quad[t + 2]];
        const area = (flat[q * 2] - flat[p * 2]) * (flat[r * 2 + 1] - flat[p * 2 + 1]) - (flat[r * 2] - flat[p * 2]) * (flat[q * 2 + 1] - flat[p * 2 + 1]);
        if (Math.abs(area) > 1e-9) idx.push(...(area > 0 ? [p, q, r] : [p, r, q]));
      }
    }
    add(group, layer, color, 0, pos, nor, idx, !sides);
  }
};
/** Deita uma peça plana dos rostos sobre `surface`: só a face da frente do lado direito, espelhada, com triângulos curtos para acompanhar a curva. */
const decal = (name, group, layer, color, surface, lift, [fromX, fromZ], [toX, toY]) => {
  const LONGEST = 0.04;
  const { position, index } = load(name, facesBuilt);
  const ids = new Map(), points = [];
  const at = (x, y) => {
    const key = `${x.toFixed(5)},${y.toFixed(5)}`;
    if (!ids.has(key)) { ids.set(key, points.length); points.push([x, y]); }
    return ids.get(key);
  };
  const front = [];
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => [0, 1].map((axis) => position[index[t + k] * 3 + axis]));
    if (a[0] + b[0] + c[0] > (3 * fromX) / 100 && (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) > 1e-9) front.push(...[a, b, c].map(([x, y]) => at(x - fromX / 100 + toX, y - fromZ / 100 + toY)));
  }
  const plane = Float32Array.from(points.flatMap(([x, y]) => [x, y, 0]));
  const [light] = MeshoptSimplifier.simplify(Uint32Array.from(front), plane, 3, 0, 0.0009 / MeshoptSimplifier.getScale(plane, 3), []);
  let tris = Array.from({ length: light.length / 3 }, (_, t) => [...light.slice(t * 3, t * 3 + 3)]);
  const long = (a, b) => Math.hypot(points[a][0] - points[b][0], points[a][1] - points[b][1]) > LONGEST;
  const mid = (a, b) => at((points[a][0] + points[b][0]) / 2, (points[a][1] + points[b][1]) / 2);
  // Cada aresta decide sozinha se é dividida, então triângulos vizinhos continuam encostados
  for (let again = true; again; ) {
    again = false;
    tris = tris.flatMap((tri) => {
      const cut = [0, 1, 2].map((k) => long(tri[k], tri[(k + 1) % 3])), n = cut.filter(Boolean).length;
      if (!n) return [tri];
      again = true;
      if (n === 3) { const [a, b, c] = tri, [d, e, f] = [mid(a, b), mid(b, c), mid(c, a)]; return [[a, d, f], [d, b, e], [f, e, c], [d, e, f]]; }
      const k = n === 1 ? cut.indexOf(true) : (cut.indexOf(false) + 1) % 3;
      const [a, b, c] = [tri[k], tri[(k + 1) % 3], tri[(k + 2) % 3]], d = mid(a, b);
      if (n === 1) return [[a, d, c], [d, b, c]];
      const e = mid(b, c);
      return [[a, d, c], [d, e, c], [d, b, e]];
    });
  }
  const pos = [], nor = [], e = 0.004;
  for (const [x, y] of points) {
    const p = surface(x, y), px = surface(x + e, y), mx = surface(x - e, y), py = surface(x, y + e), my = surface(x, y - e);
    let n = [-(px[2] - mx[2]) / (px[0] - mx[0] || 1e-6), -(py[2] - my[2]) / (2 * e), 1];
    n[0] = Math.max(-4, Math.min(4, n[0])); n[1] = Math.max(-4, Math.min(4, n[1]));
    const l = Math.hypot(...n); n = n.map((c) => c / l);
    pos.push(...surface.back(p.map((c, k) => c + n[k] * lift))); nor.push(...surface.back(n));
  }
  add(group, layer, color, 0, pos, nor, tris.flat(), true);
};
const strip = (from, to) => (u, v) => { const a = spline(from, u), b = spline(to, u); return a.map((c, k) => c + (b[k] - c) * v); };
const disc = (cx, cy, rx, ry) => (u, v) => [cx + Math.cos(u * Math.PI * 2) * rx * v, cy + Math.sin(u * Math.PI * 2) * ry * v];
/** Como `strip`, mas com cantos vivos nos pontos. */
const zigzag = (from, to) => (u, v) => {
  const at = (points) => { const x = u * (points.length - 1), i = Math.min(points.length - 2, Math.floor(x)); return points[i].map((c, k) => c + (points[i + 1][k] - c) * (x - i)); };
  const a = at(from), b = at(to);
  return a.map((c, k) => c + (b[k] - c) * v);
};
/** Pincel que mede em pixels da prancha, com `unit` pixels por unidade do jogo. */
const brush = (unit, group, layer, surface) => {
  const scaled = (points) => points.map(([x, y]) => [x / unit, y / unit]);
  return {
    band: (color, lift, from, to, nu, nv, sides) => paint(group, layer, color, surface, lift, strip(scaled(from), scaled(to)), nu, nv, sides),
    zigzag: (color, lift, from, to, nu, nv, sides) => paint(group, layer, color, surface, lift, zigzag(scaled(from), scaled(to)), nu, nv, sides),
    spot: (color, lift, x, y, rx, ry, sides, detail = 18) => paint(group, layer, color, surface, lift, disc(x / unit, y / unit, rx / unit, ry / unit), detail, 2, sides),
    line: (color, lift, points, width, nu, sides) => paint(group, layer, color, surface, lift, strip(scaled(points.map(([x, y]) => [x, y - width / 2])), scaled(points.map(([x, y]) => [x, y + width / 2]))), nu, 1, sides),
  };
};
creature.paint?.({ projector, paint, strip, disc, brush, decal });

// --- Módulo ---------------------------------------------------------------------------------------------------
// Blocos vizinhos de mesma parte, material, cor e contorno viram um só
const merged = new Map();
for (const c of chunks) {
  const key = [c.group, c.layer, c.color, c.ink, c.pair].join();
  const m = merged.get(key);
  if (!m) { merged.set(key, c); continue; }
  const base = m.pos.length / 3;
  for (let i = 0; i < c.pos.length; i++) { m.pos.push(c.pos[i]); m.nor.push(c.nor[i]); }
  for (const i of c.idx) m.idx.push(i + base);
}
const list = [...merged.values()];
// Os vértices estão na ordem do primeiro uso: cada índice vira a distância até o próximo vértice novo, que comprime melhor
for (const c of list) { let next = 0; c.codes = c.idx.map((i) => { const code = next - i; if (code === 0) next++; return code; }); }
const flat = (key) => list.flatMap((c) => c[key]);
const data = Buffer.concat([
  Buffer.from(Int16Array.from(flat('pos')).buffer), Buffer.from(Uint16Array.from(flat('codes')).buffer), Buffer.from(Int8Array.from(flat('nor')).buffer),
]);
const row = (value) => JSON.stringify(value).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'").replace(/,/g, ', ');
const table = (entries) => Object.entries(entries).map(([key, value]) => `    ${key}: ${row(value)},`).join('\n');
fs.writeFileSync(output, `// Gerado por art/kitsune_sol/3d/montar.mjs a partir das peças do 3D Builds. Não edite à mão.
import type { CreatureMesh } from './models3d';

export const ${name.replace(/[A-Z]/g, '_$&').toUpperCase()}: CreatureMesh = {
  size: ${creature.size},
  ink: '${creature.ink}',${creature.haloSway ? `\n  haloSway: ${creature.haloSway},` : ''}${creature.boss ? `\n  boss: true,` : ''}${creature.rooted ? `\n  rooted: true,` : ''}${creature.gait ? `\n  gait: '${creature.gait}',` : ''}${creature.shield ? `\n  shield: true,` : ''}${creature.drape ? `\n  drape: true,` : ''}
  layers: {
${table(creature.layers)}
  },
  parts: {
${table(PARTS)}
  },
  scale: ${SCALE},
  chunks: [
${list.map((c) => `    ${row([c.group, c.layer, c.color, +c.ink.toFixed(5), c.pos.length / 3, c.idx.length, c.pair ? 1 : 0])},`).join('\n')}
  ],
  data:
    '${data.toString('base64')}',
};
`);
const count = (weight) => list.reduce((sum, c) => sum + (c.idx.length / 3) * weight(c), 0);
const drawn = (c) => (c.pair ? 2 : 1) * (PARTS[c.group].twin ? 2 : 1);
console.log({
  blocos: list.length, triangulosGuardados: count(() => 1), triangulosDesenhados: count((c) => drawn(c) * (c.ink ? 2 : 1)),
  kb: +(fs.statSync(output).size / 1024).toFixed(1), kbGzip: +(gzipSync(fs.readFileSync(output)).length / 1024).toFixed(1),
});
