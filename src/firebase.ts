import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getFirestore, onSnapshot, setDoc, type Unsubscribe } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { createDefaultSave, sanitizeSaveData } from './game/data';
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

export function subscribePlayerSave(
  uid: string,
  onSave: (save: SaveState | null) => void,
  onError: (msg: string) => void
): Unsubscribe {
  const path = `playerSaves/${uid}`;
  const ref = doc(db, 'playerSaves', uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onSave(null);
        return;
      }
      const data = snap.data();
      onSave(sanitizeSaveData(data));
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.GET, path);
      } catch {
        onError('Sem permissão ou erro ao sincronizar seu progresso.');
      }
    }
  );
}

export async function persistPlayerSaveToCloud(user: User, save: SaveState): Promise<void> {
  const path = `playerSaves/${user.uid}`;
  const ref = doc(db, 'playerSaves', user.uid);
  const clean = sanitizeSaveData(save);
  const payload = {
    ownerId: user.uid,
    displayName: (user.displayName || 'Invocador').slice(0, 80),
    crystals: clean.crystals,
    essence: clean.essence,
    towerBestFloor: clean.towerBestFloor,
    pityEpic: clean.pityEpic,
    pityLegend: clean.pityLegend,
    totalSummons: clean.totalSummons,
    owned: clean.owned,
    relics: clean.relics,
    equippedRelics: clean.equippedRelics,
    squad: clean.squad,
    guardian: clean.guardian,
    clearedStages: clean.clearedStages,
    discoveredCombos: clean.discoveredCombos,
    muted: clean.muted,
    updatedAt: new Date().toISOString(),
  };

  try {
    await setDoc(ref, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export { createDefaultSave };
