import { createMeshDownloads, wait } from './meshDownloads';
import { getCreaturePortrait3D, giveUpOnMesh, registerCreatureMesh, type CreatureMesh } from './models3d';
import { CHAPTER6_ON, CHAPTER7_ON, CHAPTER8_ON, CHAPTER9_ON, CHAPTER10_ON, EXPANSION } from './release';
import type { CreatureVisualId, EnemyArchetype } from './types';

/** Heroes that are modelled but not in the game yet: their files are only fetched when asked for by name */
export type ComingHero = 'kirion' | 'nerissa' | 'noctis' | 'mochi' | 'rokuro' | 'kaze' | 'salamira' | 'kuro' | 'pinguito' | 'folhito' | 'nimbus' | 'zizi' | 'lila' | 'bule' | 'alba' | 'giro' | 'nalu' | 'vico' | 'tuca' | 'fito' | 'boia' | 'malho' | 'vulco' | 'solon' | 'forno' | 'caldo' | 'leque' | 'pino' | 'soneca' | 'garoa';
/** The foes of chapter 5 wait for its release in the same way */
const COMING: ReadonlySet<string> = new Set<ComingHero | EnemyArchetype>(['kirion', 'nerissa', 'noctis', 'mochi', 'rokuro', 'kaze', 'salamira', 'kuro', 'pinguito', 'folhito', 'nimbus', 'zizi', 'lila', 'bule', 'alba', 'giro', 'nalu', 'vico', 'tuca', 'fito', 'boia', 'malho', 'vulco', 'solon', 'forno', 'caldo', 'leque', 'pino', 'soneca', 'garoa', ...(EXPANSION ? [] : (['bell_larva', 'boss_elia'] as const)), ...(CHAPTER6_ON ? [] : (['letter_gull', 'cactus_sprout', 'mole_drill', 'boss_bruma'] as const)), ...(CHAPTER7_ON ? [] : (['toc_stamp', 'dobra_paper', 'rolo_ink', 'boss_nani', 'nani_proof'] as const)), ...(CHAPTER8_ON ? [] : (['seed_spinner', 'dew_cap', 'pecker_knock', 'boss_cora'] as const)), ...(CHAPTER9_ON ? [] : (['trick_hat', 'mima_mask', 'drum_nut', 'boss_balta'] as const)), ...(CHAPTER10_ON ? [] : (['bellow_box', 'glass_duck', 'bubble_toad', 'boss_bras'] as const))]);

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
  letter_gull: () => import('./letterGullMesh').then((m) => m.LETTER_GULL),
  cactus_sprout: () => import('./cactusSproutMesh').then((m) => m.CACTUS_SPROUT),
  mole_drill: () => import('./moleDrillMesh').then((m) => m.MOLE_DRILL),
  boss_bruma: () => import('./bossBrumaMesh').then((m) => m.BOSS_BRUMA),
  toc_stamp: () => import('./tocStampMesh').then((m) => m.TOC_STAMP),
  dobra_paper: () => import('./dobraPaperMesh').then((m) => m.DOBRA_PAPER),
  rolo_ink: () => import('./roloInkMesh').then((m) => m.ROLO_INK),
  boss_nani: () => import('./bossNaniMesh').then((m) => m.BOSS_NANI),
  nani_proof: () => import('./naniProofMesh').then((m) => m.NANI_PROOF),
  seed_spinner: () => import('./seedSpinnerMesh').then((m) => m.SEED_SPINNER),
  dew_cap: () => import('./dewCapMesh').then((m) => m.DEW_CAP),
  pecker_knock: () => import('./peckerKnockMesh').then((m) => m.PECKER_KNOCK),
  boss_cora: () => import('./bossCoraMesh').then((m) => m.BOSS_CORA),
  trick_hat: () => import('./trickHatMesh').then((m) => m.TRICK_HAT),
  mima_mask: () => import('./mimaMaskMesh').then((m) => m.MIMA_MASK),
  drum_nut: () => import('./drumNutMesh').then((m) => m.DRUM_NUT),
  boss_balta: () => import('./bossBaltaMesh').then((m) => m.BOSS_BALTA),
  bellow_box: () => import('./bellowBoxMesh').then((m) => m.BELLOW_BOX),
  glass_duck: () => import('./glassDuckMesh').then((m) => m.GLASS_DUCK),
  bubble_toad: () => import('./bubbleToadMesh').then((m) => m.BUBBLE_TOAD),
  boss_bras: () => import('./bossBrasMesh').then((m) => m.BOSS_BRAS),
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
  boia: () => import('./boiaMesh').then((m) => m.BOIA),
  malho: () => import('./malhoMesh').then((m) => m.MALHO),
  vulco: () => import('./vulcoMesh').then((m) => m.VULCO),
  solon: () => import('./solonMesh').then((m) => m.SOLON),
  forno: () => import('./fornoMesh').then((m) => m.FORNO),
  caldo: () => import('./caldoMesh').then((m) => m.CALDO),
  leque: () => import('./lequeMesh').then((m) => m.LEQUE),
  pino: () => import('./pinoMesh').then((m) => m.PINO),
  soneca: () => import('./sonecaMesh').then((m) => m.SONECA),
  garoa: () => import('./garoaMesh').then((m) => m.GAROA),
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
