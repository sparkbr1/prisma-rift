import { createMeshDownloads, wait } from './meshDownloads';
import { getCreaturePortrait3D, giveUpOnMesh, registerCreatureMesh, type CreatureMesh } from './models3d';
import { CHAPTER6_ON, EXPANSION } from './release';
import type { CreatureVisualId, EnemyArchetype } from './types';

/** Heroes that are modelled but not in the game yet: their files are only fetched when asked for by name */
export type ComingHero = 'kirion' | 'nerissa' | 'noctis' | 'mochi' | 'rokuro' | 'kaze' | 'salamira' | 'kuro' | 'pinguito' | 'folhito' | 'nimbus' | 'zizi' | 'lila' | 'bule' | 'alba' | 'giro' | 'nalu' | 'vico' | 'tuca' | 'fito';
/** The foes of chapter 5 wait for its release in the same way */
const COMING: ReadonlySet<string> = new Set<ComingHero | EnemyArchetype>(['kirion', 'nerissa', 'noctis', 'mochi', 'rokuro', 'kaze', 'salamira', 'kuro', 'pinguito', 'folhito', 'nimbus', 'zizi', 'lila', 'bule', 'alba', 'giro', 'nalu', 'vico', 'tuca', 'fito', ...(EXPANSION ? [] : (['bell_larva', 'boss_elia'] as const)), ...(CHAPTER6_ON ? [] : (['letter_gull', 'cactus_sprout', 'mole_drill', 'boss_bruma'] as const))]);

export type MeshId = CreatureVisualId | EnemyArchetype | ComingHero;

