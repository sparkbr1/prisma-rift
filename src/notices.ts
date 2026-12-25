/** Avisos fora das telas do jogo: navegador de dentro de outro app e versão nova no ar. */
const IN_APP = /Instagram|FBAN|FBAV|FB_IAB|musical_ly|Bytedance|TikTok|Snapchat|\bLine\//i;
export const isInAppBrowser = (): boolean => IN_APP.test(navigator.userAgent);
export const IN_APP_TEXT = 'O Google não deixa entrar por aqui. Toque nos três pontinhos e escolha abrir no navegador: lá você entra com a conta e guarda o progresso.';

const CHECK_EVERY_MS = 10 * 60 * 1000;

function showNotice(id: string, text: string, action?: { label: string; run: () => void }): void {
  if (document.getElementById(id)) return;
  const bar = document.createElement('div');
  bar.id = id;
  bar.className = 'app-notice';
  bar.setAttribute('role', 'status');
  const copy = document.createElement('span');
  copy.textContent = text;
  const button = (label: string, css: string, run: () => void) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = css;
    b.textContent = label;
    b.onclick = run;
    return b;
  };
  bar.append(copy);
  if (action) bar.append(button(action.label, 'cel-btn emerald compact-btn', action.run));
  const close = button('✕', 'app-notice-close', () => bar.remove());
  close.setAttribute('aria-label', 'Fechar aviso');
  bar.append(close);
  document.body.append(bar);
}

const entryOf = (html: string): string | undefined => /assets\/index-[\w-]+\.js/.exec(html)?.[0];

/** O jogo aberto desde ontem ainda pede os arquivos de ontem, que somem do servidor quando sai versão nova. */
function watchForUpdates(): void {
  const running = entryOf(document.documentElement.outerHTML);
  if (!running) return;
  let last = Date.now();
  const check = async () => {
    if (document.hidden || Date.now() - last < CHECK_EVERY_MS) return;
    last = Date.now();
    try {
      const response = await fetch(location.pathname, { cache: 'no-store' });
      const newest = response.ok ? entryOf(await response.text()) : undefined;
      if (newest && newest !== running) showNotice('notice-update', 'Saiu uma versão nova do jogo.', { label: 'Atualizar', run: () => location.reload() });
    } catch {
      // Sem internet: fica para a próxima
    }
  };
  document.addEventListener('visibilitychange', () => void check());
  window.setInterval(() => void check(), CHECK_EVERY_MS);
}

export function startNotices(): void {
  if (isInAppBrowser()) showNotice('notice-in-app', IN_APP_TEXT);
  watchForUpdates();
}
