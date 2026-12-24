import './riftIntro.css';

import { playIntroSound } from '../game/introSound';

// Vite inclui apenas a URL quando o arquivo existir. O download espera a abertura.
const [movieUrl] = Object.values(import.meta.glob<string>('../assets/ui/abertura/abertura.mp4', {
  eager: true, query: '?url', import: 'default',
}));

const seenKey = 'prisma_rift_intro_v1';
let played = false;

/** Decorative prologue. The title underneath stays ready for immediate entry. */
export function showRiftIntro(title: HTMLElement): void {
  if (played) return;
  try {
    if (localStorage.getItem(seenKey)) return;
  } catch { /* Restricted storage: remember only this page. */ }
  played = true;
  playPrism(title, false, false);
}

export function replayRiftIntro(modal: HTMLElement, reduced: boolean, portraits: string[]): void {
  if (!modal.querySelector('.rift-prologue')) playPrism(modal, true, reduced || matchMedia('(prefers-reduced-motion: reduce)').matches, portraits);
}

function playPrism(title: HTMLElement, replay: boolean, reduced: boolean, portraits: string[] = []): void {
  const veil = document.createElement('button');
  veil.type = 'button';
  veil.className = 'rift-prologue';
  veil.setAttribute('aria-label', replay ? 'Voltar aos ajustes' : 'Pular abertura');
  if (replay) veil.classList.add('pr-replay');
  if (reduced) veil.classList.add('pr-static');
  veil.innerHTML = `
    <svg viewBox="0 0 360 740" aria-hidden="true">
      <defs>
        <linearGradient id="pr-facet" x2=".8" y2="1">
          <stop stop-color="#fff"/><stop offset=".32" stop-color="#71faff"/>
          <stop offset=".68" stop-color="#7665ff"/><stop offset="1" stop-color="#ff8be7"/>
        </linearGradient>
        <path id="pr-star" d="M0 -7 Q1 -1 5 0 Q1 1 0 7 Q-1 1 -5 0 Q-1 -1 0 -7" fill="#ffedbf"/>
      </defs>
      <g class="pr-orbit" fill="none" stroke="#ffd69a" stroke-width=".7">
        <circle cx="180" cy="330" r="125" stroke-dasharray="1 5"/>
        <circle cx="180" cy="330" r="116" stroke-opacity=".55"/>
        <path d="M180 195 294 330 180 465 66 330Z" stroke-opacity=".45"/>
        <use href="#pr-star" x="180" y="205"/><use href="#pr-star" x="180" y="455"/>
        <use href="#pr-star" x="64" y="330"/><use href="#pr-star" x="296" y="330"/>
      </g>
      <g class="pr-core" stroke="#dbffff" stroke-linejoin="round">
        <path fill="url(#pr-facet)" d="M180 239 232 316 180 421 128 316Z"/>
        <path fill="#faffff" d="M180 239 165 315 128 316Z"/>
        <path fill="#35bafa" d="M180 239 196 315 232 316Z"/>
        <path fill="#5735cd" d="M128 316 165 315 180 421Z"/>
        <path fill="#e492ff" d="M232 316 196 315 180 421Z"/>
        <path fill="#fff" d="M180 280 184 311 210 315 184 319 180 358 176 319 150 315 176 311Z"/>
      </g>
      <path class="pr-crack" d="M205 -90 152 140 185 128 165 219 180 239 165 315 180 421 161 507 196 486 139 830" fill="none" stroke="#efffff" stroke-width="3"/>
    </svg>
    ${replay ? '<i class="pr-logo" aria-hidden="true"></i>' : ''}
    <span>${replay ? 'Voltar' : 'Pular ›'}</span>`;
  if (replay && !reduced) {
    const trio = document.createElement('i');
    trio.className = 'pr-trio';
    trio.setAttribute('aria-hidden', 'true');
    for (const src of portraits) {
      const image = new Image();
      image.alt = '';
      image.src = src;
      trio.append(image);
    }
    veil.querySelector('.pr-logo')?.before(trio);
  }
  const behind = title.querySelector<HTMLElement>(replay ? '.settings-box' : '#btn-title-start');
  if (behind) behind.inert = true;
  let dispose = () => {};
  const finish = () => {
    dispose();
    const focused = document.activeElement === veil;
    veil.remove();
    if (behind) behind.inert = false;
    if (replay) {
      title.querySelector<HTMLButtonElement>('#btn-replay-intro')?.focus();
      return;
    }
    try { localStorage.setItem(seenKey, '1'); } catch { /* optional */ }
    if (focused) title.querySelector<HTMLButtonElement>('#btn-title-start')?.focus();
  };
  veil.onclick = e => { e.stopPropagation(); finish(); };
  veil.onkeydown = e => {
    if (e.key === 'Escape') { e.stopPropagation(); finish(); }
  };
  veil.onanimationend = e => { if (e.target === veil) finish(); };
  title.prepend(veil);
  if (replay) veil.focus({ preventScroll: true });
  if (movieUrl && !reduced) dispose = playMovie(veil, finish);
}

function playMovie(veil: HTMLButtonElement, finish: () => void): () => void {
  const video = document.createElement('video');
  video.muted = video.defaultMuted = video.playsInline = true;
  video.setAttribute('aria-hidden', 'true');
  video.disablePictureInPicture = true;
  veil.classList.add('pr-movie');
  veil.prepend(video);
  let calar = () => {};
  let started = false;
  let resumeTimer: number | undefined;
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const observer = new MutationObserver(() => {
    if (!veil.isConnected) dispose();
  });
  observer.observe(document.body, { childList: true, subtree: true });
  function dispose() {
    if (listeners.signal.aborted) return;
    clearTimeout(timer);
    clearTimeout(resumeTimer);
    observer.disconnect();
    listeners.abort();
    calar();
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
  }
  function fallback() {
    if (listeners.signal.aborted) return;
    dispose();
    veil.classList.remove('pr-movie');
  }
  const timer = window.setTimeout(fallback, 2000);
  video.addEventListener('playing', () => {
    clearTimeout(resumeTimer);
    resumeTimer = undefined;
    if (started) return;
    started = true;
    clearTimeout(timer);
    if (!document.hidden) calar = playIntroSound(video.currentTime);
  }, options);
  video.addEventListener('ended', finish, options);
  // Depois da primeira cena, evitar uma segunda abertura.
  function interrupted(event: Event) {
    if (video.ended || resumeTimer !== undefined) return;
    if (!started) {
      if (event.type === 'error') fallback();
      return;
    }
    if (video.currentTime < 2) {
      fallback();
      return;
    }
    calar();
    calar = () => {};
    resumeTimer = window.setTimeout(finish, 1500);
  }
  for (const event of ['waiting', 'stalled', 'pause', 'error']) {
    video.addEventListener(event, interrupted, options);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) calar();
  }, options);
  video.src = movieUrl;
  video.play().catch(fallback);
  return dispose;
}
