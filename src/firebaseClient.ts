import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  deleteUser,
  getAuth,
  onAuthStateChanged,
  reauthenticateWithPopup,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { deleteDoc, doc, getDocFromServer, getFirestore, onSnapshot, runTransaction, type Unsubscribe } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { CloudSaveQueue, type CloudDoc } from './cloudSave';
import { isEmbeddedPreview, type AuthAttemptResult } from './firebase';
import { sanitizeSaveData } from './game/data';
import type { SaveState } from './game/types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
} as const;

export type OperationType = (typeof OperationType)[keyof typeof OperationType];

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: { providerId?: string | null; email?: string | null }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const u = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid,
      email: u?.email,
      emailVerified: u?.emailVerified,
      isAnonymous: u?.isAnonymous,
      tenantId: u?.tenantId,
      providerInfo:
        u?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function signInWithGoogle(): Promise<AuthAttemptResult> {
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return { user: null };
  }

  try {
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    return { user: cred.user };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    const popupFallbackCodes = new Set([
      'auth/popup-blocked',
      'auth/popup-closed-by-user',
      'auth/cancelled-popup-request',
      'auth/unauthorized-domain',
    ]);
    if (popupFallbackCodes.has(code) || isEmbeddedPreview()) {
      const msg =
        code === 'auth/unauthorized-domain'
          ? 'Este domínio ainda está sincronizando a autorização de login. Aguarde até 60s e recarregue ou abra no navegador.'
          : 'O popup de login foi bloqueado ou fechado. Abra o jogo em uma nova aba do navegador para entrar com Google.';
      return { user: null, needsExternalBrowser: true, errorMessage: msg };
    }
    return {
      user: null,
      errorMessage: 'Não foi possível concluir o login com Google agora. Tente novamente.',
    };
  }
}

export async function signOutPlayer(): Promise<void> {
  await signOut(auth);
}

export function observeAuth(callback: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, callback);
}

const saveQueues = new Map<string, CloudSaveQueue>();

function deviceStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const claimed = new Map<string, Promise<boolean>>();

/** A reserva dura enquanto a página existir. Se ela fechar, outra pode assumir a cópia. */
function claimForThisPage(key: string): Promise<boolean> {
  if (!navigator.locks) return Promise.resolve(true);
  let claim = claimed.get(key);
  if (!claim) {
    claim = new Promise<boolean>((resolve) => {
      navigator.locks
        .request(key, { ifAvailable: true }, (lock) => {
          resolve(lock !== null);
          if (!lock) claimed.delete(key);
          return lock ? new Promise<void>(() => undefined) : undefined;
        })
        .catch(() => resolve(true));
    });
    claimed.set(key, claim);
  }
  return claim;
}

const toCloudDoc = (data: Record<string, unknown>): CloudDoc => ({
  save: sanitizeSaveData(data),
  token: String(data.updatedAt ?? ''),
  recent: Array.isArray(data.recent) ? data.recent.map(String) : [],
});

function saveQueueFor(uid: string): CloudSaveQueue {
  const known = saveQueues.get(uid);
  if (known) return known;
  const ref = doc(db, 'playerSaves', uid);
  const queue = new CloudSaveQueue(uid, {
    transact: (decide) =>
      runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        const { save, token, recent } = decide(snap.exists() ? toCloudDoc(snap.data()) : null);
        tx.set(ref, {
          ownerId: uid,
          displayName: (auth.currentUser?.displayName || 'Invocador').slice(0, 80),
          ...save,
          // As regras antigas recusam o campo: ele entra junto com `progress`.
          ...(save.progress ? { recent: recent ?? [] } : {}),
          updatedAt: token,
        });
      }),
    read: async () => {
      const snap = await getDocFromServer(ref);
      return snap.exists() ? toCloudDoc(snap.data()) : null;
    },
    claim: claimForThisPage,
    store: deviceStorage(),
  });
  saveQueues.set(uid, queue);
  window.addEventListener('online', () => queue.retry());
  return queue;
}

export function subscribePlayerSave(
  uid: string,
  onSave: (save: SaveState | null) => void,
  onError: (msg: string) => void
): Unsubscribe {
  const path = `playerSaves/${uid}`;
  const ref = doc(db, 'playerSaves', uid);
  const queue = saveQueueFor(uid);
  queue.listen(onSave);
  const stop = onSnapshot(
    ref,
    { includeMetadataChanges: true },
    (snap) => {
      // O eco da própria gravação não traz nada novo.
      // E só o servidor confirma o que a conta tem, ou que ainda não tem nada.
      if (snap.metadata.hasPendingWrites || snap.metadata.fromCache) return;
      queue.receive(snap.exists() ? toCloudDoc(snap.data()) : null);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.GET, path);
      } catch {
        onError('Sem permissão ou erro ao sincronizar seu progresso.');
      }
    }
  );
  return () => {
    stop();
    queue.listen(null);
  };
}

/**
 * Apaga o progresso e o cadastro. O Google confirma quem é antes de qualquer coisa sumir: se a pessoa
 * fecha a janela, a promessa falha e nada foi apagado.
 */
export async function deleteAccount(): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  await reauthenticateWithPopup(user, new GoogleAuthProvider());
  const queue = saveQueueFor(user.uid);
  await queue.close();
  try {
    await deleteDoc(doc(db, 'playerSaves', user.uid));
  } catch (err) {
    queue.reopen();
    throw err;
  }
  await deleteUser(user);
}

/** Ver CloudSaveQueue.claim. */
export async function claimFromAccount(user: User, save: SaveState, take: (save: SaveState) => boolean): Promise<boolean> {
  return saveQueueFor(user.uid).claim(save, take);
}

/** `replace`: o jogador escolheu este progresso no lugar do da conta. */
export async function persistPlayerSaveToCloud(user: User, save: SaveState, replace = false): Promise<void> {
  try {
    await saveQueueFor(user.uid).save(save, replace);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `playerSaves/${user.uid}`);
  }
}
