import { STAGES, createDefaultSave, sanitizeSaveData } from './game/data';
import { mergeBag } from './game/bag';
import { mergeProgress, replaceProgress } from './game/progress';
import type { OwnedCreature, SaveState } from './game/types';

/** A conta devolve os mapas em outra ordem, então a comparação ignora a ordem das chaves. */
const sortKeys = (_key: string, value: unknown): unknown =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)))
    : value;
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a, sortKeys) === JSON.stringify(b, sortKeys);
const clamp = (n: number, min: number, max: number): number => Math.max(min, Math.min(max, n));
const uniqueKeys = (...maps: object[]): string[] => [...new Set(maps.flatMap((m) => Object.keys(m)))];

/** Quem não mudou cede; se os dois mudaram, fica o deste aparelho. */
const pick = <T>(base: T, mine: T, remote: T): T => (same(mine, base) ? remote : mine);

/** O garantido zera quando sai a raridade. Se zerou aqui, vale o daqui; senão, soma o que andou. */
const mergePity = (base: number, mine: number, remote: number): number =>
  mine < base ? mine : remote + mine - base;

function mergeList<T>(base: T[], mine: T[], remote: T[]): T[] {
  if (same(remote, base)) return mine;
  if (same(mine, base)) return remote;
  return [...new Set([...remote, ...mine])];
}

function mergeCreature(
  base: OwnedCreature | undefined,
  mine: OwnedCreature | undefined,
  remote: OwnedCreature | undefined
): OwnedCreature | undefined {
  if (same(remote, base)) return mine;
  if (same(mine, base) || !mine) return remote;
  if (!remote) return mine;
  // Cada cópia vale uma estrela, menos a primeira.
  const copies = remote.stars + 1 + (mine.stars + 1) - (base ? base.stars + 1 : 0);
  return {
    id: remote.id,
    stars: clamp(copies - 1, 0, 5),
    level: clamp(remote.level + mine.level - (base?.level ?? 1), 1, 30),
  };
}

/**
 * Junta o que este aparelho fez (de `base` até `mine`) com o que está na conta (`remote`).
 * Assim, dois aparelhos jogando ao mesmo tempo não apagam o progresso um do outro.
 */
export function mergeSaves(base: SaveState, mine: SaveState, remote: SaveState): SaveState {
  if (same(remote, base)) return structuredClone(mine);
  if (same(mine, base)) return structuredClone(remote);

  const owned: SaveState['owned'] = {};
  for (const id of uniqueKeys(remote.owned, mine.owned)) {
    const merged = mergeCreature(base.owned[id], mine.owned[id], remote.owned[id]);
    if (merged) owned[id] = merged;
  }
  const relics: SaveState['relics'] = {};
  for (const id of uniqueKeys(remote.relics, mine.relics)) {
    // Trocar as repetidas nos dois aparelhos não pode levar a última junto
    const last = Math.min(1, Math.max(remote.relics[id] ?? 0, mine.relics[id] ?? 0));
    relics[id] = Math.max(last, (remote.relics[id] ?? 0) + (mine.relics[id] ?? 0) - (base.relics[id] ?? 0));
  }
  const equippedRelics: SaveState['equippedRelics'] = {};
  for (const id of uniqueKeys(remote.equippedRelics, mine.equippedRelics)) {
    const relic = pick<string | undefined>(base.equippedRelics[id], mine.equippedRelics[id], remote.equippedRelics[id]);
    if (relic) equippedRelics[id] = relic;
  }

  const gear: Record<string, string> = {};
  for (const id of uniqueKeys(remote.gear ?? {}, mine.gear ?? {})) {
    const pair = pick<string | undefined>(base.gear?.[id], mine.gear?.[id], remote.gear?.[id]);
    if (pair) gear[id] = pair;
  }

  // Se os dois venceram a mesma fase pela primeira vez, uma das vitórias vale como repetição.
  const doubleFirstWins = STAGES.filter(
    ({ id }) => !base.clearedStages.includes(id) && mine.clearedStages.includes(id) && remote.clearedStages.includes(id)
  ).reduce((sum, stage) => sum + stage.rewardFirst - stage.rewardRepeat, 0);

  const { progress, refund } = mergeProgress(base.progress, mine.progress, remote.progress);
  for (const [id, n] of Object.entries(refund.relics)) relics[id] = Math.max(0, (relics[id] ?? 0) - n);

  const bag = mergeBag(base.bag, mine.bag, remote.bag);
  for (const [id, n] of Object.entries(refund.items)) if (bag) bag[id] = (bag[id] ?? 0) - n;

  // O sanitizador aplica os limites de cada campo.
  return sanitizeSaveData({
    crystals: remote.crystals + mine.crystals - base.crystals - doubleFirstWins - refund.crystals,
    essence: remote.essence + mine.essence - base.essence - refund.essence,
    totalSummons: remote.totalSummons + mine.totalSummons - base.totalSummons,
    towerBestFloor: Math.max(remote.towerBestFloor, mine.towerBestFloor),
    pityEpic: mergePity(base.pityEpic, mine.pityEpic, remote.pityEpic),
    pityLegend: mergePity(base.pityLegend, mine.pityLegend, remote.pityLegend),
    owned,
    relics,
    equippedRelics,
    squad: pick(base.squad, mine.squad, remote.squad),
    guardian: pick(base.guardian, mine.guardian, remote.guardian),
    clearedStages: mergeList(base.clearedStages, mine.clearedStages, remote.clearedStages),
    discoveredCombos: mergeList(base.discoveredCombos, mine.discoveredCombos, remote.discoveredCombos),
    muted: pick(base.muted, mine.muted, remote.muted),
    progress,
    bag,
    gear,
  });
}

