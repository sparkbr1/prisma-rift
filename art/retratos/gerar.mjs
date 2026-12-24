// npm run retratos [-- id id … | --todos] — fotografa os heróis com a função do próprio jogo (getCreaturePortrait3D).
// Sem nada, refaz só os que faltam ou mudaram. Precisa do Chrome ou do Edge; CHROME_PATH aponta outro navegador.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { PORTRAITS, fingerprints, meshName, openVite, outdated, savePrints, savedPrints } from './comum.mjs';

const LIMIT_MS = 90_000;
const PAGE = '/__retratos';

const findBrowser = () => {
  const { CHROME_PATH, PROGRAMFILES, 'PROGRAMFILES(X86)': X86, LOCALAPPDATA } = process.env;
  const windows = [PROGRAMFILES, X86, LOCALAPPDATA].filter(Boolean);
  return [
    CHROME_PATH,
    ...windows.map((base) => path.join(base, 'Google/Chrome/Application/chrome.exe')),
    ...windows.map((base) => path.join(base, 'Microsoft/Edge/Application/msedge.exe')),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ...['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].map((name) => `/usr/bin/${name}`),
  ].find((file) => file && fs.existsSync(file));
};

/** Roda na página: desenha um de cada vez e devolve tudo em webp */
const draw = (ids) => `
  const send = (body) => fetch('${PAGE}', { method: 'POST', body: JSON.stringify(body) });
  try {
    const [{ registerCreatureMesh, getCreaturePortrait3D }, { readyPortraits }, { CREATURES }, { NEW_HEROES }] = await Promise.all(
      ['models3d', 'heroPortraits', 'data', 'newHeroes'].map((name) => import('/src/game/' + name + '.ts')));
    readyPortraits.clear(); // senão a função devolveria a foto antiga
    for (const id in NEW_HEROES) CREATURES[id] ??= NEW_HEROES[id]; // os que ainda não foram lançados
    const done = {};
    for (const [id, file] of ${JSON.stringify(ids.map((id) => [id, `${meshName(id)}Mesh`]))}) {
      registerCreatureMesh(id, (await import('/src/game/' + file + '.ts'))[id.toUpperCase()]);
      const src = getCreaturePortrait3D(id);
      if (!src.startsWith('data:image/png')) throw new Error('o navegador não desenhou ' + id + ' em 3D');
      const image = new Image();
      image.src = src;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext('2d').drawImage(image, 0, 0);
      done[id] = canvas.toDataURL('image/webp', 0.86);
      if (!done[id].startsWith('data:image/webp')) throw new Error('este navegador não grava webp');
    }
    await send({ done });
  } catch (error) {
    await send({ error: String(error?.message ?? error) });
  }`;

let answer;
const drawn = new Promise((resolve, reject) => (answer = { resolve, reject }));
let page = '';
const studio = {
  name: 'retratos',
  configureServer: ({ middlewares }) => {
    middlewares.use(PAGE, (request, response) => {
      if (request.method !== 'POST') return response.setHeader('content-type', 'text/html').end(page);
      const chunks = [];
      request.on('data', (chunk) => chunks.push(chunk)).on('end', () => {
        response.end();
        const { done, error } = JSON.parse(Buffer.concat(chunks).toString());
        if (error) answer.reject(new Error(error));
        else answer.resolve(done);
      });
    });
  },
};

const vite = await openVite([studio]);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'retratos-'));
let browser;
let timer;
try {
  const now = await fingerprints(vite);
  const asked = process.argv.slice(2);
  const unknown = asked.filter((id) => id !== '--todos' && !(id in now));
  if (unknown.length > 0) throw new Error(`não conheço ${unknown.join(', ')}. Heróis: ${Object.keys(now).join(', ')}`);
  const { missing, changed } = outdated(now);
  const ids = asked.includes('--todos') ? Object.keys(now) : asked.length > 0 ? asked : [...changed, ...missing];
  if (ids.length === 0) console.log(`Retratos em dia: ${Object.keys(now).length}. Para refazer todos: npm run retratos -- --todos`);
  else {
    const program = findBrowser();
    if (!program) throw new Error('não achei o Chrome nem o Edge. Instale um deles ou aponte o caminho em CHROME_PATH. O jogo compila sem isto: herói sem retrato é desenhado na hora.');
    page = `<!doctype html><script type="module">${draw(ids)}</script>`;
    await vite.listen();
    const angle = process.platform === 'win32' ? ['--use-angle=d3d11'] : [];
    browser = spawn(program, ['--headless=new', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${profile}`, ...angle, new URL(PAGE, vite.resolvedUrls.local[0]).href], { stdio: 'ignore' });
    browser.on('error', answer.reject);
    timer = setTimeout(() => answer.reject(new Error(`o navegador não respondeu em ${LIMIT_MS / 1000} s`)), LIMIT_MS);
    const done = await drawn;
    fs.mkdirSync(PORTRAITS, { recursive: true });
    for (const [id, url] of Object.entries(done)) fs.writeFileSync(path.join(PORTRAITS, `${id}.webp`), Buffer.from(url.split(',')[1], 'base64'));
    savePrints({ ...savedPrints(), ...Object.fromEntries(ids.map((id) => [id, now[id]])) });
    console.log(`Retratos gravados em src/assets/ui/retratos: ${ids.join(', ')}`);
  }
} catch (error) {
  console.error(`Não gravei nenhum retrato: ${error.message}`);
  process.exitCode = 1;
} finally {
  clearTimeout(timer);
  if (browser?.exitCode === null) {
    const closed = new Promise((resolve) => browser.once('exit', resolve));
    browser.kill();
    await closed;
  }
  await vite.close();
  try {
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {
    // O navegador ainda segura a pasta temporária: o sistema a limpa depois
  }
}
