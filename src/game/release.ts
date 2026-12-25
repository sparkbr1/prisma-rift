// Publicar as regras v2 antes de ligar. Depois de lançada, não desligue: quem já tem herói ou fase nova
// deixaria de conseguir salvar na conta (as regras recusam apagar). Corrija e lance por cima.
export const EXPANSION = false;
/** Capítulo 6: só liga junto com EXPANSION, quando o 3D dele estiver pronto. */
export const CHAPTER6_ON = false;
/** Capítulo 7: só liga junto com o 6. */
export const CHAPTER7_ON = false;
/** Capítulo 8: só liga junto com o 7. */
export const CHAPTER8_ON = false;
/** Capítulo 9: só liga junto com o 8. */
export const CHAPTER9_ON = false;
/** Capítulo 10: só liga junto com o 9. */
export const CHAPTER10_ON = false;
/** Equipamentos: só liga junto com EXPANSION e o capítulo 6. */
export const GEAR_ON = false;
/** Falas dos heróis (src/assets/vozes). Pode ligar e desligar sozinho. */
export const VOICES_ON = true;
export const SEASON_START: string | null = null;
/** Os que saem no Portal e, por último, os cinco de missão. Entram todos juntos com EXPANSION. */
export const EXPANSION_HEROES = [
  'kirion', 'nerissa', 'noctis', 'mochi', 'rokuro', 'kaze', 'salamira', 'kuro', 'pinguito', 'folhito', 'nimbus', 'zizi',
  'vico', 'tuca', 'fito', 'boia', 'malho', 'vulco', 'solon', 'forno', 'caldo', 'leque', 'pino', 'soneca', 'garoa',
  'lila', 'bule', 'nalu', 'alba', 'giro',
] as const;
export type ExpansionHero = (typeof EXPANSION_HEROES)[number];

export function releaseRoster<T>(source: Record<ExpansionHero, T>) {
  const ids = EXPANSION ? EXPANSION_HEROES : [];
  return Object.fromEntries(ids.map((id) => [id, source[id]])) as Record<ExpansionHero, T>;
}