/** O que está na conta. `token` é o updatedAt e identifica qual gravação foi a última. */
export interface CloudDoc {
  save: SaveState;
  token: string;
  /** Gravações anteriores, da mais velha à mais nova. Mostra que uma tentativa sem resposta chegou, mesmo que outro aparelho já tenha gravado por cima. */
  recent?: string[];
}

const RECENT_WRITES = 40;
/** Quem gravou vai junto na marca: basta lembrar a última gravação de cada página aberta. */
const newToken = (key: string): string => `${new Date().toISOString()}#${key.slice(key.lastIndexOf(':') + 1)}.${Math.random().toString(36).slice(2, 6)}`;
const writer = (token: string): string => /#([^.]+)\./.exec(token)?.[1] ?? token;
const recentAfter = (remote: CloudDoc | null): string[] =>
  remote ? [...(remote.recent ?? []).filter((t) => writer(t) !== writer(remote.token)), remote.token].slice(-RECENT_WRITES) : [];
const landedIn = (remote: CloudDoc, token: string): boolean => remote.token === token || (remote.recent?.includes(token) ?? false);

interface Attempt {
  token: string;
  mine: SaveState;
  /** Versão da conta que esta tentativa ia substituir. */
  over: string | null;
}

interface Pending {
  base: SaveState | null;
  mine: SaveState;
  /** Tentativas sem resposta: se uma delas chegou à conta, não pode ser somada de novo. */
  sent: Attempt[];
  /** O jogador escolheu este progresso no lugar do que está na conta: não junta, substitui. */
  replace?: boolean;
}

/** Interrompe a transação sem gravar nada. */
const REFUSED = new Error('claim refused');

export interface CloudSavePorts {
  /** Lê a conta e grava o resultado de `decide` de uma vez só, sem outra gravação no meio. */
  transact(decide: (remote: CloudDoc | null) => CloudDoc): Promise<void>;
  /** Lê a conta direto do servidor. */
  read(): Promise<CloudDoc | null>;
  /** Reserva uma cópia pendente para esta página. Falso se outra página aberta é a dona. */
  claim(key: string): Promise<boolean>;
  store: Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'> | null;
}

/**
 * Guarda no aparelho o que ainda não foi confirmado pela conta e tenta até conseguir.
 *
 * Regra que evita somar duas vezes: uma pendência só é comparada com a conta dentro da
 * transação. Avisos do servidor nunca mexem nela, porque podem ser de antes da gravação.
 */
