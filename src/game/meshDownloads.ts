import type { CreatureMesh } from './models3d';

const RETRY_WAITS_MS = [500, 2000];
const LONGEST_WAIT_MS = 20000;
/** A download with no new piece for this long counts as stuck once the longest wait is over */
const SILENCE_MS = 5000;
export const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Resolves to null when the file never arrives. */
async function loadWithRetries(name: string, load: () => Promise<CreatureMesh>): Promise<CreatureMesh | null> {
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

interface Load {
  /** Shared by everyone waiting for this mesh, whichever attempt brings it */
  done: Promise<void>;
  finish: () => void;
  attempt: number;
  /** The newest attempt took longer than the longest wait */
  overdue: boolean;
  lastPieceAt: number;
}
const isMoving = (load: Load) => performance.now() - load.lastPieceAt < SILENCE_MS;

interface DownloadOptions<Id extends string> {
  /** Each entry must be written as `() => import('./file')`: the address is read from there */
  files: Record<Id, () => Promise<CreatureMesh>>;
  /** import.meta.url of the module that wrote `files` */
  base: string;
  onArrival: (id: Id, mesh: CreatureMesh) => void;
  onGiveUp?: (id: Id) => void;
  /** Files whose first request must be the plain import(), to join one made elsewhere */
  joinsImport?: (id: Id) => boolean;
}

export interface MeshDownloads<Id extends string> {
  /** Resolves when the file arrives or fails for good. A stuck download leaves it pending. */
  load: (id: Id) => Promise<void>;
  areReady: (ids: readonly Id[]) => boolean;
  /** Never rejects. It also resolves when a file fails for good or after the longest wait. */
  whenReady: (ids: readonly Id[]) => Promise<void>;
  /** Two files at a time, so that a screen asking for its own meshes still gets most of a slow connection. A stuck file does not hold the queue. */
  inBackground: (ids: readonly Id[]) => Promise<void>;
}

/** The download rule shared by creatures and arenas */
export function createMeshDownloads<Id extends string>({ files, base, onArrival, onGiveUp, joinsImport }: DownloadOptions<Id>): MeshDownloads<Id> {
  const requested = new Set<Id>();
  let freshRequests = 0;

  /**
   * import() cannot tell a slow download from a stuck one, so the file is read with fetch, piece by piece, and then run.
   * Browsers keep one module or cache entry per address: asking again while the first request hangs may only join it.
   * So every request after the first uses an address of its own.
   * The build renames the files, so the address is read from the import() the bundler wrote in `files`.
   * The mesh files import nothing at run time, which is what lets them run from a blob, and twice without harm.
   */
  async function request(id: Id, onProgress: () => void): Promise<CreatureMesh> {
    const address = /\bimport\(\s*["'`]([^"'`]+)["'`]/.exec(String(files[id]))?.[1];
    const isFirst = !requested.has(id);
    requested.add(id);
    // Without an address the mesh is inside the page itself (single file build) and there is nothing to download
    if (!address || (isFirst && joinsImport?.(id))) return files[id]();

    const url = new URL(address, base);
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
      return await files[id]();
    } finally {
      URL.revokeObjectURL(blobUrl);
    }
  }

  const loads = new Map<Id, Load>();
  const ready = new Set<Id>();

  /**
   * One download per file, however many screens ask for it. After a failure, or once the longest wait is over and nothing
   * is coming in, the next request tries again. The stuck attempt is not dropped: the first one to arrive is used.
   */
  function load(id: Id): Promise<void> {
    if (ready.has(id)) return Promise.resolve();
    let entry = loads.get(id);
    if (entry && (!entry.overdue || isMoving(entry))) return entry.done;
    if (!entry) {
      let finish = () => {};
      const done = new Promise<void>((resolve) => (finish = resolve));
      entry = { done, finish, attempt: 0, overdue: false, lastPieceAt: -Infinity };
      loads.set(id, entry);
    }
    const current = entry;
    const attempt = ++current.attempt;
    const isNewest = () => loads.get(id) === current && current.attempt === attempt;
    const onProgress = () => {
      current.lastPieceAt = performance.now();
    };
    current.overdue = false;
    const timer = window.setTimeout(() => {
      if (isNewest()) current.overdue = true;
    }, LONGEST_WAIT_MS);
    void loadWithRetries(id, () => request(id, onProgress)).then((mesh) => {
      window.clearTimeout(timer);
      if (ready.has(id)) return;
      if (mesh) {
        ready.add(id);
        onArrival(id, mesh);
      } else if (isNewest()) {
        onGiveUp?.(id);
      } else {
        return;
      }
      // An attempt from before a failure can arrive while a later load is being waited for
      loads.get(id)?.finish();
      loads.delete(id);
    });
    return current.done;
  }

  const areReady = (ids: readonly Id[]) => ids.every((id) => ready.has(id));

  async function whenReady(ids: readonly Id[]): Promise<void> {
    if (areReady(ids)) return;
    // Before the timer below, so that an attempt is already overdue when the wait for it ends
    const arrivals = Promise.all(ids.map(load));
    let timer = 0;
    const longestWait = new Promise<void>((done) => {
      timer = window.setTimeout(done, LONGEST_WAIT_MS);
    });
    await Promise.race([arrivals, longestWait]);
    window.clearTimeout(timer);
  }

  async function inBackground(ids: readonly Id[]): Promise<void> {
    const queue = [...ids];
    const lane = async () => {
      for (let id = queue.shift(); id; id = queue.shift()) {
        let entry: Load | undefined;
        do {
          await whenReady([id]);
          entry = loads.get(id);
        } while (entry && isMoving(entry));
      }
    };
    await Promise.all([lane(), lane()]);
  }

  return { load, areReady, whenReady, inBackground };
}
