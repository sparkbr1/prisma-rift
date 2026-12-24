import type { CreatureVisualId } from './types';

const files = import.meta.glob<string>('../assets/ui/retratos/*.webp', { eager: true, query: '?url', import: 'default' });

/**
 * Portraits already photographed by art/retratos/gerar.mjs, so that nobody waits for them to be drawn.
 * A hero without one is drawn on the spot from its mesh. After a change to a hero, run `npm run retratos`.
 */
export const readyPortraits = new Map(Object.entries(files).map(([path, url]) => [/([^/]+)\.webp$/.exec(path)![1] as CreatureVisualId, url]));