export class CloudSaveQueue {
  /** Última versão da conta que este aparelho conhece por inteiro. */
  private base: SaveState | null = null;
  private pending: Pending | null = null;
  private live: SaveState | null = null;
  private running: Promise<void> | null = null;
  private notice: { doc: CloudDoc | null } | null = null;
  private listener: ((save: SaveState | null) => void) | null = null;
  private heard = false;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private failures = 0;
  /** Um aviso não pôde ser conferido com o servidor: falta ler a conta de novo. */
  private stale = false;
  /** A conta foi apagada: nada mais é gravado nem lido. */
  private closed = false;
  /** Versões anteriores ou iguais a `base`: avisos delas chegaram atrasados. */
  private readonly included = new Set<string>();
  private readonly prefix: string;
  private readonly key: string;
  private readonly ports: CloudSavePorts;

  constructor(uid: string, ports: CloudSavePorts) {
    this.prefix = `prisma-rift:pendente:${uid}:`;
    // Cada página tem a sua cópia: uma aba não escreve por cima da outra.
    this.key = this.prefix + Math.random().toString(36).slice(2, 12);
    this.ports = ports;
    void ports.claim(this.key).catch(() => undefined);
  }

  listen(listener: ((save: SaveState | null) => void) | null): void {
    this.listener = listener;
    this.heard = false;
    this.live = null;
    if (!listener) this.stopRetry();
  }

  /** Chegou um aviso do servidor com a versão da conta. */
  receive(doc: CloudDoc | null): void {
    if (this.closed) return;
    this.notice = { doc };
    if (this.running) return;
    if (this.hasWork()) this.start().catch(() => undefined);
    else this.applyNotice();
  }

  /** Guarda na hora e grava na conta. A promessa só cumpre depois da confirmação. */
  save(live: SaveState, replace = false): Promise<void> {
    if (this.closed) return Promise.resolve();
    this.live = live;
    this.pending = {
      base: this.pending ? this.pending.base : this.base,
      mine: sanitizeSaveData(live),
      sent: replace ? [] : (this.pending?.sent ?? []),
      replace: replace || this.pending?.replace,
    };
    this.write(this.key, this.pending);
    return this.running ?? this.start();
  }

  /**
   * Resgata um prêmio direto na conta. O aparelho só recebe depois da confirmação, então dois
   * aparelhos nunca gastam o mesmo prêmio. Falso se a conta recusou; sem internet, a promessa falha.
   */
  async claim(live: SaveState, take: (save: SaveState) => boolean): Promise<boolean> {
    await this.save(live);
    while (this.running) await this.running;
    let taken = false;
    try {
      await this.start(async () => {
        taken = await this.takeFromAccount(take);
        await this.flush();
      });
    } catch (err) {
      if (!taken) throw err;
    }
    return taken;
  }

  private async takeFromAccount(take: (save: SaveState) => boolean): Promise<boolean> {
    const before = this.base;
    if (!before) return false;
    const token = newToken(this.key);
    let result = before;
    let read: string | null = null;
    try {
      await this.ports.transact((remote) => {
        // A própria transação pode repetir depois de já ter gravado.
        if (remote && landedIn(remote, token)) {
          read = remote.token;
          result = remote.save;
          return remote;
        }
        const next = remote && structuredClone(remote.save);
        if (!next || !take(next)) throw REFUSED;
        read = remote.token;
        result = next;
        return { save: next, token, recent: recentAfter(remote) };
      });
    } catch (err) {
      if (err === REFUSED) {
        // Outro aparelho pode ter resgatado após o último envio. O flush
        // atualiza a conta mesmo se o aviso remoto ainda não chegou.
        this.stale = true;
        return false;
      }
      throw err;
    }
    this.included.add(token);
    if (read !== null) this.included.add(read);
    // Com pendência nova, é a gravação dela que junta o prêmio neste aparelho.
    if (!this.pending) {
      if (this.live) Object.assign(this.live, mergeSaves(before, sanitizeSaveData(this.live), result));
      this.base = result;
    }
    // Um aviso que chegou no meio pode ser mais novo ou mais velho: o servidor decide.
    if (this.notice && !(this.notice.doc && this.included.has(this.notice.doc.token))) this.stale = true;
    return true;
  }

  /** Para tudo antes de apagar a conta. Uma gravação já a caminho termina primeiro, para não recriar o que foi apagado. */
  async close(): Promise<void> {
    this.closed = true;
    this.pending = null;
    this.stale = false;
    this.stopRetry();
    await this.running?.catch(() => undefined);
    this.stopRetry();
    for (const key of [this.key, ...this.leftovers()]) this.write(key, null);
  }

