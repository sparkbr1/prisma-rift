import { EXPANSION, EXPANSION_HEROES } from './game/release';
import { startNotices } from './notices';
import lobbyUrl from './assets/ui/fundos/lobby.webp';
import logoUrl from './assets/ui/logo/prisma_rift.webp';

/** Defined in index.html, so that the waiting screen works before this file arrives */
declare global {
  interface Window {
    opening: { advance(to: number): void; fail(): void };
  }
}

/** Kept in the same session by app.ts: the player goes straight to the menus after a reload */
const titleSeen = () => {
  try {
    return window.sessionStorage.getItem('prisma_rift_title_seen') === '1';
  } catch {
    return false;
  }
};

/** Resolves when the image is here or has failed. */
const fetchImage = (url: string) =>
  new Promise<void>((done) => {
    const image = new Image();
    image.onload = image.onerror = () => done();
    image.src = url;
  });

async function open(root: HTMLElement): Promise<void> {
  // This file stays tiny and everything else comes in parallel; the bar moves by the size of what has arrived, in kB
  let arrived = 0;
  let expected = 0;
  const count = <T>(size: number, file: Promise<T>): Promise<T> => {
    expected += size;
    return file.then((loaded) => {
      arrived += size;
      window.opening.advance(arrived / expected);
      return loaded;
    });
  };

  // Fetched ahead of the code that uses them; if one fails here, whenMeshesReady tries again
  void Promise.allSettled([
    count(70, import('./game/kitsuneSolMesh')),
    count(75, import('./game/raijinKibaMesh')),
    count(78, import('./game/tsukimiMesh')),
  ]);
  const models = count(171, import('./game/creatureMeshes'));
  const code = Promise.all([
    count(275, import('./ui/app')),
    count(17, import('./styles/main.css')),
    // Models are built synchronously, so the meshes of the first screen must already be in memory
    models.then(({ prepareTitle }) => prepareTitle()),
  ]);
  void fetchImage(logoUrl);

  const [{ PrismaRiftApp }] = await code;
  const { loadMeshesInBackground, whenMeshesReady } = await models;
  // The background comes while the title is being built, without delaying the code
  const lobby = fetchImage(lobbyUrl);
  if (titleSeen()) {
    await whenMeshesReady(['zephyra', 'glacius', 'voltlynx', 'aurelion', 'ignis_rex', 'sylphina', 'pyropup', 'coralli', 'lumina']);
  }
  new PrismaRiftApp(root);
  startNotices();

  await lobby;
  await loadMeshesInBackground();
  if (EXPANSION) await whenMeshesReady([...EXPANSION_HEROES]);
  // A battle asks for its own arena, so these only save time later
  const { loadArenasInBackground } = await import('./game/arenaMeshes');
  await loadArenasInBackground();
}

const appRoot = document.getElementById('app');
if (appRoot) {
  open(appRoot).catch((error) => {
    console.error(error);
    window.opening.fail();
  });
}
