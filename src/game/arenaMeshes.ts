import type { CreatureMesh } from './models3d';
import { loadWithRetries } from './creatureMeshes';

export type ArenaTheme = 'meadow' | 'crystal' | 'altar';

/** One file per arena, kept out of the main bundle */
const ARENA_FILES: Record<ArenaTheme, () => Promise<CreatureMesh>> = {
  meadow: () => import('./arenaMeadowMesh').then((m) => m.ARENA_MEADOW),
  crystal: () => import('./arenaCrystalMesh').then((m) => m.ARENA_CRYSTAL),
  altar: () => import('./arenaAltarMesh').then((m) => m.ARENA_ALTAR),
};

const arenaMeshes = new Map<ArenaTheme, Promise<CreatureMesh | null>>();
/** Resolves to null when the file does not arrive; the next battle tries again. */
export function loadArenaMesh(theme: ArenaTheme): Promise<CreatureMesh | null> {
  let mesh = arenaMeshes.get(theme);
  if (!mesh) {
    mesh = loadWithRetries(`arena ${theme}`, ARENA_FILES[theme]);
    arenaMeshes.set(theme, mesh);
    void mesh.then((loaded) => loaded ?? arenaMeshes.delete(theme));
  }
  return mesh;
}