  /** A conta não foi apagada: volta a gravar. */
  reopen(): void {
    this.closed = false;
  }

  retry(): void {
    if (!this.closed && !this.running && this.listener && this.hasWork()) this.start().catch(() => undefined);
  }

  private hasWork(): boolean {
    return this.pending !== null || this.stale || this.leftovers().length > 0;
  }

  /** Cópias de páginas que fecharam antes da confirmação. */
  private leftovers(): string[] {
    const keys: string[] = [];
    try {
      const { store } = this.ports;
      for (let i = 0; store && i < store.length; i++) {
        const key = store.key(i);
        if (key?.startsWith(this.prefix) && key !== this.key) keys.push(key);
      }
    } catch {
      // Sem acesso ao armazenamento: nada a recuperar.
    }
    return keys;
  }

  private start(work: () => Promise<void> = () => this.flush()): Promise<void> {
    this.stopRetry();
    this.running = work().then(
      () => {
        this.running = null;
        this.failures = 0;
        // Um pedido ou aviso pode ter chegado no último instante.
        if (this.pending) this.retry();
        else if (this.stale) this.scheduleRetry();
        else if (this.notice) this.receive(this.notice.doc);
      },
      (err: unknown) => {
        this.running = null;
        this.failures += 1;
        this.scheduleRetry();
        if (!this.pending) this.applyNotice();
        else if (!this.heard) this.deliver(this.pending.mine);
        throw err;
      }
    );
    return this.running;
  }

  private async flush(): Promise<void> {
    // Com gravação nossa no meio, um aviso não vale mais por si só.
    let wrote = this.stale;
    for (const key of this.leftovers()) {
      if (!(await this.ports.claim(key))) continue;
      const left = this.readPending(key);
      if (left) {
        const result = await this.commit(key, left);
        wrote = true;
        // Com pendência própria, `base` continua sendo o ponto de partida dela.
        if (!this.pending) this.base = result;
      }
      this.write(key, null);
    }

    for (;;) {
      while (this.pending) {
        const attempt = this.pending;
        const result = await this.commit(this.key, attempt);
        wrote = true;
        this.base = result;
        if (this.live && !same(attempt.mine, result)) {
          // Mantém o objeto: a batalha em andamento guarda uma referência a ele.
          Object.assign(this.live, mergeSaves(attempt.mine, sanitizeSaveData(this.live), result));
        }
        const latest: Pending = this.pending;
        this.pending = null;
        if (latest !== attempt) {
          if (latest.replace && !attempt.replace) {
            this.pending = { ...latest, base: result, sent: [] };
          } else {
            const mine = mergeSaves(attempt.mine, latest.mine, result);
            if (!same(mine, result)) this.pending = { base: result, mine, sent: [] };
          }
        }
        this.write(this.key, this.pending);
      }

      // Aviso desconhecido que chegou durante a gravação: pode ser mais novo ou mais velho. O servidor decide.
      const notice = this.notice;
      const unknown = notice !== null && !(notice.doc && this.included.has(notice.doc.token));
      if (!this.stale && !(wrote && unknown)) break;
      let doc: CloudDoc | null;
      try {
        doc = await this.ports.read();
      } catch {
        // Fica a nossa última gravação confirmada; a leitura é refeita depois.
        this.stale = true;
        if (this.pending) continue;
        break;
      }
      this.stale = false;
      if (this.pending) continue;
      this.base = doc?.save ?? null;
      if (doc) this.included.add(doc.token);
      // Chegou outro aviso durante a leitura: confere de novo.
      if (this.notice === notice) break;
    }

    if (wrote) {
      this.notice = null;
      this.deliver(this.base);
    } else {
      this.applyNotice();
    }
  }

