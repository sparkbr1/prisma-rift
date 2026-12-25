import type { User } from 'firebase/auth';
import type { Unsubscribe } from 'firebase/firestore';
import { createDefaultSave } from './game/data';
import type { SaveState } from './game/types';
import { IN_APP_TEXT, isInAppBrowser } from './notices';

/** Login e nuvem ficam em outro arquivo, baixado depois do título: são cerca de 160 kB que a abertura não usa. */
type Client = typeof import('./firebaseClient');

const RETRY_WAIT_MS = 4000;
let client: Client | null = null;
let loading: Promise<Client> | null = null;

/** Sem internet, tenta de novo até conseguir. Enquanto isso, o jogo segue como visitante. */
function loadClient(): Promise<Client> {
  loading ??= (async () => {
    for (;;) {
      try {
        client = await import('./firebaseClient');
        return client;
      } catch {
        await new Promise<void>((done) => {
          const timer = setTimeout(done, RETRY_WAIT_MS);
          window.addEventListener('online', () => (clearTimeout(timer), done()), { once: true });
        });
      }
    }
  })();
  return loading;
}

export function getStandaloneAuthUrl(): string {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') {
    url.hostname = 'localhost';
  }
  return url.toString();
}

export function isEmbeddedPreview(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export interface AuthAttemptResult {
  user: User | null;
  needsExternalBrowser?: boolean;
  errorMessage?: string;
}

/** Sem espera quando o módulo já chegou: a janela do Google só abre se vier direto do toque. */
export function signInWithGoogle(): Promise<AuthAttemptResult> {
  if (isInAppBrowser()) return Promise.resolve({ user: null, errorMessage: IN_APP_TEXT });
  return client ? client.signInWithGoogle() : loadClient().then((c) => c.signInWithGoogle());
}

export async function signOutPlayer(): Promise<void> {
  await (await loadClient()).signOutPlayer();
}

/** Ver firebaseClient.deleteAccount. */
export function deleteAccount(): Promise<void> {
  return client ? client.deleteAccount() : loadClient().then((c) => c.deleteAccount());
}

function whenLoaded(start: (c: Client) => Unsubscribe): Unsubscribe {
  if (client) return start(client);
  let stopped = false;
  let stop: Unsubscribe | null = null;
  void loadClient().then((c) => {
    if (!stopped) stop = start(c);
  });
  return () => {
    stopped = true;
    stop?.();
  };
}

export function observeAuth(callback: (user: User | null) => void): Unsubscribe {
  return whenLoaded((c) => c.observeAuth(callback));
}

export function subscribePlayerSave(
  uid: string,
  onSave: (save: SaveState | null) => void,
  onError: (msg: string) => void
): Unsubscribe {
  return whenLoaded((c) => c.subscribePlayerSave(uid, onSave, onError));
}

/** `replace`: o jogador escolheu este progresso no lugar do da conta. */
export async function persistPlayerSaveToCloud(user: User, save: SaveState, replace = false): Promise<void> {
  await (client ?? (await loadClient())).persistPlayerSaveToCloud(user, save, replace);
}

/**
 * Resgate da Jornada e do passe. `take` recebe o save que vale e devolve se entregou, por exemplo
 * `(s) => claimPassLevel(s, 5)`. Visitante recebe na hora; quem tem conta só depois da confirmação
 * do servidor, e sem internet a promessa falha sem entregar nada. `save` já volta atualizado.
 */
export async function claimReward(user: User | null, save: SaveState, take: (save: SaveState) => boolean): Promise<boolean> {
  return user ? (client ?? (await loadClient())).claimFromAccount(user, save, take) : take(save);
}

export { createDefaultSave };