/** One file per creature and enemy, kept out of the main bundle, in the order they are fetched in the background */
const MESH_FILES: Record<MeshId, () => Promise<CreatureMesh>> = {
  // Title screen
  kitsune_sol: () => import('./kitsuneSolMesh').then((m) => m.KITSUNE_SOL),
  raijin_kiba: () => import('./raijinKibaMesh').then((m) => m.RAIJIN_KIBA),
  tsukimi: () => import('./tsukimiMesh').then((m) => m.TSUKIMI),
  // Starting team and the first stage
  zephyra: () => import('./zephyraMesh').then((m) => m.ZEPHYRA),
  glacius: () => import('./glaciusMesh').then((m) => m.GLACIUS),
  voltlynx: () => import('./voltlynxMesh').then((m) => m.VOLTLYNX),
  aurelion: () => import('./aurelionMesh').then((m) => m.AURELION),
  slime_moss: () => import('./slimeMossMesh').then((m) => m.SLIME_MOSS),
  wolf_ember: () => import('./wolfEmberMesh').then((m) => m.WOLF_EMBER),
  crab_frost: () => import('./crabFrostMesh').then((m) => m.CRAB_FROST),
  golem_moss: () => import('./golemMossMesh').then((m) => m.GOLEM_MOSS),
  // Everyone else
  pyropup: () => import('./pyropupMesh').then((m) => m.PYROPUP),
  ignis_rex: () => import('./ignisRexMesh').then((m) => m.IGNIS_REX),
  coralli: () => import('./coralliMesh').then((m) => m.CORALLI),
  lumina: () => import('./luminaMesh').then((m) => m.LUMINA),
  sylphina: () => import('./sylphinaMesh').then((m) => m.SYLPHINA),
  wisp_storm: () => import('./wispStormMesh').then((m) => m.WISP_STORM),
  drake_ash: () => import('./drakeAshMesh').then((m) => m.DRAKE_ASH),
  boss_crystal_archon: () => import('./bossCrystalArchonMesh').then((m) => m.BOSS_CRYSTAL_ARCHON),
  boss_storm_sovereign: () => import('./bossStormSovereignMesh').then((m) => m.BOSS_STORM_SOVEREIGN),
  serpent_frost: () => import('./serpentFrostMesh').then((m) => m.SERPENT_FROST),
  crystal_totem: () => import('./crystalTotemMesh').then((m) => m.CRYSTAL_TOTEM),
  boss_solar_dragon: () => import('./bossSolarDragonMesh').then((m) => m.BOSS_SOLAR_DRAGON),
  puffer_pearl: () => import('./pufferPearlMesh').then((m) => m.PUFFER_PEARL),
  boss_nauria: () => import('./bossNauriaMesh').then((m) => m.BOSS_NAURIA),
  bell_larva: () => import('./bellLarvaMesh').then((m) => m.BELL_LARVA),
  boss_elia: () => import('./bossEliaMesh').then((m) => m.BOSS_ELIA),
  // Capítulo 6: modelos emprestados até chegarem os dele (art/capitulo6).
  letter_gull: () => import('./wispStormMesh').then((m) => m.WISP_STORM),
  cactus_sprout: () => import('./slimeMossMesh').then((m) => m.SLIME_MOSS),
  mole_drill: () => import('./crabFrostMesh').then((m) => m.CRAB_FROST),
  boss_bruma: () => import('./golemMossMesh').then((m) => m.GOLEM_MOSS),
  kirion: () => import('./kirionMesh').then((m) => m.KIRION),
  nerissa: () => import('./nerissaMesh').then((m) => m.NERISSA),
  noctis: () => import('./noctisMesh').then((m) => m.NOCTIS),
  mochi: () => import('./mochiMesh').then((m) => m.MOCHI),
  rokuro: () => import('./rokuroMesh').then((m) => m.ROKURO),
  kaze: () => import('./kazeMesh').then((m) => m.KAZE),
  salamira: () => import('./salamiraMesh').then((m) => m.SALAMIRA),
  kuro: () => import('./kuroMesh').then((m) => m.KURO),
  pinguito: () => import('./pinguitoMesh').then((m) => m.PINGUITO),
  folhito: () => import('./folhitoMesh').then((m) => m.FOLHITO),
  nimbus: () => import('./nimbusMesh').then((m) => m.NIMBUS),
  zizi: () => import('./ziziMesh').then((m) => m.ZIZI),
  lila: () => import('./lilaMesh').then((m) => m.LILA),
  bule: () => import('./buleMesh').then((m) => m.BULE),
  alba: () => import('./albaMesh').then((m) => m.ALBA),
  giro: () => import('./giroMesh').then((m) => m.GIRO),
  nalu: () => import('./naluMesh').then((m) => m.NALU),
  vico: () => import('./vicoMesh').then((m) => m.VICO),
  tuca: () => import('./tucaMesh').then((m) => m.TUCA),
  fito: () => import('./fitoMesh').then((m) => m.FITO),
};

/** The title shows these three. main.ts already imports them by this same address, so their first request joins that one. */
const TITLE_TRIO: readonly CreatureVisualId[] = ['kitsune_sol', 'raijin_kiba', 'tsukimi'];

const downloads = createMeshDownloads<MeshId>({
  files: MESH_FILES,
  base: import.meta.url,
  onArrival: registerCreatureMesh,
  onGiveUp: giveUpOnMesh,
  joinsImport: (id) => TITLE_TRIO.some((title) => title === id),
});

/** True when these models can be built right now, with no need to show a waiting state. */
export const areMeshesReady = downloads.areReady;

/**
 * Call before building models: fetches what is missing ahead of the background queue.
 * Never rejects. It also resolves when a file fails for good or after the longest wait, and then the older model is used.
 */
export const whenMeshesReady = downloads.whenReady;

/** The portraits of the title are drawn here, while the rest of the code is still on its way. */
export async function prepareTitle(): Promise<void> {
  await whenMeshesReady(TITLE_TRIO);
  for (const id of TITLE_TRIO) {
    getCreaturePortrait3D(id);
    await wait(0);
  }
}

export const loadMeshesInBackground = (): Promise<void> =>
  downloads.inBackground((Object.keys(MESH_FILES) as MeshId[]).filter((id) => !COMING.has(id)));
