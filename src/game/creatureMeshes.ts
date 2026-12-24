import { getCreaturePortrait3D, giveUpOnMesh, registerCreatureMesh, type CreatureMesh } from './models3d';
import type { CreatureVisualId, EnemyArchetype } from './types';

export type MeshId = CreatureVisualId | EnemyArchetype;

/** One file per creature and enemy, kept out of the main bundle, in the order they are fetched in the background */
const MESH_FILES: Record<MeshId, () => Promise<CreatureMesh>> = {
  // Title screen
  kitsune_sol: () => import('./kitsuneSolMesh').then((m) => m.KITSUNE_SOL),
  raijin_kiba: () => import('./raijinKibaMesh').then((m) => m.RAIJIN_KIBA),
  tsukimi: () => import('./tsukimiMesh').then((m) => m.TSUKIMI),
  // Starting team and the first stage
  zephyra: () => import('./zephyraMesh').then((m) => m.ZEPHYRA),
  glacius: () => import('./glaciusMesh').then((m) => m.GLACIUS),
  voltlynx: () => import('./voltlynxMesh').then((m) => m.VOLTLYNX),
  aurelion: () => import('./aurelionMesh').then((m) => m.AURELION),
  slime_moss: () => import('./slimeMossMesh').then((m) => m.SLIME_MOSS),
  wolf_ember: () => import('./wolfEmberMesh').then((m) => m.WOLF_EMBER),
  crab_frost: () => import('./crabFrostMesh').then((m) => m.CRAB_FROST),
  golem_moss: () => import('./golemMossMesh').then((m) => m.GOLEM_MOSS),
  // Everyone else
  pyropup: () => import('./pyropupMesh').then((m) => m.PYROPUP),
  ignis_rex: () => import('./ignisRexMesh').then((m) => m.IGNIS_REX),
  coralli: () => import('./coralliMesh').then((m) => m.CORALLI),
  lumina: () => import('./luminaMesh').then((m) => m.LUMINA),
  sylphina: () => import('./sylphinaMesh').then((m) => m.SYLPHINA),
  wisp_storm: () => import('./wispStormMesh').then((m) => m.WISP_STORM),
  drake_ash: () => import('./drakeAshMesh').then((m) => m.DRAKE_ASH),
  boss_crystal_archon: () => import('./bossCrystalArchonMesh').then((m) => m.BOSS_CRYSTAL_ARCHON),
  boss_storm_sovereign: () => import('./bossStormSovereignMesh').then((m) => m.BOSS_STORM_SOVEREIGN),
  serpent_frost: () => import('./serpentFrostMesh').then((m) => m.SERPENT_FROST),
  crystal_totem: () => import('./crystalTotemMesh').then((m) => m.CRYSTAL_TOTEM),
  boss_solar_dragon: () => import('./bossSolarDragonMesh').then((m) => m.BOSS_SOLAR_DRAGON),
};

const RETRY_WAITS_MS = [500, 2000];
const LONGEST_WAIT_MS = 20000;
/** A download with no new piece for this long counts as stuck once the longest wait is over */
const SILENCE_MS = 5000;
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Resolves to null when the file never arrives. */
export async function loadWithRetries(name: string, load: () => Promise<CreatureMesh>): Promise<CreatureMesh | null> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await load();
    } catch (error) {
      if (attempt === RETRY_WAITS_MS.length) {
        console.warn(`Malha de ${name} não carregou; fica o modelo antigo.`, error);
        return null;
      }
      await wait(RETRY_WAITS_MS[attempt]);
    }
  }
}

/** The title shows these three. main.ts already imports them by this same address, so their first request joins that one. */
const TITLE_TRIO: readonly CreatureVisualId[] = ['kitsune_sol', 'raijin_kiba', 'tsukimi'];

const requested = new Set<MeshId>();
let freshRequests = 0;

/**
 * import() cannot tell a slow download from a stuck one, so the file is read with fetch, piece by piece, and then run.
 * Browsers keep one module or cache entry per address: asking again while the first request hangs may only join it.
 * So every request after the first uses an address of its own.
 * The build renames the files, so the address is read from the import() the bundler wrote in MESH_FILES.
 * The mesh files import nothing at run time, which is what lets them run from a blob, and twice without harm.
 */
