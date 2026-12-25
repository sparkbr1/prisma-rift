/** Preferências deste aparelho. Ficam fora do save: a conta não guarda estes campos. */
export interface Settings {
  music: boolean;
  effects: boolean;
  voices: boolean;
  vibration: boolean;
  /** 'auto' segue o aparelho. */
  motion: 'auto' | 'reduced';
  /** 'light' pede cena mais leve ao renderizador. */
  quality: 'auto' | 'light';
}

const KEY = 'prisma-rift:ajustes';

function load(): Settings {
  let raw: Partial<Settings> = {};
  try {
    raw = (JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings> | null) ?? {};
  } catch {
    // Sem armazenamento ou texto inválido: valem os padrões.
  }
  return {
    music: raw.music !== false,
    effects: raw.effects !== false,
    voices: raw.voices !== false,
    vibration: raw.vibration !== false,
    motion: raw.motion === 'reduced' ? 'reduced' : 'auto',
    quality: raw.quality === 'light' ? 'light' : 'auto',
  };
}

export const settings: Readonly<Settings> = load();

export function updateSettings(change: Partial<Settings>): void {
  Object.assign(settings, change);
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Vale só até fechar a página.
  }
}

/** O iPhone não vibra pelo navegador: esconda a opção quando for falso. */
export const canVibrate = (): boolean => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

// Perguntado a cada quadro: a consulta fica guardada e `matches` acompanha o aparelho.
let calmQuery: MediaQueryList | undefined;

export const reducedMotion = (): boolean =>
  settings.motion === 'reduced' || (calmQuery ??= window.matchMedia('(prefers-reduced-motion: reduce)')).matches;
