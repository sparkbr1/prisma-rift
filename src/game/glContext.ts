/** A phone in the background, or short of memory, takes the 3D of a page away. Three rebuilds itself when it returns. */
export interface ContextWatch {
  lost?(): void;
  /** Three is ready again, but the canvas is empty: draw a frame here, since a still or paused scene has no loop to do it */
  back(): void;
  /** It never came back while the player was looking. Only a new canvas helps. */
  gone?(): void;
}

/** Time given to the browser, with the page on screen, before the context counts as gone for good */
const GONE_MS = 3000;
const CHECK_MS = 250;

/** Call right after creating the renderer, so Three hears of the return first. Returns how to stop watching. */
export function watchContext(canvas: HTMLCanvasElement, { lost, back, gone }: ContextWatch): () => void {
  let timer = 0;
  // An empty canvas may be black; unseen, it shows what is behind and still takes touches
  const show = (visible: boolean) => (canvas.style.opacity = visible ? '' : '0');
  const onLost = (event: Event) => {
    event.preventDefault();
    show(false);
    let waited = 0;
    window.clearInterval(timer);
    timer = window.setInterval(() => {
      if (document.hidden) return;
      waited += CHECK_MS;
      if (waited < GONE_MS) return;
      window.clearInterval(timer);
      gone?.();
    }, CHECK_MS);
    lost?.();
  };
  const onBack = () => {
    window.clearInterval(timer);
    back();
    show(true);
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onBack);
  return () => {
    window.clearInterval(timer);
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.removeEventListener('webglcontextrestored', onBack);
  };
}