async function requestMesh(id: MeshId, onProgress: () => void): Promise<CreatureMesh> {
  const address = /\bimport\(\s*["'`]([^"'`]+)["'`]/.exec(String(MESH_FILES[id]))?.[1];
  const isFirst = !requested.has(id);
  requested.add(id);
  // Without an address the mesh is inside the page itself (single file build) and there is nothing to download
  if (!address || (isFirst && TITLE_TRIO.some((title) => title === id))) return MESH_FILES[id]();

  const url = new URL(address, import.meta.url);
  if (!isFirst) url.searchParams.set('retry', String(++freshRequests));
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`${response.status} ${url.pathname}`);
  const reader = response.body.getReader();
  const pieces: BlobPart[] = [];
  for (let piece = await reader.read(); !piece.done; piece = await reader.read()) {
    pieces.push(piece.value);
    onProgress();
  }
  const blobUrl = URL.createObjectURL(new Blob(pieces, { type: 'text/javascript' }));
  try {
    const file: Record<string, CreatureMesh> = await import(/* @vite-ignore */ blobUrl);
    return Object.values(file)[0];
  } catch {
    return await MESH_FILES[id]();
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

interface Load {
  /** Shared by everyone waiting for this mesh, whichever attempt brings it */
  done: Promise<void>;
  finish: () => void;
  attempt: number;
  /** The newest attempt took longer than the longest wait */
  overdue: boolean;
  lastPieceAt: number;
}
const loads = new Map<MeshId, Load>();
const ready = new Set<MeshId>();
const isMoving = (load: Load) => performance.now() - load.lastPieceAt < SILENCE_MS;

/**
 * One download per file, however many screens ask for it. After a failure, or once the longest wait is over and nothing
 * is coming in, the next request tries again. The stuck attempt is not dropped: the first one to arrive is used.
 */
function loadMesh(id: MeshId): Promise<void> {
  if (ready.has(id)) return Promise.resolve();
  let load = loads.get(id);
  if (load && (!load.overdue || isMoving(load))) return load.done;
  if (!load) {
    let finish = () => {};
    const done = new Promise<void>((resolve) => (finish = resolve));
    load = { done, finish, attempt: 0, overdue: false, lastPieceAt: -Infinity };
    loads.set(id, load);
  }
  const current = load;
  const attempt = ++current.attempt;
  const isNewest = () => loads.get(id) === current && current.attempt === attempt;
  const onProgress = () => {
    current.lastPieceAt = performance.now();
  };
  current.overdue = false;
  const timer = window.setTimeout(() => {
    if (isNewest()) current.overdue = true;
  }, LONGEST_WAIT_MS);
  void loadWithRetries(id, () => requestMesh(id, onProgress)).then((mesh) => {
    window.clearTimeout(timer);
    if (ready.has(id)) return;
    if (mesh) {
      ready.add(id);
      registerCreatureMesh(id, mesh);
    } else if (isNewest()) {
      giveUpOnMesh(id);
    } else {
      return;
    }
    // An attempt from before a failure can arrive while a later load is being waited for
    loads.get(id)?.finish();
    loads.delete(id);
  });
  return current.done;
}

/** True when these models can be built right now, with no need to show a waiting state. */
export function areMeshesReady(ids: readonly MeshId[]): boolean {
  return ids.every((id) => ready.has(id));
}

/**
 * Call before building models: fetches what is missing ahead of the background queue.
 * Never rejects. It also resolves when a file fails for good or after the longest wait, and then the older model is used.
 */
export async function whenMeshesReady(ids: readonly MeshId[]): Promise<void> {
  if (areMeshesReady(ids)) return;
  // Before the timer below, so that an attempt is already overdue when the wait for it ends
  const arrivals = Promise.all(ids.map(loadMesh));
  let timer = 0;
  const longestWait = new Promise<void>((done) => {
    timer = window.setTimeout(done, LONGEST_WAIT_MS);
  });
  await Promise.race([arrivals, longestWait]);
  window.clearTimeout(timer);
}

/** The portraits of the title are drawn here, while the rest of the code is still on its way. */
export async function prepareTitle(): Promise<void> {
  await whenMeshesReady(TITLE_TRIO);
  for (const id of TITLE_TRIO) {
    getCreaturePortrait3D(id);
    await wait(0);
  }
}

/** Two files at a time, so that a screen asking for its own meshes still gets most of a slow connection. A stuck file does not hold the queue. */
export async function loadMeshesInBackground(): Promise<void> {
  const queue = Object.keys(MESH_FILES) as MeshId[];
  const lane = async () => {
    for (let id = queue.shift(); id; id = queue.shift()) {
      let load: Load | undefined;
      do {
        await whenMeshesReady([id]);
        load = loads.get(id);
      } while (load && isMoving(load));
    }
  };
  await Promise.all([lane(), lane()]);
}
