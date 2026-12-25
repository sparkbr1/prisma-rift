// O que o gerador e o verificador dos retratos têm em comum: a lista de heróis e a impressão digital de cada um.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const PORTRAITS = path.join(ROOT, 'src/assets/ui/retratos');
const PRINTS = path.join(ROOT, 'art/retratos/impressoes.json');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');

// Funções de models3d.ts que mudam a aparência de um retrato
const DRAWN_BY = ['getCreaturePortrait3D', 'getStudioRenderer', 'fitHeight', 'buildSculptedCreature', 'sculptGeometries', 'collectRigMaterials', 'getShadeRamp', 'addFrost'];

export const meshName = (id) => id.replace(/_(.)/g, (_, c) => c.toUpperCase());

/** Vite só para ler e servir o código do jogo; cache próprio, para não mexer no do servidor de desenvolvimento */
export const openVite = (plugins = []) =>
  createServer({
    root: ROOT, configFile: false, logLevel: 'error', plugins, cacheDir: path.join(os.tmpdir(), 'prisma-rift-retratos'),
    server: { host: '127.0.0.1', port: 5390, hmr: false, watch: null },
  });

/** id -> impressão digital de tudo que forma o retrato: malha, ficha do herói, cores do elemento, desenho e three */
export async function fingerprints(vite) {
  const { CREATURES, ELEMENT_META } = await vite.ssrLoadModule('/src/game/data.ts');
  const { NEW_HEROES } = await vite.ssrLoadModule('/src/game/newHeroes.ts');
  const source = read('src/game/models3d.ts');
  const drawing = DRAWN_BY.map((name) => {
    const found = new RegExp(`^(export )?function\\*? ${name}\\b[\\s\\S]*?^}$`, 'm').exec(source);
    if (!found) throw new Error(`A função ${name} não está mais em src/game/models3d.ts. Atualize a lista DRAWN_BY em art/retratos/comum.mjs.`);
    return found[0];
  }).join('\n');
  const three = JSON.parse(read('node_modules/three/package.json')).version;
  // Herói anunciado cuja malha ainda está sendo feita não tem o que fotografar; um já lançado sem malha é erro
  const ready = ({ id }) => id in CREATURES || fs.existsSync(path.join(ROOT, `src/game/${meshName(id)}Mesh.ts`));
  return Object.fromEntries(
    Object.values({ ...NEW_HEROES, ...CREATURES }).filter(ready).map(({ id, rarity, element, primaryColor, accentColor }) => {
      const parts = [drawing, three, read(`src/game/${meshName(id)}Mesh.ts`), rarity, primaryColor, accentColor, ELEMENT_META[element]];
      return [id, createHash('sha256').update(JSON.stringify(parts)).digest('hex').slice(0, 16)];
    })
  );
}

export const savedPrints = () => (fs.existsSync(PRINTS) ? JSON.parse(fs.readFileSync(PRINTS, 'utf8')) : {});
export const savePrints = (prints) => fs.writeFileSync(PRINTS, `${JSON.stringify(Object.fromEntries(Object.entries(prints).sort()), null, 2)}\n`);
export const hasPortrait = (id) => fs.existsSync(path.join(PORTRAITS, `${id}.webp`));

/** Heróis sem retrato, e heróis que mudaram depois da foto */
export function outdated(now, saved = savedPrints()) {
  const ids = Object.keys(now);
  return { missing: ids.filter((id) => !hasPortrait(id)), changed: ids.filter((id) => hasPortrait(id) && now[id] !== saved[id]) };
}