  private async commit(key: string, attempt: Pending): Promise<SaveState> {
    const earlier: Pending = { ...attempt, sent: [...attempt.sent] };
    const token = newToken(key);

    let result = attempt.mine;
    let read: string | null = null;
    await this.ports.transact((remote) => {
      read = remote?.token ?? null;
      // A própria transação pode repetir depois de já ter gravado.
      if (remote && landedIn(remote, token)) {
        result = remote.save;
        return remote;
      }
      result = this.resolve(earlier, remote);
      // Só depois da leitura a tentativa pode chegar à conta. Quedas antes disso não ocupam a lista.
      this.remember(key, attempt, { token, mine: attempt.mine, over: read });
      return { save: result, token, recent: recentAfter(remote) };
    });
    this.included.add(token);
    if (read !== null) this.included.add(read);
    return result;
  }

  /** Anota a tentativa antes de gravar, também na pendência que tiver tomado o lugar desta. */
  private remember(key: string, attempt: Pending, entry: Attempt): void {
    const add = (p: Pending): void => {
      p.sent = [...p.sent.filter((s) => s.token !== entry.token), entry].slice(-40);
    };
    add(attempt);
    const current = key === this.key && this.pending ? this.pending : attempt;
    if (current !== attempt) add(current);
    this.write(key, current);
  }

  private resolve(pending: Pending, remote: CloudDoc | null): SaveState {
    if (!remote) return structuredClone(pending.mine);
    const landed = pending.sent.filter((s) => landedIn(remote, s.token)).at(-1);
    if (landed) return mergeSaves(landed.mine, pending.mine, remote.save);
    if (pending.replace) {
      // Já tentou e a conta está em outra versão: a troca deve ter valido e outro aparelho seguiu dela.
      const last = pending.sent.at(-1);
      if (last && !pending.sent.some((s) => s.over === remote.token)) {
        return mergeSaves(last.mine, pending.mine, remote.save);
      }
      const progress = replaceProgress(pending.mine.progress, remote.save.progress);
      return structuredClone(progress ? { ...pending.mine, progress } : pending.mine);
    }
    return mergeSaves(pending.base ?? createDefaultSave(), pending.mine, remote.save);
  }

  private applyNotice(): void {
    const notice = this.notice;
    this.notice = null;
    if (!notice) return;
    const late = notice.doc !== null && this.included.has(notice.doc.token);
    if (!late) this.base = notice.doc?.save ?? null;
    if (!late || !this.heard) this.deliver(this.base);
  }

  private deliver(save: SaveState | null): void {
    if (!this.listener) return;
    this.heard = true;
    this.listener(save && structuredClone(save));
  }

  private scheduleRetry(): void {
    if (!this.listener) return;
    const wait = Math.min(300_000, 10_000 * 2 ** (this.failures - 1));
    this.retryTimer = setTimeout(() => this.retry(), wait);
  }

  private stopRetry(): void {
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryTimer = null;
  }

  private readPending(key: string): Pending | null {
    try {
      const raw = JSON.parse(this.ports.store?.getItem(key) ?? 'null') as Pending | null;
      if (!raw || !isWholeSave(raw.mine) || (raw.base && !isWholeSave(raw.base))) return null;
      return {
        base: raw.base ? sanitizeSaveData(raw.base) : null,
        mine: sanitizeSaveData(raw.mine),
        sent: (Array.isArray(raw.sent) ? raw.sent : [])
          .filter((s) => isWholeSave(s?.mine))
          .map((s) => ({ token: String(s.token), mine: sanitizeSaveData(s.mine), over: s.over ?? null })),
        replace: raw.replace === true,
      };
    } catch {
      return null;
    }
  }

  private write(key: string, pending: Pending | null): void {
    try {
      if (pending) this.ports.store?.setItem(key, JSON.stringify(pending));
      else this.ports.store?.removeItem(key);
    } catch {
      // Navegação privada ou sem espaço: segue só com a memória.
    }
  }
}

/** Uma cópia estragada viraria uma diferença falsa de cristais. Melhor não usar. */
function isWholeSave(raw: unknown): boolean {
  if (!raw || typeof raw !== 'object') return false;
  const r = raw as Record<string, unknown>;
  return (
    ['crystals', 'essence', 'towerBestFloor', 'pityEpic', 'pityLegend', 'totalSummons'].every((k) =>
      Number.isFinite(r[k])
    ) &&
    ['owned', 'relics', 'equippedRelics'].every((k) => r[k] !== null && typeof r[k] === 'object') &&
    ['squad', 'clearedStages', 'discoveredCombos'].every((k) => Array.isArray(r[k]))
  );
}
