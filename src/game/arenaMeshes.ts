import type { CreatureMesh } from './models3d';
import { createMeshDownloads } from './meshDownloads';
import { CHAPTER6_ON, CHAPTER7_ON, CHAPTER8_ON, CHAPTER9_ON, CHAPTER10_ON, EXPANSION } from './release';

export type ArenaTheme = 'meadow' | 'crystal' | 'altar' | 'sea' | 'home' | 'station' | 'press' | 'tree' | 'stage' | 'glassworks';

/** One file per arena, kept out of the main bundle */
const ARENA_FILES: Record<ArenaTheme, () => Promise<CreatureMesh>> = {
  meadow: () => import('./arenaMeadowMesh').then((m) => m.ARENA_MEADOW),
  crystal: () => import('./arenaCrystalMesh').then((m) => m.ARENA_CRYSTAL),
  altar: () => import('./arenaAltarMesh').then((m) => m.ARENA_ALTAR),
  sea: () => import('./arenaSeaMesh').then((m) => m.ARENA_SEA),
  home: () => import('./arenaHomeMesh').then((m) => m.ARENA_HOME),
  station: () => import('./arenaStationMesh').then((m) => m.ARENA_STATION),
  // Never alone: what the printing house adds to the station
  press: () => import('./arenaPressMesh').then((m) => m.ARENA_PRESS),
  tree: () => import('./arenaTreeMesh').then((m) => m.ARENA_TREE),
  stage: () => import('./arenaStageMesh').then((m) => m.ARENA_STAGE),
  glassworks: () => import('./arenaGlassworksMesh').then((m) => m.ARENA_GLASSWORKS),
};

const arenaMeshes = new Map<ArenaTheme, CreatureMesh>();
/** Same rule as the creatures: after a failure or a stuck download, the next battle asks again. */
const downloads = createMeshDownloads<ArenaTheme>({
  files: ARENA_FILES,
  base: import.meta.url,
  onArrival: (theme, mesh) => arenaMeshes.set(theme, mesh),
});

/** Resolves to null when the file does not arrive. While a download is stuck it stays pending, and a later attempt can still serve it. */
export async function loadArenaMesh(theme: ArenaTheme): Promise<CreatureMesh | null> {
  await downloads.load(theme);
  return arenaMeshes.get(theme) ?? null;
}

export const loadArenasInBackground = (): Promise<void> => downloads.inBackground((Object.keys(ARENA_FILES) as ArenaTheme[]).filter((theme) => (EXPANSION || theme !== 'home') && (CHAPTER6_ON || theme !== 'station') && (CHAPTER7_ON || theme !== 'press') && (CHAPTER8_ON || theme !== 'tree') && (CHAPTER9_ON || theme !== 'stage') && (CHAPTER10_ON || theme !== 'glassworks')));
