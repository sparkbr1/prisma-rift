import { replayRiftIntro, showRiftIntro } from './riftIntro';
import type { User } from 'firebase/auth';
import type { Unsubscribe } from 'firebase/firestore';
import * as THREE from 'three';
import {
  claimReward,
  createDefaultSave,
  getStandaloneAuthUrl,
  isEmbeddedPreview,
  observeAuth,
  persistPlayerSaveToCloud,
  signInWithGoogle,
  deleteAccount,
  signOutPlayer,
  subscribePlayerSave,
} from '../firebase';
import { sound } from '../game/audio';
import { VOICES_ON } from '../game/release';
import { hasVoice, hushVoice, prepareVoices, speak } from '../game/voices';
import {
  CHAPTERS,
  CREATURES,
  CREATURE_LIST,
  portalHeroes,
  ELEMENT_META,
  MAXED_DUPLICATE_ESSENCE,
  MOB_VARIANTS,
  RELICS,
  RELIC_LIST,
  RESONANCE_COMBOS,
  ROLE_META,
  STAGES,
  SUMMON_RATES,
  chapterOfStage,
  createTowerStage,
  getCreatureStats,
  getLevelUpCost,
  getSummonOdds,
  isStageUnlocked,
  isPortalOpen,
  ownedGuardian,
  ownedSquad,
  isTowerUnlocked,
  neighborStage,
  resolveCombo,
  rollGacha,
  sanitizeSaveData,
  keepUnknownSaveData,
} from '../game/data';
import {
  ARENA_H,
  ARENA_W,
  BattleEngine,
  PORTAL_ORB_R,
  PORTAL_ORB_X,
  PORTAL_ORB_Y,
  getInsistenceHelp,
  setInsistenceOwner,
  type BattleEndSummary,
  type TutorialStep,
} from '../game/engine';
import { areMeshesReady, whenMeshesReady, type MeshId } from '../game/creatureMeshes';
export { areMeshesReady, whenMeshesReady };
import {
  animateRig3D,
  buildCreatureModel3D,
  getCreaturePortrait3D,
  getCreaturePortraitSoon,
  type AnimatedRig,
  warmCreature,
} from '../game/models3d';
import { renderArena } from '../game/renderer';
import { SUMMON_SCENES } from '../game/summonScenes';
import { watchContext } from '../game/glContext';
import { Arena3DRenderer, arenaToWorld } from '../game/renderer3d';
import { TechniqueShow } from '../game/skillMoves';
import {
  CREATURE_STORY,
  SECRET_LEVEL,
  STAGE_STORY, TALKERS,
  TOWER_STORY,
  isSecretUnlocked,
  type SavedPortrait,
  type StoryFrame,
  type StoryScene,
} from '../game/story';
import { canVibrate, reducedMotion, settings, updateSettings } from '../game/settings';
import {
  JOURNEY,
  PASS_BONUS_ESSENCE,
  PASS_DAYS,
  PASS_LEVELS,
  PASS_LEVEL_POINTS,
  PASS_MAX_CLAIM,
  STAGE_CHALLENGES,
  STAR_CHALLENGE,
  STAR_SAFE,
  STAR_WIN,
  challengeText,
  chapterStars,
  claimJourney,
  claimPassLevel,
  countStars,
  emptyProgress,
  passClaimable,
  passDay,
  passFreeReward,
  passLevel,
  passMissions,
  passOutdated,
  passPoints,
  progressConfig,
  relicName,
  stageStars,
  totalStars,
  type PassMission,
  type Reward,
} from '../game/progress';
import { TEAM_STYLES, adviseTeam, buildTeam } from '../game/teamCoach';
import { activeRescues, isRescueHero, rescueCount, rescueText } from '../game/rescue';
import {
  GEAR_ENABLED, GEAR_IDS, GEAR_SETS, GEAR_SLOTS, MAX_GEAR_LEVEL, bestPair, dressTeam, freeCopies, gearBonus, gearLevel, gearName, gearPercent, gearSet,
  gearSetOf, gearUpgrade, stageGearSet, upgradeGear, wear, wearBest, wearers, wornPiece, type GearId, type GearSlot,
} from '../game/gear';
import { FRIENDS, ITEMS, awaken, awakenCost, bagCount, dropsCore, homeEssence, planTraining, sendHome, spareRelicEssence, spareRelics, stageFriends, tradeSpareRelics, trainWithFriends, type ItemDef } from '../game/bag';
import type {
  BlessingDef,
  CreatureDef,
  CreatureVisualId,
  ElementType,
  EnemyArchetype,
  MobVariant,
  Rarity,
  RelicId,
  ResonanceComboDef,
  RoleType,
  SaveState,
  StageDef,
} from '../game/types';

// UI WebP icons & rarity frames (bundled by Vite)
import icoAmethystTactic from '../assets/ui/icones/amethyst_tactic.webp';
import icoBastiao from '../assets/ui/icones/bastiao.webp';
import icoBatalha from '../assets/ui/icones/batalha.webp';
import icoBrisa from '../assets/ui/icones/brisa.webp';
import icoCacador from '../assets/ui/icones/cacador.webp';
import icoChama from '../assets/ui/icones/chama.webp';
import icoCristal from '../assets/ui/icones/cristal.webp';
import icoDiamondTitan from '../assets/ui/icones/diamond_titan.webp';
import icoEmeraldVital from '../assets/ui/icones/emerald_vital.webp';
import icoEquipe from '../assets/ui/icones/equipe.webp';
import icoEssencia from '../assets/ui/icones/essencia.webp';
import icoEter from '../assets/ui/icones/eter.webp';
import icoFaisca from '../assets/ui/icones/faisca.webp';
import icoGuardiao from '../assets/ui/icones/guardiao.webp';
import icoMare from '../assets/ui/icones/mare.webp';
import icoPortal from '../assets/ui/icones/portal.webp';
import icoReliquia from '../assets/ui/icones/reliquia.webp';
import icoRubySolar from '../assets/ui/icones/ruby_solar.webp';
import icoSapphirePrisma from '../assets/ui/icones/sapphire_prisma.webp';
import icoSomDesligado from '../assets/ui/icones/som_desligado.webp';
import icoSomLigado from '../assets/ui/icones/som_ligado.webp';
import icoTecelao from '../assets/ui/icones/tecelao.webp';
import icoTopazBreaker from '../assets/ui/icones/topaz_breaker.webp';
import icoTorre from '../assets/ui/icones/torre.webp';
import amigoSlimeMoss from '../assets/ui/amigos/slime_moss.webp';
import amigoWolfEmber from '../assets/ui/amigos/wolf_ember.webp';
import amigoCrabFrost from '../assets/ui/amigos/crab_frost.webp';
import amigoWispStorm from '../assets/ui/amigos/wisp_storm.webp';
import amigoPufferPearl from '../assets/ui/amigos/puffer_pearl.webp';
import amigoLetterGull from '../assets/ui/amigos/letter_gull.webp';
import amigoCactusSprout from '../assets/ui/amigos/cactus_sprout.webp';
import amigoTocStamp from '../assets/ui/amigos/toc_stamp.webp';
import amigoDobraPaper from '../assets/ui/amigos/dobra_paper.webp';
import amigoSeedSpinner from '../assets/ui/amigos/seed_spinner.webp';
import amigoDewCap from '../assets/ui/amigos/dew_cap.webp';
import amigoTrickHat from '../assets/ui/amigos/trick_hat.webp';
import amigoMimaMask from '../assets/ui/amigos/mima_mask.webp';
import amigoBellowBox from '../assets/ui/amigos/bellow_box.webp';
import amigoGlassDuck from '../assets/ui/amigos/glass_duck.webp';
import amigoBellLarva from '../assets/ui/amigos/bell_larva.webp';
import amigoDrakeAsh from '../assets/ui/amigos/drake_ash.webp';
import amigoGolemMoss from '../assets/ui/amigos/golem_moss.webp';
import amigoSerpentFrost from '../assets/ui/amigos/serpent_frost.webp';
import itemLascaChama from '../assets/ui/itens/lasca_chama.webp';
import itemLascaMare from '../assets/ui/itens/lasca_mare.webp';
import itemLascaBrisa from '../assets/ui/itens/lasca_brisa.webp';
import itemLascaFaisca from '../assets/ui/itens/lasca_faisca.webp';
import itemLascaEter from '../assets/ui/itens/lasca_eter.webp';
import itemNucleo from '../assets/ui/itens/nucleo.webp';
import frame3Stars from '../assets/ui/molduras/3_estrelas.webp';
import frame4Stars from '../assets/ui/molduras/4_estrelas.webp';
import frame5Stars from '../assets/ui/molduras/5_estrelas.webp';
import icoPasseElo from '../assets/ui/passe/elo.webp';
import icoPasseEsquiva from '../assets/ui/passe/esquiva.webp';
import icoEstrelaCheia from '../assets/ui/passe/estrela_cheia.webp';
import icoEstrelaVazia from '../assets/ui/passe/estrela_vazia.webp';
import icoPasseGuardiao from '../assets/ui/passe/guardiao.webp';
import icoMarcoJornada from '../assets/ui/passe/marco_jornada.webp';
import icoMissaoDiaria from '../assets/ui/passe/missao_diaria.webp';
import icoMissaoSemanal from '../assets/ui/passe/missao_semanal.webp';
import icoMissaoTemporada from '../assets/ui/passe/missao_temporada.webp';
import icoNinguemCaiu from '../assets/ui/passe/ninguem_caiu.webp';
import icoPasseOrbe from '../assets/ui/passe/orbe.webp';
import icoPasse from '../assets/ui/passe/passe.webp';
import icoPasseTorre from '../assets/ui/passe/torre.webp';
import icoPasseVitoria from '../assets/ui/passe/vitoria.webp';

type TabId = 'battle' | 'summon' | 'team';
type BattleMode = 'campaign' | 'tower';
type BgKey =
  | 'kitsune_natal'
  | 'kitsune_presente'
  | 'lobby'
  | 'portal'
  | 'equipe'
  | 'torre'
  | 'planicie_brisa'
  | 'lago_cristal'
  | 'altar_dragao_solar'
  | 'fase_4'
  | 'fase_5'
  | 'fase_6'
  | 'fase_7'
  | 'fase_8'
  | 'fase_9'
  | 'fase_10'
  | 'fase_11'
  | 'fase_12'
  | 'fase_13'
  | 'fase_14'
  | 'fase_15'
  | 'fase_16'
  | 'fase_17'
  | 'fase_18'
  | 'fase_19'
  | 'fase_20'
  | 'fase_21'
  | 'fase_22'
  | 'fase_23'
  | 'fase_24'
  | 'fase_25'
  | 'fase_26'
  | 'fase_28'
  | 'fase_29'
  | 'fase_31'
  | 'fase_32'
  | 'fase_33'
  | 'fase_34'
  | 'fase_35'
  | 'fase_36'
  | 'fase_37'
  | 'fase_38'
  | 'fase_39'
  | 'fase_40'
  | 'fase_41'
  | 'fase_42'
  | 'fase_43'
  | 'fase_44'
  | 'fase_45'
  | 'fase_46'
  | 'fase_47'
  | 'fase_48'
  | 'fase_49'
  | 'fase_50'
  | 'passe_mare'
  | 'logo';

interface PullResult {
  creature: CreatureDef;
  isNew: boolean;
  newStars: number;
  wasMaxed?: boolean;
  essence?: number;
  prevStars?: number;
  levelAtPull?: number;
  relicIdAtPull?: RelicId;
}

function formatRatePercent(ratio: number): string {
  const pct = ratio * 100;
  const fixed = Number.isInteger(pct) ? String(pct) : pct.toFixed(1).replace(/\.0$/, '');
  return `${fixed.replace('.', ',')}%`;
}

function formatCreatureOddPercent(ratio: number): string {
  return `${(ratio * 100).toFixed(2).replace('.', ',')}%`;
}

function renderStarBarHtml(stars: number, opts?: { compact?: boolean; highlightIdx?: number }): string {
  const clamped = Math.max(0, Math.min(5, Math.floor(stars)));
  const compact = Boolean(opts?.compact);
  const highlightIdx = opts?.highlightIdx ?? -1;
  let pips = '';
  for (let i = 0; i < 5; i++) {
    const filled = i < clamped;
    const isNew = i === highlightIdx && filled;
    pips += `<span class="star-pip ${filled ? 'is-filled' : ''}${isNew ? ' is-new-star' : ''}" aria-hidden="true">★</span>`;
  }
  return `<span class="star-bar ${compact ? 'compact' : ''}${clamped >= 5 ? ' is-max' : ''}" aria-label="${clamped} de 5 estrelas">${pips}</span>`;
}

function getPullEssence(p: PullResult): number {
  if (typeof p.essence === 'number') return p.essence;
  return p.wasMaxed ? MAXED_DUPLICATE_ESSENCE[p.creature.rarity] : 0;
}

function renderPullDuplicateGainHtml(pull: PullResult, save: SaveState, compact = false): string {
  if (pull.isNew) return '';
  const def = pull.creature;
  if (pull.wasMaxed) {
    const ess = getPullEssence(pull);
    return `
      <div class="summon-dup-gain is-maxed ${compact ? 'is-compact' : ''}">
        <div class="summon-dup-head">
          <span class="summon-dup-title">Estrelas no máximo (5/5)</span>
          ${renderStarBarHtml(5, { compact: true })}
        </div>
        <div class="summon-dup-essence num-tabular">${uiIcon(icoEssencia, 'inline-ico')} <strong>+${ess} de Essência</strong></div>
      </div>
    `;
  }
  const prevStars = typeof pull.prevStars === 'number' ? pull.prevStars : Math.max(0, pull.newStars - 1);
  const lv = pull.levelAtPull ?? save.owned[def.id]?.level ?? 1;
  const relicId = pull.relicIdAtPull ?? (save.equippedRelics[def.id] as RelicId | undefined);
  const worn = gearBonus(save, def.id);
  const before = getCreatureStats(def.id, prevStars, lv, relicId, worn);
  const after = getCreatureStats(def.id, pull.newStars, lv, relicId, worn);
  return `
    <div class="summon-dup-gain is-upgrade ${compact ? 'is-compact' : ''}">
      <div class="summon-dup-head">
        <span class="summon-dup-title">Repetida! ★ +1 · Vida e Ataque +12%</span>
      </div>
      <div class="summon-dup-stars-row">
        ${renderStarBarHtml(pull.newStars, { highlightIdx: pull.newStars - 1 })}
        <span class="summon-dup-stars-count num-tabular">${prevStars} → ${pull.newStars}/5</span>
      </div>
      <div class="summon-dup-stats num-tabular">
        <span>Vida <strong>${before.hp} → ${after.hp}</strong></span>
        <span class="summon-dup-dot" aria-hidden="true">·</span>
        <span>Ataque <strong>${before.atk} → ${after.atk}</strong></span>
      </div>
    </div>
  `;
}

function formatHudCurrency(value: number): string {
  const n = Math.max(0, Math.floor(value));
  if (n < 10_000) return String(n);
  if (n < 1_000_000) {
    const k = Math.floor(n / 100) / 10;
    return `${k >= 100 ? Math.floor(k) : k.toFixed(1).replace('.', ',').replace(/,0$/, '')}k`;
  }
  const m = Math.floor(n / 100_000) / 10;
  return `${m >= 100 ? Math.floor(m) : m.toFixed(1).replace('.', ',').replace(/,0$/, '')}M`;
}

function formatPullShowcaseBadge(p: PullResult): string {
  if (p.isNew) return 'NOVO!';
  if (p.wasMaxed) return 'Ressonância máxima';
  return `Ressonância ★${p.newStars}`;
}

function formatPullCardBadge(p: PullResult): string {
  if (p.isNew) return 'NOVO!';
  if (p.wasMaxed) return 'MÁX.';
  return `★${p.newStars}`;
}

type RitualStage = 'idle' | 'waiting' | 'tear' | 'showcase' | 'summary';
type ShowcaseSubPhase = 'silhouette' | 'emerge' | 'pose';

const TITLE_TRIO_MESH_IDS: readonly MeshId[] = ['kitsune_sol', 'raijin_kiba', 'tsukimi'];

const SVG_OPENING_CRYSTAL = `<svg class="opening-crystal-svg" viewBox="0 0 112 150" aria-hidden="true">
  <path d="M56 4 104 60 56 146 8 60z" fill="#11DBFF" />
  <path d="M56 4 8 60h30z" fill="#7DEEFF" /><path d="M56 4 38 60h36z" fill="#C9F8FF" /><path d="M56 4l48 56H74z" fill="#3FC8FF" />
  <path d="M8 60h30l18 86z" fill="#26B4F2" /><path d="M74 60h30L56 146z" fill="#3B6BE8" />
  <path d="M56 4 104 60 56 146 8 60z" fill="none" stroke="#FFD15A" stroke-width="5" stroke-linejoin="round" />
</svg>`;

function getWaveRequiredMeshIds(stage: StageDef, waveIndex: number): MeshId[] {
  const wave = stage.waves[waveIndex];
  if (!wave) return [];
  const ids = new Set<MeshId>();
  for (const entry of wave) {
    ids.add(entry.archetype);
    if (entry.isBoss) {
      if (entry.archetype === 'boss_crystal_archon') {
        ids.add('crystal_totem');
        ids.add('crab_frost');
      } else if (entry.archetype === 'boss_solar_dragon') {
        ids.add('drake_ash');
      } else if (entry.archetype === 'boss_storm_sovereign') {
        ids.add('wisp_storm');
      } else if (entry.archetype === 'serpent_frost') {
        ids.add('wisp_storm');
      } else if (entry.archetype === 'boss_nauria') {
        ids.add('puffer_pearl');
      } else if (entry.archetype === 'boss_elia') {
        ids.add('bell_larva');
      } else if (entry.archetype === 'boss_bruma') {
        ids.add('letter_gull');
      } else if (entry.archetype === 'boss_nani') {
        ids.add('nani_proof');
      } else if (entry.archetype === 'boss_cora') {
        ids.add('seed_spinner');
      } else if (entry.archetype === 'boss_balta') {
        ids.add('trick_hat');
      } else if (entry.archetype === 'boss_bras') {
        ids.add('bellow_box');
      } else {
        ids.add('wolf_ember');
      }
    }
  }
  return Array.from(ids);
}

function getBattleInitialMeshIds(stage: StageDef, save: SaveState): MeshId[] {
  const ids = new Set<MeshId>();
  for (const cid of ownedSquad(save)) ids.add(cid);
  for (const id of getWaveRequiredMeshIds(stage, 0)) ids.add(id);
  return Array.from(ids);
}

function renderInlineMeshWaitHtml(label = 'Preparando modelo 3D…', compact = false): string {
  return `
    <div class="mesh-wait-inline ${compact ? 'is-compact' : ''}" role="status" aria-live="polite">
      <div class="mesh-wait-crystal">${SVG_OPENING_CRYSTAL}</div>
      ${compact ? '' : `<span class="mesh-wait-inline-label">${label}</span>`}
    </div>
  `;
}

interface SaveConflictState {
  uid: string;
  accountSave: SaveState;
  localSave: SaveState;
}

const MAX_TOWER_FLOOR = 999;
/** Presente de quem cria a conta: uma invocação. */
const NEW_ACCOUNT_CRYSTALS = 160;

const ENEMY_META: Record<EnemyArchetype, { label: string; color: string; accent: string; shape: 'slime' | 'wolf' | 'crab' | 'wisp' | 'drake' | 'boss' }> = {
  slime_moss: { label: 'Slime', color: '#22c55e', accent: '#bbf7d0', shape: 'slime' },
  wolf_ember: { label: 'Lobo', color: '#f97316', accent: '#fed7aa', shape: 'wolf' },
  crab_frost: { label: 'Caranguejo', color: '#06b6d4', accent: '#cffafe', shape: 'crab' },
  wisp_storm: { label: 'Fagulha', color: '#eab308', accent: '#fef08a', shape: 'wisp' },
  drake_ash: { label: 'Draco', color: '#ef4444', accent: '#fecaca', shape: 'drake' },
  golem_moss: { label: 'Golem', color: '#16a34a', accent: '#dcfce7', shape: 'boss' },
  serpent_frost: { label: 'Serpente', color: '#0ea5e9', accent: '#e0f2fe', shape: 'boss' },
  boss_solar_dragon: { label: 'Drakon', color: '#dc2626', accent: '#fde68a', shape: 'boss' },
  boss_crystal_archon: { label: 'Arconte', color: '#0284c7', accent: '#bae6fd', shape: 'boss' },
  boss_storm_sovereign: { label: 'Soberano', color: '#ca8a04', accent: '#fef08a', shape: 'boss' },
  crystal_totem: { label: 'Cristal', color: '#38bdf8', accent: '#e0f2fe', shape: 'wisp' },
  puffer_pearl: { label: 'Baiacu', color: '#14b8a6', accent: '#fecdd3', shape: 'slime' },
  boss_nauria: { label: 'Náuria', color: '#312e81', accent: '#67e8f9', shape: 'boss' },
  bell_larva: { label: 'Lagarta', color: '#a78bfa', accent: '#fde68a', shape: 'slime' },
  letter_gull: { label: 'Selinho', color: '#e0f2fe', accent: '#f43f5e', shape: 'wisp' },
  cactus_sprout: { label: 'Brotim', color: '#4ade80', accent: '#fb923c', shape: 'slime' },
  mole_drill: { label: 'Bitola', color: '#78350f', accent: '#60a5fa', shape: 'crab' },
  boss_bruma: { label: 'Dona Bruma', color: '#155e75', accent: '#fbbf24', shape: 'boss' },
  toc_stamp: { label: 'Toc', color: '#b45309', accent: '#ef4444', shape: 'slime' },
  dobra_paper: { label: 'Dobra', color: '#f1f5f9', accent: '#38bdf8', shape: 'wisp' },
  rolo_ink: { label: 'Rolo', color: '#475569', accent: '#a855f7', shape: 'crab' },
  boss_nani: { label: 'Dona Nani', color: '#be185d', accent: '#f8fafc', shape: 'boss' },
  seed_spinner: { label: 'Pião', color: '#65a30d', accent: '#fde68a', shape: 'wisp' },
  dew_cap: { label: 'Pingo', color: '#3b82f6', accent: '#e0f2fe', shape: 'slime' },
  pecker_knock: { label: 'Toco', color: '#dc2626', accent: '#fbbf24', shape: 'wisp' },
  boss_cora: { label: 'Cora', color: '#6d28d9', accent: '#fbbf24', shape: 'boss' },
  trick_hat: { label: 'Truque', color: '#7e22ce', accent: '#ef4444', shape: 'slime' },
  mima_mask: { label: 'Mima', color: '#10b981', accent: '#fef3c7', shape: 'wisp' },
  drum_nut: { label: 'Baqueta', color: '#dc2626', accent: '#fbbf24', shape: 'crab' },
  boss_balta: { label: 'Baltasar', color: '#0e7490', accent: '#fbbf24', shape: 'boss' },
  bellow_box: { label: 'Fole', color: '#b91c1c', accent: '#fbbf24', shape: 'crab' },
  glass_duck: { label: 'Vidrinho', color: '#22d3ee', accent: '#fb923c', shape: 'wisp' },
  bubble_toad: { label: 'Bolão', color: '#84cc16', accent: '#f472b6', shape: 'slime' },
  boss_bras: { label: 'Mestre Brás', color: '#3b2f63', accent: '#f97316', shape: 'boss' },
  nani_proof: { label: 'Cópia', color: '#be185d', accent: '#a855f7', shape: 'boss' },
  boss_elia: { label: 'Élia', color: '#6d28d9', accent: '#fde68a', shape: 'boss' },
};

function renderEnemyMiniPortrait(arch: EnemyArchetype): string {
  const m = ENEMY_META[arch] ?? ENEMY_META.slime_moss;
  let inner = '';
  if (m.shape === 'slime') {
    inner = `<path d="M5 17c0-6 3-10 7-10s7 4 7 10c0 2-2 3-7 3s-7-1-7-3Z" fill="${m.color}" stroke="#0B1031" stroke-width="1.6"/><circle cx="9.5" cy="13.5" r="1.2" fill="#0B1031"/><circle cx="14.5" cy="13.5" r="1.2" fill="#0B1031"/>`;
  } else if (m.shape === 'wolf') {
    inner = `<path d="M5 17 6 7l3.5 3h5L18 7l1 10-7 3-7-3Z" fill="${m.color}" stroke="#0B1031" stroke-width="1.6"/><circle cx="9.5" cy="13.5" r="1.2" fill="${m.accent}"/><circle cx="14.5" cy="13.5" r="1.2" fill="${m.accent}"/>`;
  } else if (m.shape === 'crab') {
    inner = `<ellipse cx="12" cy="14" rx="6.5" ry="4.8" fill="${m.color}" stroke="#0B1031" stroke-width="1.6"/><path d="M5 11 3 7m16 4 2-4" stroke="${m.accent}" stroke-width="2" stroke-linecap="round"/><circle cx="9.5" cy="13.5" r="1.1" fill="#0B1031"/><circle cx="14.5" cy="13.5" r="1.1" fill="#0B1031"/>`;
  } else if (m.shape === 'wisp') {
    inner = `<path d="M12 4 17 12l-5 8-5-8 5-8Z" fill="${m.color}" stroke="#0B1031" stroke-width="1.6"/><circle cx="12" cy="12" r="2.2" fill="${m.accent}"/>`;
  } else if (m.shape === 'drake') {
    inner = `<path d="M3 12 8 9l4-4 4 4 5 3-4 2-5 5-5-5-4-2Z" fill="${m.color}" stroke="#0B1031" stroke-width="1.6"/><circle cx="10" cy="12" r="1.1" fill="${m.accent}"/><circle cx="14" cy="12" r="1.1" fill="${m.accent}"/>`;
  } else {
    inner = `<path d="M4 16 6 8l3 2 3-5 3 5 3-2 2 8-8 4-8-4Z" fill="${m.color}" stroke="#FFD15A" stroke-width="1.5"/><circle cx="9.5" cy="13.5" r="1.3" fill="${m.accent}"/><circle cx="14.5" cy="13.5" r="1.3" fill="${m.accent}"/>`;
  }
  return `<svg class="enemy-mini-svg" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
}

const SVG_TUTORIAL_HAND_ART = `<g class="tut-hand-art"><path d="M0 0 C-3.2 0 -5.5 2.4 -5.5 5.8 L-5.5 21.5 L-9.4 18.4 C-11.8 16.6 -15.2 17.2 -16.8 19.6 C-18.1 21.6 -17.6 24.6 -15.5 26.4 L-5.2 35.8 C-2.5 38.3 1.3 39.8 5.5 39.8 L13.4 39.8 C19.6 39.8 24.2 35 24.2 28.8 L24.2 17.4 C24.2 14.1 21.6 12.1 18.8 12.5 C18 10 15.4 8.7 12.8 9.3 C11.8 7.1 9.5 6.1 7 6.9 L7 5.8 C7 2.4 4.2 0 0 0 Z" fill="#fff3d8" stroke="#0b1031" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M7 6.9 L7 19.5 M12.8 9.3 L12.8 20 M18.8 12.5 L18.8 21" stroke="#0b1031" stroke-width="2" stroke-linecap="round" opacity="0.52"/><rect x="-3" y="36.6" width="22.8" height="6.2" rx="3" fill="#ffd15a" stroke="#0b1031" stroke-width="2.2"/></g>`;

function renderTutorialArenaSvg(
  step: TutorialStep,
  w: number,
  h: number,
  fromPt: { x: number; y: number } | null,
  toPt: { x: number; y: number } | null,
  dangerRadiusPx: number,
  ctrlPt: { x: number; y: number } | null = null
): string {
  const safeW = Math.max(1, Math.round(w));
  const safeH = Math.max(1, Math.round(h));

  if (step.id === 'skill') {
    const heroCutout = fromPt
      ? `<circle cx="${fromPt.x}" cy="${fromPt.y}" r="66" fill="rgb(132,132,132)"/><circle cx="${fromPt.x}" cy="${fromPt.y}" r="48" fill="black"/>`
      : '';
    return `
      <svg class="tutorial-svg" viewBox="0 0 ${safeW} ${safeH}" width="${safeW}" height="${safeH}" aria-hidden="true">
        <defs>
          <mask id="tut-dim-mask">
            <rect width="${safeW}" height="${safeH}" fill="white"/>
            ${heroCutout}
          </mask>
        </defs>
        <rect width="${safeW}" height="${safeH}" fill="rgba(8, 12, 34, 0.28)" mask="url(#tut-dim-mask)"/>
      </svg>
    `;
  }

  if (!fromPt || !toPt) return '';
  const isDodge = step.id === 'dodge';
  const rFromInner = isDodge ? Math.max(58, Math.round(dangerRadiusPx + 14)) : 52;
  const rFromOuter = rFromInner + 20;
  const rToInner = isDodge ? 42 : 52;
  const rToOuter = rToInner + 18;

  const cp = ctrlPt ?? {
    x: Math.round((fromPt.x + toPt.x) / 2),
    y: Math.round((fromPt.y + toPt.y) / 2),
  };

  // Sample quadratic Bezier Q(t) so the animated hand follows the exact curved path
  const evalQ = (t: number) => {
    const u = 1 - t;
    return {
      x: u * u * fromPt.x + 2 * u * t * cp.x + t * t * toPt.x,
      y: u * u * fromPt.y + 2 * u * t * cp.y + t * t * toPt.y,
    };
  };
  const p25 = evalQ(0.25);
  const p50 = evalQ(0.5);
  const p75 = evalQ(0.75);
  const dx25 = Math.round(p25.x - fromPt.x);
  const dy25 = Math.round(p25.y - fromPt.y);
  const dx50 = Math.round(p50.x - fromPt.x);
  const dy50 = Math.round(p50.y - fromPt.y);
  const dx75 = Math.round(p75.x - fromPt.x);
  const dy75 = Math.round(p75.y - fromPt.y);
  const dx = Math.round(toPt.x - fromPt.x);
  const dy = Math.round(toPt.y - fromPt.y);

  // Tangent at t=0.92 for accurate arrowhead direction along the curve
  const pStart = evalQ(0.1);
  const pTip = evalQ(0.9);
  const tanX = toPt.x - cp.x;
  const tanY = toPt.y - cp.y;
  const angleDeg = (Math.atan2(tanY, tanX) * 180) / Math.PI;
  const pathD = `M ${fromPt.x} ${fromPt.y} Q ${cp.x} ${cp.y} ${toPt.x} ${toPt.y}`;
  const arrowD = `M ${Math.round(pStart.x)} ${Math.round(pStart.y)} Q ${cp.x} ${cp.y} ${Math.round(pTip.x)} ${Math.round(pTip.y)}`;
  const accent = isDodge ? '#34d399' : '#ffd15a';
  const lineStroke = isDodge ? '#67e8f9' : '#ffe680';

  return `
    <svg class="tutorial-svg" viewBox="0 0 ${safeW} ${safeH}" width="${safeW}" height="${safeH}" aria-hidden="true">
      <defs>
        <mask id="tut-dim-mask">
          <rect width="${safeW}" height="${safeH}" fill="white"/>
          <path d="${pathD}" fill="none" stroke="rgb(138,138,138)" stroke-width="64" stroke-linecap="round"/>
          <path d="${pathD}" fill="none" stroke="black" stroke-width="44" stroke-linecap="round"/>
          <circle cx="${fromPt.x}" cy="${fromPt.y}" r="${rFromOuter}" fill="rgb(132,132,132)"/>
          <circle cx="${fromPt.x}" cy="${fromPt.y}" r="${rFromInner}" fill="black"/>
          <circle cx="${toPt.x}" cy="${toPt.y}" r="${rToOuter}" fill="rgb(132,132,132)"/>
          <circle cx="${toPt.x}" cy="${toPt.y}" r="${rToInner}" fill="black"/>
        </mask>
      </defs>
      <rect width="${safeW}" height="${safeH}" fill="rgba(8, 12, 34, 0.34)" mask="url(#tut-dim-mask)"/>
      <g class="tut-guide-layer">
        <path d="${pathD}" fill="none" stroke="#0b1031" stroke-width="8" stroke-linecap="round" opacity="0.62"/>
        <path class="tut-guide-dash" d="${pathD}" fill="none" stroke="${lineStroke}" stroke-width="4" stroke-linecap="round" stroke-dasharray="9 8"/>
        <circle class="tut-target-ring" cx="${toPt.x}" cy="${toPt.y}" r="${isDodge ? 24 : 26}" fill="${isDodge ? 'rgba(52, 211, 153, 0.18)' : 'rgba(255, 209, 90, 0.2)'}" stroke="#0b1031" stroke-width="4"/>
        <circle class="tut-target-ring" cx="${toPt.x}" cy="${toPt.y}" r="${isDodge ? 24 : 26}" fill="none" stroke="${accent}" stroke-width="2.6" stroke-dasharray="7 5"/>
        <circle cx="${toPt.x}" cy="${toPt.y}" r="5.5" fill="${accent}" stroke="#0b1031" stroke-width="2"/>
        <circle cx="${fromPt.x}" cy="${fromPt.y}" r="7" fill="#fff3d8" stroke="#0b1031" stroke-width="2.2"/>
      </g>
      <g class="tut-hand-wrap">
        <g class="tut-anim-only" transform="translate(${fromPt.x}, ${fromPt.y})">
          <g class="tut-drag-motion" style="--tut-x25:${dx25}px; --tut-y25:${dy25}px; --tut-x50:${dx50}px; --tut-y50:${dy50}px; --tut-x75:${dx75}px; --tut-y75:${dy75}px; --tut-dx:${dx}px; --tut-dy:${dy}px;">
            <circle class="tut-touch-halo" cx="0" cy="0" r="14" fill="rgba(255, 230, 128, 0.35)" stroke="#ffd15a" stroke-width="2.4"/>
            ${SVG_TUTORIAL_HAND_ART}
          </g>
        </g>
        <g class="tut-reduced-only">
          <path d="${arrowD}" fill="none" stroke="#0b1031" stroke-width="11" stroke-linecap="round"/>
          <path d="${arrowD}" fill="none" stroke="${accent}" stroke-width="5.5" stroke-linecap="round"/>
          <g transform="translate(${Math.round(pTip.x)}, ${Math.round(pTip.y)}) rotate(${angleDeg})">
            <polygon points="8,0 -11,-10 -7,0 -11,10" fill="#fff3d8" stroke="#0b1031" stroke-width="2.6" stroke-linejoin="round"/>
          </g>
        </g>
      </g>
    </svg>
  `;
}

function renderTutorialSkillPointerSvg(): string {
  return `
    <div class="tut-skill-anim tut-anim-only">
      <svg class="tut-skill-svg" viewBox="-26 -14 62 66" width="54" height="58" aria-hidden="true">
        <circle class="tut-tap-ring" cx="0" cy="0" r="13" fill="rgba(255, 230, 128, 0.32)" stroke="#ffd15a" stroke-width="2.5"/>
        <g class="tut-tap-hand">${SVG_TUTORIAL_HAND_ART}</g>
      </svg>
    </div>
    <div class="tut-skill-static tut-reduced-only">
      <svg class="tut-skill-arrow-svg" viewBox="0 0 36 40" width="34" height="38" aria-hidden="true">
        <path d="M18 4 L18 27" stroke="#0b1031" stroke-width="10" stroke-linecap="round"/>
        <path d="M18 4 L18 27" stroke="#ffd15a" stroke-width="5" stroke-linecap="round"/>
        <polygon points="18,37 6,21 18,25 30,21" fill="#fff3d8" stroke="#0b1031" stroke-width="2.6" stroke-linejoin="round"/>
      </svg>
    </div>
  `;
}

function getStageMobArchetypes(stage: StageDef): EnemyArchetype[] {
  const found = new Set<EnemyArchetype>();
  for (const wave of stage.waves) {
    for (const entry of wave) {
      if (!entry.isBoss) found.add(entry.archetype);
    }
  }
  return Array.from(found);
}

function hasGuestProgress(save: SaveState): boolean {
  const def = createDefaultSave();
  if (save.clearedStages.length > 0) return true;
  if (save.towerBestFloor > 0) return true;
  if (save.totalSummons > 0) return true;
  if (save.crystals !== def.crystals || save.essence !== def.essence) return true;
  if (Object.keys(save.owned).length > Object.keys(def.owned).length) return true;
  if (Object.keys(save.equippedRelics).length > 0) return true;
  // Missão do passe concluída conta. Contagem pela metade não vale abrir a escolha de progresso.
  if (save.progress?.done.length) return true;
  for (const entry of Object.values(save.owned)) {
    if (entry.level > 1 || entry.stars > 0) return true;
  }
  return false;
}

function safeVibrate(pattern: number | number[]): void {
  if (!settings.vibration || reducedMotion() || !canVibrate()) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Vibration unsupported or blocked
  }
}

const ELEMENT_ICONS: Record<ElementType, string> = {
  chama: icoChama,
  mare: icoMare,
  brisa: icoBrisa,
  faisca: icoFaisca,
  eter: icoEter,
};

const FRIEND_IMAGES: Partial<Record<string, string>> = {
  slime_moss: amigoSlimeMoss,
  wolf_ember: amigoWolfEmber,
  crab_frost: amigoCrabFrost,
  wisp_storm: amigoWispStorm,
  puffer_pearl: amigoPufferPearl,
  bell_larva: amigoBellLarva,
  letter_gull: amigoLetterGull,
  cactus_sprout: amigoCactusSprout,
  toc_stamp: amigoTocStamp,
  dobra_paper: amigoDobraPaper,
  seed_spinner: amigoSeedSpinner,
  dew_cap: amigoDewCap,
  trick_hat: amigoTrickHat,
  mima_mask: amigoMimaMask,
  bellow_box: amigoBellowBox,
  glass_duck: amigoGlassDuck,
  drake_ash: amigoDrakeAsh,
  golem_moss: amigoGolemMoss,
  serpent_frost: amigoSerpentFrost,
};

const ITEM_IMAGES: Record<ItemDef['id'], string> = {
  lasca_chama: itemLascaChama,
  lasca_mare: itemLascaMare,
  lasca_brisa: itemLascaBrisa,
  lasca_faisca: itemLascaFaisca,
  lasca_eter: itemLascaEter,
  nucleo: itemNucleo,
};

const itemIcon = (item: ItemDef): string => `<img class="bag-item-ico" src="${ITEM_IMAGES[item.id]}" alt="" decoding="async" />`;

const GEAR_IMAGES = Object.fromEntries(
  Object.entries(import.meta.glob<string>('../assets/ui/equipamentos/*.webp', { eager: true, query: '?url', import: 'default' }))
    .map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -5), url]));
const gearIcon = (id: string, css = 'bag-item-ico'): string =>
  GEAR_IMAGES[id] ? `<img class="${css}" src="${GEAR_IMAGES[id]}" alt="" decoding="async" />` : `<span class="${css} gear-blank" aria-hidden="true">${id.startsWith('arma') ? '⚔' : '🧥'}</span>`;
const SLOT_LABEL: Record<GearSlot, string> = { arma: 'Arma', roupa: 'Roupa' };
const SLOT_STAT: Record<GearSlot, string> = { arma: 'Ataque', roupa: 'Vida' };
const slotOf = (id: GearId): GearSlot => (id.startsWith('arma') ? 'arma' : 'roupa');
const percent = (n: number): string => `+${String(n).replace('.', ',')}%`;

const bagName = (id: string): string => gearName(id) || FRIENDS.find((f) => f.id === id)?.name || ITEMS().find((i) => i.id === id)?.name || '';

/** Imagem de qualquer coisa da mochila, para o resultado da luta e os detalhes da fase. */
function bagIcon(id: string): string {
  if (gearName(id)) return gearIcon(id);
  const image = FRIEND_IMAGES[id];
  if (image) return `<img class="bag-thumb" src="${image}" alt="" decoding="async" />`;
  const item = ITEMS().find((i) => i.id === id);
  return item ? itemIcon(item) : '';
}

const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

const ROLE_ICONS: Record<RoleType, string> = {
  bastiao: icoBastiao,
  cacador: icoCacador,
  tecelao: icoTecelao,
  guardiao: icoGuardiao,
};

const ROLE_CLEAN_LABEL: Record<RoleType, string> = {
  bastiao: 'Protetor',
  cacador: 'Atacante',
  tecelao: 'Curandeiro',
  guardiao: 'Guardião',
};

const ROLE_QUICK_SUMMARY: Record<RoleType, string> = {
  bastiao: 'Protege o time — atrai ataques e cria escudo para todos.',
  cacador: 'Causa dano alto — foca chefes, cristais e quebra escudos.',
  tecelao: 'Cura e acelera — mantém o time vivo e carrega o Prisma.',
  guardiao: 'Entra pelo Portal — chega com 3 gemas de Elo e luta por 14 s.',
};

function formatRelicStatLabel(raw: string): string {
  return raw
    .replace(/\bATQ\b/g, 'Ataque')
    .replace(/\bHP\b/g, 'Vida')
    .replace(/\s*&\s*/g, ' e ');
}

function getRealSkillEffectText(def: CreatureDef & { skillText?: string }): string {
  if (def.skillText) return def.skillText;
  if (def.role === 'bastiao') {
    return 'Atrai inimigos por 4,5 s, cria escudo para todo o time (22% da sua vida) e causa dano em área com quebra de escudo.';
  }
  if (def.role === 'tecelao') {
    return 'Cura toda a equipe (19% da sua vida), dá +10 de Prisma a todos e acelera o time por 4,5 s.';
  }
  if (def.role === 'guardiao') {
    if (def.id === 'aurelion') {
      return 'Impacto em área com quebra de escudo, cura o time (+240), cria escudo (+340) e luta em campo por 14 s.';
    }
    if (def.id === 'sylphina') {
      return 'Impacto em área com quebra de escudo, atrai inimigos para perto do Portal, dá +40 de Prisma a todos e luta por 14 s.';
    }
    return 'Impacto em área com quebra de escudo e luta ao lado do time por 14 s.';
  }
  return 'Dispara 3 golpes perfurantes no alvo prioritário (Cristal ou Chefe), quebra escudo e ganha +8 de Prisma.';
}

function renderCreatureBestCombosHtml(save: SaveState, def: CreatureDef): string {
  if (def.role === 'guardiao') {
    return `
      <div class="inspector-combo-box">
        <div class="inspector-box-kicker">Como usar na luta</div>
        <div class="inspector-combo-note">Carregue 3 gemas fazendo Elos com qualquer dupla do time e toque no Portal para chamar <strong>${def.name}</strong>.</div>
      </div>
    `;
  }

  const matchingCombos = RESONANCE_COMBOS.filter((c) => {
    if (def.element === 'eter') return c.id === 'eter_any';
    return c.first === def.element;
  })
    .sort((a, b) => b.powerMult - a.powerMult)
    .slice(0, 2);

  const rowsHtml = matchingCombos
    .map((combo) => {
      const partners = CREATURE_LIST.filter((c) => {
        if (c.id === def.id || c.role === 'guardiao') return false;
        return combo.id === 'eter_any' ? true : c.element === combo.second;
      }).sort((a, b) => {
        const aTeam = ownedSquad(save).includes(a.id) ? 2 : save.owned[a.id] ? 1 : 0;
        const bTeam = ownedSquad(save).includes(b.id) ? 2 : save.owned[b.id] ? 1 : 0;
        return bTeam - aTeam;
      });
      const shown = partners.slice(0, 2);
      const chipsHtml = shown
        .map((p) => {
          const inTeam = ownedSquad(save).includes(p.id);
          const owned = Boolean(save.owned[p.id]);
          const cls = inTeam ? 'in-team' : owned ? 'owned' : 'unowned';
          return `<span class="partner-chip ${cls}">${p.name.split(' ')[0]}</span>`;
        })
        .join('');
      return `
        <div class="inspector-combo-row">
          <span class="inspector-combo-elems">
            ${uiIcon(ELEMENT_ICONS[combo.first], 'inline-ico')}
            <span class="album-arrow" aria-hidden="true">${combo.id === 'eter_any' ? '+' : '→'}</span>
            ${combo.id === 'eter_any' ? '<span class="any-star">✦</span>' : uiIcon(ELEMENT_ICONS[combo.second], 'inline-ico')}
          </span>
          <div class="inspector-combo-info">
            <div class="inspector-combo-name">
              <strong>${combo.name}</strong>
              <span class="inspector-combo-mult num-tabular">${Math.round(combo.powerMult * 100)}%</span>
            </div>
            <div class="inspector-combo-partners">
              <span>Com:</span>
              ${chipsHtml || '<span class="partner-chip unowned">qualquer aliado</span>'}
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="inspector-combo-box">
      <div class="inspector-box-kicker">Combina bem com</div>
      <div class="inspector-combo-list">${rowsHtml}</div>
    </div>
  `;
}

const RELIC_ICONS: Record<RelicId, string> = {
  ruby_solar: icoRubySolar,
  sapphire_prisma: icoSapphirePrisma,
  emerald_vital: icoEmeraldVital,
  topaz_breaker: icoTopazBreaker,
  amethyst_tactic: icoAmethystTactic,
  diamond_titan: icoDiamondTitan,
};

const RARITY_FRAMES: Record<Rarity, string> = {
  3: frame3Stars,
  4: frame4Stars,
  5: frame5Stars,
};

const BLESSING_EMOJI_ICONS: Record<string, string> = {
  '🔥': icoChama,
  '❄️': icoMare,
  '🍃': icoBrisa,
  '⚡': icoFaisca,
  '✦': icoEter,
  '🛡️': icoBastiao,
  '⚔️': icoBatalha,
  '🌀': icoPortal,
  '💎': icoCristal,
  '✨': icoEssencia,
  '🔮': icoReliquia,
};

function renderBlessingIcon(iconStr: string): string {
  const mapped = BLESSING_EMOJI_ICONS[iconStr];
  return mapped ? uiIcon(mapped, 'blessing-ico-img') : iconStr;
}

const THEME_BG_KEYS: Record<StageDef['theme'], BgKey> = {
  meadow: 'planicie_brisa',
  crystal: 'lago_cristal',
  altar: 'altar_dragao_solar',
};

const STAGE_BG_KEYS: Partial<Record<number, BgKey>> = {
  1: 'planicie_brisa',
  2: 'lago_cristal',
  3: 'altar_dragao_solar',
  4: 'fase_4',
  5: 'fase_5',
  6: 'fase_6',
  7: 'fase_7',
  8: 'fase_8',
  9: 'fase_9',
  10: 'fase_10',
  11: 'fase_11',
  12: 'fase_12',
  13: 'fase_13',
  14: 'fase_14',
  15: 'fase_15',
  16: 'fase_16',
  17: 'fase_17',
  18: 'fase_18',
  19: 'fase_19',
  20: 'fase_20',
  21: 'fase_21',
  22: 'fase_22',
  23: 'fase_23',
  24: 'fase_24',
  25: 'fase_25',
  26: 'fase_26',
  27: 'fase_26',
  28: 'fase_28',
  29: 'fase_29',
  30: 'fase_26',
  31: 'fase_31',
  32: 'fase_32',
  33: 'fase_33',
  34: 'fase_34',
  35: 'fase_35',
  36: 'fase_36',
  37: 'fase_37',
  38: 'fase_38',
  39: 'fase_39',
  40: 'fase_40',
  41: 'fase_41',
  42: 'fase_42',
  43: 'fase_43',
  44: 'fase_44',
  45: 'fase_45',
  46: 'fase_46',
  47: 'fase_47',
  48: 'fase_48',
  49: 'fase_49',
  50: 'fase_50',
};

function isAlbumComboDiscovered(discovered: readonly string[], combo: ResonanceComboDef): boolean {
  if (discovered.includes(combo.id)) return true;
  if (combo.id === 'eter_any') {
    return discovered.some((id) => id.startsWith('eter_') || id.endsWith('_eter'));
  }
  return false;
}

function countAlbumDiscovered(discovered: readonly string[]): number {
  let n = 0;
  for (const c of RESONANCE_COMBOS) {
    if (isAlbumComboDiscovered(discovered, c)) n++;
  }
  return n;
}

const PORTAL_VISITED_KEY = 'prisma_rift_portal_visited';

function readPortalVisitedFlag(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(PORTAL_VISITED_KEY) === '1';
  } catch {
    return false;
  }
}

const CHRISTMAS_KEY = 'prisma_rift_natal';

/** Ano do Natal em curso (18/12 a 06/01), ou 0 fora da época. Só muda o visual: não dá prêmio. */
function christmasYear(now = new Date()): number {
  const day = (now.getMonth() + 1) * 100 + now.getDate();
  if (day >= 1218) return now.getFullYear();
  return day <= 106 ? now.getFullYear() - 1 : 0;
}

function sawChristmasCard(year: number): boolean {
  try {
    return localStorage.getItem(CHRISTMAS_KEY) === String(year);
  } catch {
    return true;
  }
}

const BAG_SEEN_KEY = 'prisma_rift_bag_seen';

function readBagSeenFlag(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(BAG_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function parseTripleComboElements(id: string): ElementType[] | null {
  if (!id.startsWith('tri_')) return null;
  const els = id.slice(4).split('_') as ElementType[];
  if (els.length >= 3 && els.every((e) => e in ELEMENT_META)) {
    return els.slice(0, 3);
  }
  return null;
}

function renderElementChainHtml(elements: readonly ElementType[], iconClass = 'inline-ico'): string {
  return elements
    .map((el) => uiIcon(ELEMENT_ICONS[el], iconClass))
    .join('<span class="album-arrow" aria-hidden="true">→</span>');
}

function resolveComboMetaById(id: string): ResonanceComboDef | null {
  const direct = RESONANCE_COMBOS.find((c) => c.id === id);
  if (direct) return direct;
  if (id.startsWith('tri_')) {
    const els = id.slice(4).split('_') as ElementType[];
    if (els.length >= 3 && els.every((e) => e in ELEMENT_META)) {
      return resolveCombo(els);
    }
  }
  const parts = id.split('_') as ElementType[];
  if (parts.length === 2 && parts[0] in ELEMENT_META && parts[1] in ELEMENT_META) {
    return resolveCombo([parts[0], parts[1]]);
  }
  return null;
}

function describeOwnedComboPair(
  save: SaveState,
  combo: ResonanceComboDef
): { html: string; readyNow: boolean } {
  const ownedCombat = CREATURE_LIST.filter((c) => c.role !== 'guardiao' && Boolean(save.owned[c.id]));
  const formatList = (list: CreatureDef[]) =>
    list
      .map((c) => {
        const inTeam = ownedSquad(save).includes(c.id);
        return `<span class="album-maker-chip ${inTeam ? 'in-team' : ''}">${c.name.split(' ')[0]}</span>`;
      })
      .join('');

  if (combo.id === 'eter_any') {
    const eterOwned = ownedCombat.filter((c) => c.element === 'eter');
    const othersOwned = ownedCombat.filter((c) => c.element !== 'eter');
    if (eterOwned.length === 0) {
      return {
        html: `<span class="album-maker-miss">Obtenha uma criatura de <strong>Éter</strong> (ex.: Lumina) no Portal para formar este Elo.</span>`,
        readyNow: false,
      };
    }
    const readyNow = eterOwned.some((c) => ownedSquad(save).includes(c.id)) && othersOwned.some((c) => ownedSquad(save).includes(c.id));
    return {
      html: `<span class="album-maker-label">Suas criaturas:</span> ${formatList(eterOwned)} <span class="album-arrow">+</span> <span class="album-maker-any">qualquer aliado</span>`,
      readyNow,
    };
  }

  const firstList = ownedCombat.filter((c) => c.element === combo.first);
  const secondList = ownedCombat.filter((c) => c.element === combo.second);
  if (firstList.length === 0 && secondList.length === 0) {
    return {
      html: `<span class="album-maker-miss">Faltam criaturas de <strong>${ELEMENT_META[combo.first].label}</strong> e <strong>${ELEMENT_META[combo.second].label}</strong>.</span>`,
      readyNow: false,
    };
  }
  if (firstList.length === 0) {
    return {
      html: `<span class="album-maker-miss">Falta <strong>${ELEMENT_META[combo.first].label}</strong> · Você já tem:</span> ${formatList(secondList)}`,
      readyNow: false,
    };
  }
  if (secondList.length === 0) {
    return {
      html: `<span class="album-maker-label">Você já tem:</span> ${formatList(firstList)} <span class="album-maker-miss">· Falta <strong>${ELEMENT_META[combo.second].label}</strong></span>`,
      readyNow: false,
    };
  }
  const readyNow = firstList.some((c) => ownedSquad(save).includes(c.id)) && secondList.some((c) => ownedSquad(save).includes(c.id));
  return {
    html: `<span class="album-maker-label">Suas criaturas:</span> ${formatList(firstList)} <span class="album-arrow">→</span> ${formatList(secondList)}`,
    readyNow,
  };
}

interface JourneyMilestone {
  id: string;
  title: string;
  desc: string;
  current: number;
  target: number;
  done: boolean;
  icon: string;
  seal: string;
}

function computeJourneyMilestones(save: SaveState): JourneyMilestone[] {
  const cap1 = CHAPTERS[0].stageIds.filter((id) => save.clearedStages.includes(id)).length;
  const cap2 = CHAPTERS[1].stageIds.filter((id) => save.clearedStages.includes(id)).length;
  const campaignCleared = STAGES.filter((s) => save.clearedStages.includes(s.id)).length;
  const albumCount = countAlbumDiscovered(save.discoveredCombos);
  const ownedCount = Object.keys(save.owned).length;
  const maxLevel = Object.values(save.owned).reduce((m, o) => Math.max(m, o.level), 1);
  const distinctRelics = Object.values(save.relics).filter((qty) => qty > 0).length;

  const raw: Omit<JourneyMilestone, 'done'>[] = [
    {
      id: 'first_stage',
      title: 'Primeira Fenda',
      desc: 'Vença a Planície de Brisa (Fase 1).',
      current: save.clearedStages.includes(1) ? 1 : 0,
      target: 1,
      icon: icoBatalha,
      seal: 'Iniciante',
    },
    {
      id: 'cap1',
      title: 'A Luz Partida',
      desc: `Conclua todas as ${CHAPTERS[0].stageIds.length} fendas do Capítulo 1.`,
      current: cap1,
      target: CHAPTERS[0].stageIds.length,
      icon: icoChama,
      seal: 'Cap. 1',
    },
    {
      id: 'cap2',
      title: 'O Sétimo Tambor',
      desc: `Conclua todas as ${CHAPTERS[1].stageIds.length} fendas do Capítulo 2.`,
      current: cap2,
      target: CHAPTERS[1].stageIds.length,
      icon: icoFaisca,
      seal: 'Cap. 2',
    },
    {
      id: 'campaign_all',
      title: 'Guardião da Campanha',
      desc: `Vença todas as ${STAGES.length} fendas dos ${CHAPTERS.length} capítulos.`,
      current: campaignCleared,
      target: STAGES.length,
      icon: icoCristal,
      seal: 'Campanha',
    },
    {
      id: 'tower_5',
      title: 'Escalador do Eco',
      desc: 'Alcance o Andar 5 na Torre do Eco.',
      current: Math.min(5, save.towerBestFloor),
      target: 5,
      icon: icoTorre,
      seal: 'Andar 5',
    },
    {
      id: 'tower_15',
      title: 'Voz das Alturas',
      desc: 'Alcance o Andar 15 na Torre do Eco.',
      current: Math.min(15, save.towerBestFloor),
      target: 15,
      icon: icoEter,
      seal: 'Andar 15',
    },
    {
      id: 'elos_3',
      title: 'Trio de Elos',
      desc: 'Descubra 3 Elos diferentes no Álbum.',
      current: Math.min(3, albumCount),
      target: 3,
      icon: icoBrisa,
      seal: '3 Elos',
    },
    {
      id: 'elos_8',
      title: 'Mestre das Constelações',
      desc: 'Descubra 8 Elos diferentes no Álbum.',
      current: Math.min(8, albumCount),
      target: 8,
      icon: icoMare,
      seal: '8 Elos',
    },
    {
      id: 'roster_8',
      title: 'Companhia de Fendas',
      desc: 'Reúna 8 criaturas diferentes na sua coleção.',
      current: Math.min(8, ownedCount),
      target: 8,
      icon: icoPortal,
      seal: '8 Criaturas',
    },
    {
      id: 'roster_12',
      title: 'Panteão Completo',
      desc: `Colecione todas as ${CREATURE_LIST.length} criaturas de Prisma Rift.`,
      current: Math.min(CREATURE_LIST.length, ownedCount),
      target: CREATURE_LIST.length,
      icon: icoEquipe,
      seal: `${CREATURE_LIST.length}/${CREATURE_LIST.length}`,
    },
    {
      id: 'level_10',
      title: 'Despertar do Segredo',
      desc: 'Leve qualquer criatura ao Nível 10.',
      current: Math.min(10, maxLevel),
      target: 10,
      icon: icoEssencia,
      seal: 'Nível 10',
    },
    {
      id: 'relics_4',
      title: 'Forja Prismática',
      desc: 'Reúna 4 tipos diferentes de Relíquias.',
      current: Math.min(4, distinctRelics),
      target: 4,
      icon: icoReliquia,
      seal: 'Relíquias',
    },
  ];

  return raw.map((m) => ({ ...m, done: m.current >= m.target }));
}

function getStageBgKey(stage: StageDef): BgKey {
  return STAGE_BG_KEYS[stage.id] ?? THEME_BG_KEYS[stage.theme];
}

function getStorySceneBgKey(sceneId: string): BgKey {
  const ms = /^s(\d+)-/.exec(sceneId);
  if (ms) {
    const stageId = Number(ms[1]);
    const key = STAGE_BG_KEYS[stageId];
    if (key) return key;
  }
  const m = /^c(\d)-(\d)-/.exec(sceneId);
  if (m) {
    const ch = Number(m[1]);
    const idx = Number(m[2]);
    const stageId = (ch - 1) * 3 + idx;
    const key = STAGE_BG_KEYS[stageId];
    if (key) return key;
  }
  if (sceneId.startsWith('eco-')) {
    return 'torre';
  }
  return 'lobby';
}

function isStageFinalCaptain(stage: StageDef): boolean {
  const lastWave = stage.waves[stage.waves.length - 1];
  if (!lastWave || lastWave.length === 0) return false;
  const hasBoss = lastWave.some((e) => e.isBoss);
  const hasCaptain = lastWave.some((e) => e.isCaptain);
  return !hasBoss && hasCaptain;
}

function renderInsistenceHelpHtml(stageId: number, compact = false): string {
  const help = getInsistenceHelp(stageId);
  if (help <= 0) return '';
  const pct = Math.round(help * 100);
  if (compact) {
    return `<span class="insistence-mini-pill" title="O Prisma sentiu sua insistência: inimigos ${pct}% mais fracos">✦ -${pct}% inimigos</span>`;
  }
  return `
    <div class="insistence-help-banner" role="status">
      <span class="insistence-help-ico" aria-hidden="true">✦</span>
      <span><strong>O Prisma sentiu sua insistência:</strong> inimigos <strong>${pct}% mais fracos</strong> nesta fenda.</span>
    </div>
  `;
}

function getMissionCounterIcon(counter: PassMission['counter']): string {
  switch (counter) {
    case 'combo': return icoPasseElo;
    case 'dodge': return icoPasseEsquiva;
    case 'orb': return icoPasseOrbe;
    case 'guardian': return icoPasseGuardiao;
    case 'safe': return icoNinguemCaiu;
    case 'tower': return icoPasseTorre;
    case 'boss': return icoMarcoJornada;
    case 'skill':
    case 'win':
    default: return icoPasseVitoria;
  }
}

function formatPassMissionText(m: PassMission): string {
  switch (m.counter) {
    case 'win': return `Vença ${m.goal === 1 ? '1 batalha' : `${m.goal} batalhas`}`;
    case 'combo': return `Ligue ${m.goal} Elos`;
    case 'dodge': return `Faça ${m.goal} esquivas perfeitas`;
    case 'skill': return `Use ${m.goal} técnicas`;
    case 'orb': return `Pegue ${m.goal} orbes`;
    case 'guardian': return `Chame o Guardião ${m.goal === 1 ? 'uma vez' : `${m.goal} vezes`}`;
    case 'safe': return `Vença ${m.goal === 1 ? '1 batalha' : `${m.goal} batalhas`} sem ninguém cair`;
    case 'tower': return `Vença ${m.goal} andares da Torre`;
    case 'boss': return `Derrote ${m.goal} chefes ou minichefes`;
  }
}

function renderStageStarsRowHtml(bits: number, newBits = 0, size: 'sm' | 'md' = 'sm'): string {
  const list = [
    { bit: STAR_WIN, label: 'Vencer' },
    { bit: STAR_SAFE, label: 'Ninguém cair' },
    { bit: STAR_CHALLENGE, label: 'Desafio' },
  ];
  const earned = countStars(bits);
  return `<span class="stage-stars-row size-${size}" aria-label="${earned} de 3 estrelas">${list
    .map(({ bit, label }) => {
      const has = (bits & bit) !== 0;
      const isNew = (newBits & bit) !== 0;
      return `<img class="stage-star-ico ${has ? 'is-earned' : 'is-empty'}${isNew ? ' is-new-star' : ''}" src="${has ? icoEstrelaCheia : icoEstrelaVazia}" alt="" title="${label}: ${has ? 'concluída' : 'pendente'}" decoding="async" />`;
    })
    .join('')}</span>`;
}

function renderProgressRewardChipsHtml(r: Reward, compact = false): string {
  const chips: string[] = [];
  if (r.crystals) {
    chips.push(
      `<span class="prog-reward-chip is-gold num-tabular">${uiIcon(icoCristal, 'inline-ico')}<strong>+${r.crystals.toLocaleString('pt-BR')}</strong>${compact ? '' : ' Cristais'}</span>`
    );
  }
  if (r.essence) {
    chips.push(
      `<span class="prog-reward-chip is-cyan num-tabular">${uiIcon(icoEssencia, 'inline-ico')}<strong>+${r.essence.toLocaleString('pt-BR')}</strong>${compact ? '' : ' Essência'}</span>`
    );
  }
  if (r.relic) {
    const rIcon = RELIC_ICONS[r.relic as RelicId] ?? icoReliquia;
    chips.push(
      `<span class="prog-reward-chip is-relic" title="${relicName(r.relic)}" aria-label="Relíquia ${relicName(r.relic)}">${uiIcon(rIcon, 'inline-ico')}<strong>${compact ? '+1' : relicName(r.relic)}</strong></span>`
    );
  }
  for (const [id, n] of Object.entries(r.items ?? {})) {
    const item = ITEMS().find((i) => i.id === id);
    if (!item) continue;
    const name = n > 1 ? item.name.replace(/^(\S+)/, '$1s') : item.name;
    chips.push(`<span class="prog-reward-chip is-item num-tabular" title="${name}" aria-label="${n} ${name}">${uiIcon(ITEM_IMAGES[item.id], 'inline-ico')}<strong>+${n}${compact ? '' : ` ${name}`}</strong></span>`);
  }
  if (r.chooseRarity) {
    chips.push(
      `<span class="prog-reward-chip is-choice">${uiIcon(icoMarcoJornada, 'inline-ico')}<strong>Escolha 1 criatura ${r.chooseRarity}★</strong></span>`
    );
  }
  return chips.join('');
}

function formatArrivedCreaturesNotice(pulls: PullResult[]): string {
  if (pulls.length === 0) return 'Invocação confirmada na conta.';
  const counts = new Map<string, number>();
  for (const p of pulls) {
    counts.set(p.creature.name, (counts.get(p.creature.name) ?? 0) + 1);
  }
  const entries = Array.from(counts.entries()).map(([name, qty]) => (qty > 1 ? `${name} ×${qty}` : name));
  const summary =
    entries.length <= 3
      ? entries.join(', ')
      : `${entries.slice(0, 3).join(', ')} e mais ${entries.length - 3}`;
  return `Invocação confirmada na conta: ${summary} ${pulls.length === 1 ? 'já está' : 'já estão'} na sua coleção.`;
}

const SLOW_CONFIRM_MS = 10_000;

function getUnclaimedPassLevels(save: SaveState): number[] {
  if (!progressConfig.enabled || passOutdated(save) || passDay() === null) return [];
  const maxLv = passClaimable(save);
  const claimed = save.progress?.claimed ?? [];
  const out: number[] = [];
  for (let lv = 1; lv <= maxLv; lv++) {
    if (!claimed.includes(lv)) out.push(lv);
  }
  return out;
}

function getUnclaimedJourneySteps(save: SaveState): number[] {
  if (!progressConfig.enabled) return [];
  const tot = totalStars(save);
  const claimed = save.progress?.journey ?? [];
  return JOURNEY.filter((step) => tot >= step.stars && !claimed.includes(step.stars)).map((step) => step.stars);
}

function getRecommendedSquadLevel(stage: StageDef): number {
  if (typeof stage.recommendedLevel === 'number') {
    return stage.recommendedLevel;
  }
  if (stage.isTower && stage.towerFloor) {
    return Math.min(30, 4 + Math.floor(stage.towerFloor * 1.6));
  }
  const byStage: Record<number, number> = {
    1: 1,
    10: 2,
    2: 3,
    11: 4,
    3: 5,
    4: 6,
    12: 7,
    5: 8,
    13: 9,
    6: 10,
    7: 11,
    14: 12,
    8: 13,
    15: 14,
    9: 15,
  };
  return byStage[stage.id] ?? 1;
}

function getStageVariants(stage: StageDef): MobVariant[] {
  const found = new Set<MobVariant>();
  for (const wave of stage.waves) {
    for (const entry of wave) {
      if (entry.variant) found.add(entry.variant);
    }
  }
  return Array.from(found);
}

const BG_LOADERS: Record<BgKey, () => Promise<{ default: string }>> = {
  lobby: () => christmasYear() ? import('../assets/ui/fundos/lobby_natal.webp') : import('../assets/ui/fundos/lobby.webp'),
  kitsune_natal: () => import('../assets/ui/natal/kitsune_natal.webp'),
  kitsune_presente: () => import('../assets/ui/presente/kitsune_presente.webp'),
  portal: () => import('../assets/ui/fundos/portal.webp'),
  equipe: () => import('../assets/ui/fundos/equipe.webp'),
  torre: () => import('../assets/ui/historia/torre.webp'),
  planicie_brisa: () => import('../assets/ui/fundos/planicie_brisa.webp'),
  lago_cristal: () => import('../assets/ui/fundos/lago_cristal.webp'),
  altar_dragao_solar: () => import('../assets/ui/fundos/altar_dragao_solar.webp'),
  fase_4: () => import('../assets/ui/fundos/fase_4.webp'),
  fase_5: () => import('../assets/ui/fundos/fase_5.webp'),
  fase_6: () => import('../assets/ui/fundos/fase_6.webp'),
  fase_7: () => import('../assets/ui/fundos/fase_7.webp'),
  fase_8: () => import('../assets/ui/fundos/fase_8.webp'),
  fase_9: () => import('../assets/ui/fundos/fase_9.webp'),
  fase_10: () => import('../assets/ui/fundos/fase_10.webp'),
  fase_11: () => import('../assets/ui/fundos/fase_11.webp'),
  fase_12: () => import('../assets/ui/fundos/fase_12.webp'),
  fase_13: () => import('../assets/ui/fundos/fase_13.webp'),
  fase_14: () => import('../assets/ui/fundos/fase_14.webp'),
  fase_15: () => import('../assets/ui/fundos/fase_15.webp'),
  fase_16: () => import('../assets/ui/fundos/fase_16.webp'),
  fase_17: () => import('../assets/ui/fundos/fase_17.webp'),
  fase_18: () => import('../assets/ui/fundos/fase_18.webp'),
  fase_19: () => import('../assets/ui/fundos/fase_19.webp'),
  fase_20: () => import('../assets/ui/fundos/fase_20.webp'),
  fase_21: () => import('../assets/ui/fundos/fase_21.webp'),
  fase_22: () => import('../assets/ui/fundos/fase_22.webp'),
  fase_23: () => import('../assets/ui/fundos/fase_23.webp'),
  fase_24: () => import('../assets/ui/fundos/fase_24.webp'),
  fase_25: () => import('../assets/ui/fundos/fase_25.webp'),
  fase_26: () => import('../assets/ui/fundos/fase_26.webp'),
  fase_28: () => import('../assets/ui/fundos/fase_28.webp'),
  fase_29: () => import('../assets/ui/fundos/fase_29.webp'),
  fase_31: () => import('../assets/ui/fundos/fase_31.webp'),
  fase_32: () => import('../assets/ui/fundos/fase_32.webp'),
  fase_33: () => import('../assets/ui/fundos/fase_33.webp'),
  fase_34: () => import('../assets/ui/fundos/fase_34.webp'),
  fase_35: () => import('../assets/ui/fundos/fase_35.webp'),
  fase_36: () => import('../assets/ui/fundos/fase_36.webp'),
  fase_37: () => import('../assets/ui/fundos/fase_37.webp'),
  fase_38: () => import('../assets/ui/fundos/fase_38.webp'),
  fase_39: () => import('../assets/ui/fundos/fase_39.webp'),
  fase_40: () => import('../assets/ui/fundos/fase_40.webp'),
  fase_41: () => import('../assets/ui/fundos/fase_41.webp'),
  fase_42: () => import('../assets/ui/fundos/fase_42.webp'),
  fase_43: () => import('../assets/ui/fundos/fase_43.webp'),
  fase_44: () => import('../assets/ui/fundos/fase_44.webp'),
  fase_45: () => import('../assets/ui/fundos/fase_45.webp'),
  fase_46: () => import('../assets/ui/fundos/fase_46.webp'),
  fase_47: () => import('../assets/ui/fundos/fase_47.webp'),
  fase_48: () => import('../assets/ui/fundos/fase_48.webp'),
  fase_49: () => import('../assets/ui/fundos/fase_49.webp'),
  fase_50: () => import('../assets/ui/fundos/fase_50.webp'),
  passe_mare: () => import('../assets/ui/passe/passe_mare.webp'),
  logo: () => import('../assets/ui/logo/prisma_rift.webp'),
};

const bgUrlCache: Partial<Record<BgKey, string>> = {};
const bgInflight: Partial<Record<BgKey, Promise<string | null>>> = {};

function loadBgAsset(key: BgKey): Promise<string | null> {
  const cached = bgUrlCache[key];
  if (cached) return Promise.resolve(cached);
  const existing = bgInflight[key];
  if (existing) return existing;
  const p = BG_LOADERS[key]()
    .then((mod) => {
      bgUrlCache[key] = mod.default;
      delete bgInflight[key];
      return mod.default;
    })
    .catch(() => {
      delete bgInflight[key];
      return null;
    });
  bgInflight[key] = p;
  return p;
}

interface LobbyGoalSuggestion {
  kicker: string;
  label: string;
  progress: string;
  icon: string;
  action: 'stage' | 'tower' | 'portal' | 'team' | 'elo' | 'milestones';
}

function computeNextLobbyGoal(save: SaveState): LobbyGoalSuggestion | null {
  const milestones = computeJourneyMilestones(save).filter((m) => !m.done);
  const sortedMilestones = [...milestones].sort((a, b) => {
    const pa = a.current / Math.max(1, a.target);
    const pb = b.current / Math.max(1, b.target);
    if (pb !== pa) return pb - pa;
    return a.target - b.target;
  });
  const topMilestone = sortedMilestones[0] ?? null;

  const ownedCombat = CREATURE_LIST.filter((c) => c.role !== 'guardiao' && Boolean(save.owned[c.id]));
  let bestElo: { combo: ResonanceComboDef; a: CreatureDef; b: CreatureDef; readyNow: boolean } | null = null;
  for (const combo of RESONANCE_COMBOS) {
    if (isAlbumComboDiscovered(save.discoveredCombos, combo)) continue;
    let firstList: CreatureDef[] = [];
    let secondList: CreatureDef[] = [];
    if (combo.id === 'eter_any') {
      firstList = ownedCombat.filter((c) => c.element === 'eter');
      secondList = ownedCombat.filter((c) => c.element !== 'eter');
    } else {
      firstList = ownedCombat.filter((c) => c.element === combo.first);
      secondList = ownedCombat.filter((c) => c.element === combo.second);
    }
    if (firstList.length === 0 || secondList.length === 0) continue;
    const inSquadFirst = firstList.find((c) => ownedSquad(save).includes(c.id));
    const inSquadSecond = secondList.find((c) => ownedSquad(save).includes(c.id));
    const readyNow = Boolean(inSquadFirst && inSquadSecond);
    const a = inSquadFirst ?? firstList[0];
    const b = inSquadSecond ?? secondList[0];
    if (!bestElo || (readyNow && !bestElo.readyNow)) {
      bestElo = { combo, a, b, readyNow };
      if (readyNow) break;
    }
  }

  const milestoneAction = (id: string): LobbyGoalSuggestion['action'] => {
    if (id.startsWith('tower')) return isTowerUnlocked(save) ? 'tower' : 'stage';
    if (id.startsWith('elo')) return 'elo';
    if (id.startsWith('roster')) return 'portal';
    if (id.startsWith('level') || id.startsWith('relics')) return 'team';
    return 'stage';
  };

  // Calcula progresso real acima do estado inicial (ex.: jogador já começa com 5 criaturas, 2 relíquias e nível 1)
  const effectiveRatio = (m: JourneyMilestone): number => {
    const base = m.id.startsWith('roster') ? 5 : m.id.startsWith('relics') ? 2 : m.id.startsWith('level') ? 1 : 0;
    const span = Math.max(1, m.target - base);
    return Math.max(0, m.current - base) / span;
  };
  const rankedMilestones = [...milestones].sort((a, b) => {
    const pb = effectiveRatio(b);
    const pa = effectiveRatio(a);
    if (pb !== pa) return pb - pa;
    return a.target - b.target;
  });
  const bestProgressed = rankedMilestones[0] ?? topMilestone;

  if (bestProgressed && effectiveRatio(bestProgressed) >= 0.5) {
    return {
      kicker: 'META PRÓXIMA',
      label: bestProgressed.title,
      progress: `${bestProgressed.current}/${bestProgressed.target}`,
      icon: bestProgressed.icon,
      action: milestoneAction(bestProgressed.id),
    };
  }

  if (save.clearedStages.length > 0 && bestElo) {
    return {
      kicker: 'NOVO ELO',
      label: `${bestElo.a.name.split(' ')[0]} → ${bestElo.b.name.split(' ')[0]}`,
      progress: bestElo.readyNow ? 'Na equipe' : 'Álbum',
      icon: ELEMENT_ICONS[bestElo.combo.first],
      action: 'elo',
    };
  }

  if (bestProgressed) {
    return {
      kicker: 'PRÓXIMA META',
      label: bestProgressed.title,
      progress: `${bestProgressed.current}/${bestProgressed.target}`,
      icon: bestProgressed.icon,
      action: milestoneAction(bestProgressed.id),
    };
  }

  if (bestElo) {
    return {
      kicker: 'NOVO ELO',
      label: `${bestElo.a.name.split(' ')[0]} → ${bestElo.b.name.split(' ')[0]}`,
      progress: 'Álbum',
      icon: ELEMENT_ICONS[bestElo.combo.first],
      action: 'elo',
    };
  }

  return null;
}

// Story illustrations & freed boss busts — loaded strictly on demand when a story scene opens.
// `noite_partida` and `coroa_no_farol` reveal key plot turns and are NEVER referenced outside `#story-host`.
type StoryAssetKey = StoryFrame | `busto_${SavedPortrait}`;

const STORY_ASSET_LOADERS: Record<StoryAssetKey, () => Promise<{ default: string }>> = {
  noite_partida: () => import('../assets/ui/historia/noite_partida.webp'),
  primeiros_aliados: () => import('../assets/ui/historia/primeiros_aliados.webp'),
  o_portal_se_abre: () => import('../assets/ui/historia/o_portal_se_abre.webp'),
  gemeas: () => import('../assets/ui/historia/gemeas.webp'),
  torre: () => import('../assets/ui/historia/torre.webp'),
  chegada_a_baia: () => import('../assets/ui/historia/chegada_a_baia.webp'),
  coroa_no_farol: () => import('../assets/ui/historia/coroa_no_farol.webp'),
  busto_golem_moss: () => import('../assets/ui/historia/busto_golem_moss.webp'),
  busto_boss_crystal_archon: () => import('../assets/ui/historia/busto_boss_crystal_archon.webp'),
  chegada_a_estacao: () => import('../assets/ui/historia/chegada_a_estacao.webp'),
  plataforma_submersa: () => import('../assets/ui/historia/plataforma_submersa.webp'),
  chegamos_bem: () => import('../assets/ui/historia/chegamos_bem.webp'),
  a_casa_responde: () => import('../assets/ui/historia/a_casa_responde.webp'),
  jardim_dos_casulos: () => import('../assets/ui/historia/jardim_dos_casulos.webp'),
  galeria_dos_mapas: () => import('../assets/ui/historia/galeria_dos_mapas.webp'),
  praia_dos_guizos: () => import('../assets/ui/historia/praia_dos_guizos.webp'),
  o_verso_da_carta: () => import('../assets/ui/historia/o_verso_da_carta.webp'),
  a_marca_no_papel: () => import('../assets/ui/historia/a_marca_no_papel.webp'),
  guarda_chuva_amarelo: () => import('../assets/ui/historia/guarda_chuva_amarelo.webp'),
  busto_boss_nani: () => import('../assets/ui/historia/busto_boss_nani.webp'),
  as_nervuras: () => import('../assets/ui/historia/as_nervuras.webp'),
  o_ultimo_broto: () => import('../assets/ui/historia/o_ultimo_broto.webp'),
  agora_cabe_a_sua: () => import('../assets/ui/historia/agora_cabe_a_sua.webp'),
  segure_o_ceu: () => import('../assets/ui/historia/segure_o_ceu.webp'),
  o_sopro_dos_irmaos: () => import('../assets/ui/historia/o_sopro_dos_irmaos.webp'),
  o_descanso_de_drakon: () => import('../assets/ui/historia/o_descanso_de_drakon.webp'),
  busto_bellow_box: () => import('../assets/ui/historia/busto_bellow_box.webp'),
  busto_glass_duck: () => import('../assets/ui/historia/busto_glass_duck.webp'),
  busto_bubble_toad: () => import('../assets/ui/historia/busto_bubble_toad.webp'),
  busto_boss_bras: () => import('../assets/ui/historia/busto_boss_bras.webp'),
  a_reverencia: () => import('../assets/ui/historia/a_reverencia.webp'),
  ensaio_da_volta: () => import('../assets/ui/historia/ensaio_da_volta.webp'),
  as_duas_sombras: () => import('../assets/ui/historia/as_duas_sombras.webp'),
  busto_boss_balta: () => import('../assets/ui/historia/busto_boss_balta.webp'),
  busto_drum_nut: () => import('../assets/ui/historia/busto_drum_nut.webp'),
  busto_boss_cora: () => import('../assets/ui/historia/busto_boss_cora.webp'),
  busto_menina: () => import('../assets/ui/historia/busto_menina.webp'),
  busto_ratinho: () => import('../assets/ui/historia/busto_ratinho.webp'),
  busto_rolo_ink: () => import('../assets/ui/historia/busto_rolo_ink.webp'),
  busto_pecker_knock: () => import('../assets/ui/historia/busto_pecker_knock.webp'),
  busto_boss_bruma: () => import('../assets/ui/historia/busto_boss_bruma.webp'),
  busto_boss_elia: () => import('../assets/ui/historia/busto_boss_elia.webp'),
  busto_boss_nauria: () => import('../assets/ui/historia/busto_boss_nauria.webp'),
  busto_boss_solar_dragon: () => import('../assets/ui/historia/busto_boss_solar_dragon.webp'),
};

const storyAssetCache: Partial<Record<StoryAssetKey, string>> = {};
const storyAssetInflight: Partial<Record<StoryAssetKey, Promise<string | null>>> = {};

function loadStoryAsset(key: StoryAssetKey): Promise<string | null> {
  const cached = storyAssetCache[key];
  if (cached) return Promise.resolve(cached);
  const existing = storyAssetInflight[key];
  if (existing) return existing;
  const p = STORY_ASSET_LOADERS[key]()
    .then((mod) => {
      storyAssetCache[key] = mod.default;
      delete storyAssetInflight[key];
      return mod.default;
    })
    .catch(() => {
      delete storyAssetInflight[key];
      return null;
    });
  storyAssetInflight[key] = p;
  return p;
}

const TITLE_SESSION_KEY = 'prisma_rift_title_seen';
const GUEST_SAVE_STORAGE_KEY = 'prisma-rift:guest-save';
let titleSeenMemory = false;

function loadGuestSave(): SaveState {
  try {
    const raw = window.localStorage.getItem(GUEST_SAVE_STORAGE_KEY);
    if (!raw) return createDefaultSave();
    return sanitizeSaveData(JSON.parse(raw));
  } catch {
    return createDefaultSave();
  }
}

function persistGuestSave(save: SaveState): void {
  try {
    let stored: unknown = null;
    try {
      stored = JSON.parse(window.localStorage.getItem(GUEST_SAVE_STORAGE_KEY) ?? 'null');
    } catch {
      // Cópia ilegível: grava por cima
    }
    window.localStorage.setItem(GUEST_SAVE_STORAGE_KEY, JSON.stringify(keepUnknownSaveData(stored, sanitizeSaveData(save))));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function clearGuestSave(): void {
  try {
    window.localStorage.removeItem(GUEST_SAVE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function hasSeenTitle(): boolean {
  if (titleSeenMemory) return true;
  try {
    return window.sessionStorage.getItem(TITLE_SESSION_KEY) === '1';
  } catch {
    return titleSeenMemory;
  }
}

function markTitleSeen(): void {
  titleSeenMemory = true;
  try {
    window.sessionStorage.setItem(TITLE_SESSION_KEY, '1');
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

function prefersReducedMotion(): boolean {
  return reducedMotion();
}

function syncReducedMotionAttr(): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.reducedMotion = reducedMotion() ? 'true' : 'false';
  }
}

function uiIcon(src: string, cls = 'ui-ico', alt = ''): string {
  const hidden = alt ? '' : ' aria-hidden="true"';
  return `<img class="${cls}" src="${src}" alt="${alt}"${hidden} decoding="async" />`;
}

function renderFramedImage(
  src: string,
  alt: string,
  frameSrc: string,
  extraClass = '',
  attrs = ''
): string {
  return `
    <div class="framed-portrait ${extraClass}" ${attrs}>
      <img class="framed-portrait-img" src="${src}" alt="${alt}" decoding="async" onerror="this.closest('.story-portrait-wrap')?.remove()" />
      <img class="framed-portrait-rim" src="${frameSrc}" alt="" aria-hidden="true" decoding="async" />
    </div>
  `;
}

function renderFramedPortrait(
  id: CreatureVisualId,
  extraClass = '',
  attrs = '',
  soon = false
): string {
  const def = CREATURES[id];
  const frameSrc = RARITY_FRAMES[def.rarity];
  return renderFramedImage(soon ? getCreaturePortraitSoon(id) : getCreaturePortrait3D(id), def.name, frameSrc, extraClass, attrs);
}

const SVG_SETTINGS = `<svg class="svg-ico settings-gear-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>`;

// Inline crisp SVGs for small utility symbols that don't have dedicated WebP icons
const SVG_GOOGLE_G = `<svg class="svg-ico google-g" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.7 2.87c2.16-1.99 3.72-4.92 3.72-8.69z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.7-2.87c-.98.66-2.23 1.06-3.58 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/></svg>`;
const SVG_USER = `<svg class="svg-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12Zm0 2c-4.1 0-7.5 2.1-7.5 4.7V20h15v-1.3c0-2.6-3.4-4.7-7.5-4.7Z"/></svg>`;
const SVG_CLOUD = `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 19h11a4 4 0 0 0 .9-7.9A5.5 5.5 0 0 0 7.7 9.4 4 4 0 0 0 6.5 19Z"/><path d="M12 12v5"/><path d="m9.5 14.5 2.5-2.5 2.5 2.5"/></svg>`;
const SVG_SEARCH = `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;
const SVG_GESTURE_DRAG = `<svg class="gesture-svg" viewBox="0 0 36 32" fill="none" aria-hidden="true"><path d="M4 9h28M7 6l-3 3 3 3M29 6l3 3-3 3" stroke="#FFD15A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 14v-2.5a2 2 0 1 1 4 0V16h1.5a2 2 0 0 1 2 2v1h1a2 2 0 0 1 2 2v2.5c0 3.6-2.5 6.5-6.5 6.5h-2.5c-2.5 0-4.6-1.4-5.7-3.6l-2.3-4.6a1.8 1.8 0 0 1 2.9-2L16 21v-7Z" fill="#FFF3D8" stroke="#0B1031" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
const SVG_GESTURE_TAP = `<svg class="gesture-svg" viewBox="0 0 36 32" fill="none" aria-hidden="true"><circle cx="16" cy="12" r="8" stroke="#FFD15A" stroke-width="2" opacity="0.65"/><circle cx="16" cy="12" r="4.5" stroke="#FFD15A" stroke-width="2.2"/><path d="M15.5 12.5a1.8 1.8 0 0 1 3.6 0v5h1.5a1.8 1.8 0 0 1 1.8 1.8v1h.8a1.8 1.8 0 0 1 1.8 1.8v2.2c0 3.2-2.2 5.7-5.8 5.7H17c-2.2 0-4-1.2-5-3.2l-2-4a1.6 1.6 0 0 1 2.6-1.8l2.9 1.6v-10.1Z" fill="#FFF3D8" stroke="#0B1031" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
const SVG_GESTURE_LINK = `<svg class="gesture-svg" viewBox="0 0 36 32" fill="none" aria-hidden="true"><rect x="6" y="13" width="13" height="7" rx="3.5" transform="rotate(-38 6 13)" stroke="#FFD15A" stroke-width="3"/><rect x="16" y="19" width="13" height="7" rx="3.5" transform="rotate(-38 16 19)" stroke="#FFD15A" stroke-width="3"/></svg>`;
const SVG_SPIN = `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 4v5h-5"/></svg>`;
const SVG_POSE = `<svg class="svg-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5.5" r="2.5"/><path d="M8.5 10.5c0-1.1.9-2 2-2h3c1.1 0 2 .9 2 2l2.2 3.2-1.7 1.2-1.5-2.1V20h-2v-4.5h-1V20h-2v-7.2L8 14.9l-1.7-1.2 2.2-3.2Z"/></svg>`;
const SVG_PAUSE = `<svg class="svg-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.5" height="14" rx="1.2"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.2"/></svg>`;
const SVG_PLAY = `<svg class="svg-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5.2v13.6a1 1 0 0 0 1.5.85l11-6.8a1 1 0 0 0 0-1.7l-11-6.8A1 1 0 0 0 7 5.2Z"/></svg>`;
const SVG_ROTATE_PHONE = `<svg class="landscape-ico" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="20" y="10" width="24" height="44" rx="5" stroke="#FFD15A"/><circle cx="32" cy="46" r="2" fill="#FFD15A" stroke="none"/><path d="M12 28a20 20 0 0 1 8-14" stroke="#11DBFF"/><path d="M14 14h6v6" stroke="#11DBFF"/><path d="M52 36a20 20 0 0 1-8 14" stroke="#11DBFF"/><path d="M50 50h-6v-6" stroke="#11DBFF"/></svg>`;
const SVG_OFFLINE = `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 2l20 20"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M5 12.5a10 10 0 0 1 5.2-2.7"/><path d="M16.7 10.6A10 10 0 0 1 19 12.5"/><path d="M2 8.8A15 15 0 0 1 6.7 6"/><path d="M12.3 5A15 15 0 0 1 22 8.8"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/></svg>`;

function isMobileLandscape(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth > window.innerHeight && window.innerHeight <= 540;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
  grad.addColorStop(0, 'rgba(11, 16, 49, 0.52)');
  grad.addColorStop(0.55, 'rgba(11, 16, 49, 0.24)');
  grad.addColorStop(1, 'rgba(11, 16, 49, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function disposeThreeScene(scene: THREE.Scene, renderer: THREE.WebGLRenderer): void {
  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if ('map' in m && m.map instanceof THREE.Texture) {
          // Only dispose textures created for shadows/custom overlays
          if (m.userData?.disposeMap) m.map.dispose();
        }
        m.dispose();
      }
    }
  });
  renderer.dispose();
}

function createNebulaRiftTexture(colorHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 128, 8, 64, 128, 118);
  grad.addColorStop(0, colorHex);
  grad.addColorStop(0.34, '#1a1b54');
  grad.addColorStop(0.74, '#0b1031');
  grad.addColorStop(1, '#050819');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  ctx.save();
  ctx.globalAlpha = 0.55;
  const swirl = ctx.createLinearGradient(16, 20, 112, 236);
  swirl.addColorStop(0, 'rgba(17,219,255,0)');
  swirl.addColorStop(0.5, colorHex);
  swirl.addColorStop(1, 'rgba(255,209,90,0)');
  ctx.fillStyle = swirl;
  ctx.beginPath();
  ctx.ellipse(64, 128, 26, 92, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#fff3d8';
  for (let i = 0; i < 24; i++) {
    const sx = ((i * 37 + 19) % 108) + 10;
    const sy = ((i * 53 + 29) % 220) + 18;
    const r = i % 3 === 0 ? 2.1 : 1.2;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createFullMoonTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(84, 78, 12, 96, 96, 86);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.68, '#dbeafe');
  g.addColorStop(0.92, '#93c5fd');
  g.addColorStop(1, 'rgba(147,197,253,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(96, 96, 86, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(148, 179, 224, 0.35)';
  const craters: [number, number, number][] = [
    [66, 72, 16],
    [122, 64, 12],
    [108, 122, 18],
    [64, 118, 10],
    [134, 100, 9],
  ];
  for (const [cx, cy, cr] of craters) {
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

interface SummonRitualController {
  setTearProgress: (p: number) => void;
  triggerTear: () => void;
  showCreature: (pull: PullResult, fastMode: boolean, onSubPhase: (sub: ShowcaseSubPhase) => void) => void;
  jumpToPose: () => void;
  dispose: () => void;
}

function createSummonExperience3D(
  canvas: HTMLCanvasElement,
  leadPull: PullResult,
  callbacks: {
    onTearProgress?: (progress: number) => void;
    onTearComplete: () => void;
    onContextGone?: () => void;
    onContextBack?: () => void;
  }
): SummonRitualController | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const reduced = prefersReducedMotion();
  const isReducedNow = () => reduced || prefersReducedMotion();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 390 / 560, 0.1, 50);

  let mode: 'tear' | 'showcase' = 'tear';
  let stageAspect = 390 / 560;
  let stageWidthPx = 390;
  let disposed = false;

  // Pose framing metrics computed from actual creature bounding box (eye line ~40% height, >=16px side margin)
  let activePoseScale = 1.18;
  let activePoseY = 0.02;
  let activeBoxRawWidth = 1.6;
  let activeBoxRawHeight = 1.8;
  let activeBoxRawMinY = 0;

  const getShowcaseZ = () => {
    const tearZ = Math.max(6.45, Math.min(8.35, 4.9 / Math.max(0.54, stageAspect)));
    return Math.max(5.35, Math.min(6.75, tearZ * 0.81));
  };

  const applyShowcasePoseFraming = () => {
    const showcaseZ = getShowcaseZ();
    const poseZ = 0.42;
    const dist = Math.max(2.5, showcaseZ - poseZ);
    const visH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    const visW = visH * stageAspect;
    const sideMarginFrac = Math.max(0.72, (stageWidthPx - 32) / Math.max(240, stageWidthPx));
    const usableW = visW * sideMarginFrac;

    // Criaturas pequenas 10 a 12% maiores, sem cortar asas nem caudas (margem lateral >= 16 px)
    const isSmall = activeBoxRawHeight < 1.88;
    const desiredScale = isSmall ? 1.18 * 1.11 : 1.18;
    const maxScaleByWidth = usableW / Math.max(0.35, activeBoxRawWidth);
    const maxScaleByHeight = (visH * 0.52) / Math.max(0.5, activeBoxRawHeight);
    activePoseScale = Math.max(0.88, Math.min(desiredScale, maxScaleByWidth, maxScaleByHeight));

    // `.summon-canvas-wrap` fica acima do cartão de revelação (~65% superiores da tela),
    // então o centro do canvas já coincide com ~39-40% da altura da tela (NDC y ≈ -0.02).
    const camCenterY = 0.94 + (1.0 - 0.94) * (poseZ / showcaseZ);
    const targetEyeWorldY = camCenterY - 0.02 * (visH * 0.5);
    const localEyeY = (activeBoxRawMinY + activeBoxRawHeight * 0.72) * activePoseScale;
    const minFeetWorldY = camCenterY - 0.44 * (visH * 0.5);
    const rawPoseY = targetEyeWorldY - localEyeY;
    const clampedByFeet = Math.max(rawPoseY, minFeetWorldY - activeBoxRawMinY * activePoseScale);
    activePoseY = Math.max(-0.58, Math.min(0.32, clampedByFeet));

    if (activeRig) {
      activeRig.root.scale.setScalar(activePoseScale);
      if (activeSubPhase === 'pose') {
        activeRig.root.position.y = activePoseY;
      }
    }
  };

  const updateSummonCamera = () => {
    const tearZ = Math.max(6.45, Math.min(8.35, 4.9 / Math.max(0.54, stageAspect)));
    if (mode === 'showcase') {
      const showcaseZ = getShowcaseZ();
      camera.position.set(0, 1.0, showcaseZ);
      camera.lookAt(0, 0.94, 0);
      applyShowcasePoseFraming();
    } else {
      camera.position.set(0, 0.92, tearZ);
      camera.lookAt(0, 0.76, 0);
    }
  };

  const syncStageSize = () => {
    if (disposed) return;
    const host = canvas.parentElement;
    const rect = host?.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect?.width || 390));
    const h = Math.max(240, Math.round(rect?.height || 520));
    stageWidthPx = w;
    renderer.setSize(w, h, false);
    stageAspect = w / h;
    camera.aspect = stageAspect;
    camera.updateProjectionMatrix();
    updateSummonCamera();
  };

  syncStageSize();
  const resizeObserver =
    typeof ResizeObserver !== 'undefined' && canvas.parentElement
      ? new ResizeObserver(() => syncStageSize())
      : null;
  if (resizeObserver && canvas.parentElement) resizeObserver.observe(canvas.parentElement);
  window.addEventListener('resize', syncStageSize);

  const rarityScale = (r: 3 | 4 | 5) => (r === 5 ? 1.0 : r === 4 ? 0.88 : 0.75);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x181d46, 1.35);
  scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.85);
  keyLight.position.set(3, 5.5, 5);
  scene.add(keyLight);
  const elemLight = new THREE.PointLight(0x11dbff, 4.5, 16);
  elemLight.position.set(0, 1.1, 2.6);
  scene.add(elemLight);
  const backRim = new THREE.PointLight(0xffd15a, 3.2, 14);
  backRim.position.set(-2.2, 2.2, -2.5);
  scene.add(backRim);

  // ---- ACT 1: HEARTBEAT CRYSTAL & SEGMENTED GOLD RING ----
  const leadEl = ELEMENT_META[leadPull.creature.element];
  const leadRarity = leadPull.creature.rarity;
  const leadRiftScale = rarityScale(leadRarity);
  const leadElemColor = new THREE.Color(leadEl.color);
  const rarityGlowColor = new THREE.Color(leadRarity === 5 ? '#ffd15a' : leadRarity === 4 ? '#11dbff' : leadEl.color);

  const tearGroup = new THREE.Group();
  tearGroup.position.set(0, 0.95, 0);
  scene.add(tearGroup);

  const goldRingMat = new THREE.MeshStandardMaterial({
    color: 0xffd15a,
    emissive: 0xd97706,
    emissiveIntensity: 0.28,
    roughness: 0.24,
    metalness: 0.78,
  });
  const cyanCrystalMat = new THREE.MeshStandardMaterial({
    color: 0x11dbff,
    emissive: 0x0076d9,
    emissiveIntensity: 0.55,
    roughness: 0.12,
    metalness: 0.32,
  });
  const gemAccentMat = new THREE.MeshStandardMaterial({
    color: 0x11dbff,
    emissive: 0x11dbff,
    emissiveIntensity: 0.65,
    roughness: 0.12,
    metalness: 0.25,
  });

  const ringPivot = new THREE.Group();
  ringPivot.rotation.set(1.06, -0.26, 0.18);
  const segArcs: [number, number, number][] = [
    [1.44, 0.075, 0.15],
    [1.44, 0.075, Math.PI + 0.15],
    [1.16, 0.05, 1.35],
    [1.16, 0.05, Math.PI + 1.35],
  ];
  for (const [radius, tube, rotZ] of segArcs) {
    const seg = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 28, Math.PI * 0.68), goldRingMat);
    seg.rotation.z = rotZ;
    ringPivot.add(seg);
  }
  const nodeGeo = new THREE.OctahedronGeometry(0.14, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.45;
    const node = new THREE.Mesh(nodeGeo, gemAccentMat);
    node.position.set(Math.cos(a) * 1.44, Math.sin(a) * 1.44, 0);
    ringPivot.add(node);
  }
  tearGroup.add(ringPivot);

  const pulseRingMat1 = new THREE.MeshBasicMaterial({ color: 0x11dbff, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  const pulseRing1 = new THREE.Mesh(new THREE.RingGeometry(0.85, 0.92, 36), pulseRingMat1);
  const pulseRingMat2 = new THREE.MeshBasicMaterial({ color: 0xffd15a, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
  const pulseRing2 = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.16, 36), pulseRingMat2);
  tearGroup.add(pulseRing1, pulseRing2);

  const crystalHolder = new THREE.Group();
  const halfGeo = new THREE.OctahedronGeometry(0.98, 0);
  halfGeo.scale(0.46, 1.42, 0.68);
  const leftCrystal = new THREE.Mesh(halfGeo, cyanCrystalMat);
  leftCrystal.position.x = -0.17;
  const rightCrystal = new THREE.Mesh(halfGeo, cyanCrystalMat);
  rightCrystal.position.x = 0.17;
  const innerCoreMat = new THREE.MeshBasicMaterial({ color: 0xe0faff, transparent: true, opacity: 0.85 });
  const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), innerCoreMat);
  innerCore.scale.set(0.45, 1.25, 0.45);
  crystalHolder.add(leftCrystal, rightCrystal, innerCore);
  tearGroup.add(crystalHolder);

  const riftShape = new THREE.Shape();
  riftShape.moveTo(0, 1.95);
  riftShape.lineTo(0.46, 1.05);
  riftShape.lineTo(0.78, 0.2);
  riftShape.lineTo(0.62, -0.78);
  riftShape.lineTo(0, -1.9);
  riftShape.lineTo(-0.58, -0.82);
  riftShape.lineTo(-0.76, 0.14);
  riftShape.lineTo(-0.44, 1.02);
  riftShape.closePath();

  const riftNebulaTex = createNebulaRiftTexture(leadEl.color);
  const riftInteriorMat = new THREE.MeshBasicMaterial({
    map: riftNebulaTex,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  riftInteriorMat.userData.disposeMap = true;
  const riftInterior = new THREE.Mesh(new THREE.ShapeGeometry(riftShape), riftInteriorMat);
  riftInterior.scale.set(0.02, 0.85, 1);
  riftInterior.position.z = -0.15;

  const riftGlowMat = new THREE.MeshBasicMaterial({
    color: leadElemColor,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const riftGlow = new THREE.Mesh(new THREE.ShapeGeometry(riftShape), riftGlowMat);
  riftGlow.scale.set(0.05, 0.96, 1);
  riftGlow.position.z = -0.22;
  tearGroup.add(riftGlow, riftInterior);

  const shardCount = leadRarity === 5 ? 28 : leadRarity === 4 ? 20 : 14;
  const shardGeo = new THREE.OctahedronGeometry(0.13, 0);
  const shardMat = new THREE.MeshStandardMaterial({
    color: rarityGlowColor,
    emissive: leadElemColor,
    emissiveIntensity: 0.75,
    roughness: 0.15,
  });
  const shards: { mesh: THREE.Mesh; vel: THREE.Vector3; spin: THREE.Vector3 }[] = [];
  for (let i = 0; i < shardCount; i++) {
    const m = new THREE.Mesh(shardGeo, shardMat);
    m.visible = false;
    tearGroup.add(m);
    const angle = (i / shardCount) * Math.PI * 2 + (i % 3) * 0.25;
    const speed = 2.4 + (i % 5) * 0.72;
    shards.push({
      mesh: m,
      vel: new THREE.Vector3(Math.cos(angle) * speed, Math.sin(angle) * speed * 1.1, ((i % 3) - 1) * 1.1),
      spin: new THREE.Vector3(4 + (i % 4), 5 + (i % 3), 3 + (i % 5)),
    });
  }

  // ---- ACT 2: SHOWCASE GROUP ----
  const showcaseGroup = new THREE.Group();
  showcaseGroup.visible = false;
  scene.add(showcaseGroup);

  const stageRiftMat = new THREE.MeshBasicMaterial({
    map: riftNebulaTex,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
  });
  const stageRiftMesh = new THREE.Mesh(new THREE.ShapeGeometry(riftShape), stageRiftMat);
  stageRiftMesh.position.set(0, 1.05, -1.1);
  stageRiftMesh.scale.set(1.38, 0.95, 1);
  const stageRiftHaloMat = new THREE.MeshBasicMaterial({
    color: 0xffd15a,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const stageRiftHalo = new THREE.Mesh(new THREE.ShapeGeometry(riftShape), stageRiftHaloMat);
  stageRiftHalo.position.set(0, 1.05, -1.16);
  stageRiftHalo.scale.set(1.56, 1.04, 1);
  showcaseGroup.add(stageRiftHalo, stageRiftMesh);

  const floorShadowTex = createContactShadowTexture();
  const floorShadowMat = new THREE.MeshBasicMaterial({ map: floorShadowTex, transparent: true, depthWrite: false });
  floorShadowMat.userData.disposeMap = true;
  const floorShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.5), floorShadowMat);
  floorShadow.rotation.x = -Math.PI / 2;
  floorShadow.position.y = 0.01;
  const floorRingMat = new THREE.MeshBasicMaterial({
    color: 0xffd15a,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
  });
  const floorRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.08, 40), floorRingMat);
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.02;
  showcaseGroup.add(floorShadow, floorRing);

  const climateHolder = new THREE.Group();
  const creatureHolder = new THREE.Group();
  showcaseGroup.add(climateHolder, creatureHolder);

  let rafId = 0;
  let lastMs = performance.now();
  let elapsed = 0;

  let tearProgress = 0;
  let tearCompleted = false;
  let tearBurstTime = 0;

  let dragging = false;
  let downX = 0;
  let downY = 0;

  const commitTear = () => {
    if (tearCompleted || disposed) return;
    tearCompleted = true;
    tearProgress = 1;
    callbacks.onTearProgress?.(1);

    if (leadRarity === 5) {
      sound.playPortalSummon();
      sound.playRiftTear(5);
      safeVibrate([30, 35, 45, 35, 90]);
    } else if (leadRarity === 4) {
      sound.playRiftTear(4);
      safeVibrate([25, 35, 55]);
    } else {
      sound.playRiftTear(3);
      safeVibrate(30);
    }

    for (const sh of shards) {
      sh.mesh.visible = !isReducedNow();
      sh.mesh.position.set((Math.random() - 0.5) * 0.25, (Math.random() - 0.5) * 0.35, 0);
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (mode !== 'tear' || tearCompleted || !e.isPrimary) return;
    dragging = true;
    downX = e.clientX;
    downY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!dragging || mode !== 'tear' || tearCompleted || !e.isPrimary) return;
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    const next = Math.min(1, dist / 115);
    if (next > tearProgress) {
      tearProgress = next;
      callbacks.onTearProgress?.(tearProgress);
    }
    if (tearProgress >= 0.85) {
      commitTear();
    }
  };
  const onPointerUp = (e: PointerEvent) => {
    if (!dragging || !e.isPrimary) return;
    dragging = false;
    if (mode === 'tear' && !tearCompleted) {
      commitTear();
    }
  };
  const onPointerCancel = () => {
    dragging = false;
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerCancel);

  let activeRig: AnimatedRig | null = null;
  let originalMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  let silhouetteMat: THREE.MeshBasicMaterial | null = null;
  let activePull: PullResult | null = null;
  let showcaseTime = 0;
  let silhouetteDur = 0.82;
  let emergeDur = 0.62;
  let activeSubPhase: ShowcaseSubPhase = 'silhouette';
  let activeSubCb: ((sub: ShowcaseSubPhase) => void) | null = null;
  let attackAnim = 0;
  let climateAnim: ((dt: number, total: number, emerged: number, silProg: number, quiet: boolean) => void) | null = null;
  let activeRiftScale = 1.0;

  const clearHolder = (group: THREE.Group) => {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of mats) {
            if ('map' in m && m.map instanceof THREE.Texture && m.userData?.disposeMap) {
              m.map.dispose();
            }
            m.dispose();
          }
        }
      });
    }
  };

  const buildClimate = (pull: PullResult, rig: AnimatedRig) => {
    clearHolder(climateHolder);
    climateAnim = null;
    const cid = pull.creature.id;
    const scene = SUMMON_SCENES[cid];
    if (scene) {
      climateAnim = scene(climateHolder, rig);
      return;
    }
    const elColor = new THREE.Color(ELEMENT_META[pull.creature.element].color);

    if (cid === 'ignis_rex') {
      const emberGeo = new THREE.OctahedronGeometry(0.072, 0);
      const embers: { m: THREE.Mesh; a: number; r: number; y: number; spd: number }[] = [];
      for (let i = 0; i < 30; i++) {
        const isAsh = i % 3 === 0;
        const m = new THREE.Mesh(
          emberGeo,
          new THREE.MeshBasicMaterial({ color: isAsh ? 0x3b1812 : i % 2 === 0 ? 0xffd15a : 0xff5a1f })
        );
        const a = (i / 30) * Math.PI * 2;
        const r = 0.64 + (i % 5) * 0.19;
        const y = (i / 30) * 2.8 - 0.1;
        m.position.set(Math.cos(a) * r, y, Math.sin(a) * r - 0.35);
        climateHolder.add(m);
        embers.push({ m, a, r, y, spd: 0.72 + (i % 4) * 0.25 });
      }
      const flameRing = new THREE.Mesh(
        new THREE.RingGeometry(0.96, 1.22, 32),
        new THREE.MeshBasicMaterial({ color: 0xff6b2b, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
      );
      flameRing.rotation.x = -Math.PI / 2;
      flameRing.position.y = 0.04;
      climateHolder.add(flameRing);

      climateAnim = (dt, total, emerged, _silProg, quiet) => {
        flameRing.scale.setScalar(0.84 + emerged * 0.26);
        if (quiet) return;
        flameRing.rotation.z = total * 1.4;
        for (const e of embers) {
          e.y += dt * e.spd * (0.6 + emerged);
          e.a += dt * 1.1;
          if (e.y > 2.85) e.y = -0.15;
          e.m.position.set(Math.cos(e.a) * e.r, e.y, Math.sin(e.a) * e.r - 0.3);
          e.m.rotation.y = total * 3;
        }
      };
      return;
    }

    if (cid === 'tsukimi') {
      const moonTex = createFullMoonTexture();
      const moonMat = new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, opacity: 0.95 });
      moonMat.userData.disposeMap = true;
      const moon = new THREE.Mesh(new THREE.CircleGeometry(1.36, 36), moonMat);
      moon.position.set(0, 1.52, -1.45);
      climateHolder.add(moon);

      const ripples: { m: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }[] = [];
      for (let i = 0; i < 3; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.55 - i * 0.14, side: THREE.DoubleSide });
        const m = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.48, 36), mat);
        m.rotation.x = -Math.PI / 2;
        m.position.y = 0.03;
        m.scale.setScalar(0.9 + i * 0.65);
        climateHolder.add(m);
        ripples.push({ m, mat, phase: i * 0.33 });
      }

      const petalGeo = new THREE.PlaneGeometry(0.13, 0.085);
      const petals: { m: THREE.Mesh; x: number; y: number; spd: number; sway: number }[] = [];
      for (let i = 0; i < 16; i++) {
        const m = new THREE.Mesh(
          petalGeo,
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf9a8d4 : 0xbae6fd, side: THREE.DoubleSide })
        );
        const x = ((i % 8) - 3.5) * 0.42;
        const y = 0.35 + (i / 16) * 2.5;
        m.position.set(x, y, -0.5 + (i % 3) * 0.35);
        climateHolder.add(m);
        petals.push({ m, x, y, spd: 0.35 + (i % 4) * 0.12, sway: i * 0.7 });
      }

      climateAnim = (dt, total, emerged, _silProg, quiet) => {
        moon.scale.setScalar(0.86 + emerged * 0.16);
        if (quiet) {
          for (let i = 0; i < ripples.length; i++) {
            ripples[i].m.scale.setScalar(0.95 + i * 0.62);
            ripples[i].mat.opacity = (0.5 - i * 0.13) * Math.max(0.3, emerged);
          }
          return;
        }
        for (const r of ripples) {
          const p = (total * 0.55 + r.phase) % 1;
          r.m.scale.setScalar(0.6 + p * 2.2);
          r.mat.opacity = (1 - p) * 0.65 * Math.max(0.25, emerged);
        }
        for (const pt of petals) {
          pt.y -= dt * pt.spd;
          if (pt.y < 0.05) pt.y = 2.75;
          pt.m.position.x = pt.x + Math.sin(total * 1.6 + pt.sway) * 0.18;
          pt.m.position.y = pt.y;
          pt.m.rotation.z = total * 1.4 + pt.sway;
        }
      };
      return;
    }

    if (cid === 'raijin_kiba') {
      const boltMat = new THREE.MeshBasicMaterial({ color: 0xffe680, transparent: true, opacity: 0.88, side: THREE.DoubleSide });
      for (const side of [-1, 1]) {
        const boltShape = new THREE.Shape();
        boltShape.moveTo(0, 1.4);
        boltShape.lineTo(side * 0.22, 0.65);
        boltShape.lineTo(side * 0.04, 0.6);
        boltShape.lineTo(side * 0.32, -0.32);
        boltShape.lineTo(side * 0.1, -0.28);
        boltShape.lineTo(side * 0.24, -1.0);
        boltShape.lineTo(side * 0.02, -0.18);
        boltShape.lineTo(side * 0.14, -0.16);
        boltShape.lineTo(-side * 0.07, 0.7);
        boltShape.lineTo(side * 0.07, 0.72);
        boltShape.closePath();
        const b = new THREE.Mesh(new THREE.ShapeGeometry(boltShape), boltMat);
        b.position.set(side * 1.12, 1.24, -0.95);
        climateHolder.add(b);
      }

      // Attach 6 sequential drum glows directly to Raijin's rig halo behind his body (depthTest: true, no floating ring!)
      // Drums 1..5 ignite in sequence during silhouette; 6th drum (lower-right) ignites on reveal!
      const drumNodes: { disc: THREE.Mesh; mat: THREE.MeshBasicMaterial; threshold: number }[] = [];
      const drumAnglesDeg = [208, 174, 138, 42, 6, -24];
      const drumGeo = new THREE.RingGeometry(0.13, 0.21, 22);
      const drumHolder = new THREE.Group();
      drumHolder.position.set(0, 1.24, -0.36);
      for (let i = 0; i < drumAnglesDeg.length; i++) {
        const rad = (drumAnglesDeg[i] * Math.PI) / 180;
        const isSixth = i === 5;
        const mat = new THREE.MeshBasicMaterial({
          color: isSixth ? 0xffe680 : 0xffd15a,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
        });
        const disc = new THREE.Mesh(drumGeo, mat);
        disc.position.set(Math.cos(rad) * 0.56, Math.sin(rad) * 0.5, 0);
        drumHolder.add(disc);
        drumNodes.push({ disc, mat, threshold: isSixth ? 0.94 : 0.1 + i * 0.165 });
      }
      rig.root.add(drumHolder);

      const sparkGeo = new THREE.OctahedronGeometry(0.075, 0);
      const sparks: { m: THREE.Mesh; a: number; r: number; y: number }[] = [];
      for (let i = 0; i < 18; i++) {
        const m = new THREE.Mesh(sparkGeo, new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffd15a : 0x38bdf8 }));
        const a = (i / 18) * Math.PI * 2;
        const r = 0.78 + (i % 4) * 0.2;
        const y = 0.22 + (i % 5) * 0.34;
        m.position.set(Math.cos(a) * r, y, Math.sin(a) * r - 0.25);
        climateHolder.add(m);
        sparks.push({ m, a, r, y });
      }

      climateAnim = (_dt, total, emerged, silProg, quiet) => {
        const flicker = quiet ? 0.82 : Math.sin(total * 24) > -0.2 ? 0.94 : 0.28;
        boltMat.opacity = flicker * Math.max(0.32, emerged);
        for (let i = 0; i < drumNodes.length; i++) {
          const dn = drumNodes[i];
          const isSixth = i === 5;
          if (quiet) {
            const lit = isSixth ? emerged > 0.2 : true;
            dn.mat.opacity = lit ? (isSixth ? 0.78 : 0.48) : 0;
            dn.disc.scale.setScalar(isSixth ? 1.12 : 0.96);
          } else if (emerged > 0.01) {
            const pulse = 1 + Math.sin(total * 6 + i * 0.8) * 0.08;
            dn.mat.opacity = isSixth ? 0.85 : 0.42;
            dn.disc.scale.setScalar((isSixth ? 1.15 : 0.95) * pulse);
          } else {
            const p = Math.max(0, Math.min(1, (silProg - dn.threshold) / 0.14));
            dn.mat.opacity = p * (isSixth ? 0.95 : 0.85);
            dn.disc.scale.setScalar(0.75 + p * (isSixth ? 0.48 : 0.28));
          }
        }
        if (quiet) return;
        for (const s of sparks) {
          s.m.position.y = s.y + Math.sin(total * 5 + s.a) * 0.16;
          s.m.rotation.z = total * 4;
        }
      };
      return;
    }

    if (cid === 'sylphina') {
      const cloudMat = new THREE.MeshToonMaterial({ color: 0xe6fff7 });
      const leftCloud = new THREE.Group();
      const rightCloud = new THREE.Group();
      const puffPositions: [number, number, number, number][] = [
        [0, 0, 0, 0.44],
        [0.34, 0.18, -0.1, 0.35],
        [-0.3, -0.15, 0.1, 0.32],
        [0.16, -0.26, 0.05, 0.3],
      ];
      for (const [px, py, pz, pr] of puffPositions) {
        const g = new THREE.SphereGeometry(pr, 12, 10);
        const l = new THREE.Mesh(g, cloudMat);
        l.position.set(px, py, pz);
        leftCloud.add(l);
        const r = new THREE.Mesh(g.clone(), cloudMat);
        r.position.set(-px, py, pz);
        rightCloud.add(r);
      }
      leftCloud.position.set(-0.92, 1.16, -1.08);
      rightCloud.position.set(0.92, 1.16, -1.08);
      climateHolder.add(leftCloud, rightCloud);

      // Keep wind arcs strictly behind Sylphina (z = -0.58..-0.74, low x-tilt) so they never cross her eyes!
      const windMat = new THREE.MeshBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
      const windArc1 = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.04, 8, 32, Math.PI * 0.88), windMat);
      windArc1.rotation.set(0.18, 0.12, 0.45);
      windArc1.position.set(0, 1.04, -0.58);
      const windArc2 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.032, 8, 32, Math.PI * 0.78), windMat);
      windArc2.rotation.set(-0.16, -0.14, Math.PI + 0.35);
      windArc2.position.set(0, 1.12, -0.74);
      climateHolder.add(windArc1, windArc2);

      climateAnim = (_dt, total, emerged, _silProg, quiet) => {
        const spread = 0.88 + emerged * 0.96;
        leftCloud.position.x = -spread;
        rightCloud.position.x = spread;
        if (quiet) return;
        windArc1.rotation.z = 0.45 + total * 1.9;
        windArc2.rotation.z = Math.PI + 0.35 - total * 1.6;
      };
      return;
    }

    const pGeo = new THREE.OctahedronGeometry(0.068, 0);
    const pMat = new THREE.MeshBasicMaterial({ color: elColor });
    const motes: { m: THREE.Mesh; a: number; r: number; y: number }[] = [];
    const count = pull.creature.rarity === 4 ? 20 : 12;
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(pGeo, pMat);
      const a = (i / count) * Math.PI * 2;
      const r = 0.75 + (i % 4) * 0.2;
      const y = 0.22 + (i / count) * 2.0;
      m.position.set(Math.cos(a) * r, y, Math.sin(a) * r - 0.35);
      climateHolder.add(m);
      motes.push({ m, a, r, y });
    }
    climateAnim = (dt, total, _emerged, _silProg, quiet) => {
      if (quiet) return;
      for (const p of motes) {
        p.y += dt * 0.42;
        p.a += dt * 0.75;
        if (p.y > 2.35) p.y = 0.12;
        p.m.position.set(Math.cos(p.a) * p.r, p.y, Math.sin(p.a) * p.r - 0.3);
        p.m.rotation.y = total * 2.5;
      }
    };
  };

  const restoreCreatureMaterials = () => {
    for (const [mesh, orig] of originalMaterials.entries()) {
      mesh.material = orig;
    }
    originalMaterials.clear();
  };

  const enterShowcase = (pull: PullResult, fastMode: boolean, onSubPhase: (sub: ShowcaseSubPhase) => void) => {
    mode = 'showcase';
    updateSummonCamera();
    tearGroup.visible = false;
    showcaseGroup.visible = true;
    activePull = pull;
    activeSubCb = onSubPhase;
    showcaseTime = 0;
    attackAnim = 0;
    activeSubPhase = 'silhouette';

    const quiet = isReducedNow();
    const isHighlight = pull.creature.rarity === 5 || pull.isNew;
    silhouetteDur = quiet ? 0.35 : fastMode && !isHighlight ? 0.34 : pull.creature.id === 'raijin_kiba' ? 1.05 : 0.82;
    emergeDur = quiet ? 0.3 : fastMode && !isHighlight ? 0.32 : 0.62;

    activeRiftScale = rarityScale(pull.creature.rarity);
    stageRiftMesh.scale.set(1.42 * activeRiftScale, 0.98 * activeRiftScale, 1);
    stageRiftHalo.scale.set(1.6 * activeRiftScale, 1.07 * activeRiftScale, 1);

    const elColor = new THREE.Color(ELEMENT_META[pull.creature.element].color);
    const rimHex = pull.creature.rarity === 5 ? 0xffd15a : elColor.getHex();
    stageRiftHaloMat.color.setHex(rimHex);
    floorRingMat.color.copy(elColor);
    elemLight.color.copy(elColor);
    elemLight.intensity = pull.creature.rarity === 5 ? 6.0 : pull.creature.rarity === 4 ? 4.5 : 3.2;

    restoreCreatureMaterials();
    clearHolder(creatureHolder);
    if (silhouetteMat) {
      silhouetteMat.dispose();
      silhouetteMat = null;
    }

    const rig = buildCreatureModel3D(pull.creature.id);
    rig.root.scale.setScalar(1);
    rig.root.position.set(0, 0, 0);
    rig.root.rotation.set(0, 0, 0);
    rig.root.updateMatrixWorld(true);
    const rawBox = new THREE.Box3().setFromObject(rig.root);
    const rawSize = new THREE.Vector3();
    rawBox.getSize(rawSize);
    activeBoxRawWidth = Math.max(0.5, rawSize.x);
    activeBoxRawHeight = Math.max(0.7, rawSize.y);
    activeBoxRawMinY = Number.isFinite(rawBox.min.y) ? rawBox.min.y : 0;

    creatureHolder.add(rig.root);
    activeRig = rig;
    applyShowcasePoseFraming();
    rig.root.position.set(0, activePoseY + 0.02, -0.62);
    rig.root.rotation.y = quiet ? 0 : 0.52;

    silhouetteMat = new THREE.MeshBasicMaterial({ color: 0x0b1031 });
    rig.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        originalMaterials.set(obj, obj.material);
        obj.material = silhouetteMat!;
      }
    });

    buildClimate(pull, rig);

    sound.playLinkNode(pull.creature.rarity === 5 ? 4 : pull.creature.rarity === 4 ? 3 : 2);
    onSubPhase('silhouette');
  };

  const finishEmergeNow = () => {
    if (!activeRig || !activePull) return;
    showcaseTime = Math.max(showcaseTime, silhouetteDur + emergeDur);
    restoreCreatureMaterials();
    activeRig.root.scale.setScalar(activePoseScale);
    activeRig.root.position.set(0, activePoseY, 0.42);
    activeRig.root.rotation.y = 0;
    attackAnim = 1;
    if (activeSubPhase !== 'pose') {
      activeSubPhase = 'pose';
      activeSubCb?.('pose');
    }
  };

  const tick = (now: number) => {
    if (disposed) return;
    const quiet = isReducedNow();
    const dt = Math.min(0.05, (now - lastMs) / 1000);
    lastMs = now;
    elapsed += dt;

    if (mode === 'tear') {
      const beatCycle = elapsed % 1.25;
      const lub = Math.exp(-Math.pow((beatCycle - 0.14) / 0.065, 2));
      const dub = 0.72 * Math.exp(-Math.pow((beatCycle - 0.36) / 0.07, 2));
      const beat = quiet ? 0 : lub + dub;

      if (!tearCompleted) {
        const pulseScale = 1 + beat * 0.095 + tearProgress * 0.14;
        crystalHolder.scale.setScalar(pulseScale);
        crystalHolder.position.y = quiet ? 0 : Math.sin(elapsed * 2.4) * 0.08;
        crystalHolder.rotation.y = quiet ? 0.25 : elapsed * 0.65 + tearProgress * 1.1;

        const splitOffset = 0.17 + tearProgress * 0.68;
        leftCrystal.position.x = -splitOffset;
        rightCrystal.position.x = splitOffset;
        leftCrystal.rotation.z = tearProgress * 0.22;
        rightCrystal.rotation.z = -tearProgress * 0.22;

        const mixColor = new THREE.Color(0x11dbff).lerp(leadElemColor, tearProgress);
        cyanCrystalMat.emissive.copy(mixColor);
        elemLight.color.copy(mixColor);
        elemLight.intensity = 4 + beat * 2.4 + tearProgress * (leadRarity === 5 ? 5 : 2.5);

        ringPivot.rotation.z = quiet ? 0.2 : elapsed * (0.48 + tearProgress * 1.4);
        if (quiet) {
          pulseRing1.scale.setScalar(1.08);
          pulseRingMat1.opacity = 0.28;
          pulseRingMat1.color.copy(mixColor);
          pulseRing2.scale.setScalar(1.26);
          pulseRingMat2.opacity = leadRarity === 5 ? 0.32 : 0.18;
        } else {
          pulseRing1.scale.setScalar(0.88 + (beatCycle / 1.25) * 1.18);
          pulseRingMat1.opacity = Math.max(0, (1 - beatCycle / 1.25) * 0.55);
          pulseRingMat1.color.copy(mixColor);
          pulseRing2.scale.setScalar(0.92 + ((beatCycle + 0.4) % 1.25) * 0.92);
          pulseRingMat2.opacity = Math.max(0, (1 - ((beatCycle + 0.4) % 1.25) / 1.25) * (leadRarity === 5 ? 0.55 : 0.3));
        }

        if (tearProgress > 0.05) {
          riftInterior.scale.set((0.12 + tearProgress * 1.32) * leadRiftScale, (0.88 + tearProgress * 0.18) * leadRiftScale, 1);
          riftInteriorMat.opacity = Math.min(0.95, tearProgress * 1.15);
          riftGlow.scale.set((0.2 + tearProgress * 1.52) * leadRiftScale, (0.94 + tearProgress * 0.2) * leadRiftScale, 1);
          riftGlowMat.opacity = Math.min(0.88, tearProgress * 1.1);
          riftGlowMat.color.copy(leadRarity === 5 && tearProgress > 0.55 ? rarityGlowColor : leadElemColor);
        }
      } else {
        tearBurstTime += dt;
        const burstDur = quiet ? 0.22 : 0.7;
        const p = Math.min(1, tearBurstTime / burstDur);
        leftCrystal.position.x = -0.85 - (quiet ? 0.35 : p * 2.2);
        rightCrystal.position.x = 0.85 + (quiet ? 0.35 : p * 2.2);
        leftCrystal.rotation.z = quiet ? 0.22 : 0.22 + p * 1.1;
        rightCrystal.rotation.z = quiet ? -0.22 : -0.22 - p * 1.1;
        innerCore.scale.setScalar(1 + p * (quiet ? 0.5 : 3.0));
        innerCoreMat.opacity = Math.max(0, 0.9 - p * 0.95);
        if (!quiet) {
          ringPivot.rotation.z += dt * 4.2;
          ringPivot.scale.setScalar(1 + p * 0.28);
        }

        riftInterior.scale.set((1.44 + (quiet ? 0.08 : p * 0.32)) * leadRiftScale, (1.04 + (quiet ? 0.04 : p * 0.12)) * leadRiftScale, 1);
        riftInteriorMat.opacity = 0.95;
        riftGlow.scale.set((1.72 + (quiet ? 0.08 : p * 0.4)) * leadRiftScale, (1.14 + (quiet ? 0.04 : p * 0.14)) * leadRiftScale, 1);
        riftGlowMat.opacity = 0.92;
        elemLight.color.copy(leadElemColor);
        elemLight.intensity = 6.5 + (leadRarity === 5 ? 4 : 1.5);

        if (!quiet) {
          for (const sh of shards) {
            sh.mesh.visible = true;
            sh.mesh.position.addScaledVector(sh.vel, dt);
            sh.mesh.rotation.x += sh.spin.x * dt;
            sh.mesh.rotation.y += sh.spin.y * dt;
          }
        } else {
          for (const sh of shards) sh.mesh.visible = false;
        }

        if (p >= 1) {
          callbacks.onTearComplete();
        }
      }
    } else if (activeRig && activePull) {
      showcaseTime += dt;
      let emerged = 0;
      const silProg = Math.min(1, showcaseTime / Math.max(0.01, silhouetteDur));

      if (showcaseTime < silhouetteDur) {
        const h = silProg;
        activeRig.root.position.set(0, activePoseY + 0.02, -0.62 + h * 0.14);
        activeRig.root.rotation.y = quiet ? 0 : 0.52 - Math.sin(h * Math.PI) * 0.12;
        stageRiftHalo.scale.set((1.56 + (quiet ? 0 : Math.sin(elapsed * 8) * 0.05)) * activeRiftScale, 1.04 * activeRiftScale, 1);
        animateRig3D(activeRig, quiet ? 0 : elapsed * 2.2, 0, false, false, false);
      } else if (showcaseTime < silhouetteDur + emergeDur) {
        if (activeSubPhase === 'silhouette') {
          activeSubPhase = 'emerge';
          restoreCreatureMaterials();
          attackAnim = 1;
          if (activePull.creature.rarity === 5) {
            sound.playBossDefeat();
            safeVibrate([35, 30, 80]);
          } else if (activePull.creature.rarity === 4) {
            sound.playCutIn();
            safeVibrate([25, 30, 45]);
          } else {
            sound.playWaveClear();
            safeVibrate(22);
          }
          activeSubCb?.('emerge');
        }
        const e = (showcaseTime - silhouetteDur) / emergeDur;
        const ease = 1 - Math.pow(1 - e, 3);
        emerged = ease;
        const startY = activePoseY + (activePull.creature.id === 'tsukimi' ? 0.56 : activePull.creature.id === 'sylphina' ? 0.44 : 0.02);
        activeRig.root.position.set(0, startY * (1 - ease) + activePoseY * ease, -0.48 + ease * 0.9);
        activeRig.root.rotation.y = quiet ? 0 : 0.42 * (1 - ease);
        if (attackAnim > 0) attackAnim = Math.max(0, attackAnim - dt * 1.45);
        animateRig3D(activeRig, quiet ? 0 : elapsed * 3.8, quiet ? 0 : attackAnim, false, false, false);
      } else {
        emerged = 1;
        if (activeSubPhase !== 'pose') {
          activeSubPhase = 'pose';
          activeSubCb?.('pose');
        }
        activeRig.root.position.set(0, activePoseY, 0.42);
        activeRig.root.rotation.y = quiet ? 0 : Math.sin((showcaseTime - silhouetteDur - emergeDur) * 1.2) * 0.1;
        if (attackAnim > 0) attackAnim = Math.max(0, attackAnim - dt * 1.8);
        animateRig3D(activeRig, quiet ? 0 : elapsed * 3.4, quiet ? 0 : attackAnim, false, false, false);
      }

      if (!quiet) floorRing.rotation.z = elapsed * 0.6;
      climateAnim?.(dt, elapsed, emerged, silProg, quiet);
    }

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  const unwatch = watchContext(canvas, {
    back: () => {
      renderer.render(scene, camera);
      callbacks.onContextBack?.();
    },
    gone: () => callbacks.onContextGone?.(),
  });

  return {
    setTearProgress: (p: number) => {
      if (mode !== 'tear' || tearCompleted) return;
      tearProgress = Math.max(0, Math.min(1, p));
      callbacks.onTearProgress?.(tearProgress);
    },
    triggerTear: commitTear,
    showCreature: enterShowcase,
    jumpToPose: finishEmergeNow,
    dispose: () => {
      disposed = true;
      unwatch();
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncStageSize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      restoreCreatureMaterials();
      if (silhouetteMat) {
        silhouetteMat.dispose();
        silhouetteMat = null;
      }
      disposeThreeScene(scene, renderer);
    },
  };
}

function createTransparentTitleScene3D(
  canvas: HTMLCanvasElement,
  onGone?: () => void,
  onBack?: () => void
): { dispose: () => void } | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 390 / 480, 0.1, 40);
  let disposed = false;

  const syncTitleSize = () => {
    if (disposed) return;
    const host = canvas.parentElement;
    const rect = host?.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect?.width || 390));
    const h = Math.max(260, Math.round(rect?.height || 480));
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    // Keep Raijin's drum/shield & Tsukimi's moon completely inside 360/390/430 with generous side margin
    const zDist = Math.max(8.4, Math.min(10.8, 7.18 / Math.max(0.48, aspect)));
    camera.position.set(0, 1.48, zDist);
    camera.lookAt(0, 1.12, 0.08);
  };
  syncTitleSize();
  const resizeObs =
    typeof ResizeObserver !== 'undefined' && canvas.parentElement
      ? new ResizeObserver(() => syncTitleSize())
      : null;
  if (resizeObs && canvas.parentElement) resizeObs.observe(canvas.parentElement);
  window.addEventListener('resize', syncTitleSize);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x60a5fa, 1.38));
  const key = new THREE.DirectionalLight(0xfffbeb, 1.85);
  key.position.set(3, 6, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x11dbff, 1.0);
  rim.position.set(-4, 3, -3);
  scene.add(rim);

  // Shared contact shadow texture so all 3 characters stand firmly planted on the ground
  const shadowTex = createContactShadowTexture();
  const makeShadow = (x: number, z: number, size: number, opacity: number) => {
    const mat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity,
      depthWrite: false,
    });
    mat.userData.disposeMap = true;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 0.72), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.01, z);
    return m;
  };

  // Subtle sunlit ground mound disc uniting the trio on the hilltop
  const moundMat = new THREE.MeshBasicMaterial({
    color: 0x0b1031,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  const mound = new THREE.Mesh(new THREE.CircleGeometry(2.75, 36), moundMat);
  mound.rotation.x = -Math.PI / 2;
  mound.scale.set(1.06, 0.56, 1);
  mound.position.set(0, 0.005, 0.15);
  scene.add(mound);

  // Kitsune Sol: hero centerpiece scaled cleanly so both friends' faces stay 100% clear, feet firmly on y = 0
  const kitsune: AnimatedRig = buildCreatureModel3D('kitsune_sol');
  kitsune.root.position.set(0, 0, 0.72);
  kitsune.root.scale.setScalar(1.34);
  kitsune.root.rotation.y = -0.08;
  scene.add(kitsune.root, makeShadow(0, 0.72, 1.72, 0.78));

  // Raijin Kiba: clearly visible left with full drum/shield margin and clear face, grounded at y = 0
  const raijin: AnimatedRig = buildCreatureModel3D('raijin_kiba');
  raijin.root.position.set(-1.46, 0, -0.52);
  raijin.root.scale.setScalar(0.92);
  raijin.root.rotation.y = 0.24;
  scene.add(raijin.root, makeShadow(-1.46, -0.52, 1.42, 0.7));

  // Tsukimi: clearly visible right with full crescent moon margin and clear face, grounded at y = 0
  const tsukimi: AnimatedRig = buildCreatureModel3D('tsukimi');
  tsukimi.root.position.set(1.44, 0, -0.52);
  tsukimi.root.scale.setScalar(0.92);
  tsukimi.root.rotation.y = -0.24;
  scene.add(tsukimi.root, makeShadow(1.44, -0.52, 1.42, 0.7));

  let rafId = 0;
  let phase = 0;
  let lastMs = performance.now();

  const renderStep = (now: number) => {
    if (disposed) return;
    const quiet = reducedMotion();
    const dt = Math.min(0.05, (now - lastMs) / 1000);
    lastMs = now;
    phase += quiet ? 0 : dt * 2.8;

    // Feet stay planted on y = 0 (no floating bob!); only breathing/ear/tail rig motion plays
    animateRig3D(kitsune, quiet ? 0 : phase, 0, false, false, false);
    animateRig3D(raijin, quiet ? 0 : phase + 1.2, 0, false, false, false);
    animateRig3D(tsukimi, quiet ? 0 : phase + 2.4, 0, false, false, false);

    renderer.render(scene, camera);
    if (!quiet) {
      rafId = requestAnimationFrame(renderStep);
    }
  };
  renderStep(performance.now());

  const unwatch = watchContext(canvas, {
    back: () => {
      renderer.render(scene, camera);
      onBack?.();
    },
    gone: onGone,
  });

  return {
    dispose: () => {
      disposed = true;
      unwatch();
      cancelAnimationFrame(rafId);
      resizeObs?.disconnect();
      window.removeEventListener('resize', syncTitleSize);
      disposeThreeScene(scene, renderer);
    },
  };
}

function createTransparentLeader3D(
  canvas: HTMLCanvasElement,
  id: CreatureVisualId,
  onGone?: () => void,
  onBack?: () => void
): { dispose: () => void } | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const def = CREATURES[id];
  const el = ELEMENT_META[def.element];
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = 210;
  const H = 220;
  renderer.setPixelRatio(dpr);
  renderer.setSize(W, H, false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 30);
  camera.position.set(0.12, 1.44, 3.72);
  camera.lookAt(0, 0.98, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, new THREE.Color(el.color), 1.3));
  const key = new THREE.DirectionalLight(0xfffbeb, 1.7);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(new THREE.Color(def.accentColor), 0.95);
  rim.position.set(-3, 2, -2);
  scene.add(rim);

  const rig = buildCreatureModel3D(id);
  rig.root.scale.setScalar(1.32);
  rig.root.rotation.y = 0.28;
  scene.add(rig.root);

  const reduced = prefersReducedMotion();
  let disposed = false;
  let rafId = 0;
  let phase = 0;
  let lastMs = performance.now();

  const tick = (now: number) => {
    if (disposed) return;
    const dt = Math.min(0.05, (now - lastMs) / 1000);
    lastMs = now;
    phase += reduced ? 0 : dt * 3.3;
    rig.root.rotation.y = 0.28 + Math.sin(phase * 0.45) * 0.08;
    animateRig3D(rig, phase, 0, false, false, false);
    renderer.render(scene, camera);
    if (!reduced) {
      rafId = requestAnimationFrame(tick);
    }
  };
  tick(performance.now());

  const unwatch = watchContext(canvas, {
    back: () => {
      renderer.render(scene, camera);
      onBack?.();
    },
    gone: onGone,
  });

  return {
    dispose: () => {
      disposed = true;
      unwatch();
      cancelAnimationFrame(rafId);
      disposeThreeScene(scene, renderer);
    },
  };
}

function createPortalCrystalShowcase3D(
  canvas: HTMLCanvasElement,
  onGone?: () => void,
  onBack?: () => void
): { dispose: () => void } | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = 320;
  const H = 185;
  renderer.setPixelRatio(dpr);
  renderer.setSize(W, H, false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 40);
  camera.position.set(0, 0.28, 5.2);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x0076d9, 1.4));
  const key = new THREE.DirectionalLight(0xffffff, 2.0);
  key.position.set(3, 5, 5);
  scene.add(key);
  const cyanRim = new THREE.PointLight(0x11dbff, 5.0, 14);
  cyanRim.position.set(-2.2, 0.5, 2.8);
  scene.add(cyanRim);
  const goldRim = new THREE.PointLight(0xffd15a, 3.2, 14);
  goldRim.position.set(2.4, -0.8, 2.2);
  scene.add(goldRim);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd15a,
    emissive: 0xd97706,
    emissiveIntensity: 0.24,
    roughness: 0.25,
    metalness: 0.78,
  });
  const cyanGemMat = new THREE.MeshStandardMaterial({
    color: 0x11dbff,
    emissive: 0x0076d9,
    emissiveIntensity: 0.52,
    roughness: 0.1,
    metalness: 0.35,
  });

  // Main faceted prism crystal
  const crystalGroup = new THREE.Group();
  const crystalGeo = new THREE.OctahedronGeometry(1.06, 0);
  crystalGeo.scale(0.66, 1.38, 0.66);
  const crystalMesh = new THREE.Mesh(crystalGeo, cyanGemMat);
  const coreMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.56, 0),
    new THREE.MeshBasicMaterial({ color: 0xe0faff, transparent: true, opacity: 0.8 })
  );
  coreMesh.scale.set(0.6, 1.25, 0.6);
  crystalGroup.add(crystalMesh, coreMesh);
  scene.add(crystalGroup);

  // Twin tilted golden astrolabe rings with diamond nodes
  const ringGroup = new THREE.Group();
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.085, 10, 56, Math.PI * 1.45), goldMat);
  outerRing.rotation.z = 0.25;
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.055, 8, 48, Math.PI * 1.3), goldMat);
  innerRing.rotation.z = 3.1;
  ringGroup.rotation.x = 1.05;
  ringGroup.rotation.y = -0.35;
  ringGroup.add(outerRing, innerRing);

  const nodeGeo = new THREE.OctahedronGeometry(0.18, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.4;
    const node = new THREE.Mesh(nodeGeo, cyanGemMat);
    node.position.set(Math.cos(a) * 1.72, Math.sin(a) * 1.72, 0);
    ringGroup.add(node);
  }
  scene.add(ringGroup);

  // Floating sparkles
  const sparkGroup = new THREE.Group();
  const sparkGeo = new THREE.OctahedronGeometry(0.065, 0);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfff3d8 });
  for (let i = 0; i < 16; i++) {
    const sp = new THREE.Mesh(sparkGeo, sparkMat);
    const r = 1.4 + (i % 4) * 0.45;
    const th = (i / 16) * Math.PI * 2;
    sp.position.set(Math.cos(th) * r, Math.sin(th) * 0.95, ((i % 3) - 1) * 0.6);
    sparkGroup.add(sp);
  }
  scene.add(sparkGroup);

  const reduced = prefersReducedMotion();
  let disposed = false;
  let rafId = 0;
  let t = 0.4;
  let lastMs = performance.now();

  const tick = (now: number) => {
    if (disposed) return;
    const dt = Math.min(0.05, (now - lastMs) / 1000);
    lastMs = now;
    if (!reduced) t += dt;

    crystalGroup.rotation.y = t * 0.95;
    crystalGroup.position.y = Math.sin(t * 2.4) * 0.11;
    ringGroup.rotation.z = t * 0.55;
    ringGroup.rotation.x = 1.05 + Math.sin(t * 1.3) * 0.08;
    sparkGroup.rotation.y = -t * 0.45;

    renderer.render(scene, camera);
    if (!reduced) {
      rafId = requestAnimationFrame(tick);
    }
  };
  tick(performance.now());

  const unwatch = watchContext(canvas, {
    back: () => {
      renderer.render(scene, camera);
      onBack?.();
    },
    gone: onGone,
  });

  return {
    dispose: () => {
      disposed = true;
      unwatch();
      cancelAnimationFrame(rafId);
      disposeThreeScene(scene, renderer);
    },
  };
}

function createTransparentSpotlight3D(
  canvas: HTMLCanvasElement,
  id: CreatureVisualId,
  onGone?: () => void,
  onBack?: () => void
): { dispose: () => void; triggerPose: () => void; playTechnique: () => boolean } | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const def = CREATURES[id];
  const el = ELEMENT_META[def.element];
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  camera.position.set(0, 1.56, 5.15);
  camera.lookAt(0, 0.92, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, new THREE.Color(el.color), 1.35));
  const key = new THREE.DirectionalLight(0xfffbeb, 1.75);
  key.position.set(3, 5.5, 4.2);
  scene.add(key);
  const rim = new THREE.DirectionalLight(new THREE.Color(def.accentColor), 0.95);
  rim.position.set(-3, 2, -3);
  scene.add(rim);

  // 3D contact shadow on the marble sanctuary floor + subtle elemental ring
  const shadowTex = createContactShadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });
  shadowMat.userData.disposeMap = true;
  const shadowDisk = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.25), shadowMat);
  shadowDisk.rotation.x = -Math.PI / 2;
  shadowDisk.position.y = 0.01;
  scene.add(shadowDisk);

  const runeRing = new THREE.Mesh(
    new THREE.RingGeometry(1.06, 1.16, 40),
    new THREE.MeshBasicMaterial({ color: el.color, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
  );
  runeRing.rotation.x = -Math.PI / 2;
  runeRing.position.y = 0.02;
  scene.add(runeRing);

  const rig = buildCreatureModel3D(id);
  rig.root.scale.setScalar(0.96);
  scene.add(rig.root);
  const technique = new TechniqueShow(id, rig, settings.quality === 'light');

  const reduced = prefersReducedMotion();
  let disposed = false;
  let yaw = -0.22;
  let dragging = false;
  let lastX = 0;
  let movedDist = 0;
  let attackAnim = 0;
  let phase = 0;
  let rafId = 0;
  let lastMs = performance.now();

  const renderFrame = (dt: number) => {
    phase += reduced ? 0 : dt * 3.6;
    if (attackAnim > 0) attackAnim = Math.max(0, attackAnim - dt * 2.4);
    if (technique.playing) yaw = technique.face(yaw, dt);
    else if (!dragging && !reduced) yaw += dt * 0.44;
    rig.root.rotation.y = yaw;
    runeRing.rotation.z = phase * 0.35;
    technique.frame(dt, () => animateRig3D(rig, phase, technique.playing ? 0 : attackAnim, false, false, false), reduced);
    renderer.render(scene, camera);
  };

  const resizeStage = () => {
    if (disposed) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = 5.15 * Math.max(1, 0.82 / camera.aspect);
    camera.lookAt(0, 0.92, 0);
    camera.updateProjectionMatrix();
    if (reduced) renderFrame(0);
  };
  resizeStage();
  const stageObserver = new ResizeObserver(resizeStage);
  stageObserver.observe(canvas);

  const onDown = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    movedDist = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    movedDist += Math.abs(dx);
    yaw += dx * 0.014;
    if (reduced) renderFrame(0);
  };
  const onUp = () => {
    if (dragging && movedDist < 8) {
      attackAnim = 1;
      if (reduced) renderFrame(0.016);
    }
    dragging = false;
  };

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  const tick = (now: number) => {
    if (disposed) return;
    const dt = Math.min(0.05, (now - lastMs) / 1000);
    lastMs = now;
    renderFrame(dt);
    if (!reduced || technique.playing) {
      rafId = requestAnimationFrame(tick);
    }
  };
  tick(performance.now());

  const unwatch = watchContext(canvas, {
    back: () => {
      renderFrame(0);
      onBack?.();
    },
    gone: onGone,
  });

  return {
    triggerPose: () => {
      attackAnim = 1;
      if (reduced) renderFrame(0.016);
    },
    playTechnique: () => {
      if (!technique.play()) return false;
      if (reduced) {
        // Com movimento reduzido não há laço rodando: ele vive só enquanto a técnica dura
        lastMs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
      return true;
    },
    dispose: () => {
      disposed = true;
      stageObserver.disconnect();
      unwatch();
      technique.dispose();
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      disposeThreeScene(scene, renderer);
    },
  };
}

export class PrismaRiftApp {
  private root: HTMLElement;
  private save: SaveState;
  private user: User | null = null;
  private authReady = false;
  private syncStatus: 'idle' | 'saving' | 'saved' | 'error' = 'idle';
  private authNotice: { message: string; showExternalLink: boolean } | null = null;
  private saveUnsub: Unsubscribe | null = null;
  /** Nada é gravado antes da primeira leitura da conta, para não apagar o progresso dela. */
  private cloudReady = false;
  private saveOwnerUid: string | null = null;
  private saveConflict: SaveConflictState | null = null;
  private pendingGuestSnapshot: SaveState | null = null;
  private cloudLoadFailed = false;
  private saveErrorNoticeActive = false;
  private suspendedByPageHide = false;

  private showTitleScreen = !hasSeenTitle();
  private settingsOpen = false;
  private christmasOpen = false;
  /** Presente de conta nova à espera de ser visto. `giftSince` marca quando a tela apareceu, para um redesenho não recomeçar a animação. */
  private giftPending = false;
  private giftSince = 0;
  private eloAlbumOpen = false;
  private bagTab: 'Amigos' | 'Itens' | 'Peças' | null = null;
  private gearSlot: GearSlot | 'reliquia' = 'arma';
  /** Montar equipe: a vaga e o herói já tocados. */
  private teamEdit: { slot: number | null; hero: CreatureVisualId | null } | null = null;
  private bagPick: Record<string, number> = {};
  private bagNote = '';
  private bagSeen = readBagSeenFlag();
  /** Primeira visita: explica a Mochila em três passos. */
  private bagIntro = false;
  private milestonesOpen = false;
  private summonOddsOpen = false;
  private passModalOpen = false;
  private passTab: 'track' | 'missions' | 'journey' = 'track';
  private passClaimingKey: string | null = null;
  private passClaimSeq = 0;
  private passClaimSlow = false;
  private passClaimSlowTimer = 0;
  private passClaimDismissed = false;
  private passClaimFeedback: { text: string; tone: 'ok' | 'err'; seq: number } | null = null;
  private journeyPickerStars: number | null = null;
  private journeyPickerChoice: CreatureVisualId | null = null;
  private passBodyScrollTop = 0;
  private preBattleCombos = new Set<string>();
  private newlyDiscoveredCombos: string[] = [];
  private activeTab: TabId = 'battle';
  private battleMode: BattleMode = 'campaign';
  private selectedChapterId: number | null = null;
  private heroTab: 'Resumo' | 'Técnica' | 'Relíquia' | 'História' | null = null;
  private sheetOrigin = '';
  /** Elemento escolhido na coleção; vazio mostra todos. */
  private rosterElement: ElementType | '' = '';
  private expandedStageId: number | null = null;
  private engine: BattleEngine | null = null;
  private arena3D: Arena3DRenderer | null = null;
  private resizeHandler: (() => void) | null = null;
  private keyHandler: ((e: KeyboardEvent) => void) | null = null;
  private rafId = 0;
  private lastFrameMs = 0;
  private battleSummary: BattleEndSummary | null = null;
  private battleSpeedPref: 1 | 1.5 = 1;
  private portalVisited = readPortalVisitedFlag();
  private battlePaused = false;
  private battlePauseReason: 'manual' | 'background' | 'landscape' | null = null;
  private isLandscape = isMobileLandscape();
  private isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  private backGuardArmed = false;
  private resultAnimRaf = 0;
  private resultAnimDone = false;

  private story: { scene: StoryScene; step: number; onDone: () => void } | null = null;
  private seenScenes = new Set<string>();

  private inspectedId: CreatureVisualId = 'kitsune_sol';
  private viewerCreatureId: CreatureVisualId | null = null;
  private viewer3D: { dispose: () => void; triggerPose: () => void; playTechnique: () => boolean } | null = null;
  private viewerCanvas: HTMLCanvasElement | null = null;
  private viewerTechniqueTimer = 0;

  // Lightweight single-context 3D showcases per screen
  private title3D: { dispose: () => void } | null = null;
  private titleCanvas: HTMLCanvasElement | null = null;
  private leader3D: { dispose: () => void } | null = null;
  private leaderCanvas: HTMLCanvasElement | null = null;
  private portal3D: { dispose: () => void } | null = null;
  private portalCanvas: HTMLCanvasElement | null = null;

  private teamSpotlight3D: { dispose: () => void; triggerPose: () => void; playTechnique: () => boolean } | null = null;
  private teamSpotlightCanvas: HTMLCanvasElement | null = null;
  private teamTechniqueTimer = 0;
  private teamTechniqueScrollTimer = 0;
  private teamSpotlightObserver: IntersectionObserver | null = null;
  private teamSpotlightVisibilityHandler: (() => void) | null = null;
  private teamSpotlightInView = false;
  private kitsuneLive3DEnabled = true;
  private kitsuneWebGLUnavailable = false;
  private lobbyQuoteStep = 0;
  private flashInspector = false;

  // Interactive Gacha Ritual state (single WebGL context + 2D fallback)
  private ritualPulls: PullResult[] | null = null;
  private ritualCount: 1 | 10 = 1;
  /** Chegada de aliados por vitória: mesma cena da invocação, sem botão de comprar outra. */
  private ritualGift = false;
  private ritualPhase: RitualStage = 'idle';
  private ritualConfirming = false;
  private ritualWaitingDismissed = false;
  private ritualSlowNotice = false;
  private ritualSlowTimer = 0;
  private ritualIndex = 0;
  private ritualShowcaseSub: ShowcaseSubPhase = 'silhouette';
  private ritualAutoTimer = 0;
  private ritualRaf = 0;
  private ritual3D: SummonRitualController | null = null;
  private ritualCanvas: HTMLCanvasElement | null = null;

  // Per-mesh async readiness gating & cancellation tokens
  private pendingBattleWait: { token: number; stage: StageDef; failed?: boolean } | null = null;
  private meshWaitSeq = 0;
  private titleMeshWaitToken = 0;
  private lobbyMeshWaitToken = 0;
  private teamMeshWaitToken = 0;
  private viewerMeshWaitToken = 0;
  private ritualMeshWaitToken = 0;
  private battleWaveInflight = new Set<number>();
  private battleWaveLoadFailed: { waveIndex: number; ids: MeshId[] } | null = null;
  private battleGuardianInflight = false;
  private battleGuardianLoadFailed = false;
  private battleGuardianWaitUntil = 0;

  constructor(root: HTMLElement) {
    this.root = root;
    this.save = loadGuestSave();
    sound.muted = this.save.muted;
    syncReducedMotionAttr();
    window.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change', () => {
      syncReducedMotionAttr();
    });
    window.addEventListener('pagehide', () => {
      this.suspendedByPageHide = true;
      this.stopMenu3DShowcases();
      this.stopTeamSpotlight();
      this.stopViewer();
      this.stopRitualLoop();
      this.stopResultAnim();
      if (this.engine && !this.engine.finished) {
        this.pauseBattle('background');
      } else {
        this.stopBattleLoop();
      }
    });
    window.addEventListener('pageshow', (e) => {
      if (e.persisted || this.suspendedByPageHide) {
        this.suspendedByPageHide = false;
        if (this.engine && !this.engine.finished) {
          this.pauseBattle('background');
        } else {
          this.render(true);
        }
      }
    });

    // Mobile real-world lifecycle: phone call / app switch / screen lock -> pause battle & music cleanly
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.engine && !this.engine.finished) {
        this.pauseBattle('background');
      }
    });
    window.addEventListener('blur', () => {
      if (this.engine && !this.engine.finished) {
        this.pauseBattle('background');
      }
    });

    // Mobile landscape guard: pause battle + show rotate notice
    const syncOrientation = () => {
      const nextLandscape = isMobileLandscape();
      if (nextLandscape === this.isLandscape) return;
      this.isLandscape = nextLandscape;
      if (nextLandscape && this.engine && !this.engine.finished) {
        this.pauseBattle('landscape');
      }
      this.syncLandscapeOverlayDom();
    };
    window.addEventListener('resize', syncOrientation);
    window.addEventListener('orientationchange', syncOrientation);

    // Offline / online status without breaking cached/loaded screens
    window.addEventListener('offline', () => {
      this.isOffline = true;
      this.syncOfflineBannerDom();
    });
    window.addEventListener('online', () => {
      this.isOffline = false;
      this.syncOfflineBannerDom();
      if (this.user && this.cloudReady && this.syncStatus === 'error') {
        void this.syncToCloud();
      }
    });

    // Hardware/gesture Back button handling
    window.addEventListener('popstate', () => {
      this.backGuardArmed = false;
      this.handleBackNavigation();
    });
    this.render();

    observeAuth((user) => {
      const prevOwnerUid = this.saveOwnerUid;
      // Mesmo usuário confirmado novamente: não interrompe batalha nem reinicia assinatura ativa.
      if (user && prevOwnerUid === user.uid && this.saveUnsub) {
        this.user = user;
        this.authReady = true;
        return;
      }

      this.saveUnsub?.();
      this.saveUnsub = null;
      this.cloudReady = false;
      this.cloudLoadFailed = false;
      this.saveErrorNoticeActive = false;
      this.saveConflict = null;
      this.user = user;
      this.authReady = true;

      if (!user) {
        const wasSignedIn = Boolean(prevOwnerUid);
        this.saveOwnerUid = null;
        setInsistenceOwner(null);
        this.pendingGuestSnapshot = null;
        this.syncStatus = 'idle';
        if (wasSignedIn) {
          if (this.engine) {
            this.stopBattleLoop();
          }
          this.clearSessionModals();
          clearGuestSave();
          this.save = createDefaultSave();
          this.selectedChapterId = null;
          this.expandedStageId = null;
          sound.muted = this.save.muted;
          this.render();
        } else if (!this.engine && !this.isRitualAnimating() && !this.showTitleScreen) {
          this.render(true);
        }
        return;
      }

      this.pendingGuestSnapshot =
        !prevOwnerUid && (hasGuestProgress(this.save) || Boolean(this.engine && !this.engine.finished))
          ? structuredClone(this.save)
          : null;

      // Troca direta de conta: o progresso de uma nunca vai para a outra; encerra batalha ativa.
      if (prevOwnerUid && prevOwnerUid !== user.uid) {
        if (this.engine) {
          this.stopBattleLoop();
        }
        this.clearSessionModals();
        this.save = createDefaultSave();
        this.selectedChapterId = null;
      }
      this.saveOwnerUid = user.uid;
      if (!this.pendingGuestSnapshot) {
        setInsistenceOwner(user.uid);
      }

      this.authNotice = null;
      this.attachCloudSubscription(user);
      if (!this.engine && !this.isRitualAnimating()) this.render();
    });
  }

  private invalidateInlineMeshWaits(): void {
    this.titleMeshWaitToken += 1;
    this.lobbyMeshWaitToken += 1;
    this.teamMeshWaitToken += 1;
    this.viewerMeshWaitToken += 1;
  }

  private cancelBattleWait(rerender = true): void {
    if (!this.pendingBattleWait) return;
    this.pendingBattleWait = null;
    this.meshWaitSeq += 1;
    if (rerender) this.render(true);
  }

  private clearRitualSlowTimer(): void {
    if (this.ritualSlowTimer) {
      window.clearTimeout(this.ritualSlowTimer);
      this.ritualSlowTimer = 0;
    }
    this.ritualSlowNotice = false;
  }

  private clearPassClaimSlowTimer(): void {
    if (this.passClaimSlowTimer) {
      window.clearTimeout(this.passClaimSlowTimer);
      this.passClaimSlowTimer = 0;
    }
    this.passClaimSlow = false;
  }

  private dismissSlowRitualWait(): void {
    if (!this.ritualConfirming || !this.ritualSlowNotice) return;
    this.ritualWaitingDismissed = true;
    this.ritualPhase = 'idle';
    this.render(true);
  }

  private cancelRitualWait(rerender = true): void {
    if (this.ritualConfirming) return;
    this.ritualMeshWaitToken += 1;
    if (this.ritualPhase === 'waiting') {
      this.ritualPhase = 'idle';
      this.ritualPulls = null;
      if (rerender) this.render(true);
    }
  }

  private clearSessionModals(): void {
    this.invalidateInlineMeshWaits();
    this.clearRitualSlowTimer();
    this.clearPassClaimSlowTimer();
    this.pendingBattleWait = null;
    this.meshWaitSeq += 1;
    this.ritualMeshWaitToken += 1;
    this.ritualConfirming = false;
    this.ritualWaitingDismissed = false;
    this.stopRitualLoop();
    this.stopResultAnim();
    this.ritualPhase = 'idle';
    this.ritualPulls = null;
    this.battleSummary = null;
    this.newlyDiscoveredCombos = [];
    this.heroTab = null;
    this.bagTab = null;
    this.teamEdit = null;
    this.sheetOrigin = '';
    this.expandedStageId = null;
    this.eloAlbumOpen = false;
    this.milestonesOpen = false;
    this.summonOddsOpen = false;
    this.passModalOpen = false;
    this.passClaimingKey = null;
    this.passClaimDismissed = false;
    this.passClaimSeq += 1;
    this.passClaimFeedback = null;
    this.journeyPickerStars = null;
    this.journeyPickerChoice = null;
  }

  public isAudioPausedForTest(): boolean {
    return sound.muted;
  }

  private pauseBattle(reason: 'manual' | 'background' | 'landscape'): void {
    if (!this.engine || this.engine.finished) return;
    this.engine.pointerCancel();
    this.battlePaused = true;
    this.battlePauseReason = reason;
    // Silence music immediately while battle is paused without mutating save.muted
    sound.muted = true;
    this.syncBattlePauseDom();
    this.syncBackGuard();
  }

  private resumeBattle(): void {
    if (!this.engine || this.engine.finished) return;
    if (this.isLandscape) return;
    this.battlePaused = false;
    this.battlePauseReason = null;
    sound.muted = this.save.muted;
    sound.unlock();
    this.lastFrameMs = performance.now();
    this.syncBattlePauseDom();
    this.syncBackGuard();
  }

  private syncBattlePauseDom(): void {
    const host = this.root.querySelector<HTMLElement>('#battle-pause-host');
    if (!host) return;
    if (!this.engine || this.engine.finished || !this.battlePaused) {
      host.innerHTML = '';
      return;
    }
    const reasonText =
      this.battlePauseReason === 'background'
        ? 'Você saiu do jogo ou a tela apagou. O tempo foi pausado para proteger sua equipe.'
        : this.battlePauseReason === 'landscape'
          ? 'A batalha foi pausada ao girar o aparelho. Toque em Continuar quando estiver pronto.'
          : 'O combate e a música estão pausados. Toque em Continuar para voltar à ação.';
    host.innerHTML = `
      <div id="battle-pause-modal" class="overlay-modal battle-pause-overlay" role="dialog" aria-modal="true" aria-label="Batalha pausada">
        <div class="ritual-box pause-box">
          <div class="banner-tag">⏸ Batalha pausada</div>
          <h2 class="modal-heading">${this.engine.stage.name}</h2>
          <p class="pause-desc">${reasonText}</p>
          <button id="btn-pause-resume" class="cel-btn primary full-btn" type="button">▶ Continuar</button>
          <div class="pause-secondary-row">
            <button id="btn-pause-settings" class="cel-btn ghost compact-btn" type="button">${SVG_SETTINGS} Ajustes</button>
            <button id="btn-pause-exit" class="cel-btn ghost compact-btn" type="button">← Sair da luta</button>
          </div>
        </div>
      </div>
    `;
    host.querySelector('#btn-pause-resume')?.addEventListener('click', () => {
      this.resumeBattle();
      sound.playSelect();
    });
    host.querySelector('#btn-pause-settings')?.addEventListener('click', () => {
      this.settingsOpen = true;
      this.syncSettingsOverlayInArena();
    });
    host.querySelector('#btn-pause-exit')?.addEventListener('click', () => {
      this.syncPendingGuestAfterBattleExit();
      this.stopBattleLoop();
      this.battleSummary = null;
      this.render();
    });
  }

  private syncSettingsOverlayInArena(): void {
    if (!this.engine) {
      this.render(true);
      return;
    }
    const existing = this.root.querySelector('#settings-modal');
    if (!this.settingsOpen) {
      existing?.remove();
      return;
    }
    if (!existing) {
      this.root.querySelector('.phone-shell')?.insertAdjacentHTML('beforeend', this.renderSettingsModal());
      this.bindSettingsModalEvents();
    }
  }

  private syncLandscapeOverlayDom(): void {
    const shell = this.root.querySelector<HTMLElement>('.phone-shell');
    if (!shell) return;
    const existing = shell.querySelector('#landscape-guard');
    if (!this.isLandscape) {
      existing?.remove();
      return;
    }
    if (!existing) {
      shell.insertAdjacentHTML('beforeend', this.renderLandscapeGuardModal());
    }
  }

  private renderLandscapeGuardModal(): string {
    if (!this.isLandscape) return '';
    return `
      <div id="landscape-guard" class="landscape-guard" role="dialog" aria-modal="true" aria-label="Gire o aparelho para a vertical">
        <div class="landscape-card">
          ${SVG_ROTATE_PHONE}
          <h2 class="landscape-title">Gire o aparelho para a vertical</h2>
          <p class="landscape-desc">
            ${this.engine && !this.engine.finished ? 'Sua batalha foi pausada automaticamente.' : 'Prisma Rift foi feito para jogar em pé.'}
          </p>
        </div>
      </div>
    `;
  }

  private renderOfflineBannerHtml(): string {
    if (!this.isOffline) return '';
    return `
      <div id="offline-banner" class="offline-strip" role="status" aria-live="polite">
        ${SVG_OFFLINE}
        <span>Sem internet · O que já carregou segue funcionando e seu progresso fica salvo neste aparelho.</span>
      </div>
    `;
  }

  private syncOfflineBannerDom(): void {
    const cur = this.root.querySelector('#offline-banner');
    if (!this.isOffline) {
      cur?.remove();
      const signIn = this.root.querySelector<HTMLButtonElement>('#btn-signin');
      if (signIn && this.authReady) signIn.disabled = false;
      return;
    }
    if (!cur) {
      const topBar = this.root.querySelector('.top-bar');
      if (topBar) {
        topBar.insertAdjacentHTML('afterend', this.renderOfflineBannerHtml());
      } else {
        const titleTop = this.root.querySelector('.title-top');
        titleTop?.insertAdjacentHTML('afterend', this.renderOfflineBannerHtml());
      }
    }
    const signIn = this.root.querySelector<HTMLButtonElement>('#btn-signin');
    if (signIn) signIn.disabled = true;
  }

  private hasInterceptableBackState(): boolean {
    return Boolean(
      this.giftOpen() ||
      this.saveConflict ||
        this.pendingBattleWait ||
        this.settingsOpen ||
        this.christmasOpen ||
        this.heroTab || this.bagTab || this.teamEdit || this.expandedStageId ||
        this.eloAlbumOpen ||
        this.milestonesOpen ||
        this.summonOddsOpen ||
        this.passModalOpen ||
        this.viewerCreatureId ||
        this.story ||
        this.ritualPhase !== 'idle' ||
        this.battleSummary ||
        (this.engine && !this.engine.finished)
    );
  }

  private syncBackGuard(): void {
    if (typeof window === 'undefined' || !window.history?.pushState) return;
    if (this.hasInterceptableBackState() && !this.backGuardArmed) {
      try {
        window.history.pushState({ prismaGuard: true }, '');
        this.backGuardArmed = true;
      } catch {
        // Ignore restricted history API contexts
      }
    }
  }

  private handleBackNavigation(): void {
    // 1. Save conflict: cannot be dismissed by back; only the 2 buttons decide
    if (this.saveConflict) {
      this.syncBackGuard();
      return;
    }
    if (this.pendingBattleWait) {
      this.cancelBattleWait(true);
      this.syncBackGuard();
      return;
    }
    // 2. Open modal layers (topmost first)
    if (this.giftOpen()) {
      this.closeGift();
      this.syncBackGuard();
      return;
    }
    if (this.christmasOpen) {
      this.christmasOpen = false;
      this.render(true);
      this.syncBackGuard();
      return;
    }
    if (this.settingsOpen) {
      this.settingsOpen = false;
      if (this.engine) {
        this.syncSettingsOverlayInArena();
      } else {
        this.render(true);
      }
      this.syncBackGuard();
      return;
    }
    if (this.bagTab || this.teamEdit) {
      // Aberta pela ficha, volta para a ficha
      this.bagTab = null;
      this.teamEdit = null;
      this.render(true);
      this.syncBackGuard();
      return;
    }
    if (!this.viewerCreatureId && (this.heroTab || this.expandedStageId)) {
      this.heroTab = null;
      this.expandedStageId = null;
      this.render(true);
      return;
    }
    if (this.eloAlbumOpen) {
      this.eloAlbumOpen = false;
      this.render(true);
      this.syncBackGuard();
      return;
    }
    if (this.milestonesOpen) {
      this.milestonesOpen = false;
      this.render(true);
      this.syncBackGuard();
      return;
    }
    if (this.summonOddsOpen) {
      this.summonOddsOpen = false;
      this.render(true);
      this.syncBackGuard();
      return;
    }
    if (this.passModalOpen) {
      if (this.passClaimingKey && !this.passClaimSlow) {
        this.syncBackGuard();
        return;
      }
      if (this.passClaimingKey && this.passClaimSlow) {
        this.passClaimDismissed = true;
        this.passModalOpen = false;
        this.journeyPickerStars = null;
        this.journeyPickerChoice = null;
        this.render(true);
        this.syncBackGuard();
        return;
      }
      if (this.journeyPickerStars !== null) {
        this.journeyPickerStars = null;
        this.journeyPickerChoice = null;
      } else {
        this.passModalOpen = false;
        this.passClaimFeedback = null;
      }
      this.render(true);
      this.syncBackGuard();
      return;
    }
    if (this.viewerCreatureId) {
      this.viewerCreatureId = null;
      this.render(true);
      this.syncBackGuard();
      return;
    }
    if (this.story) {
      const done = this.story.onDone;
      this.story = null;
      done();
      this.syncBackGuard();
      return;
    }
    if (this.ritualPhase === 'waiting') {
      if (!this.ritualConfirming) {
        this.cancelRitualWait(true);
      } else if (this.ritualSlowNotice) {
        this.dismissSlowRitualWait();
      }
      this.syncBackGuard();
      return;
    }
    if (this.ritualPhase === 'tear' || this.ritualPhase === 'showcase') {
      this.stopRitualLoop();
      this.ritualPhase = 'summary';
      this.render();
      this.syncBackGuard();
      return;
    }
    if (this.ritualPhase === 'summary') {
      this.ritualPhase = 'idle';
      this.ritualPulls = null;
      this.render();
      this.syncBackGuard();
      return;
    }
    if (this.battleSummary) {
      this.stopBattleLoop();
      this.battleSummary = null;
      this.render();
      this.syncBackGuard();
      return;
    }
    // 3. Active battle: Back opens pause (never loses battle progress)
    if (this.engine && !this.engine.finished) {
      if (!this.battlePaused) {
        this.pauseBattle('manual');
      } else {
        this.syncBackGuard();
      }
      return;
    }
    // 4. Title / Lobby root: preserve progress safely (guest save already persisted)
    if (!this.user) {
      persistGuestSave(this.save);
    }
  }

  private stopResultAnim(): void {
    if (this.resultAnimRaf) {
      cancelAnimationFrame(this.resultAnimRaf);
      this.resultAnimRaf = 0;
    }
  }

  private isRitualAnimating(): boolean {
    return this.ritualPhase === 'waiting' || this.ritualPhase === 'tear' || this.ritualPhase === 'showcase';
  }

  private updateSyncIndicatorDom(): void {
    const syncEl = this.root.querySelector<HTMLElement>('.sync-tag');
    if (syncEl) {
      const label = this.isAccountLoading()
        ? 'Carregando…'
        : this.syncStatus === 'saving'
          ? 'Salvando...'
          : this.syncStatus === 'error'
            ? 'Erro ao salvar'
            : 'Salvo';
      syncEl.innerHTML = `${SVG_CLOUD} ${label}`;
    }
    if (!this.authNotice) {
      this.root.querySelector('.auth-alert')?.remove();
    }
  }

  private attachCloudSubscription(user: User): void {
    this.saveUnsub?.();
    this.saveUnsub = null;
    this.cloudLoadFailed = false;
    let firstCloudRead = true;

    this.saveUnsub = subscribePlayerSave(
      user.uid,
      (cloudSave) => {
        this.cloudLoadFailed = false;
        const clearedSaveErr = this.saveErrorNoticeActive;
        if (this.saveErrorNoticeActive) {
          this.saveErrorNoticeActive = false;
          this.authNotice = null;
        }

        if (this.saveConflict) {
          if (cloudSave) {
            this.saveConflict.accountSave = structuredClone(cloudSave);
            // Nunca tocar em this.save enquanto houver conflito aberto (especialmente durante batalha de visitante).
            if (!this.engine || this.engine.finished) {
              this.render(true);
            }
          }
          return;
        }

        const guestSnapshot = this.pendingGuestSnapshot;
        if (firstCloudRead && guestSnapshot && cloudSave && JSON.stringify(cloudSave) !== JSON.stringify(guestSnapshot)) {
          firstCloudRead = false;
          this.pendingGuestSnapshot = null;
          // Mantém cloudReady=false até a escolha: nada é gravado na conta antes disso.
          // Se houver batalha ativa, mantém o save local rodando até a luta terminar para não perder a recompensa.
          const localCopy = this.engine && !this.engine.finished ? structuredClone(this.save) : guestSnapshot;
          this.saveConflict = {
            uid: user.uid,
            accountSave: structuredClone(cloudSave),
            localSave: localCopy,
          };
          if (hasGuestProgress(localCopy)) {
            persistGuestSave(localCopy);
          }
          if (!this.engine || this.engine.finished) {
            Object.assign(this.save, cloudSave);
            sound.muted = this.save.muted;
          }
          if (this.ritualConfirming || this.ritualPhase === 'waiting') {
            this.clearRitualSlowTimer();
            this.ritualMeshWaitToken += 1;
            this.ritualConfirming = false;
            this.ritualWaitingDismissed = false;
            this.ritualPhase = 'idle';
            this.ritualPulls = null;
          }
          this.syncStatus = 'idle';
          if (!this.engine) this.render();
          return;
        }
        firstCloudRead = false;
        this.pendingGuestSnapshot = null;

        this.cloudReady = true;
        setInsistenceOwner(user.uid);
        clearGuestSave();
        if (cloudSave) {
          this.syncStatus = 'saved';
          // Preserva por união os discoveredCombos descobertos localmente (máx 50, sem repetidos). Nunca soma cristais.
          const mergedCombos = Array.from(
            new Set([...(cloudSave.discoveredCombos ?? []), ...(this.save.discoveredCombos ?? [])])
          ).slice(0, 50);
          const nextSave = { ...cloudSave, discoveredCombos: mergedCombos };
          const unchanged = JSON.stringify(nextSave) === JSON.stringify(this.save);
          if (!unchanged) {
            // Mesmo objeto: a batalha em andamento guarda uma referência a ele. Preserva o capítulo escolhido.
            Object.assign(this.save, nextSave);
            sound.muted = this.save.muted;
          }
          if (unchanged && !clearedSaveErr) {
            this.updateSyncIndicatorDom();
            return;
          }
        } else {
          // Conta nova: leva o progresso deste aparelho e ganha o presente. Só acontece enquanto a conta não tem nada salvo.
          this.save.crystals += NEW_ACCOUNT_CRYSTALS;
          this.giftPending = true;
          this.giftSince = 0;
          void this.syncToCloud();
        }
        if (this.engine || this.isRitualAnimating()) {
          this.updateSyncIndicatorDom();
        } else {
          this.render();
        }
      },
      (errMsg) => {
        this.syncStatus = 'error';
        if (!this.cloudReady) this.cloudLoadFailed = true;
        this.saveErrorNoticeActive = true;
        this.authNotice = { message: errMsg, showExternalLink: false };
        if (this.engine || this.isRitualAnimating()) {
          this.updateSyncIndicatorDom();
        } else {
          this.render();
        }
      }
    );
  }

  private isAccountLoading(): boolean {
    return Boolean(this.user && !this.cloudReady);
  }

  private async ensureSignedInForSave(): Promise<User | null> {
    if (this.user) return this.user;
    const res = await signInWithGoogle();
    if (res.user) {
      this.user = res.user;
      this.authNotice = null;
      this.saveErrorNoticeActive = false;
      return res.user;
    }
    if (res.errorMessage) {
      this.saveErrorNoticeActive = false;
      this.authNotice = {
        message: res.errorMessage,
        showExternalLink: Boolean(res.needsExternalBrowser || isEmbeddedPreview()),
      };
      this.render();
    }
    return null;
  }

  private persistProgress(): void {
    if (this.user) {
      if (this.saveConflict) {
        if (hasGuestProgress(this.saveConflict.localSave)) {
          persistGuestSave(this.saveConflict.localSave);
        }
        return;
      }
      if (!this.cloudReady) {
        if (this.pendingGuestSnapshot && hasGuestProgress(this.pendingGuestSnapshot)) {
          persistGuestSave(this.pendingGuestSnapshot);
        } else if (hasGuestProgress(this.save)) {
          persistGuestSave(this.save);
        }
        return;
      }
      void this.syncToCloud();
    } else {
      persistGuestSave(this.save);
    }
  }

  private syncPendingGuestAfterBattleExit(): void {
    if (!this.user) {
      persistGuestSave(this.save);
      return;
    }
    if (this.pendingGuestSnapshot) {
      this.pendingGuestSnapshot = structuredClone(this.save);
      if (hasGuestProgress(this.pendingGuestSnapshot)) {
        persistGuestSave(this.pendingGuestSnapshot);
      }
    }
    if (this.saveConflict) {
      if (hasGuestProgress(this.save)) {
        this.saveConflict.localSave = structuredClone(this.save);
        persistGuestSave(this.saveConflict.localSave);
      } else {
        const acc = this.saveConflict.accountSave;
        this.saveConflict = null;
        this.cloudReady = true;
        setInsistenceOwner(this.user.uid);
        clearGuestSave();
        Object.assign(this.save, acc);
        sound.muted = this.save.muted;
        this.syncStatus = 'saved';
      }
    }
  }

  private async syncToCloud(replace = false): Promise<void> {
    if (!this.user || !this.cloudReady) return;
    this.syncStatus = 'saving';
    this.updateSyncIndicatorDom();
    try {
      if (replace) {
        await persistPlayerSaveToCloud(this.user, this.save, true);
      } else {
        await persistPlayerSaveToCloud(this.user, this.save);
      }
      this.syncStatus = 'saved';
      if (this.saveErrorNoticeActive) {
        this.saveErrorNoticeActive = false;
        this.authNotice = null;
      }
      if (this.engine || this.isRitualAnimating()) {
        this.updateSyncIndicatorDom();
      } else {
        this.render();
      }
    } catch {
      this.syncStatus = 'error';
      this.saveErrorNoticeActive = true;
      this.authNotice = {
        message: 'Não foi possível salvar seu progresso na nuvem. Verifique sua conexão e tente novamente.',
        showExternalLink: false,
      };
      if (this.engine || this.isRitualAnimating()) {
        this.updateSyncIndicatorDom();
      } else {
        this.render();
      }
    }
  }

  private stopBattleLoop(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
      this.resizeHandler = null;
    }
    if (this.keyHandler) {
      window.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
    if (this.arena3D) {
      this.arena3D.dispose();
      this.arena3D = null;
    }
    this.battlePaused = false;
    this.battlePauseReason = null;
    sound.muted = this.save.muted;
    this.engine = null;
  }

  private stopRitualLoop(): void {
    if (this.ritualAutoTimer) {
      window.clearTimeout(this.ritualAutoTimer);
      this.ritualAutoTimer = 0;
    }
    if (this.ritualRaf) {
      cancelAnimationFrame(this.ritualRaf);
      this.ritualRaf = 0;
    }
    if (this.ritual3D) {
      this.ritual3D.dispose();
      this.ritual3D = null;
    }
    if (this.ritualCanvas) {
      const c = this.ritualCanvas;
      this.ritualCanvas = null;
      this.releaseCanvasWebGL(c);
    }
  }

  private releaseCanvasWebGL(canvas: HTMLCanvasElement | null): void {
    if (!canvas) return;
    try {
      const gl =
        (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
        (canvas.getContext('webgl') as WebGLRenderingContext | null);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      // Context already unavailable or released
    }
    canvas.width = 0;
    canvas.height = 0;
  }

  private stopMenu3DShowcases(): void {
    this.titleMeshWaitToken += 1;
    this.lobbyMeshWaitToken += 1;
    if (this.title3D) {
      this.title3D.dispose();
      this.title3D = null;
    }
    if (this.titleCanvas) {
      const c = this.titleCanvas;
      this.titleCanvas = null;
      this.releaseCanvasWebGL(c);
    }
    if (this.leader3D) {
      this.leader3D.dispose();
      this.leader3D = null;
    }
    if (this.leaderCanvas) {
      const c = this.leaderCanvas;
      this.leaderCanvas = null;
      this.releaseCanvasWebGL(c);
    }
    if (this.portal3D) {
      this.portal3D.dispose();
      this.portal3D = null;
    }
    if (this.portalCanvas) {
      const c = this.portalCanvas;
      this.portalCanvas = null;
      this.releaseCanvasWebGL(c);
    }
  }

  private disposeTeamSpotlightViewer(): void {
    if (this.teamTechniqueScrollTimer) {
      window.clearTimeout(this.teamTechniqueScrollTimer);
      this.teamTechniqueScrollTimer = 0;
    }
    if (this.teamTechniqueTimer) {
      window.clearTimeout(this.teamTechniqueTimer);
      this.teamTechniqueTimer = 0;
    }
    if (this.teamSpotlight3D) {
      this.teamSpotlight3D.dispose();
      this.teamSpotlight3D = null;
    }
    if (this.teamSpotlightCanvas) {
      const oldCanvas = this.teamSpotlightCanvas;
      this.teamSpotlightCanvas = null;
      this.releaseCanvasWebGL(oldCanvas);
      oldCanvas.remove();
    }
  }

  private stopTeamSpotlight(): void {
    this.teamMeshWaitToken += 1;
    this.disposeTeamSpotlightViewer();
    if (this.teamSpotlightObserver) {
      this.teamSpotlightObserver.disconnect();
      this.teamSpotlightObserver = null;
    }
    if (this.teamSpotlightVisibilityHandler) {
      document.removeEventListener('visibilitychange', this.teamSpotlightVisibilityHandler);
      this.teamSpotlightVisibilityHandler = null;
    }
    this.teamSpotlightInView = false;
  }

  private stopViewer(): void {
    this.viewerMeshWaitToken += 1;
    if (this.viewerTechniqueTimer) {
      window.clearTimeout(this.viewerTechniqueTimer);
      this.viewerTechniqueTimer = 0;
    }
    if (this.viewer3D) {
      this.viewer3D.dispose();
      this.viewer3D = null;
    }
    if (this.viewerCanvas) {
      const oldCanvas = this.viewerCanvas;
      this.viewerCanvas = null;
      this.releaseCanvasWebGL(oldCanvas);
    }
  }

  private hasBlockingModal(ignoreHero = false): boolean {
    return Boolean(
      (!ignoreHero && this.heroTab) || this.bagTab || this.teamEdit || this.expandedStageId ||
      this.pendingBattleWait ||
        this.viewerCreatureId ||
        this.ritualPhase !== 'idle' ||
        this.battleSummary ||
        this.story ||
        this.saveConflict ||
        this.settingsOpen ||
        this.christmasOpen ||
        this.giftOpen() ||
        this.eloAlbumOpen ||
        this.milestonesOpen ||
        this.summonOddsOpen ||
        this.passModalOpen
    );
  }

  private renderDetailSheet(title: string, arrows: string, tabs: string, content: string, actions: string): string {
    return `<div class="overlay-modal detail-overlay" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="ritual-box detail-box ${tabs ? 'hero-sheet' : ''}">
        <div class="detail-head"><strong>${title}</strong>${arrows}<button id="close-sheet" aria-label="Fechar">✕</button></div>
        ${tabs ? `<div class="detail-tabs">${tabs}</div>` : ''}
        <div class="detail-body">${content}</div>
        ${actions ? `<div class="inspector-actions detail-actions">${actions}</div>` : ''}
      </div>
    </div>`;
  }

  private bindDetails(): void {
    const shell = this.root.querySelector<HTMLElement>('.phone-shell');
    if (!shell) return;
    shell.querySelector('#open-hero')?.addEventListener('click', () => {
      this.sheetOrigin = '#open-hero';
      this.heroTab = 'Resumo';
      this.render(true);
    });
    const id = this.expandedStageId;
    const briefing = shell.querySelector('.stage-briefing');
    if (id && briefing) {
      const stage = STAGES.find(s => s.id === id);
      const play = shell.querySelector<HTMLButtonElement>(`[data-play-stage="${id}"]`);
      const action = play?.disabled ? play.title || 'Aguarde a sincronização' : play?.outerHTML ?? '';
      shell.insertAdjacentHTML('beforeend', this.renderDetailSheet(stage?.name ?? 'Detalhes', '', '', briefing.outerHTML, action));
      briefing.remove();
    }
    const sheet = shell.querySelector<HTMLElement>('.detail-overlay');
    if (sheet) shell.append(sheet);
    const dialog = sheet ?? shell.querySelector<HTMLElement>('#elo-album-modal') ??
      (this.activeTab === 'team' ? shell.querySelector<HTMLElement>('.viewer-modal-box')?.parentElement : null);
    if (!dialog) {
      if (this.sheetOrigin) {
        const origin = shell.querySelector<HTMLElement>(this.sheetOrigin) ?? shell.querySelector<HTMLElement>('#open-hero');
        origin?.focus({preventScroll: true});
        this.sheetOrigin = '';
      }
      return;
    }
    for (const child of Array.from(shell.children)) {
      if (child instanceof HTMLElement && child !== dialog) child.inert = true;
    }
    const body = shell.querySelector<HTMLElement>('#screen-body');
    if (body) body.style.overflowY = 'hidden';
    const scroll = dialog.querySelector<HTMLElement>('.detail-body');
    if (scroll) {
      const updateFade = () => scroll.classList.toggle('continues', scroll.scrollHeight - scroll.scrollTop > scroll.clientHeight + 2);
      scroll.addEventListener('scroll', updateFade);
      requestAnimationFrame(updateFade);
    }
    const close = () => this.handleBackNavigation();
    dialog.querySelector('#close-sheet')?.addEventListener('click', close);
    if (dialog.id !== 'elo-album-modal') dialog.addEventListener('click', e => {
      if (e.target === dialog) close();
    });
    dialog.querySelectorAll<HTMLButtonElement>('[data-hero-tab]').forEach(btn => {
      btn.onclick = () => {
        this.heroTab = btn.dataset.heroTab as typeof this.heroTab;
        this.render(true);
      };
    });
    dialog.querySelectorAll<HTMLButtonElement>('[data-step]').forEach(btn => {
      btn.onclick = () => {
        const owned = CREATURE_LIST.filter(c => this.save.owned[c.id]);
        const shown = owned.filter(c => !this.rosterElement || c.element === this.rosterElement);
        // A ficha também abre pelo time, com alguém de fora do filtro
        const list = shown.some(c => c.id === this.inspectedId) ? shown : owned;
        const index = list.findIndex(c => c.id === this.inspectedId);
        this.inspectedId = list[(index + Number(btn.dataset.step) + list.length) % list.length].id;
        this.render(true);
        this.root.querySelector<HTMLElement>(`[data-step="${btn.dataset.step}"]`)?.focus({preventScroll: true});
      };
    });
    dialog.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'Tab') {
        const items = Array.from(dialog.querySelectorAll<HTMLElement>('button:enabled, a[href], [tabindex="0"]'))
          .filter(el => el.getClientRects().length);
        const first = items[0], last = items[items.length - 1];
        if (document.activeElement === (e.shiftKey ? first : last)) {
          e.preventDefault();
          (e.shiftKey ? last : first)?.focus({preventScroll: true});
        }
      }
    });
    dialog.querySelector<HTMLElement>('[aria-pressed="true"][data-hero-tab], #btn-elo-album-close, #btn-viewer-close, #close-sheet:only-of-type')?.focus({preventScroll: true});
  }

  private applyDeferredAssets(): void {
    this.root.querySelectorAll<HTMLElement>('[data-bg-key]').forEach((el) => {
      const key = el.dataset.bgKey as BgKey;
      if (!key) return;
      const cached = bgUrlCache[key];
      if (cached) {
        el.style.setProperty('--bg-img', `url("${cached}")`);
        return;
      }
      void loadBgAsset(key).then((url) => {
        if (url && el.isConnected) {
          el.style.setProperty('--bg-img', `url("${url}")`);
        }
      });
    });

    this.root.querySelectorAll<HTMLImageElement>('img[data-img-key]').forEach((img) => {
      const key = img.dataset.imgKey as BgKey;
      if (!key) return;
      const cached = bgUrlCache[key];
      if (cached) {
        img.src = cached;
        return;
      }
      void loadBgAsset(key).then((url) => {
        if (url && img.isConnected) {
          img.src = url;
        }
      });
    });
  }

  private render(preserveScroll = false): void {
    const prevScroll = preserveScroll ? this.root.querySelector<HTMLElement>('#screen-body')?.scrollTop ?? 0 : 0;
    this.stopMenu3DShowcases();
    this.stopRitualLoop();
    this.stopResultAnim();
    this.stopViewer();
    this.stopTeamSpotlight();

    if (this.showTitleScreen && !this.engine) {
      this.renderTitleScreen();
      return;
    }

    if (!this.isAccountLoading()) this.maybeOpenChristmasCard();
    const inArena = Boolean(this.engine);
    const acctLoading = this.isAccountLoading();

    const cloudLoadingBannerHtml =
      !inArena && acctLoading && !this.saveConflict
        ? `
        <div class="cloud-loading-strip ${this.cloudLoadFailed ? 'is-error' : ''}" role="status" aria-live="polite">
          <span>${this.cloudLoadFailed ? 'Não foi possível carregar sua conta.' : 'Carregando sua conta…'}</span>
          ${
            this.cloudLoadFailed
              ? `<button id="btn-retry-cloud" class="cel-btn primary compact-btn">Tentar de novo</button>`
              : ''
          }
        </div>
      `
        : '';

    const authBannerHtml =
      this.authNotice && !inArena
        ? `
        <div class="auth-alert" role="alert">
          <div style="flex:1;">
            <div>${this.authNotice.message}</div>
            ${
              this.authNotice.showExternalLink
                ? `<a class="cel-btn primary" style="margin-top:6px; padding:6px 12px; font-size:12px; text-decoration:none;" href="${getStandaloneAuthUrl()}" target="_blank" rel="noopener noreferrer">Abrir no Navegador para Entrar</a>`
                : ''
            }
          </div>
          <button id="btn-dismiss-alert" class="alert-close" aria-label="Fechar aviso" title="Fechar aviso">✕</button>
        </div>
      `
        : '';

    const accountStripHtml = inArena
      ? ''
      : this.user
        ? `
          <div class="account-strip">
            <div class="account-who">
              <span class="account-dot" aria-hidden="true"></span>
              <span>${(this.user.displayName || 'Invocador').split(' ')[0]}</span>
              <span class="sync-tag">${SVG_CLOUD} ${
                acctLoading ? 'Carregando…' : this.syncStatus === 'saving' ? 'Salvando...' : 'Salvo'
              }</span>
            </div>
            <button id="btn-signout" class="mini-link-btn">Sair</button>
          </div>
        `
        : `
          <div class="account-strip guest">
            <span class="account-guest-msg">${SVG_USER}<span>Conta nova ganha 1 invocação</span></span>
            <button id="btn-signin" class="google-signin-btn" ${!this.authReady || this.isOffline ? 'disabled' : ''}>
              ${SVG_GOOGLE_G}
              <span>Entrar com Google</span>
            </button>
          </div>
        `;

    const tabClass = inArena ? 'arena-mode' : `tab-${this.activeTab}`;
    const screenBgAttr = !inArena && this.activeTab === 'summon' ? 'data-bg-key="portal"' : '';

    const portalHint = this.shouldHighlightPortalNav();

    this.root.innerHTML = `
      <div class="phone-shell ${inArena ? 'in-arena' : ''}">
        <header class="top-bar">
          <div class="brand-mark">
            <div class="brand-crest" aria-hidden="true">
              ${uiIcon(icoCristal, 'brand-crest-ico')}
            </div>
            <div class="brand-text">
              <h1 class="brand-title">PRISMA RIFT</h1>
              <div class="brand-sub">Arena 3D</div>
            </div>
          </div>
          <div class="top-divider" aria-hidden="true"></div>
          <div class="top-actions">
            <div class="top-currencies">
              <div class="currency-item" title="Cristais de Prisma: ${this.save.crystals.toLocaleString('pt-BR')}">
                ${uiIcon(icoCristal, 'hud-ico')}
                <span id="crystal-count" class="num-tabular">${formatHudCurrency(this.save.crystals)}</span>
              </div>
              <div class="currency-item" title="Essência de Evolução: ${this.save.essence.toLocaleString('pt-BR')}">
                ${uiIcon(icoEssencia, 'hud-ico')}
                <span id="essence-count" class="num-tabular">${formatHudCurrency(this.save.essence)}</span>
              </div>
            </div>
            <div class="top-divider compact" aria-hidden="true"></div>
            <div class="top-icon-group">
              <button id="btn-mute" class="icon-btn" aria-label="${this.save.muted ? 'Ativar som' : 'Silenciar som'}" title="${this.save.muted ? 'Ativar som' : 'Silenciar som'}">
                ${uiIcon(this.save.muted ? icoSomDesligado : icoSomLigado, 'hud-ico')}
              </button>
              <button id="btn-open-settings" class="icon-btn settings-icon-btn" aria-label="Abrir ajustes" title="Ajustes">
                ${SVG_SETTINGS}
              </button>
            </div>
          </div>
        </header>

        ${this.renderOfflineBannerHtml()}
        ${accountStripHtml}
        ${cloudLoadingBannerHtml}
        ${authBannerHtml}

        <section id="screen-body" class="screen-body ${tabClass}" ${screenBgAttr}>
          ${inArena ? this.renderArenaShell() : this.renderActiveTab()}
        </section>

        ${
          inArena
            ? ''
            : `
          <nav class="bottom-nav" aria-label="Navegação principal">
            <button class="nav-btn ${this.activeTab === 'battle' ? 'active' : ''}" data-tab="battle" ${this.activeTab === 'battle' ? 'aria-current="page"' : ''}>
              <span class="nav-ico-wrap">${uiIcon(icoBatalha, 'nav-ico-img')}</span>
              <span class="nav-label">Batalha</span>
            </button>
            <button class="nav-btn ${this.activeTab === 'summon' ? 'active' : ''}${portalHint ? ' is-portal-hint' : ''}" data-tab="summon" ${this.activeTab === 'summon' ? 'aria-current="page"' : ''}>
              <span class="nav-ico-wrap">${uiIcon(icoPortal, 'nav-ico-img')}${portalHint ? '<span class="nav-portal-badge" aria-label="Invocação disponível">✦</span>' : ''}</span>
              <span class="nav-label">Portal</span>
            </button>
            <button class="nav-btn ${this.activeTab === 'team' ? 'active' : ''}" data-tab="team" ${this.activeTab === 'team' ? 'aria-current="page"' : ''}>
              <span class="nav-ico-wrap">${uiIcon(icoEquipe, 'nav-ico-img')}${this.activeTab !== 'team' && this.bagIsNew() ? '<span class="nav-portal-badge" aria-label="Novidade na Mochila">✦</span>' : ''}</span>
              <span class="nav-label">Equipe</span>
            </button>
          </nav>
        `
        }

        ${this.battleSummary && !this.story ? this.renderBattleResultModal(this.battleSummary) : ''}
        ${this.ritualPhase === 'waiting' || (this.ritualPhase !== 'idle' && this.ritualPulls) ? this.renderRitualModal() : ''}
        ${this.viewerCreatureId ? this.renderCreatureViewerModal(this.viewerCreatureId) : ''}
        ${this.pendingBattleWait ? this.renderBattleMeshWaitModal(this.pendingBattleWait.stage, Boolean(this.pendingBattleWait.failed)) : ''}
        ${this.saveConflict ? this.renderSaveConflictModal(this.saveConflict) : ''}
        ${this.settingsOpen ? this.renderSettingsModal() : ''}
        ${this.christmasOpen ? this.renderChristmasCard() : ''}
        ${this.giftOpen() ? this.renderGiftModal() : ''}
        ${this.eloAlbumOpen ? this.renderEloAlbumModal() : ''}
        ${this.milestonesOpen ? this.renderMilestonesModal() : ''}
        ${this.summonOddsOpen ? this.renderSummonOddsModal() : ''}
        ${this.passModalOpen && progressConfig.enabled ? this.renderPassModal() : ''}
        ${this.story ? '<div id="story-host" class="overlay-modal story-overlay" role="dialog" aria-modal="true" aria-label="História"></div>' : ''}
        ${this.renderLandscapeGuardModal()}
      </div>
    `;

    this.bindDetails();
    this.applyDeferredAssets();
    this.flashInspector = false;
    if (preserveScroll) {
      const bodyEl = this.root.querySelector<HTMLElement>('#screen-body');
      if (bodyEl) bodyEl.scrollTop = prevScroll;
    }

    this.bindGlobalEvents();
    if (inArena) {
      this.bindArenaCanvas();
    } else if (this.activeTab === 'battle') {
      this.bindBattleLobbyEvents(!preserveScroll);
    } else if (this.activeTab === 'summon') {
      this.bindSummonEvents();
    } else if (this.activeTab === 'team') {
      this.bindTeamEvents();
    }

    if (this.story) this.showStoryLine();
    else if (this.battleSummary) this.bindBattleResultEvents();
    if (this.ritualPhase === 'waiting' || (this.ritualPhase !== 'idle' && this.ritualPulls)) this.bindRitualModalEvents();
    if (this.viewerCreatureId) this.bindCreatureViewerEvents();
    if (this.pendingBattleWait) this.bindBattleMeshWaitEvents();
    if (this.saveConflict) this.bindSaveConflictEvents();
    if (this.settingsOpen) this.bindSettingsModalEvents();
    if (this.giftOpen()) {
      const ok = this.root.querySelector<HTMLButtonElement>('#btn-gift-ok');
      ok?.addEventListener('click', () => this.closeGift());
      ok?.focus({ preventScroll: true });
    }
    if (this.christmasOpen) {
      const ok = this.root.querySelector<HTMLButtonElement>('#btn-christmas-ok');
      ok?.addEventListener('click', () => {
        sound.playSelect();
        this.christmasOpen = false;
        this.render(true);
      });
    }
    if (this.eloAlbumOpen) this.bindEloAlbumEvents();
    if (this.milestonesOpen) this.bindMilestonesEvents();
    if (this.summonOddsOpen) this.bindSummonOddsEvents();
    if (this.passModalOpen && progressConfig.enabled) this.bindPassModalEvents();
    this.syncBackGuard();
  }

  // ---------------- TITLE SCREEN ----------------
  private renderTitleScreen(): void {
    const logoSrc = bgUrlCache.logo ?? '';

    this.root.innerHTML = `
      <div class="phone-shell title-shell">
        <div class="title-screen" data-bg-key="lobby">
          <div class="title-top">
            <img class="title-logo" data-img-key="logo" ${logoSrc ? `src="${logoSrc}"` : ''} alt="PRISMA RIFT" />
            <div class="title-sub-wrap">
              <span class="title-rule" aria-hidden="true"></span>
              <span class="title-sub">Arena 3D</span>
              <span class="title-rule" aria-hidden="true"></span>
            </div>
          </div>
          ${this.renderOfflineBannerHtml()}

          <div class="title-stage">
            <canvas id="title-canvas-3d" class="title-canvas-3d" aria-label="Kitsune Sol, Raijin Kiba e Tsukimi em 3D"></canvas>
            <div class="title-fallback-trio" aria-hidden="true">
              <img class="title-fb left" src="${getCreaturePortrait3D('raijin_kiba')}" alt="" />
              <img class="title-fb right" src="${getCreaturePortrait3D('tsukimi')}" alt="" />
              <img class="title-fb center" src="${getCreaturePortrait3D('kitsune_sol')}" alt="" />
            </div>
          </div>

          <div class="title-footer">
            <button id="btn-title-start" class="title-start-btn" type="button">
              <span class="title-line" aria-hidden="true"></span>
              <span class="title-diamond" aria-hidden="true">◆</span>
              <span class="title-cta-text">Toque para começar</span>
              <span class="title-diamond" aria-hidden="true">◆</span>
              <span class="title-line" aria-hidden="true"></span>
            </button>
          </div>
        </div>
        ${this.renderLandscapeGuardModal()}
      </div>
    `;

    this.applyDeferredAssets();

    const canvas = this.root.querySelector<HTMLCanvasElement>('#title-canvas-3d');
    const stage = this.root.querySelector<HTMLElement>('.title-stage');
    if (canvas) {
      const mountTitle3D = () => {
        stage?.querySelector('.mesh-wait-inline')?.remove();
        stage?.classList.remove('is-mesh-loading');
        const scene3D = createTransparentTitleScene3D(
          canvas,
          () => {
            stage?.classList.remove('has-3d');
          },
          () => {
            if (this.titleCanvas === canvas && stage?.isConnected) stage.classList.add('has-3d');
          }
        );
        if (scene3D) {
          this.titleCanvas = canvas;
          this.title3D = scene3D;
          stage?.classList.add('has-3d');
        }
      };
      if (areMeshesReady(TITLE_TRIO_MESH_IDS)) {
        mountTitle3D();
      } else {
        const token = ++this.titleMeshWaitToken;
        stage?.classList.add('is-mesh-loading');
        stage?.insertAdjacentHTML('beforeend', renderInlineMeshWaitHtml('Preparando criaturas…'));
        void whenMeshesReady(TITLE_TRIO_MESH_IDS).then(() => {
          if (token !== this.titleMeshWaitToken || !this.showTitleScreen || this.engine || !canvas.isConnected) return;
          mountTitle3D();
        });
      }
    }

    const enterGame = () => {
      markTitleSeen();
      this.showTitleScreen = false;
      sound.playSelect();
      this.render();
    };

    this.root.querySelector('#btn-title-start')?.addEventListener('click', (e) => {
      e.stopPropagation();
      enterGame();
    });
    const title = this.root.querySelector<HTMLElement>('.title-screen');
    title?.addEventListener('click', enterGame);
    if (title && !prefersReducedMotion() && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      showRiftIntro(title);
    }
  }

  private renderActiveTab(): string {
    if (this.activeTab === 'battle') return this.renderBattleLobby();
    if (this.activeTab === 'summon') return this.renderSummonTab();
    return this.renderTeamTab();
  }

  private getNextCampaignStageId(): number | null {
    const next = STAGES.find(
      (st) => isStageUnlocked(this.save.clearedStages, st.id) && !this.save.clearedStages.includes(st.id)
    );
    return next ? next.id : null;
  }

  private getActiveChapter(): (typeof CHAPTERS)[number] {
    if (this.selectedChapterId !== null) {
      const explicit = CHAPTERS.find((ch) => ch.id === this.selectedChapterId);
      if (explicit) return explicit;
    }
    const nextStageId = this.getNextCampaignStageId();
    if (nextStageId !== null) {
      const chId = chapterOfStage(nextStageId);
      const byNext = CHAPTERS.find((ch) => ch.id === chId);
      if (byNext) return byNext;
    }
    return CHAPTERS[CHAPTERS.length - 1] ?? CHAPTERS[0];
  }

  // ---------------- BATTLE LOBBY ----------------
  /** Missão de resgate do capítulo aberto, ou da Torre com 0. */
  private renderRescue(chapter: number): string {
    const r = activeRescues().find((x) => x.chapter === chapter);
    if (!r) return '';
    const hero = CREATURES[r.hero as CreatureVisualId];
    const owned = Boolean(this.save.owned[hero.id]);
    const n = rescueCount(this.save, r);
    return `
      <button type="button" class="rescue-card ${owned ? 'is-done' : ''}" data-open-viewer="${hero.id}" aria-label="Resgate de ${hero.name}: ${owned ? 'concluído' : `${rescueText(r)}, ${n} de ${r.goal}`}">
        ${renderFramedPortrait(hero.id, 'rescue-frame')}
        <span class="rescue-copy">
          <span class="rescue-kicker">RESGATE · ${ROLE_CLEAN_LABEL[hero.role]}</span>
          <strong>${hero.name}</strong>
          <span class="rescue-goal">${owned ? 'Já luta ao seu lado!' : `${rescueText(r)}.`}</span>
        </span>
        <span class="rescue-count num-tabular">${owned ? '✓' : `${n}/${r.goal}`}</span>
      </button>`;
  }

  private renderBattleLobby(): string {
    // Adianta os modelos da equipe com calma aqui, para o toque em JOGAR não travar
    for (const id of [...ownedSquad(this.save), ownedGuardian(this.save)]) if (id) void warmCreature(id);
    const ownedCount = Object.keys(this.save.owned).length;
    const towerUnlocked = isTowerUnlocked(this.save);
    const cap1Stages = CHAPTERS[0].stageIds;
    const cap1Cleared = cap1Stages.filter((id) => this.save.clearedStages.includes(id)).length;
    const modeSwitcher = `
      <div class="mode-toggle" role="tablist" aria-label="Modo de batalha">
        <button class="mode-tab ${this.battleMode === 'campaign' ? 'active' : ''}" data-mode="campaign" role="tab" aria-selected="${this.battleMode === 'campaign'}">
          <span>Campanha</span>
        </button>
        <button class="mode-tab ${this.battleMode === 'tower' ? 'active' : ''} ${!towerUnlocked ? 'is-locked' : ''}" data-mode="tower" role="tab" aria-selected="${this.battleMode === 'tower'}">
          ${uiIcon(icoTorre, 'mode-ico')}
          <span>${towerUnlocked ? 'Torre do Eco' : '🔒 Torre do Eco'}</span>
        </button>
      </div>
    `;

    if (this.battleMode === 'tower') {
      if (!towerUnlocked) {
        return `
          <div class="lobby-top-scene tower-scene" data-bg-key="lobby">
            ${modeSwitcher}

            <div class="tower-card tower-locked-card">
              <div class="tower-best-row">
                <span class="banner-tag">${uiIcon(icoTorre, 'inline-ico-lg')} 🔒 TRANCADA</span>
                <span class="tag-badge num-tabular">Capítulo 1: ${cap1Cleared}/${cap1Stages.length}</span>
              </div>
              <h2 class="tower-heading">Torre do Eco</h2>
              <p class="tower-desc">
                <strong>Vença o capítulo 1 para abrir</strong> a Torre do Eco e subir andar por andar contra chefes 3D por Cristais, Essência e Relíquias garantidas.
              </p>
              <div class="tower-unlock-progress">
                <div class="tower-unlock-head num-tabular">
                  <span>Progresso · ${CHAPTERS[0].name}</span>
                  <strong>${cap1Cleared}/${cap1Stages.length}</strong>
                </div>
                <div class="chapter-progress-track tower-unlock-track" aria-hidden="true">
                  <div class="chapter-progress-fill" style="width:${Math.round((cap1Cleared / Math.max(1, cap1Stages.length)) * 100)}%"></div>
                </div>
              </div>
              <button id="btn-goto-cap1" class="cel-btn primary full-btn" style="margin-top:12px;">
                ▶ IR PARA O CAPÍTULO 1
              </button>
            </div>
          </div>
        `;
      }

      const towerMaxed = this.save.towerBestFloor >= MAX_TOWER_FLOOR;
      const targetFloor = towerMaxed ? MAX_TOWER_FLOOR : this.save.towerBestFloor + 1;
      const preview = createTowerStage(targetFloor);
      const scaleText = `${Math.round((preview.statScale ?? 1) * 100)}%`;
      const blockedByCloud = this.isAccountLoading();
      return `
        <div class="lobby-top-scene tower-scene" data-bg-key="lobby">
          ${modeSwitcher}

          <div class="tower-card">
            <div class="tower-best-row">
              <span class="banner-tag">${uiIcon(icoTorre, 'inline-ico-lg')} ${towerMaxed ? '✦ Torre concluída' : preview.subtitle.split(' · ')[0]}</span>
              <span class="tag-badge cleared num-tabular">Recorde: Andar ${this.save.towerBestFloor}</span>
            </div>
            <h2 class="tower-heading">${towerMaxed ? `Torre concluída · Andar ${MAX_TOWER_FLOOR}` : `Torre do Eco · Andar ${targetFloor}`}</h2>
            <p class="tower-desc">
              ${
                towerMaxed
                  ? `Você alcançou o topo da Torre do Eco! Repita o último andar (${MAX_TOWER_FLOOR}) quando quiser por Cristais, Essência e Relíquias.`
                  : preview.rule
                    ? `<strong>${preview.rule.name}</strong> · ${preview.rule.desc}`
                    : 'Vença as quatro ondas para ganhar <strong>Cristais, Essência e uma Relíquia</strong>.'
              }
            </p>

            <div class="stage-meta tower-meta">
              <span class="tag-badge">Chefe: ${preview.bossName}</span>
              <span class="tag-badge num-tabular">Força ${scaleText}</span>
              <span class="tag-badge reward num-tabular">${uiIcon(icoCristal, 'inline-ico')} +${preview.rewardFirst}</span>
              <span class="tag-badge num-tabular">${uiIcon(icoEssencia, 'inline-ico')} +${preview.essenceReward}</span>
              <span class="tag-badge cleared">${uiIcon(icoReliquia, 'inline-ico')} 1 Relíquia</span>
            </div>

            <button id="btn-play-tower" class="cel-btn primary full-btn" ${blockedByCloud ? 'disabled' : ''}>
              ${uiIcon(icoBatalha, 'btn-ico')}
              <span>${towerMaxed ? `↻ REPETIR ANDAR ${MAX_TOWER_FLOOR}` : `DESAFIAR ANDAR ${targetFloor}`}</span>
            </button>
            ${
              this.save.towerBestFloor >= 1
                ? `<button id="btn-replay-tower-1" class="cel-btn ghost full-btn" style="margin-top:8px;" ${blockedByCloud ? 'disabled' : ''}>↻ Repetir Andar 1 (Relíquias e Essência)</button>`
                : ''
            }
          </div>

          ${this.renderRescue(0)}

          <div class="cel-card tower-bosses-card">
            <div class="section-header-inline">
              <span>Chefes 3D em rotação</span>
              <span class="num-tabular">${preview.waves.length} ondas por andar</span>
            </div>
            <ul class="boss-rotation-list">
              <li>${uiIcon(icoFaisca, 'inline-ico')} <span><strong>Soberano da Tempestade:</strong> Raios em cruz e ataques duplos!</span></li>
              <li>${uiIcon(icoMare, 'inline-ico')} <span><strong>Arconte de Cristal:</strong> Invoca Cristais Curativos — destrua-os primeiro!</span></li>
              <li>${uiIcon(icoBrisa, 'inline-ico')} <span><strong>Golem Ancestral</strong> · Saia da área marcada antes do terremoto.</span></li>
              <li>${uiIcon(icoChama, 'inline-ico')} <span><strong>Drakon Solar e Serpente Glacial:</strong> Escudos de quebra e fúria com metade da vida!</span></li>
            </ul>
          </div>
        </div>
      `;
    }

    const leaderId = ownedSquad(this.save)[0] ?? 'kitsune_sol';
    const leader = CREATURES[leaderId];
    const leaderQuotes = [leader.lobbyQuote, leader.battleShout, leader.summonQuote];
    const currentQuote = leaderQuotes[this.lobbyQuoteStep % leaderQuotes.length];

    const nextStageId = this.getNextCampaignStageId();
    const activeChapter = this.getActiveChapter();
    const chapterStages = activeChapter.stageIds
      .map((id) => STAGES.find((s) => s.id === id))
      .filter((s): s is StageDef => Boolean(s));
    const chapterClearedCount = activeChapter.stageIds.filter((id) => this.save.clearedStages.includes(id)).length;
    const totalClearedCampaign = STAGES.filter((s) => this.save.clearedStages.includes(s.id)).length;

    const progressOn = progressConfig.enabled;
    const chapterTabsHtml = CHAPTERS.map((ch) => {
      const chCleared = ch.stageIds.filter((id) => this.save.clearedStages.includes(id)).length;
      const chTotal = ch.stageIds.length;
      const chAnyUnlocked = ch.stageIds.some((id) => isStageUnlocked(this.save.clearedStages, id));
      const chDone = chCleared === chTotal;
      const isSelected = ch.id === activeChapter.id;
      const hasNext = nextStageId !== null && ch.stageIds.includes(nextStageId);
      const chStars = progressOn ? chapterStars(this.save, ch.id) : 0;
      const chMaxStars = chTotal * 3;
      return `
        <button
          type="button"
          class="chapter-tab ${isSelected ? 'active' : ''} ${chDone ? 'done' : ''} ${!chAnyUnlocked ? 'locked' : ''} ${hasNext ? 'has-next' : ''}"
          data-chapter="${ch.id}"
          role="tab"
          aria-selected="${isSelected}"
        >
          <span class="chapter-tab-label">Cap. ${ch.id}</span>
          <span class="chapter-tab-prog num-tabular">${
            progressOn
              ? !chAnyUnlocked ? '🔒' : `${uiIcon(icoEstrelaCheia, 'star-mini-ico')}${chStars}/${chMaxStars}`
              : `${chDone ? '✓ ' : !chAnyUnlocked ? '🔒 ' : ''}${chCleared}/${chTotal}`
          }</span>
        </button>
      `;
    }).join('');

    const blockedByCloud = this.isAccountLoading();
    const stagesHtml = chapterStages
      .map((st, idxInChapter) => {
        const cleared = this.save.clearedStages.includes(st.id);
        const unlocked = isStageUnlocked(this.save.clearedStages, st.id);
        const isNext = st.id === nextStageId;
        const isExpanded = this.expandedStageId === st.id;
        const stars = '★'.repeat(st.difficulty);
        const bgKey = getStageBgKey(st);
        const rewardAmount = cleared ? st.rewardRepeat : st.rewardFirst;
        const prevStage = neighborStage(st.id, -1);
        const variants = getStageVariants(st);
        const mobTypes = getStageMobArchetypes(st);
        const finalIsCaptain = isStageFinalCaptain(st);
        const finalWaveNum = st.waves.length;
        const recLv = getRecommendedSquadLevel(st);
        const stStarBits = progressOn ? stageStars(this.save, st.id) : 0;
        const stChallenge = progressOn ? challengeText(st.id) : '';
        const stChallengeSpec = STAGE_CHALLENGES[st.id];
        const stageStarsChecklistHtml = progressOn
          ? `
            <div class="stage-stars-checklist" aria-label="Estrelas desta fenda">
              <div class="stage-stars-checklist-head">
                <span>Estrelas da fenda</span>
                ${renderStageStarsRowHtml(stStarBits, 0, 'sm')}
              </div>
              <div class="star-goal-row ${(stStarBits & STAR_WIN) ? 'is-met' : ''}">
                ${uiIcon((stStarBits & STAR_WIN) ? icoEstrelaCheia : icoEstrelaVazia, 'star-goal-ico')}
                ${uiIcon(icoPasseVitoria, 'star-goal-kind-ico')}
                <span>Vencer a fenda</span>
              </div>
              <div class="star-goal-row ${(stStarBits & STAR_SAFE) ? 'is-met' : ''}">
                ${uiIcon((stStarBits & STAR_SAFE) ? icoEstrelaCheia : icoEstrelaVazia, 'star-goal-ico')}
                ${uiIcon(icoNinguemCaiu, 'star-goal-kind-ico')}
                <span>Ninguém cair</span>
              </div>
              ${
                stChallenge
                  ? `<div class="star-goal-row ${(stStarBits & STAR_CHALLENGE) ? 'is-met' : ''}">
                      ${uiIcon((stStarBits & STAR_CHALLENGE) ? icoEstrelaCheia : icoEstrelaVazia, 'star-goal-ico')}
                      ${uiIcon(stChallengeSpec ? getMissionCounterIcon(stChallengeSpec.counter) : icoPasseElo, 'star-goal-kind-ico')}
                      <span>${stChallenge}</span>
                    </div>`
                  : ''
              }
            </div>
          `
          : '';
        const insistenceCompactHtml = unlocked && !cleared ? renderInsistenceHelpHtml(st.id, true) : '';
        const insistenceFullHtml = renderInsistenceHelpHtml(st.id, false);

        const stateClass = !unlocked ? 'is-locked' : isNext ? 'is-next' : cleared ? 'is-cleared' : 'is-available';
        const statusBadgeHtml = !unlocked
          ? `<span class="stage-status-pill locked">🔒 Trancada</span>`
          : isNext
            ? `<span class="stage-status-pill next">✦ Próxima</span>`
            : cleared
              ? `<span class="stage-status-pill cleared">✓ Vencida</span>`
              : `<span class="stage-status-pill available">Disponível</span>`;

        const stageRoleTagHtml = finalIsCaptain
          ? `<span class="stage-encounter-pill is-captain">Minichefe final</span>`
          : `<span class="stage-encounter-pill is-boss">Chefe</span>`;

        const ruleChipHtml = st.rule
          ? `<div class="stage-rule-preview"><span class="rule-pill-label">✦ ${st.rule.name}</span>${insistenceCompactHtml}</div>`
          : insistenceCompactHtml
            ? `<div class="stage-rule-preview">${insistenceCompactHtml}</div>`
            : '';

        const enemyStripHtml =
          mobTypes.length > 0
            ? `<div class="briefing-enemies">
                <div class="briefing-variants-title">Inimigos da fenda:</div>
                <div class="enemy-chip-row">${mobTypes
                  .map(
                    (arch) =>
                      `<span class="enemy-mini-chip">${renderEnemyMiniPortrait(arch)}<span>${ENEMY_META[arch]?.label ?? arch}</span></span>`
                  )
                  .join('')}</div>
              </div>`
            : '';

        const briefingHtml = isExpanded
          ? `
            <div class="stage-briefing" id="stage-briefing-${st.id}">
              ${insistenceFullHtml}
              ${stageStarsChecklistHtml}
              <div class="briefing-sub">${st.subtitle} · <strong class="briefing-rec-lv num-tabular">Nível indicado: ${recLv}+</strong></div>
              ${
                st.rule
                  ? `<div class="briefing-rule"><strong>✦ ${st.rule.name}:</strong> ${st.rule.desc}</div>`
                  : ''
              }
              <div class="briefing-bosses">
                ${st.miniBoss ? `<span class="briefing-chip"><strong>Minichefe (Onda 3):</strong> ${st.miniBoss}</span>` : ''}
                ${
                  finalIsCaptain
                    ? `<span class="briefing-chip captain"><strong>Minichefe final (Onda ${finalWaveNum}):</strong> ${st.bossName}</span>`
                    : `<span class="briefing-chip boss"><strong>Chefe (Onda ${finalWaveNum}):</strong> ${st.bossName}</span>`
                }
              </div>
              ${enemyStripHtml}
              ${progressOn ? `<div class="briefing-enemies"><div class="briefing-variants-title">Pode vir com você:</div>
                <div class="bag-loot">${stageFriends(st).map((f) => `<span class="bag-loot-chip">${bagIcon(f.id)}${f.name}</span>`).join('')}${dropsCore(st) ? `<span class="bag-loot-chip is-item">${bagIcon('nucleo')}Núcleo de Fenda</span>` : ''}${GEAR_SLOTS.map((slot) => (stageGearSet(st) ? `<span class="bag-loot-chip is-item">${bagIcon(`${slot}_${stageGearSet(st)!.id}`)}${stageGearSet(st)![slot]}</span>` : '')).join('')}</div></div>` : ''}
              <div class="briefing-variants">
                <div class="briefing-variants-title">Variações nesta fenda:</div>
                ${
                  variants.length > 0
                    ? `<div class="variant-list">${variants
                        .map((v) => {
                          const meta = MOB_VARIANTS[v];
                          return `<div class="variant-row"><span class="variant-badge" style="--v-color:${meta.color};">${meta.name}</span><span class="variant-desc">${meta.desc}</span></div>`;
                        })
                        .join('')}</div>`
                    : `<div class="variant-none">Inimigos padrão (sem variações especiais).</div>`
                }
              </div>
            </div>
          `
          : '';

        return `
          <article class="stage-card ${stateClass} ${isExpanded ? 'is-expanded' : ''}" data-stage-card="${st.id}">
            <div class="stage-head stage-theme-${st.theme} stage-bg-${st.id}" data-bg-key="${bgKey}">
              <div class="stage-scrim" aria-hidden="true"></div>
              <div class="stage-content">
                <button
                  type="button"
                  class="stage-info-trigger"
                  data-toggle-stage-info="${st.id}"
                  aria-expanded="${isExpanded}"
                  aria-controls="stage-briefing-${st.id}"
                >
                  <div class="stage-title-row">
                    <span class="stage-step-num num-tabular">${idxInChapter + 1}/${chapterStages.length}</span>
                    <h3 class="stage-name">${st.name}</h3>
                    ${statusBadgeHtml}
                    ${progressOn && (unlocked || cleared) ? `<span class="stage-stars-pill">${renderStageStarsRowHtml(stStarBits, 0, 'sm')}</span>` : ''}
                  </div>
                  ${ruleChipHtml}
                  ${
                    !unlocked && prevStage
                      ? `<div class="stage-lock-reason">Vença <strong>${prevStage.name}</strong> para abrir esta fenda.</div>`
                      : `<div class="stage-meta-line num-tabular">
                          ${stageRoleTagHtml}
                          <span class="meta-sep" aria-hidden="true">|</span>
                          <span class="meta-chunk stage-rec-chip">Nv. ${recLv}+</span>
                          ${
                            progressOn
                              ? ''
                              : `<span class="meta-sep" aria-hidden="true">|</span>
                                 <span class="meta-chunk"><span class="gold-stars" aria-label="Dificuldade ${st.difficulty} de 3">${stars}</span></span>`
                          }
                          <span class="stage-loot">
                            <span class="meta-chunk">${uiIcon(icoCristal, 'inline-ico')} +${rewardAmount}</span>
                            <span class="meta-chunk">${uiIcon(icoEssencia, 'inline-ico')} +${st.essenceReward}</span>
                            <span class="meta-chunk">${uiIcon(icoReliquia, 'inline-ico')}</span>
                          </span>
                        </div>`
                  }
                  <div class="stage-details-cue">${isExpanded ? '▲ Ocultar detalhes' : '▾ Detalhes e inimigos'}</div>
                </button>
                <div class="stage-actions">
                  ${
                    unlocked
                      ? `<button class="cel-btn ${isNext || !cleared ? 'primary' : 'ghost'} stage-play-btn" data-play-stage="${st.id}" ${blockedByCloud ? 'disabled' : ''}>JOGAR</button>`
                      : `<button class="cel-btn locked-btn stage-play-btn" data-play-stage="${st.id}" disabled aria-disabled="true" title="Vença ${prevStage ? prevStage.name : 'a fase anterior'} primeiro">🔒</button>`
                  }
                  ${cleared && STAGE_STORY[st.id] ? `<button class="story-replay-btn" data-story-stage="${st.id}">História</button>` : ''}
                </div>
              </div>
            </div>
            ${briefingHtml}
          </article>
        `;
      })
      .join('');

    const lobbyGoal = computeNextLobbyGoal(this.save);
    const lobbyGoalHtml = lobbyGoal
      ? `
        <button type="button" id="btn-lobby-goal" class="lobby-goal-strip" data-goal-action="${lobbyGoal.action}">
          <span class="lobby-goal-ico">${uiIcon(lobbyGoal.icon, 'inline-ico')}</span>
          <span class="lobby-goal-kicker">${lobbyGoal.kicker}</span>
          <span class="lobby-goal-label">${lobbyGoal.label}</span>
          <span class="lobby-goal-prog num-tabular">${lobbyGoal.progress}</span>
          <span class="lobby-goal-arrow" aria-hidden="true">→</span>
        </button>
      `
      : '';

    const gestureStripHtml =
      this.save.clearedStages.length === 0
        ? `
          <div class="gesture-strip" aria-label="Controles rápidos">
            <div class="gesture-chip">
              ${SVG_GESTURE_DRAG}
              <span>Arrastar · Esquiva</span>
            </div>
            <div class="gesture-chip">
              ${SVG_GESTURE_TAP}
              <span>Tocar · Técnica</span>
            </div>
            ${ownedSquad(this.save).length > 1 ? `<div class="gesture-chip">${SVG_GESTURE_LINK}<span>Ligar · Elo</span></div>` : ''}
          </div>
        `
        : '';

    const passLobbyStripHtml = progressOn && this.save.clearedStages.length > 0
      ? (() => {
          const today = passDay();
          const outdated = passOutdated(this.save);
          const pLvl = passLevel(this.save);
          const pPts = passPoints(this.save);
          const daysLeft = today !== null ? PASS_DAYS - today : 0;
          const passReadyCount = getUnclaimedPassLevels(this.save).length;
          const journeyReadyCount = getUnclaimedJourneySteps(this.save).length;
          const totStars = totalStars(this.save);
          const maxStars = STAGES.length * 3;
          return `
            <div class="pass-lobby-bar" aria-label="Passe da Maré e Jornada do Invocador">
              <button type="button" id="btn-open-pass" class="pass-lobby-btn is-pass">
                ${uiIcon(icoPasse, 'pass-lobby-ico')}
                <div class="pass-lobby-copy">
                  <span class="pass-lobby-title">${
                    outdated
                      ? 'Passe da Maré'
                      : today !== null
                        ? `Passe · Nv. ${pLvl}`
                        : 'Passe da Maré'
                  }</span>
                  <span class="pass-lobby-sub num-tabular">${
                    outdated
                      ? 'Atualize o jogo'
                      : today !== null
                        ? `${daysLeft}d · ${pPts.toLocaleString('pt-BR')} pts`
                        : 'Em breve'
                  }</span>
                </div>
                ${passReadyCount > 0 ? `<span class="claim-alert-dot num-tabular" aria-label="${passReadyCount} prêmios disponíveis">${passReadyCount}</span>` : ''}
              </button>
              <button type="button" id="btn-open-journey" class="pass-lobby-btn is-journey">
                ${uiIcon(icoMarcoJornada, 'pass-lobby-ico')}
                <div class="pass-lobby-copy">
                  <span class="pass-lobby-title">Jornada</span>
                  <span class="pass-lobby-sub num-tabular">${uiIcon(icoEstrelaCheia, 'star-mini-ico')} ${totStars}/${maxStars}</span>
                </div>
                ${journeyReadyCount > 0 ? `<span class="claim-alert-dot num-tabular" aria-label="${journeyReadyCount} marcos disponíveis">${journeyReadyCount}</span>` : ''}
              </button>
            </div>
          `;
        })()
      : '';

    const activeChapterStars = progressOn ? chapterStars(this.save, activeChapter.id) : 0;
    const activeChapterMaxStars = activeChapter.stageIds.length * 3;

    return `
      <div class="lobby-top-scene${christmasYear() ? ' is-snowing' : ''}" data-bg-key="lobby">
        ${modeSwitcher}

        <div class="leader-hero">
          <button type="button" class="leader-figure" data-open-viewer="${leader.id}" aria-label="Ver ${leader.name} em 3D 360°" title="Ver ${leader.name} em 3D 360°">
            <canvas id="leader-canvas-3d" class="leader-canvas-3d" aria-hidden="true"></canvas>
            <div class="leader-portrait-fallback">
              ${renderFramedPortrait(leader.id, 'leader-fb-frame')}
            </div>
          </button>
          <div class="leader-dialog-col">
            <div class="leader-name-row">
              <div class="leader-name-plate">
                <span>${leader.name} · Líder</span>
              </div>
              <button type="button" class="leader-3d-btn" data-open-viewer="${leader.id}" aria-label="Abrir visualizador 3D de ${leader.name}">
                ${SVG_SEARCH}
                <span>3D</span>
              </button>
            </div>
            <button type="button" id="btn-cycle-quote" class="leader-bubble" title="Toque para ouvir outra fala!">
              <span class="leader-bubble-quote">“${currentQuote}”</span>
            </button>
          </div>
        </div>

        ${passLobbyStripHtml}
        ${lobbyGoalHtml}
      </div>

      ${gestureStripHtml}

      <div class="lobby-stages-wrap">
        <div class="section-banner compact-banner">
          <div class="section-banner-title">
            <h2>Fendas</h2>
            <span class="section-banner-sub num-tabular">${totalClearedCampaign}/${STAGES.length} fendas · ${ownedCount}/${CREATURE_LIST.length} criaturas · ${this.save.discoveredCombos.length} Elos</span>
          </div>
        </div>

        <div class="chapter-tabs" role="tablist" aria-label="Capítulos da campanha">
          ${chapterTabsHtml}
        </div>

        <div class="chapter-heading-bar">
          <div class="chapter-heading-text">
            <span class="chapter-kicker">CAPÍTULO ${activeChapter.id}</span>
            <strong class="chapter-title">${activeChapter.name}</strong>
          </div>
          <div class="chapter-progress-box num-tabular">
            <span>${
              progressOn
                ? `${uiIcon(icoEstrelaCheia, 'star-mini-ico')} ${activeChapterStars}/${activeChapterMaxStars}`
                : `${chapterClearedCount}/${activeChapter.stageIds.length}`
            }</span>
            <div class="chapter-progress-track" aria-hidden="true">
              <div class="chapter-progress-fill" style="width:${Math.round(
                ((progressOn ? activeChapterStars : chapterClearedCount) /
                  Math.max(1, progressOn ? activeChapterMaxStars : activeChapter.stageIds.length)) *
                  100
              )}%"></div>
            </div>
          </div>
        </div>

        ${this.renderRescue(activeChapter.id)}

        <div class="stage-list">
          ${stagesHtml}
        </div>
      </div>
    `;
  }

  private renderArenaShell(): string {
    if (!this.engine) return '';
    const combatUnits = this.engine.units.filter((u) => !u.isGuardian);
    const skillButtons = combatUnits
      .map(
        (u, idx) => `
          <button class="skill-btn" data-skill-idx="${idx}" title="${u.def.name}: ${u.def.skillName}">
            <span class="skill-el-badge" aria-hidden="true">${uiIcon(ELEMENT_ICONS[u.def.element], 'skill-el-ico')}</span>
            <img class="skill-portrait" src="${getCreaturePortraitSoon(u.def.id)}" alt="${u.def.name}" />
            <span class="skill-status num-tabular" data-skill-status="${idx}">Pronto!</span>
            <div class="skill-prisma-track"><div class="skill-prisma-fill" data-skill-prisma="${idx}" style="width:${Math.round(u.prisma)}%"></div></div>
          </button>
        `
      )
      .join('');

    const tutActive = this.engine.tutorialActive;
    const hideTitle = Boolean(this.engine.tutorial);

    return `
      <div class="arena-wrap">
        <div class="arena-toolbar">
          <div class="arena-toolbar-left">
            <button id="btn-exit-battle" class="arena-tool-btn">← Sair</button>
            <button id="btn-pause-battle" class="arena-tool-btn arena-pause-btn" type="button" aria-label="Pausar batalha" title="Pausar">${SVG_PAUSE}</button>
          </div>
          <span id="arena-stage-title" class="arena-stage-title${hideTitle ? ' hidden' : ''}">${this.engine.stage.name}</span>
          <div class="arena-toolbar-right">
            <button id="btn-tutorial-skip" class="arena-tool-btn tutorial-skip-btn${hideTitle ? '' : ' hidden'}" type="button" title="Pular tutorial">Pular</button>
            <button id="btn-speed-toggle" class="speed-pill ${!tutActive && this.engine.speedMult > 1 ? 'fast' : ''}" ${tutActive ? 'disabled title="Velocidade fixa em 1x durante o tutorial"' : 'title="Velocidade de Combate"'}>${tutActive ? 1 : this.engine.speedMult}x</button>
          </div>
        </div>
        <div class="arena-canvas-box">
          <canvas id="battle-canvas-3d"></canvas>
          <canvas id="battle-canvas-hud"></canvas>
          <div id="arena-tutorial-layer" class="arena-tutorial-layer hidden" aria-hidden="true"></div>
          <div id="arena-wave-wait" class="arena-wave-wait hidden" role="status" aria-live="polite">
            <div class="arena-wave-wait-row">
              <span class="arena-wave-wait-crystal">${SVG_OPENING_CRYSTAL}</span>
              <span id="arena-wave-wait-text">Preparando próxima onda…</span>
            </div>
            <div id="arena-wave-wait-actions" class="arena-wave-wait-actions hidden">
              <button id="btn-wave-retry" type="button" class="cel-btn primary compact-btn">Tentar de novo</button>
              <button id="btn-wave-exit" type="button" class="cel-btn ghost compact-btn">Sair da luta</button>
            </div>
          </div>
          <div id="arena-coach-pill" class="arena-coach-pill hidden" role="status" aria-live="polite"></div>
          <div id="arena-floating-actions" class="arena-floating-actions">
            <button id="btn-quick-elo" class="quick-elo-btn hidden" title="Disparar Elo de Ressonância">✦ ELO</button>
            <button id="btn-quick-portal" class="quick-portal-btn hidden" title="Chamar Guardião do Portal">✦ GUARDIÃO</button>
          </div>
        </div>
        <div id="skill-dock" class="skill-dock">
          ${skillButtons}
          <div id="tutorial-skill-pointer" class="tutorial-skill-pointer hidden" aria-hidden="true">
            ${renderTutorialSkillPointerSvg()}
          </div>
        </div>
        <div id="blessing-modal-host"></div>
        <div id="battle-pause-host"></div>
      </div>
    `;
  }

  private markPortalVisited(): void {
    if (this.portalVisited) return;
    this.portalVisited = true;
    try {
      localStorage.setItem(PORTAL_VISITED_KEY, '1');
    } catch {
      /* ignore */
    }
  }

  private shouldHighlightPortalNav(): boolean {
    if (this.activeTab !== 'battle' || this.portalVisited) return false;
    return this.save.clearedStages.length > 0 && isPortalOpen(this.save) && this.save.totalSummons === 0 && this.save.crystals >= 160;
  }

  // ---------------- SUMMON (GACHA) TAB ----------------
  private renderSummonTab(): string {
    const portalOpen = isPortalOpen(this.save);
    if (portalOpen) this.markPortalVisited();
    const epicPct = Math.min(100, (this.save.pityEpic / 10) * 100);
    const legPct = Math.min(100, (this.save.pityLegend / 60) * 100);

    const featuredIds: CreatureVisualId[] = ['ignis_rex', 'tsukimi', 'sylphina'];
    const featuredHtml = featuredIds
      .map((cid) => {
        const def = CREATURES[cid];
        return `
          <button type="button" class="featured-mini" data-open-viewer="${cid}" title="Inspecionar ${def.name} em 3D 360°">
            ${renderFramedPortrait(cid, 'featured-frame')}
            <span class="featured-plate">${def.name} <span class="gold-stars">5★</span></span>
          </button>
        `;
      })
      .join('');

    return `
      <div class="portal-layout">
        <div class="portal-header">
          <div class="portal-banner-tag">✦ Lendárias para conhecer · Toque para ver em 3D</div>
          <h2 class="portal-title">
            <span>Fenda Prismática</span>
            <span class="portal-title-line2"><i class="title-dash" aria-hidden="true"></i>do Alvorecer<i class="title-dash" aria-hidden="true"></i></span>
          </h2>
          <p class="portal-subtitle">
            ${portalOpen ? 'Quebre o cristal para invocar. Repetidas sobem estrelas ou viram Essência!' : 'As invocações ainda estão bloqueadas.'}
          </p>
        </div>

        <div class="portal-crystal-stage" aria-hidden="true">
          <canvas id="portal-crystal-3d" class="portal-crystal-canvas"></canvas>
          <div class="portal-crystal-fallback">
            ${uiIcon(icoPortal, 'portal-fb-ico')}
          </div>
        </div>

        <div class="featured-portraits">
          ${featuredHtml}
        </div>

        <div class="pity-stack">
          <div class="pity-strip">
            <span class="pity-label num-tabular">Épica Garantida (4★+): <strong>${this.save.pityEpic}/10</strong></span>
            <div class="pity-track"><div class="pity-fill epic" style="width:${epicPct}%"></div></div>
          </div>
          <div class="pity-strip">
            <span class="pity-label num-tabular">Lendária (5★): <strong>${this.save.pityLegend}/60</strong></span>
            <div class="pity-track"><div class="pity-fill" style="width:${legPct}%"></div></div>
          </div>
        </div>

        ${
          this.ritualConfirming && this.ritualWaitingDismissed
            ? `<div class="summon-pending-banner" role="status">Confirmando invocação anterior na conta… Aguarde a resposta antes de invocar novamente.</div>`
            : ''
        }

        ${
          portalOpen
            ? ''
            : `<div class="summon-pending-banner" role="status">O Portal abre quando você vencer a fenda <strong>${STAGES.find((s) => s.id === 10)!.name}</strong>. Até lá, os aliados chegam pela história.</div>`
        }
        <div class="summon-actions">
          <button id="btn-summon-1" class="cel-btn sky summon-btn-col" ${!portalOpen || this.save.crystals < 160 || this.isAccountLoading() || this.ritualConfirming || this.ritualPhase === 'waiting' ? 'disabled' : ''}>
            <span class="summon-main-lbl">Invocar 1x</span>
            <span class="summon-cost num-tabular">${uiIcon(icoCristal, 'inline-ico')} 160 Cristais</span>
          </button>
          <button id="btn-summon-10" class="cel-btn primary summon-btn-col" ${!portalOpen || this.save.crystals < 1600 || this.isAccountLoading() || this.ritualConfirming || this.ritualPhase === 'waiting' ? 'disabled' : ''}>
            <span class="summon-main-lbl">Invocar 10x</span>
            <span class="summon-cost num-tabular">${uiIcon(icoCristal, 'inline-ico')} 1.600 (4★+ Garantido!)</span>
          </button>
        </div>

        <div class="rates-card">
          <div class="rates-header">
            <div class="rates-header-meta">
              <span>Chances e garantia</span>
              <span class="rates-sep" aria-hidden="true">|</span>
              <span class="num-tabular">Total: ${this.save.totalSummons}</span>
            </div>
            <button id="btn-open-odds" type="button" class="rates-odds-btn">Ver chances</button>
          </div>
          <div class="rates-body">
            <div><strong class="gold-text">5★ Lendária:</strong> ${formatRatePercent(SUMMON_RATES[5])} base (garantida a cada 60 invocações)</div>
            <div><strong class="cyan-text">4★ Épica:</strong> ${formatRatePercent(SUMMON_RATES[4])} base (garantida a cada 10 invocações)</div>
            <div><strong>3★ Rara:</strong> ${formatRatePercent(SUMMON_RATES[3])} base</div>
            <div><strong>Repetidas:</strong> +1 estrela (+12% Vida e Ataque por ★) · No máximo (5★): +${MAXED_DUPLICATE_ESSENCE[3]}/${MAXED_DUPLICATE_ESSENCE[4]}/${MAXED_DUPLICATE_ESSENCE[5]} Essência</div>
          </div>
        </div>
      </div>
    `;
  }

  // ---------------- TEAM, LEVEL-UP & RELICS TAB ----------------
  private renderTeamTab(): string {
    const emptySlot = (cls: string) => `
      <div class="slot-card is-empty ${cls}">
        <span class="slot-empty-mark" aria-hidden="true">?</span>
        <div class="slot-name">${cls === 'guardian' ? 'Guardião' : 'Vaga'}</div>
      </div>
    `;
    const team = ownedSquad(this.save);
    const guardian = ownedGuardian(this.save);
    const squadSlots = team
      .map((id) => {
        const def = CREATURES[id];
        const owned = this.save.owned[id];
        const lv = owned?.level ?? 1;
        const stars = owned?.stars ?? 0;
        const eqRelic = this.save.equippedRelics[id] as RelicId | undefined;
        const selected = this.inspectedId === id;
        return `
          <button type="button" class="slot-card ${selected ? 'selected' : ''}" data-inspect="${id}" aria-pressed="${selected}">
            <span class="slot-lv-tag num-tabular">Nv.${lv}</span>
            ${eqRelic ? `<span class="slot-relic-badge" title="${RELICS[eqRelic].name}">${uiIcon(RELIC_ICONS[eqRelic], 'slot-relic-ico')}</span>` : ''}
            ${renderFramedPortrait(id, 'slot-frame', '', true)}
            <div class="slot-name">${def.name.split(' ')[0]}</div>
            ${renderStarBarHtml(stars, { compact: true })}
          </button>
        `;
      })
      .join('');

    const gDef = guardian ? CREATURES[guardian] : null;
    const gLv = guardian ? this.save.owned[guardian]?.level ?? 1 : 1;
    const gStars = guardian ? this.save.owned[guardian]?.stars ?? 0 : 0;
    const gRelic = guardian ? this.save.equippedRelics[guardian] as RelicId | undefined : undefined;
    const gSelected = this.inspectedId === guardian;
    const guardianSlot = !gDef ? emptySlot('guardian') : `
      <button type="button" class="slot-card guardian ${gSelected ? 'selected' : ''}" data-inspect="${gDef.id}" aria-pressed="${gSelected}">
        <span class="slot-lv-tag num-tabular">Nv.${gLv}</span>
        <span class="slot-guardian-badge" title="Guardião">${uiIcon(gRelic ? RELIC_ICONS[gRelic] : icoGuardiao, 'slot-relic-ico')}</span>
        ${renderFramedPortrait(gDef.id, 'slot-frame', '', true)}
        <div class="slot-name">${gDef.name.split(' ')[0]}</div>
        ${renderStarBarHtml(gStars, { compact: true })}
      </button>
    `;

    const insp = CREATURES[this.inspectedId];
    const inspOwned = this.save.owned[insp.id];
    const inSquad = team.includes(insp.id);
    const isCurrentGuardian = guardian === insp.id;
    const inspLevel = inspOwned?.level ?? 1;
    const inspStars = inspOwned?.stars ?? 0;
    const equippedRelicId = this.save.equippedRelics[insp.id] as RelicId | undefined;
    const liveStats = getCreatureStats(insp.id, inspStars, inspLevel, equippedRelicId, gearBonus(this.save, insp.id));
    const nextStats =
      inspLevel < 30 ? getCreatureStats(insp.id, inspStars, inspLevel + 1, equippedRelicId, gearBonus(this.save, insp.id)) : null;
    const lvCost = getLevelUpCost(inspLevel);
    const blockedByCloud = this.isAccountLoading();
    const canLevelUp = !blockedByCloud && Boolean(inspOwned) && inspLevel < 30 && this.save.essence >= lvCost;

    let equipButtonHtml = '';
    let levelButtonHtml = '';
    let equipHintHtml = '';
    if (inspOwned) {
      if (insp.role === 'guardiao') {
        equipButtonHtml = isCurrentGuardian
          ? `<span class="tag-badge cleared">${uiIcon(icoGuardiao, 'inline-ico')} Guardião Ativo</span>`
          : `<button id="btn-equip-creature" class="cel-btn primary compact-btn" ${blockedByCloud ? 'disabled' : ''}>Equipar Guardião</button>`;
        if (gDef && !isCurrentGuardian) {
          equipHintHtml = `<div class="equip-swap-hint">Substitui ${gDef.name} como Guardião do Portal.</div>`;
        }
      } else if (inSquad) {
        const isLeader = team[0] === insp.id;
        equipButtonHtml = isLeader
          ? `<span class="tag-badge cleared">★ Líder da Equipe</span>`
          : `<button id="btn-make-leader" class="cel-btn ghost compact-btn" ${blockedByCloud ? 'disabled' : ''}>★ Tornar Líder</button>`;
      } else {
        equipButtonHtml = `<button id="btn-equip-creature" class="cel-btn emerald compact-btn" ${blockedByCloud ? 'disabled' : ''}>Colocar no Time</button>`;
        equipHintHtml = '<div class="equip-swap-hint">Você escolhe quem sai do time.</div>';
      }

      levelButtonHtml =
        inspLevel >= 30
          ? `<span class="tag-badge reward">★ Nível máximo!</span>`
          : `<button id="btn-levelup-creature" class="cel-btn sky compact-btn num-tabular" ${canLevelUp ? '' : 'disabled'}>
              <span>⬆ Evoluir</span>
              <span class="inline-cost">${uiIcon(icoEssencia, 'inline-ico')} ${lvCost}</span>
            </button>`;
    }

    const levelPreviewHtml = inspOwned
      ? nextStats
        ? `
          <div class="inspector-level-preview num-tabular">
            <div class="level-preview-kicker">Próximo nível (Nível ${inspLevel + 1})</div>
            <div class="level-preview-stats">
              <span class="level-stat-pill">Vida <strong>${liveStats.hp}</strong> → <strong class="stat-up">${nextStats.hp}</strong> <em class="stat-delta">(+${nextStats.hp - liveStats.hp})</em></span>
              <span class="level-stat-pill">Ataque <strong>${liveStats.atk}</strong> → <strong class="stat-up">${nextStats.atk}</strong> <em class="stat-delta">(+${nextStats.atk - liveStats.atk})</em></span>
            </div>
          </div>
        `
        : `
          <div class="inspector-level-preview is-max num-tabular">
            <span>Vida <strong>${liveStats.hp}</strong> · Ataque <strong>${liveStats.atk}</strong> · Nível máximo alcançado</span>
          </div>
        `
      : '';

    const ownedRelics = RELIC_LIST.filter((r) => (this.save.relics[r.id] ?? 0) > 0);
    const gearsHeld = GEAR_ENABLED ? GEAR_IDS.reduce((n, id) => n + bagCount(this.save, id), 0) : 0;
    const gearsReady = GEAR_IDS.filter((id) => gearUpgrade(this.save, id)?.ready).length;
    const relicStripHtml = inspOwned
      ? `
        <div class="relic-panel">
          <div class="relic-panel-head">
            <span class="relic-panel-title">
              ${uiIcon(equippedRelicId ? RELIC_ICONS[equippedRelicId] : icoReliquia, 'inline-ico')}
              <span>Relíquia ${equippedRelicId ? `· ${RELICS[equippedRelicId].name}` : '· Nenhuma equipada'}</span>
            </span>
            <span class="relic-hint">Toque para equipar</span>
          </div>
          <div class="relic-strip">
            ${
              ownedRelics.length > 0
                ? ownedRelics
                    .map((r) => {
                      const count = this.save.relics[r.id] ?? 0;
                      const isEq = equippedRelicId === r.id;
                      return `
                        <button type="button" class="relic-chip ${isEq ? 'equipped' : ''}" data-equip-relic="${r.id}" title="${r.desc}" ${blockedByCloud ? 'disabled' : ''}>
                          ${uiIcon(RELIC_ICONS[r.id], 'relic-chip-ico')}
                          <span>${r.name.split(' ')[0]}</span>
                          <span class="relic-stat" style="color:${r.color};">${formatRelicStatLabel(r.statLabel)}</span>
                          <span class="relic-qty num-tabular">x${count}</span>
                        </button>
                      `;
                    })
                    .join('')
                : `<span class="relic-empty">Vença Fendas ou a Torre do Eco para ganhar Relíquias!</span>`
            }
          </div>
        </div>
      `
      : '';

    const rosterHtml = CREATURE_LIST.map((c) => {
      const owned = this.save.owned[c.id];
      const equipped = Boolean(owned) && (team.includes(c.id) || guardian === c.id);
      const eqRelic = this.save.equippedRelics[c.id] as RelicId | undefined;
      return `
        <button type="button" class="roster-item ${owned ? '' : 'locked'} ${equipped ? 'in-team' : ''} ${this.inspectedId === c.id ? 'selected' : ''}" data-element="${c.element}" ${this.rosterElement && this.rosterElement !== c.element ? 'hidden' : ''} ${owned ? `data-inspect="${c.id}"` : `data-open-viewer="${c.id}"`} title="${owned ? `Selecionar ${c.name}` : `Ver preview 3D de ${c.name}`}">
          ${owned ? `<span class="roster-lv num-tabular">Nv.${owned.level}</span>` : ''}
          ${eqRelic ? `<span class="roster-relic">${uiIcon(RELIC_ICONS[eqRelic], 'slot-relic-ico')}</span>` : ''}
          ${renderFramedPortrait(c.id, 'roster-frame', '', true)}
          <div class="roster-name-row">
            ${uiIcon(ELEMENT_ICONS[c.element], 'roster-el-ico')}
            <span class="slot-name">${c.name}</span>
          </div>
          <div class="roster-sub num-tabular">
            ${owned ? renderStarBarHtml(owned.stars, { compact: true }) : 'Ver em 3D'}
          </div>
        </button>
      `;
    }).join('');

    // Com poucos heróis a coleção inteira cabe na página
    const rosterFilterHtml = CREATURE_LIST.length > 15
      ? `<div class="roster-filter" role="group" aria-label="Filtrar coleção por elemento">
          <button type="button" data-roster-element="" aria-pressed="${!this.rosterElement}">Todos</button>
          ${(Object.keys(ELEMENT_META) as ElementType[]).map((el) => `<button type="button" data-roster-element="${el}" aria-label="${ELEMENT_META[el].label}" aria-pressed="${this.rosterElement === el}">${uiIcon(ELEMENT_ICONS[el], 'roster-filter-ico')}</button>`).join('')}
        </div>`
      : '';

    const albumDiscovered = countAlbumDiscovered(this.save.discoveredCombos);
    const albumTotal = RESONANCE_COMBOS.length;
    const milestones = computeJourneyMilestones(this.save);
    const milestonesDone = milestones.filter((m) => m.done).length;
    const stage = `        <div class="kitsune-spotlight-head">
          
          <button id="btn-toggle-kitsune-3d" class="kitsune-mini-btn" ${this.kitsuneWebGLUnavailable ? 'disabled' : ''}>
            ${
              this.kitsuneWebGLUnavailable
                ? '3D indisponível'
                : this.kitsuneLive3DEnabled
                  ? `${SVG_PAUSE}<span>Pausar 3D</span>`
                  : `${SVG_PLAY}<span>Ativar 3D</span>`
            }
          </button>
        </div>

        <div id="kitsune-stage-frame" class="kitsune-stage-frame" data-bg-key="equipe">
          <div class="kitsune-stage-viewport">
            <div class="kitsune-stage-fallback">
              ${renderFramedPortrait(insp.id, 'stage-fb-portrait')}
              ${
                !this.kitsuneLive3DEnabled && !this.kitsuneWebGLUnavailable
                  ? `<button id="btn-kitsune-activate" class="cel-btn primary kitsune-resume-btn">▶ Interagir em 3D</button>`
                  : ''
              }
            </div>
            <div id="kitsune-stage-host" class="kitsune-stage-host"></div>

            <div class="kitsune-stage-bar">
              <span id="kitsune-stage-hint" class="kitsune-stage-hint">
                ${
                  this.kitsuneWebGLUnavailable
                    ? 'Prévia 3D indisponível'
                    : this.kitsuneLive3DEnabled
                      ? `${SVG_SPIN}<span>Arraste para girar</span>`
                      : '3D pausado · toque em Ativar 3D'
                }
              </span>
              <div class="kitsune-stage-controls">
                <button id="btn-kitsune-technique" class="kitsune-stage-pill tech-pill" ${this.kitsuneLive3DEnabled && !this.kitsuneWebGLUnavailable ? '' : 'disabled'} title="${insp.role === 'guardiao' ? 'Ver chegada' : 'Ver técnica'}: ${insp.skillName}">
                  ${SVG_POSE}<span>${insp.role === 'guardiao' ? 'Ver chegada' : 'Ver técnica'}</span>
                </button>
                <button type="button" class="kitsune-stage-pill" data-open-viewer="${insp.id}" title="Abrir visualizador 3D ampliado">
                  ${SVG_SPIN}<span>360°</span>
                </button>
              </div>
            </div>
          </div>
        </div>

`;
    const tab = this.heroTab;
    const cost = progressConfig.enabled ? awakenCost(this.save, insp.id) : null;
    const awakenHtml = cost ? `
      <div class="awaken-row">
        ${cost.map((c) => `<span class="awaken-need num-tabular ${c.have >= c.need ? 'is-met' : ''}" title="${bagName(c.id)}">${bagIcon(c.id)}<span>${bagName(c.id)}<b>${c.have}/${c.need}</b></span></span>`).join('')}
        <button id="btn-awaken" class="cel-btn emerald compact-btn" ${cost.every((c) => c.have >= c.need) && !blockedByCloud ? '' : 'disabled'}>Despertar +1★</button>
      </div>` : '';
    const friendsHtml = progressConfig.enabled && inspOwned && inspLevel < 30
      ? '<button type="button" class="bag-shortcut" data-open-bag>Treinar com Amigos da Fenda →</button>'
      : '';
    const sheet = this.teamEdit ? this.renderTeamEditor() : this.bagTab ? this.renderBagSheet() : tab && !this.viewerCreatureId ? this.renderDetailSheet(
      insp.name,
      `<button data-step="-1" aria-label="Anterior">‹</button><button data-step="1" aria-label="Seguinte">›</button>`,
      ['Resumo', 'Técnica', 'Relíquia', 'História'].map(label =>
        `<button data-hero-tab="${label}" aria-pressed="${tab === label}">${GEAR_ENABLED && label === 'Relíquia' ? 'Equipar' : label}</button>`).join(''),
      tab === 'Resumo' ? `${stage}<div class="inspector-card">          <div class="inspector-top">
            <div class="element-diamond" style="--el-color:${ELEMENT_META[insp.element].color};" aria-hidden="true">
              ${uiIcon(ELEMENT_ICONS[insp.element], 'diamond-el-ico')}
            </div>
            <div class="inspector-head-info">
              <div class="inspector-name-line">
                <span class="lv-pill num-tabular">Nível ${inspLevel}/30</span>
              </div>
              <div class="inspector-title-line">
                ${insp.title} · <span class="gold-stars">${'★'.repeat(insp.rarity)}${inspStars > 0 ? ` (+${inspStars})` : ''}</span>
              </div>
              <div class="inspector-stats-line num-tabular">
                <span>Vida ${liveStats.hp} · Ataque ${liveStats.atk}</span>
              </div>
            </div>
          </div>

          <div class="inspector-stars-panel">
            <div class="inspector-stars-head">
              <span class="inspector-stars-title">Estrelas de Ressonância</span>
              ${renderStarBarHtml(inspStars)}
              <span class="inspector-stars-count num-tabular">${inspStars}/5${inspStars > 0 ? ` (+${inspStars * 12}%)` : ''}</span>
            </div>
            <div class="inspector-stars-hint">
              ${isRescueHero(insp.id) ? 'Despertar' : `Repetida na invocação${cost ? ' ou Despertar' : ''}`} = +1 estrela (+12% Vida e Ataque)${
                inspStars >= 5
                  ? ` · Máximo atingido (+${MAXED_DUPLICATE_ESSENCE[insp.rarity]} de Essência)`
                  : ''
              }
            </div>
            ${awakenHtml}
          </div>

          <div class="inspector-role-card">
            <span class="inspector-role-badge">
              ${uiIcon(ROLE_ICONS[insp.role], 'role-ico')}
              <strong>${ROLE_CLEAN_LABEL[insp.role]}</strong>
            </span>
            <span class="inspector-role-desc">${ROLE_QUICK_SUMMARY[insp.role]}</span>
          </div>


        ${levelPreviewHtml}${friendsHtml}${equipHintHtml}</div>`
        : tab === 'Técnica' ? `${stage}<div class="inspector-card">          <div class="inspector-skill-row">
            <div class="skill-emblem" style="--el-color:${ELEMENT_META[insp.element].color};" aria-hidden="true">
              ${uiIcon(ELEMENT_ICONS[insp.element], 'skill-emblem-ico')}
            </div>
            <div class="inspector-skill-text">
              <div class="inspector-skill-head">
                <strong>Técnica · ${insp.skillName}</strong>
                <button id="btn-inspector-technique" type="button" class="inspector-tech-btn" ${this.kitsuneLive3DEnabled && !this.kitsuneWebGLUnavailable ? '' : 'disabled'} title="${insp.role === 'guardiao' ? 'Ver chegada' : 'Ver técnica'}: ${insp.skillName}">
                  ${SVG_POSE}<span>${insp.role === 'guardiao' ? 'Ver chegada' : 'Ver técnica'}</span>
                </button>
              </div>
              <div>${getRealSkillEffectText(insp)}</div>
            </div>
          </div>

          ${
            insp.passiveName && insp.passiveDesc
              ? `<div class="inspector-passive-row">
                  <span class="inspector-passive-badge">✦ Passiva</span>
                  <div class="inspector-passive-text">
                    <strong>${insp.passiveName}</strong>
                    <div>${insp.passiveDesc}</div>
                  </div>
                </div>`
              : ''
          }

          ${renderCreatureBestCombosHtml(this.save, insp)}

</div>`
        : tab === 'Relíquia' && GEAR_ENABLED && inspOwned ? this.renderGear(insp.id, relicStripHtml)
        : `<div class="hero-portrait ${tab === 'Relíquia' ? 'relic-art' : ''}" data-bg-key="equipe">
            ${renderFramedPortrait(insp.id, 'hero-art')}
            <strong>${insp.title}</strong>
          </div>${tab === 'Relíquia' ? relicStripHtml : this.renderCreatureStory(insp.id, true)}`,
      tab === 'Resumo' ? levelButtonHtml + equipButtonHtml : ''
    ) : '';

    return `
      <div class="team-header-block">
        <div class="chamfer-banner-lg">
          <h2>Equipe ativa · ${team.length}/4${guardian ? ' + Guardião' : ''}</h2>
        </div>
        ${team.length === 4 ? '<button type="button" id="btn-edit-team" class="cel-btn emerald compact-btn">⇄ Montar equipe</button>' : ''}
        ${team.length === 4 && guardian ? '' : `<div class="chamfer-subtag">${team.length === 1 ? 'Vença a primeira fenda para ganhar 2 aliados' : team.length < 4 ? 'Vença o Bosque dos Uivos para completar o time' : 'Vença o Lago de Cristal para ganhar um Guardião'}</div>`}

        <div class="squad-grid">
          ${squadSlots}
          ${emptySlot('').repeat(4 - team.length)}
          ${guardianSlot}
        </div>



        <div class="team-journal-row ${progressConfig.enabled ? 'has-bag' : ''}">
          <button type="button" id="btn-open-elo-album" class="journal-shortcut-btn album-btn">
            <span class="journal-shortcut-top">
              <span class="journal-shortcut-title">✦ Elos${progressConfig.enabled ? '' : ' da equipe'}</span>
              <span class="journal-shortcut-count num-tabular">${albumDiscovered} de ${albumTotal}</span>
            </span>
            <span class="journal-mini-track" aria-hidden="true">
              <span class="journal-mini-fill" style="width:${Math.round((albumDiscovered / Math.max(1, albumTotal)) * 100)}%"></span>
            </span>
          </button>
          <button type="button" id="btn-open-milestones" class="journal-shortcut-btn milestones-btn">
            <span class="journal-shortcut-top">
              <span class="journal-shortcut-title">★ Marcos</span>
              <span class="journal-shortcut-count num-tabular">${milestonesDone} de ${milestones.length}</span>
            </span>
            <span class="journal-mini-track" aria-hidden="true">
              <span class="journal-mini-fill gold" style="width:${Math.round((milestonesDone / Math.max(1, milestones.length)) * 100)}%"></span>
            </span>
          </button>
          ${progressConfig.enabled ? `<button type="button" id="btn-open-bag" class="journal-shortcut-btn bag-btn">
            <span class="journal-shortcut-top">
              <span class="journal-shortcut-title">Mochila${this.bagIsNew() ? ' <b class="bag-new">NOVO</b>' : ''}</span>
              <span class="journal-shortcut-count num-tabular">${plural(FRIENDS.reduce((n, f) => n + bagCount(this.save, f.id), 0), 'amigo', 'amigos')}</span>
            </span>${gearsReady ? '<span class="gear-ready">▲ Melhorar peça</span>' : gearsHeld ? `<span class="journal-shortcut-count num-tabular">${plural(gearsHeld, 'peça', 'peças')}</span>` : ''}
          </button>` : ''}
        </div>
      </div>


      <div class="team-spotlight-section team-brief ${this.flashInspector ? 'upgrade-pop' : ''}">
        ${this.heroTab ? `<div class="kitsune-stage-frame brief-still" data-bg-key="equipe">${renderFramedPortrait(insp.id, 'stage-fb-portrait')}</div>` : stage}
        <div class="brief-info">
          <strong class="inspector-name">${insp.name}</strong>
          <span class="num-tabular">Nível ${inspLevel}/30 · <span class="gold-stars">${'★'.repeat(insp.rarity)}</span></span>
          <span class="num-tabular">Vida ${liveStats.hp} · Ataque ${liveStats.atk}</span>
          ${this.heroTab ? levelButtonHtml.replace('id="btn-levelup-creature"', '') : levelButtonHtml}
          <button class="cel-btn ghost compact-btn" id="open-hero">Ver ficha</button>
        </div>
      </div>
      ${sheet}
      <div class="collection-section">
        <div class="section-banner compact">
          <div class="section-banner-title">
            <span class="section-rule" aria-hidden="true"></span>
            <h3>Coleção (${Object.keys(this.save.owned).length}/${CREATURE_LIST.length})</h3>
            <span class="section-rule" aria-hidden="true"></span>
          </div>
          <div class="section-banner-sub">Toque para abrir a ficha</div>
        </div>
        ${rosterFilterHtml}
        <div class="roster-grid">${rosterHtml}</div>
      </div>
    `;
  }

  // ---------------- MONTAR EQUIPE ----------------
  private renderTeamEditor(): string {
    const { slot, hero } = this.teamEdit!;
    const team = ownedSquad(this.save);
    const guardian = ownedGuardian(this.save);
    const card = (id: CreatureVisualId, attrs: string, on: boolean, tag = '') => {
      const c = CREATURES[id];
      return `
        <button type="button" class="slot-card edit-card ${on ? 'selected' : ''}" ${attrs} aria-pressed="${on}" aria-label="${c.name}, ${ROLE_CLEAN_LABEL[c.role]}, nível ${this.save.owned[id].level}${tag ? `, ${tag}` : ''}">
          <span class="slot-lv-tag num-tabular">Nv.${this.save.owned[id].level}</span>
          <span class="slot-relic-badge">${uiIcon(ROLE_ICONS[c.role], 'slot-relic-ico')}</span>
          ${renderFramedPortrait(id, 'slot-frame', '', true)}
          <div class="slot-name">${c.name}</div>
          ${tag ? `<span class="edit-tag">${tag}</span>` : ''}
        </button>`;
    };
    const line = (label: string, from: number) => `
      <div class="edit-line"><span class="edit-line-label">${label}</span>${team
        .slice(from, from + 2)
        .map((id, i) => card(id, `data-edit-slot="${from + i}"`, slot === from + i))
        .join('')}</div>`;
    const groups = (['cacador', 'bastiao', 'tecelao', 'guardiao'] as RoleType[])
      .map((role) => {
        const list = CREATURE_LIST.filter((c) => c.role === role && this.save.owned[c.id])
          .sort((a, b) => b.rarity - a.rarity || this.save.owned[b.id].level - this.save.owned[a.id].level);
        if (!list.length) return '';
        return `
          <h4 class="edit-group">${uiIcon(ROLE_ICONS[role], 'inline-ico')} ${{ cacador: 'Atacantes', bastiao: 'Protetores', tecelao: 'Curandeiros', guardiao: 'Guardião (só um)' }[role]}</h4>
          <div class="edit-grid">${list
            .map((c) => card(c.id, `data-edit-hero="${c.id}"`, hero === c.id, team.includes(c.id) || guardian === c.id ? 'No time' : ''))
            .join('')}</div>`;
      })
      .join('');
    const note = hero
      ? `Toque em quem sai para <strong>${CREATURES[hero].name}</strong> entrar.`
      : slot !== null
        ? `Agora toque em quem entra no lugar de <strong>${CREATURES[team[slot]].name}</strong>.`
        : 'Toque numa vaga e depois num herói. Qualquer mistura vale!';
    const advice = adviseTeam(this.save);
    const styleOn = TEAM_STYLES.find((s) => buildTeam(this.save, s.roles).join() === team.join());
    return this.renderDetailSheet('Montar equipe', '', '', `
      <div class="edit-field">
        ${line('Frente', 0)}${line('Trás', 2)}
        <div class="edit-note" role="status"><span>${note}</span></div>
      </div>
      <div class="edit-styles" role="group" aria-label="Times prontos com os seus mais fortes">
        <span>Time pronto:</span>
        ${TEAM_STYLES.map((s) => `<button type="button" data-team-style="${s.id}" aria-pressed="${s === styleOn}">${s.name}</button>`).join('')}
      </div>
      <div class="edit-advice">
        <strong>${advice.title}</strong>
        <p>${advice.text}</p>
        ${advice.tip ? `<p class="edit-tip"><b>Dica:</b> ${advice.tip.text}</p>` : ''}
        ${advice.tip?.hero && !styleOn ? `<button type="button" id="btn-edit-tip" class="cel-btn emerald compact-btn">${team.includes(advice.tip.hero) ? 'Trocar de lugar' : `Colocar ${CREATURES[advice.tip.hero].name}`}</button>` : ''}
      </div>
      ${this.renderTeamGear()}
      <details class="edit-help">
        <summary>Como montar um bom time?</summary>
        <ul>
          <li><b>Frente e trás:</b> os inimigos miram quem está mais perto. Quem fica na frente apanha primeiro.</li>
          <li><b>Protetor:</b> atrai os golpes e dá escudo. <b>Atacante:</b> causa mais dano. <b>Curandeiro:</b> recupera a vida e enche o Prisma.</li>
          <li><b>Elos:</b> ligue heróis de elementos diferentes para soltar golpes diferentes. A ordem da ligação também muda o Elo.</li>
          <li><b>Guardião:</b> não ocupa vaga. Ele entra quando você junta 3 Elos.</li>${GEAR_ENABLED ? '\n          <li><b>Equipamentos:</b> arma dá ataque e roupa dá vida. As duas do mesmo conjunto ligam um efeito.</li>' : ''}
        </ul>
      </details>
      ${groups}`, '');
  }

  private openTeamEditor(hero: CreatureVisualId | null = null): void {
    this.teamEdit = { slot: null, hero };
    sound.playSelect();
    this.render(true);
    this.syncBackGuard();
  }

  private bindTeamEditor(): void {
    const on = (selector: string, run: (el: HTMLElement) => void) =>
      this.root.querySelectorAll<HTMLElement>(selector).forEach((el) => el.addEventListener('click', () => run(el)));
    on('#btn-edit-team', () => { this.sheetOrigin = '#btn-edit-team'; this.openTeamEditor(); });
    const edit = this.teamEdit;
    if (!edit) return;
    const refresh = (focus: string) => {
      const top = this.root.querySelector('.detail-body')?.scrollTop ?? 0;
      this.render(true);
      this.root.querySelector<HTMLElement>('.detail-box')?.style.setProperty('animation', 'none');
      const body = this.root.querySelector('.detail-body');
      if (body) body.scrollTop = top;
      this.root.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
    };
    const save = () => {
      this.teamEdit = { slot: null, hero: null };
      sound.playLinkNode(2);
      this.persistProgress();
    };
    /** Põe o herói na vaga; se ele já está no time, os dois trocam de lugar. */
    const place = (id: CreatureVisualId, slot: number) => {
      const team = ownedSquad(this.save);
      const from = team.indexOf(id);
      if (from >= 0) this.save.squad[from] = team[slot];
      this.save.squad[slot] = id;
      save();
    };
    on('[data-edit-slot]', (el) => {
      if (this.isAccountLoading()) return;
      const n = Number(el.dataset.editSlot);
      if (edit.hero) place(edit.hero, n);
      else if (edit.slot !== null && edit.slot !== n) place(ownedSquad(this.save)[edit.slot], n);
      else {
        edit.slot = edit.slot === n ? null : n;
        sound.playSelect();
      }
      refresh(`[data-edit-slot="${n}"]`);
    });
    on('[data-edit-hero]', (el) => {
      if (this.isAccountLoading()) return;
      const id = el.dataset.editHero as CreatureVisualId;
      if (CREATURES[id].role === 'guardiao') {
        this.save.guardian = id;
        save();
      } else if (edit.slot !== null) place(id, edit.slot);
      else {
        edit.hero = edit.hero === id ? null : id;
        sound.playSelect();
      }
      refresh(`[data-edit-hero="${id}"]`);
    });
    on('#btn-edit-tip', () => {
      const tip = adviseTeam(this.save).tip;
      if (this.isAccountLoading() || !tip?.hero || tip.slot === undefined) return;
      place(tip.hero, tip.slot);
      refresh('[data-edit-slot="0"]');
    });
    on('#btn-gear-team', () => {
      const gear = this.isAccountLoading() ? undefined : dressTeam(this.save, this.fullTeam());
      if (!gear) return;
      this.save.gear = gear;
      save();
      refresh('#btn-gear-team');
    });
    on('[data-team-style]', (el) => {
      if (this.isAccountLoading()) return;
      const team = buildTeam(this.save, TEAM_STYLES.find((s) => s.id === el.dataset.teamStyle)!.roles);
      if (team.length !== 4) return;
      this.save.squad = team;
      save();
      refresh(`[data-team-style="${el.dataset.teamStyle}"]`);
    });
  }

  // ---------------- EQUIPAMENTOS ----------------
  private fullTeam(): CreatureVisualId[] {
    const guardian = ownedGuardian(this.save);
    return [...ownedSquad(this.save), ...(guardian ? [guardian] : [])];
  }

  /** Dentro de Montar equipe: o time todo com um toque. */
  private renderTeamGear(): string {
    if (!GEAR_ENABLED || !GEAR_IDS.some((id) => bagCount(this.save, id) > 0)) return '';
    const team = this.fullTeam();
    const worn = team.reduce((n, hero) => n + GEAR_SLOTS.filter((slot) => wornPiece(this.save, hero, slot)).length, 0);
    const ready = Boolean(dressTeam(this.save, team));
    const sets = team.map((hero) => GEAR_SETS.find((s) => s.id === gearSet(this.save, hero))).filter(Boolean).length;
    return `<div class="team-gear">
      ${gearIcon('arma_estacao', 'team-gear-ico')}
      <div class="num-tabular"><strong>Equipamentos ${worn}/${team.length * 2}</strong><span>${sets ? plural(sets, 'conjunto ligado', 'conjuntos ligados') : 'Nenhum conjunto ligado'}</span></div>
      <button type="button" id="btn-gear-team" class="cel-btn sky compact-btn" ${ready && !this.isAccountLoading() ? '' : 'disabled'}>${ready ? 'Equipar todos' : '✓ Prontos'}</button>
    </div>`;
  }

  private renderGear(hero: CreatureVisualId, relicsHtml: string): string {
    const blocked = this.isAccountLoading();
    const own = this.save.owned[hero];
    const relic = this.save.equippedRelics[hero];
    const stats = (swap?: GearId) => getCreatureStats(hero, own.stars, own.level, relic, gearBonus(this.save, hero, swap));
    const now = stats();
    const slots = GEAR_SLOTS.map((slot) => {
      const id = wornPiece(this.save, hero, slot);
      return `<button type="button" class="gear-slot ${id ? '' : 'is-empty'}" data-gear-slot="${slot}" aria-pressed="${this.gearSlot === slot}">
        ${gearIcon(id ?? slot, 'gear-slot-ico')}
        <span><em>${SLOT_LABEL[slot]}</em><strong>${id ? gearName(id) : 'Vazio'}</strong>${id ? `<b class="num-tabular">${percent(gearPercent(this.save, id))} ${SLOT_STAT[slot]}</b>` : ''}</span>
      </button>`;
    }).join('') + `<button type="button" class="gear-slot ${relic ? '' : 'is-empty'}" data-gear-slot="reliquia" aria-pressed="${this.gearSlot === 'reliquia'}">
        ${uiIcon(relic ? RELIC_ICONS[relic as RelicId] : icoReliquia, 'gear-slot-ico')}
        <span><em>Relíquia</em><strong>${relic ? RELICS[relic as RelicId].name : 'Vazio'}</strong></span>
      </button>`;
    const slotNow = this.gearSlot;
    const on = GEAR_SETS.find((s) => s.id === gearSet(this.save, hero));
    const pieces = slotNow === 'reliquia' ? relicsHtml : GEAR_IDS.filter((id) => slotOf(id) === slotNow)
      .sort((a, b) => Number(bagCount(this.save, b) > 0) - Number(bagCount(this.save, a) > 0))
      .map((id) => {
        const set = gearSetOf(id);
        if (!bagCount(this.save, id)) return `<div class="bag-item gear-row is-empty">${gearIcon(id)}<div class="bag-item-copy"><strong>${gearName(id)}</strong><span>Cai no capítulo ${set.chapter}</span></div></div>`;
        const worn = wornPiece(this.save, hero, slotNow) === id;
        const free = freeCopies(this.save, id);
        const from = worn || free ? undefined : wearers(this.save, id)[0];
        const next = stats(id);
        const [was, will] = slotNow === 'arma' ? [now.atk, next.atk] : [now.hp, next.hp];
        const change = worn ? 'Vestida agora' : `${SLOT_STAT[slotNow]} ${was} → <b class="${will > was ? 'is-up' : will < was ? 'is-down' : ''}">${will}</b>`;
        return `<div class="bag-item gear-row ${worn ? 'is-worn' : ''}">
          ${gearIcon(id)}
          <div class="bag-item-copy"><strong>${gearName(id)} ×${bagCount(this.save, id)}</strong><span class="num-tabular">Nível ${gearLevel(this.save, id)} · ${change}</span><span>Conjunto ${set.name}: ${set.effect}</span>${gearUpgrade(this.save, id)?.ready ? '<span class="gear-ready">▲ Dá para melhorar na Mochila</span>' : ''}</div>
          <button type="button" class="cel-btn ${worn ? 'ghost' : 'emerald'} compact-btn" data-gear-wear="${id}" ${from ? `data-gear-from="${from}"` : ''} ${blocked ? 'disabled' : ''}>${worn ? 'Tirar' : from ? `Trazer de ${CREATURES[from as CreatureVisualId].name.split(' ')[0]}` : 'Vestir'}</button>
        </div>`;
      }).join('');
    const best = bestPair(this.save, hero);
    const already = best.every((id) => wornPiece(this.save, hero, slotOf(id)) === id);
    return `<div class="gear-panel">
      <div class="gear-hero">${renderFramedPortrait(hero, 'bag-hero-frame', '', true)}<div class="num-tabular"><strong>Vida ${now.hp} · Ataque ${now.atk}</strong>
        <span class="gear-effect ${on ? 'is-on' : ''}">${on ? `✦ ${on.effect}` : 'Arma e roupa do mesmo conjunto ligam um efeito'}</span></div></div>
      <div class="gear-slots">${slots}</div>
      <button type="button" id="btn-gear-best" class="cel-btn sky compact-btn" ${already || blocked ? 'disabled' : ''}>${best.length === 0 ? 'Nenhuma peça livre' : already ? '✓ Já está com o melhor' : 'Equipar o melhor'}</button>
      ${pieces}
    </div>`;
  }

  /** Peças da Mochila: ver tudo e melhorar com as repetidas. */
  private renderGearBag(): string {
    const blocked = this.isAccountLoading();
    return GEAR_SETS.map((set) => `
      <div class="gear-set"><h4>${set.name} <span>Capítulo ${set.chapter}</span></h4><p>✦ ${set.effect}</p>
      ${GEAR_SLOTS.map((slot) => {
        const id = `${slot}_${set.id}` as GearId;
        const have = bagCount(this.save, id);
        const up = gearUpgrade(this.save, id);
        const worn = wearers(this.save, id);
        const line = !have ? `Cai no capítulo ${set.chapter}`
          : up ? `Melhorar para ${percent(up.next)}: <b class="${up.haveCopies >= up.copies ? 'is-up' : 'is-down'}">${up.haveCopies}/${up.copies} repetida${up.copies > 1 ? 's' : ''}</b> · <b class="${up.haveShards >= up.shards ? 'is-up' : 'is-down'}">${up.haveShards}/${up.shards} ${bagName(up.shard)}</b>`
          : 'No máximo';
        return `<div class="bag-item gear-row ${have ? '' : 'is-empty'}">
          ${gearIcon(id)}
          <div class="bag-item-copy"><strong>${gearName(id)}${have ? ` ×${have}` : ''}</strong>
            ${have ? `<span class="num-tabular">Nível ${gearLevel(this.save, id)}/${MAX_GEAR_LEVEL} · ${percent(gearPercent(this.save, id))} ${SLOT_STAT[slot]}</span>` : ''}
            ${worn.length ? `<span>Com ${worn.map((h) => CREATURES[h as CreatureVisualId].name.split(' ')[0]).join(', ')}</span>` : ''}
            <span class="num-tabular">${line}</span></div>
          ${have && up ? `<button type="button" class="cel-btn emerald compact-btn" data-gear-up="${id}" ${up.ready && !blocked ? '' : 'disabled'}>Melhorar</button>` : ''}
        </div>`;
      }).join('')}</div>`).join('');
  }

  // ---------------- MOCHILA: AMIGOS DA FENDA E ITENS ----------------
  private renderBagSheet(): string {
    const tab = this.bagTab ?? 'Amigos';
    const tabs = (GEAR_ENABLED ? (['Amigos', 'Itens', 'Peças'] as const) : (['Amigos', 'Itens'] as const))
      .map((t) => `<button data-bag-tab="${t}" aria-pressed="${tab === t}">${t === 'Amigos' ? 'Amigos da Fenda' : t}</button>`)
      .join('');
    if (tab === 'Peças') return this.renderDetailSheet('Mochila', '', tabs, `<p class="bag-lead">Vista as peças na aba <strong>Equipar</strong> da ficha do herói. As repetidas livres melhoram a peça para todos que a usam.</p>${this.renderGearBag()}`, '');
    if (tab === 'Itens') {
      const cards = ITEMS()
        .map((item) => `
          <div class="bag-item ${bagCount(this.save, item.id) ? '' : 'is-empty'}">
            ${itemIcon(item)}
            <div class="bag-item-copy"><strong>${item.name}</strong><span>${item.desc}</span>
              <em>${item.trade ? '⇄ Vai dar para trocar com outros jogadores' : 'Fica só com você'}</em></div>
            <b class="num-tabular">×${bagCount(this.save, item.id)}</b>
          </div>`)
        .join('');
      const spare = spareRelics(this.save);
      const relicsRow = `
        <div class="bag-item ${spare ? '' : 'is-empty'}">
          ${uiIcon(icoReliquia, 'bag-item-ico')}
          <div class="bag-item-copy" role="status"><strong>Relíquias repetidas</strong><span>${this.bagNote || 'Uma de cada serve para a equipe toda. As outras viram Essência.'}</span></div>
          ${spare
            ? `<button type="button" id="btn-bag-relics" class="cel-btn sky compact-btn num-tabular" ${this.isAccountLoading() ? 'disabled' : ''} aria-label="Trocar ${spare} repetidas por ${spareRelicEssence(this.save)} de Essência">Trocar ×${spare}<span class="inline-cost">${uiIcon(icoEssencia, 'inline-ico')} +${spareRelicEssence(this.save)}</span></button>`
            : '<b class="num-tabular">×0</b>'}
        </div>`;
      return this.renderDetailSheet('Mochila', '', tabs, `<p class="bag-lead">Use os itens na ficha do herói para <strong>Despertar</strong>: +1 estrela sem depender de repetida.</p>${cards}${relicsRow}`, '');
    }

    const hero = CREATURES[this.inspectedId];
    const blocked = this.isAccountLoading();
    const total = Object.keys(this.bagPick).reduce((n, id) => n + (this.bagPick[id] ?? 0), 0);
    const plan = planTraining(this.save, hero.id, this.bagPick);
    const maxed = (this.save.owned[hero.id]?.level ?? 1) >= 30;
    const cards = [...FRIENDS]
      .sort((a, b) => Number(bagCount(this.save, b.id) > 0) - Number(bagCount(this.save, a.id) > 0))
      .map((f) => {
        const have = bagCount(this.save, f.id);
        const picked = this.bagPick[f.id] ?? 0;
        const same = f.element === hero.element;
        return `
          <div class="bag-friend ${have ? '' : 'is-empty'} ${picked ? 'is-picked' : ''}">
            <button type="button" class="bag-friend-add" data-bag-add="${f.id}" ${have > picked ? '' : 'disabled'} aria-label="Escolher ${f.name}, ${ELEMENT_META[f.element].label}. Você tem ${have}, escolhidos ${picked}">
              <img src="${FRIEND_IMAGES[f.id]}" alt="" decoding="async" />
              <span class="bag-friend-el">${uiIcon(ELEMENT_ICONS[f.element], 'bag-el-ico')}</span>
              <span class="bag-friend-qty num-tabular">×${have}</span>
              ${same && have ? '<span class="bag-friend-bonus">+50%</span>' : ''}
              <strong>${have ? f.name : '???'}</strong>
              <span class="gold-stars">${'★'.repeat(f.rarity)}</span>
            </button>
            ${picked ? `<button type="button" class="bag-friend-less num-tabular" data-bag-less="${f.id}" aria-label="Tirar um ${f.name}">− ${picked}</button>` : ''}
          </div>`;
      })
      .join('');
    const planText = this.bagNote ? this.bagNote : maxed
      ? `${hero.name} já está no nível máximo.`
      : !total
        ? `Escolha amigos para treinar <strong>${hero.name}</strong> (nível ${this.save.owned[hero.id]?.level ?? 1}) ou para voltarem para casa.`
        : !plan
          ? ''
          : plan.missing > 0
            ? `Faltam <strong>${Math.ceil(plan.missing)}</strong> de Essência para o próximo nível. Escolha mais amigos.`
            : `<strong>${hero.name}</strong>: nível ${plan.from} → <strong class="stat-up">${plan.to}</strong>${plan.pay ? ` · usa ${plan.pay} de Essência` : plan.back ? ` · sobram ${plan.back} de Essência` : ''}`;
    const hasAny = FRIENDS.some((f) => bagCount(this.save, f.id) > 0);
    const actions = `
      <button id="btn-bag-train" class="cel-btn primary compact-btn" ${plan && plan.missing === 0 && !blocked ? '' : 'disabled'}>Treinar</button>
      <button id="btn-bag-home" class="cel-btn sky compact-btn num-tabular" ${total && !blocked ? '' : 'disabled'}>Voltar para casa${total ? ` <span class="inline-cost">${uiIcon(icoEssencia, 'inline-ico')} +${homeEssence(this.save, this.bagPick)}</span>` : ''}</button>`;
    return this.renderDetailSheet(
      'Mochila',
      '',
      tabs,
      `${this.bagIntro ? `<ol class="bag-intro"><li>Você libertou estas criaturas, e elas querem ajudar!</li><li>Toque nelas para escolher.</li><li><strong>Treinar</strong> sobe o nível do herói. <strong>Voltar para casa</strong> vira Essência.</li></ol>` : ''}
       <div class="bag-hero ${this.bagNote ? 'is-done' : ''}">${renderFramedPortrait(hero.id, 'bag-hero-frame', '', true)}<div role="status">${planText}</div></div>
       ${hasAny ? `<div class="bag-tools"><button type="button" id="btn-bag-all">Escolher todos</button><button type="button" id="btn-bag-none" ${total ? '' : 'disabled'}>Limpar</button></div>` : '<p class="bag-lead">Vença as fendas para libertar criaturas. Elas vêm morar aqui!</p>'}
       <div class="bag-grid">${cards}</div>`,
      actions
    );
  }

  /** Chama atenção até a primeira visita com alguém lá dentro. */
  private bagIsNew(): boolean {
    return progressConfig.enabled && !this.bagSeen && FRIENDS.some((f) => bagCount(this.save, f.id) > 0);
  }

  private openBag(tab: 'Amigos' | 'Itens'): void {
    this.bagIntro = this.bagIsNew();
    if (this.bagIntro) {
      this.bagSeen = true;
      try {
        localStorage.setItem(BAG_SEEN_KEY, '1');
      } catch {
        /* ignore */
      }
    }
    this.bagTab = tab;
    this.bagPick = {};
    this.bagNote = '';
    sound.playSelect();
    this.render(true);
    this.syncBackGuard();
  }

  private bindBag(): void {
    const on = (selector: string, run: (el: HTMLElement) => void) =>
      this.root.querySelectorAll<HTMLElement>(selector).forEach((el) => el.addEventListener('click', () => run(el)));
    on('#btn-open-bag', () => { this.sheetOrigin = '#btn-open-bag'; this.openBag('Amigos'); });
    on('[data-open-bag]', () => this.openBag('Amigos'));
    on('#btn-awaken', () => {
      if (this.isAccountLoading() || !awaken(this.save, this.inspectedId)) return;
      this.flashInspector = true;
      sound.playLinkNode(4);
      this.persistProgress();
      this.render(true);
    });
    if (!this.bagTab && !this.heroTab) return;
    /** Redesenha sem perder a rolagem nem o foco. */
    const refresh = (focus = '') => {
      const top = this.root.querySelector('.detail-body')?.scrollTop ?? 0;
      this.render(true);
      this.root.querySelector<HTMLElement>('.detail-box')?.style.setProperty('animation', 'none');
      const body = this.root.querySelector('.detail-body');
      if (body) body.scrollTop = top;
      if (focus) this.root.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
    };
    const gearDone = (focus: string) => {
      sound.playLinkNode(2);
      this.persistProgress();
      refresh(focus);
    };
    on('[data-gear-slot]', (el) => { this.gearSlot = el.dataset.gearSlot as GearSlot | 'reliquia'; sound.playSelect(); refresh(`[data-gear-slot="${this.gearSlot}"]`); });
    on('[data-gear-wear]', (el) => {
      const id = el.dataset.gearWear as GearId;
      if (!this.isAccountLoading() && wear(this.save, this.inspectedId, id, el.dataset.gearFrom)) gearDone(`[data-gear-wear="${id}"]`);
    });
    on('#btn-gear-best', () => { if (!this.isAccountLoading() && wearBest(this.save, this.inspectedId)) gearDone('[data-gear-slot]'); });
    on('[data-gear-up]', (el) => {
      const id = el.dataset.gearUp as GearId;
      if (!this.isAccountLoading() && upgradeGear(this.save, id)) gearDone(`[data-gear-up="${id}"]`);
    });
    if (!this.bagTab) return;
    const setPick = (id: string, n: number) => {
      const next = Math.max(0, Math.min(bagCount(this.save, id), n));
      if (next) this.bagPick[id] = next;
      else delete this.bagPick[id];
      this.bagNote = '';
    };
    on('[data-bag-tab]', (el) => { this.bagTab = el.dataset.bagTab as 'Amigos' | 'Itens' | 'Peças'; this.bagNote = ''; refresh(`[data-bag-tab="${this.bagTab}"]`); });
    on('[data-bag-add]', (el) => { const id = el.dataset.bagAdd!; setPick(id, (this.bagPick[id] ?? 0) + 1); sound.playSelect(); refresh(`[data-bag-add="${id}"]`); });
    on('[data-bag-less]', (el) => { const id = el.dataset.bagLess!; setPick(id, (this.bagPick[id] ?? 0) - 1); refresh(`[data-bag-less="${id}"]`); });
    on('#btn-bag-relics', () => {
      if (this.isAccountLoading()) return;
      const essence = tradeSpareRelics(this.save);
      if (!essence) return;
      sound.playLinkNode(2);
      this.bagNote = `Pronto! +${essence} de Essência.`;
      this.persistProgress();
      refresh('[data-bag-tab="Itens"]');
    });
    on('#btn-bag-all', () => { FRIENDS.forEach((f) => setPick(f.id, bagCount(this.save, f.id))); refresh('#btn-bag-all'); });
    on('#btn-bag-none', () => { this.bagPick = {}; refresh('#btn-bag-all'); });
    const done = (note: string) => {
      this.bagPick = {};
      this.bagIntro = false;
      this.bagNote = note;
      this.persistProgress();
      refresh('[data-bag-tab="Amigos"]');
    };
    on('#btn-bag-train', () => {
      if (this.isAccountLoading()) return;
      const plan = trainWithFriends(this.save, this.inspectedId, this.bagPick);
      if (!plan) return;
      sound.playLinkNode(4);
      done(`✦ ${CREATURES[this.inspectedId].name} chegou ao nível ${plan.to}! Os amigos voltaram felizes para casa.`);
    });
    on('#btn-bag-home', () => {
      if (this.isAccountLoading()) return;
      const n = Object.values(this.bagPick).reduce((a, b) => a + b, 0);
      const essence = sendHome(this.save, this.bagPick);
      if (!essence) return;
      sound.playLinkNode(2);
      done(`${plural(n, 'amigo voltou', 'amigos voltaram')} para casa e ${n === 1 ? 'deixou' : 'deixaram'} ${essence} de Essência.`);
    });
  }

  // ---------------- STORY ----------------
  private playStory(scene: StoryScene, onDone: () => void): void {
    this.seenScenes.add(scene.id);
    this.story = { scene, step: 0, onDone };
    this.render(true);
  }

  private getActiveStoryFrame(scene: StoryScene, step: number): StoryFrame | null {
    let active: StoryFrame | null = null;
    for (let i = 0; i <= step && i < scene.lines.length; i++) {
      const f = scene.lines[i].frame;
      if (f) active = f;
    }
    return active;
  }

  private showStoryLine(): void {
    const host = this.root.querySelector<HTMLElement>('#story-host');
    if (!host || !this.story) return;
    const { scene, step, onDone } = this.story;
    const line = { ...scene.lines[step] };
    // Herói citado pelo nome também mostra o rosto. Fora do elenco desta versão, segue só o nome.
    if (!line.who && !line.portrait && line.name) line.who = CREATURE_LIST.find((c) => c.name === line.name)?.id;
    if (!line.who && line.name) line.portrait ??= TALKERS[line.name];
    const isLast = step === scene.lines.length - 1;
    const speaker = line.who ? CREATURES[line.who].name : line.name;
    const activeFrame = this.getActiveStoryFrame(scene, step);
    const stageBgKey = getStorySceneBgKey(scene.id);

    host.classList.toggle('has-frame', Boolean(activeFrame));

    // Preserve existing background element when staying on the same frame or same stage background
    const prevFrame = host.dataset.activeFrame || '';
    const prevStageBg = host.dataset.stageBg || '';
    const existingFrameBg =
      activeFrame && prevFrame === activeFrame ? host.querySelector<HTMLElement>('.story-frame-bg') : null;
    const existingStageBg =
      !activeFrame && !prevFrame && prevStageBg === stageBgKey
        ? host.querySelector<HTMLElement>('.story-stage-bg')
        : null;
    const preservedBg = existingFrameBg ?? existingStageBg;

    const prevBust = host.dataset.activeBust || '';
    const nextBustKey: StoryAssetKey | '' = !activeFrame && line.portrait ? `busto_${line.portrait}` : '';
    const bustAlreadyShown = Boolean(nextBustKey && prevBust === nextBustKey);
    host.dataset.activeBust = nextBustKey;
    host.classList.toggle('has-bust', Boolean(nextBustKey));

    let portraitHtml = '';
    if (!activeFrame) {
      if (line.who) {
        portraitHtml = `<div class="story-portrait-wrap">${renderFramedPortrait(line.who, 'story-portrait-frame')}</div>`;
      } else if (nextBustKey) {
        const cached = storyAssetCache[nextBustKey];
        portraitHtml = `<div class="story-bust-wrap ${bustAlreadyShown ? 'is-steady' : ''}" data-story-bust="${nextBustKey}">${
          cached ? `<img class="story-bust-img" src="${cached}" alt="${speaker ?? 'Criatura livre'}" decoding="async" />` : ''
        }</div>`;
      }
    }

    const fgHtml = `
      <div class="story-topbar">
        <div class="story-title">${scene.title}</div>
        <button id="btn-story-skip" class="cel-btn ghost story-skip">Pular ⏭</button>
      </div>
      ${portraitHtml}
      <button id="btn-story-next" class="story-box ${speaker ? '' : 'narration'}" aria-live="polite">
        ${speaker ? `<strong class="story-speaker">${speaker}</strong>` : ''}
        <span class="story-text">${line.text}</span>
        <span class="story-next num-tabular">${step + 1}/${scene.lines.length} · ${isLast ? 'Continuar ▶' : 'Toque ▼'}</span>
      </button>
    `;

    if (preservedBg) {
      // Update only foreground elements so active frame zoom or stage background stays completely smooth
      Array.from(host.children).forEach((ch) => {
        if (ch !== preservedBg) ch.remove();
      });
      host.insertAdjacentHTML('beforeend', fgHtml);
    } else {
      host.dataset.activeFrame = activeFrame ?? '';
      host.dataset.stageBg = activeFrame ? '' : stageBgKey;
      const bgHtml = activeFrame
        ? `<div class="story-frame-bg frame-${activeFrame}" aria-hidden="true"><div class="story-frame-scrim"></div></div>`
        : `<div class="story-stage-bg story-bg-${stageBgKey}" data-bg-key="${stageBgKey}" aria-hidden="true"><div class="story-stage-scrim"></div></div>`;
      host.innerHTML = bgHtml + fgHtml;

      if (activeFrame) {
        const bgEl = host.querySelector<HTMLElement>('.story-frame-bg');
        const mountFrameImg = (url: string | null) => {
          if (!url || !bgEl || !bgEl.isConnected) return;
          if (bgEl.querySelector('.story-frame-img')) return;
          const img = document.createElement('img');
          img.className = `story-frame-img frame-${activeFrame}`;
          img.src = url;
          img.alt = '';
          img.decoding = 'async';
          img.onerror = () => img.remove();
          bgEl.prepend(img);
        };
        const cachedFrame = storyAssetCache[activeFrame];
        if (cachedFrame) {
          mountFrameImg(cachedFrame);
        } else {
          void loadStoryAsset(activeFrame).then(mountFrameImg);
        }
      } else {
        const stageBgEl = host.querySelector<HTMLElement>('.story-stage-bg');
        if (stageBgEl) {
          const cachedBg = bgUrlCache[stageBgKey];
          if (cachedBg) {
            stageBgEl.style.setProperty('--bg-img', `url("${cachedBg}")`);
          } else {
            void loadBgAsset(stageBgKey).then((url) => {
              if (url && stageBgEl.isConnected) {
                stageBgEl.style.setProperty('--bg-img', `url("${url}")`);
              }
            });
          }
        }
      }
    }

    // Load freed boss bust on demand if not yet cached
    if (nextBustKey && !storyAssetCache[nextBustKey]) {
      const wrap = host.querySelector<HTMLElement>(`[data-story-bust="${nextBustKey}"]`);
      void loadStoryAsset(nextBustKey).then((url) => {
        if (!url || !wrap || !wrap.isConnected) return;
        wrap.innerHTML = `<img class="story-bust-img" src="${url}" alt="${speaker ?? 'Criatura livre'}" decoding="async" />`;
      });
    }

    const finish = () => {
      this.story = null;
      onDone();
    };
    const advanceStory = () => {
      if (!this.story) return;
      sound.playSelect();
      if (isLast) finish();
      else {
        this.story.step += 1;
        this.showStoryLine();
      }
    };
    host.querySelector('#btn-story-skip')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      finish();
    });
    const next = host.querySelector<HTMLButtonElement>('#btn-story-next');
    next?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      advanceStory();
    });
    host.onclick = (ev) => {
      const t = ev.target as HTMLElement | null;
      if (t?.closest('#btn-story-skip, #btn-story-next')) return;
      advanceStory();
    };
    next?.focus({ preventScroll: true });
  }

  private renderCreatureStory(id: CreatureVisualId, labelWish = false): string {
    const story = CREATURE_STORY[id];
    const secret = isSecretUnlocked(this.save.owned[id])
      ? `<strong>Segredo:</strong> ${story.secret}`
      : `🔒 <strong>Segredo:</strong> alcance o nível ${SECRET_LEVEL} ou desperte 1 estrela.`;
    return `<div class="creature-story"><div>${labelWish ? '<strong>Desejo</strong> ' : ''}${story.wish}</div><div>${labelWish ? secret.replace('Segredo:', 'Segredo') : secret}</div></div>`;
  }

  // ---------------- MODALS ----------------
  private renderCreatureViewerModal(id: CreatureVisualId): string {
    const def = CREATURES[id];
    const el = ELEMENT_META[def.element];
    const owned = this.save.owned[id];
    const stats = getCreatureStats(id, owned?.stars ?? 0, owned?.level ?? 1, this.save.equippedRelics[id], gearBonus(this.save, id));
    return `
      <div class="overlay-modal" role="dialog" aria-modal="true" aria-label="Visualizador 3D de ${def.name}">
        <div class="ritual-box viewer-modal-box">
          <div class="viewer-scroll-body">
          <div class="banner-tag rarity-${def.rarity}">
            <span class="gold-stars">${'★'.repeat(def.rarity)}</span>
            <span>·</span>
            ${uiIcon(ELEMENT_ICONS[def.element], 'inline-ico')}
            <span>${el.label.toUpperCase()}</span>
            <span>·</span>
            ${uiIcon(ROLE_ICONS[def.role], 'inline-ico')}
            <span>${ROLE_CLEAN_LABEL[def.role]}</span>
          </div>
          <h2 class="modal-heading">${def.name}</h2>
          <div class="modal-sub">${def.title}</div>

          <div class="viewer-stage-wrap" data-bg-key="equipe">
            <div class="viewer-portrait-fallback" aria-hidden="true">
              ${renderFramedPortrait(def.id, 'viewer-fb-portrait')}
            </div>
            <canvas id="viewer-canvas"></canvas>
            <div class="viewer-stage-bar">
              <span id="viewer-tech-label" class="viewer-tech-label">${def.skillName}</span>
              <button id="btn-viewer-technique" type="button" class="kitsune-stage-pill tech-pill" disabled title="${def.role === 'guardiao' ? 'Ver chegada' : 'Ver técnica'}: ${def.skillName}">
                ${SVG_POSE}<span>${def.role === 'guardiao' ? 'Ver chegada' : 'Ver técnica'}</span>
              </button>
            </div>
          </div>
          <div class="viewer-hint">
            ${SVG_SPIN}<span>Arraste para girar 360° · Toque no personagem para pose de ataque!</span>
          </div>

          ${
            hasVoice(id)
              ? `<button id="btn-viewer-voice" type="button" class="viewer-quote is-voiced" aria-label="Ouvir ${def.name}">${uiIcon(icoSomLigado, 'inline-ico')} “${def.summonQuote}”</button>`
              : `<div class="viewer-quote">“${def.summonQuote}”</div>`
          }
          ${this.renderCreatureStory(id)}

          <div class="viewer-stats-box num-tabular">
            <div><strong>Papel (${ROLE_CLEAN_LABEL[def.role]}):</strong> ${ROLE_QUICK_SUMMARY[def.role]}</div>
            <div><strong>Técnica (${def.skillName}):</strong> ${getRealSkillEffectText(def)}</div>
            ${def.passiveName && def.passiveDesc ? `<div><strong>Passiva (${def.passiveName}):</strong> ${def.passiveDesc}</div>` : ''}
            <div class="viewer-stats-nums">Vida ${stats.hp} · Ataque ${stats.atk} · ${owned ? `✓ Obtido (Nível ${owned.level})` : isRescueHero(id) ? 'Vem por uma missão de resgate' : 'Disponível no Portal'}</div>
          </div>
          </div>

          <div class="modal-btn-grid ${owned || isRescueHero(id) || this.activeTab === 'summon' ? 'one-col' : ''}">
            ${!owned && !isRescueHero(id) && this.activeTab !== 'summon' ? `<button id="btn-viewer-portal" class="cel-btn primary">${uiIcon(icoPortal, 'btn-ico')} Ir ao Portal</button>` : ''}
            <button id="btn-viewer-close" class="cel-btn ghost">Fechar</button>
          </div>
        </div>
      </div>
    `;
  }

  /** Quem fez o quê na luta: os destaques à vista, os números de todos num toque. */
  private renderContributions(summary: BattleEndSummary): string {
    const rows = summary.contrib;
    if (summary.totalSquad < 2 || !rows.length) return '';
    const top = (key: 'damage' | 'heal' | 'guard') => rows.reduce((a, b) => (b[key] > a[key] ? b : a));
    const fmt = (n: number) => (n >= 10000 ? `${Math.round(n / 1000)} mil` : n.toLocaleString('pt-BR'));
    const heroes = ([['damage', 'Mais dano'], ['guard', 'Mais proteção'], ['heal', 'Mais cura']] as const)
      .map(([key, label]) => ({ key, label, row: top(key) }))
      .filter(({ key, row }) => row[key] > 0);
    const max = Math.max(1, top('damage').damage);
    return `
      <details class="result-contrib" ontoggle="if(this.open)this.scrollIntoView({block:'nearest'})">
        <summary>${heroes.map(({ label, row }) => `<span class="contrib-top">${renderFramedPortrait(row.id, 'contrib-frame', '', true)}<small>${label}</small><b>${CREATURES[row.id].name.split(' ')[0]}</b></span>`).join('')}<span class="contrib-more">Ver todos</span></summary>
        <div class="contrib-list num-tabular">
          ${[...rows].sort((a, b) => b.damage - a.damage).map((r) => `
            <div class="contrib-row"><b>${CREATURES[r.id].name}</b><span class="contrib-bar"><i style="width:${Math.round((r.damage / max) * 100)}%"></i></span>
            <small>Dano ${fmt(r.damage)}${r.guard ? ` · Escudo ${fmt(r.guard)}` : ''}${r.heal ? ` · Cura ${fmt(r.heal)}` : ''}</small></div>`).join('')}
        </div>
      </details>`;
  }

  private getRankExplanation(summary: BattleEndSummary): {
    allAlive: boolean;
    techMet: boolean;
    headline: string;
    missingForS: string | null;
  } {
    const rank = summary.rank ?? 'A';
    const techMet = summary.combosUsed >= 2 || summary.perfectDodges >= 1;
    const totalSquad = Math.max(1, summary.totalSquad);
    const aliveCount = Math.max(0, Math.min(totalSquad, summary.aliveCount));
    const fallenCount = Math.max(0, totalSquad - aliveCount);
    const allAlive = fallenCount === 0;

    if (rank === 'S') {
      const feats: string[] = [];
      if (summary.combosUsed > 0) feats.push(`${summary.combosUsed} ${summary.combosUsed === 1 ? 'Elo' : 'Elos'}`);
      if (summary.perfectDodges > 0) {
        const dodgeBase = `${summary.perfectDodges} ${summary.perfectDodges === 1 ? 'Esquiva Perfeita' : 'Esquivas Perfeitas'}`;
        feats.push(
          (summary.clutchDodges ?? 0) > 0 ? `${dodgeBase} (${summary.clutchDodges} no limite)` : dodgeBase
        );
      }
      return {
        allAlive: true,
        techMet: true,
        headline: `Equipe inteira de pé · ${feats.join(' e ') || 'combate impecável'}!`,
        missingForS: null,
      };
    }

    const missingParts: string[] = [];
    if (!allAlive) {
      missingParts.push(
        fallenCount >= 2 ? `termine sem baixas (${fallenCount} aliados caíram)` : 'termine sem perder nenhum aliado'
      );
    }
    if (!techMet) {
      missingParts.push(summary.totalSquad === 1 ? 'faça 1 Esquiva Perfeita' : 'faça 2 Elos ou 1 Esquiva Perfeita');
    }

    const headline =
      rank === 'A'
        ? !allAlive && !techMet
          ? 'Vitória firme, mas houve 1 baixa e faltou técnica.'
          : !allAlive
            ? 'Boa técnica! Apenas 1 aliado caiu durante a luta.'
            : 'Ninguém caiu — faltou só ativar técnica de combate.'
        : `Vitória suada com ${fallenCount} ${fallenCount === 1 ? 'aliado caído' : 'aliados caídos'}.`;

    return {
      allAlive,
      techMet,
      headline,
      missingForS: `Para nota S: ${missingParts.join(' e ')}.`,
    };
  }

  private getDefeatCoachingTip(summary: BattleEndSummary): { title: string; tip: string } {
    const squadLevels = ownedSquad(this.save).map((id) => this.save.owned[id]?.level ?? 1);
    const avgLevel =
      squadLevels.length > 0 ? Math.round(squadLevels.reduce((acc, lv) => acc + lv, 0) / squadLevels.length) : 1;
    const recLevel = getRecommendedSquadLevel(summary.stage);
    const minUpgradeCost = ownedSquad(this.save).reduce((min, id) => {
      const lv = this.save.owned[id]?.level ?? 1;
      if (lv >= 30) return min;
      return Math.min(min, getLevelUpCost(lv));
    }, Number.POSITIVE_INFINITY);
    const canAffordUpgrade = this.save.essence >= minUpgradeCost;

    // Abaixo do nível e sem Essência: aponta o que está parado, em vez de repetir "evolua".
    if (avgLevel < recLevel && !canAffordUpgrade) {
      const team = ownedSquad(this.save);
      const used = Object.values(this.save.equippedRelics);
      const relic = (Object.keys(this.save.relics) as RelicId[]).find((id) => this.save.relics[id] > used.filter((u) => u === id).length);
      const bare = team.find((id) => !this.save.equippedRelics[id]);
      if (relic && bare) {
        return {
          title: 'Você tem uma Relíquia guardada',
          tip: `${CREATURES[bare].name} está sem nenhuma. Toque em Treinar time e equipe ${relicName(relic)}: o efeito vale já na próxima luta.`,
        };
      }
      if (isPortalOpen(this.save) && this.save.crystals >= 160) {
        return {
          title: 'O Portal pode ajudar',
          tip: `Você tem ${this.save.crystals.toLocaleString('pt-BR')} Cristais. ${this.save.crystals >= 1600 ? 'Dá para 10 invocações' : 'Dá para invocar'} e tentar trazer um novo aliado para o time.`,
        };
      }
      if (FRIENDS.some((f) => bagCount(this.save, f.id) > 0)) {
        return {
          title: 'Treine com os Amigos da Fenda',
          tip: 'Os Amigos na sua Mochila sobem o nível dos heróis. Toque em Treinar time, escolha um herói e treine com eles.',
        };
      }
      const missing = adviseTeam(this.save).tip;
      if (missing?.text.startsWith('Falta')) return { title: 'Ajuste a equipe', tip: missing.text };
    }

    if (avgLevel <= recLevel - 2 || (avgLevel < recLevel && canAffordUpgrade)) {
      return {
        title: 'Fortaleça sua equipe',
        tip: `Seu time está no nível médio ${avgLevel} (indicado: nível ${recLevel}+). ${canAffordUpgrade ? 'Toque em Treinar time para evoluir com Essência.' : 'Repita fases já vencidas para juntar Essência e subir de nível.'}`,
      };
    }
    const place = adviseTeam(this.save).tip?.text;
    if (place?.includes('está atrás')) return { title: 'Protetor na frente!', tip: `${place} Troque em Equipe.` };
    if (summary.perfectDodges === 0) {
      return {
        title: 'Esquive da área vermelha',
        tip: 'Quando o alerta vermelho aparecer no chão, arraste a criatura para fora antes do golpe — você evita dano e ganha Esquiva Perfeita.',
      };
    }
    if (summary.combosUsed === 0) {
      return {
        title: 'Ative Elos de Ressonância',
        tip: 'Quando 2 aliados tiverem Prisma cheio, arraste de um ao outro (ou toque em ELO) para causar dano alto e quebrar escudos.',
      };
    }
    if (summary.skillsUsed < 2) {
      return {
        title: 'Use as técnicas dos retratos',
        tip: 'Toque nos retratos lá embaixo assim que recarregarem — as técnicas causam dano extra e enchem o Prisma muito mais rápido.',
      };
    }
    // A dica da fase fala do chefe ou do minichefe: só serve para quem chegou até ele.
    const waves = summary.stage.waves;
    const wave = summary.waveIndex ?? waves.length - 1;
    if (wave < waves.length - 1 && !waves[wave]?.some((entry) => entry.isBoss || entry.isCaptain)) {
      return {
        title: wave < 2 ? 'Segure o começo' : 'Aguente até o fim',
        tip: `Seu time caiu na onda ${wave + 1} de ${waves.length}. Use as técnicas logo que a onda chegar${ownedGuardian(this.save) ? ' e chame o Guardião assim que ele estiver pronto' : ' e faça um Elo sempre que o Prisma encher'}: não precisa guardar para o fim.`,
      };
    }
    return {
      title: 'Ajuste a tática',
      tip: wave === waves.length - 1 ? `Você chegou perto! ${summary.stage.tip}` : summary.stage.tip,
    };
  }

  private getChapterCompletion(summary: BattleEndSummary): {
    chapter: (typeof CHAPTERS)[number];
    unlocksTower: boolean;
    isCampaignComplete: boolean;
  } | null {
    if (!summary.victory || summary.stage.isTower || !summary.firstClear) return null;
    const ch = CHAPTERS.find((c) => c.stageIds[c.stageIds.length - 1] === summary.stage.id);
    if (!ch) return null;
    const allCleared = ch.stageIds.every((id) => this.save.clearedStages.includes(id));
    if (!allCleared) return null;
    return {
      chapter: ch,
      unlocksTower: ch.id === 1 && isTowerUnlocked(this.save),
      isCampaignComplete: ch.id === CHAPTERS.length,
    };
  }

  private renderBattleResultModal(summary: BattleEndSummary): string {
    const isTower = Boolean(summary.stage.isTower && summary.stage.towerFloor);
    const towerFloor = summary.stage.towerFloor ?? 1;
    const towerMaxed = isTower && towerFloor >= MAX_TOWER_FLOOR;
    const nextTowerFloor = isTower ? Math.min(MAX_TOWER_FLOOR, towerFloor + 1) : 0;
    const nextStage = !isTower ? neighborStage(summary.stage.id, 1) : undefined;
    const defeatInsistenceHtml = !summary.victory && !isTower ? renderInsistenceHelpHtml(summary.stage.id, false) : '';
    const mins = Math.floor(summary.elapsed / 60);
    const secs = Math.floor(summary.elapsed % 60);
    const timeLabel = mins > 0 ? `${mins}m ${String(secs).padStart(2, '0')}s` : `${secs}s`;
    const rank = summary.rank ?? 'A';
    const quiet = prefersReducedMotion() || this.resultAnimDone;

    const leaderId = ownedSquad(this.save)[0] ?? 'kitsune_sol';
    const leader = CREATURES[leaderId];
    const leaderLine = summary.victory
      ? leader.battleShout
      : 'Respira fundo! A gente ajusta a equipe e tenta de novo.';

    const savePromptHtml =
      summary.victory && !this.user
        ? `<button id="btn-res-save-cloud" class="mini-cloud-btn">${SVG_CLOUD} Salvar com Google · conta nova ganha 1 invocação</button>`
        : '';

    const relicHtml = summary.droppedRelic
      ? `
        <div class="relic-drop-card">
          <div class="relic-drop-ico">${uiIcon(RELIC_ICONS[summary.droppedRelic.id], 'relic-drop-img')}</div>
          <div style="flex:1; min-width:0;">
            <div class="relic-drop-kicker">RELÍQUIA CONQUISTADA!</div>
            <div class="relic-drop-name">${summary.droppedRelic.name} · <span style="color:${summary.droppedRelic.color};">${formatRelicStatLabel(summary.droppedRelic.statLabel)}</span></div>
          </div>
        </div>
      `
      : '';

    const piece = Object.keys(summary.drops ?? {}).find((id) => gearName(id)) as GearId | undefined;
    const gearHtml = piece
      ? `
        <div class="relic-drop-card is-gear">
          <div class="relic-drop-ico">${gearIcon(piece, 'relic-drop-img')}</div>
          <div style="flex:1; min-width:0;">
            <div class="relic-drop-kicker">EQUIPAMENTO CONQUISTADO!</div>
            <div class="relic-drop-name">${gearName(piece)} · <span>${percent(gearPercent(this.save, piece))} ${SLOT_STAT[slotOf(piece)]}</span></div>
          </div>
          ${bagCount(this.save, piece) > 1 ? `<b class="num-tabular">×${bagCount(this.save, piece)}</b>` : '<b class="bag-new">NOVO</b>'}
        </div>
      `
      : '';

    const dropIds = Object.keys(summary.drops ?? {}).filter((id) => id !== piece);
    const dropsHtml = dropIds.length
      ? `<div class="bag-loot bag-drops">${dropIds.map((id) => `<span class="bag-loot-chip ${FRIEND_IMAGES[id] ? '' : 'is-item'}">${bagIcon(id)}<span>${bagName(id)}${summary.drops![id] > 1 ? ` ×${summary.drops![id]}` : ''}</span></span>`).join('')}</div>`
      : '';

    const towerUnlocked = isTowerUnlocked(this.save);
    const chapterDone = this.getChapterCompletion(summary);

    let chapterBannerHtml = '';
    if (chapterDone) {
      if (chapterDone.unlocksTower) {
        chapterBannerHtml = `
          <div class="chapter-clear-banner tower-unlock-banner" role="status">
            <div class="tower-unlock-banner-ico">${uiIcon(icoTorre, 'relic-drop-img')}</div>
            <div class="tower-unlock-banner-body">
              <div class="tower-unlock-banner-title">✦ CAPÍTULO 1 CONCLUÍDO · TORRE DO ECO ABERTA!</div>
              <div class="tower-unlock-banner-desc">Você concluiu ${chapterDone.chapter.name}! Suba a Torre para ganhar Cristais, Essência e Relíquias.</div>
            </div>
            <button id="btn-res-tower" class="cel-btn ghost compact-btn">Abrir Torre</button>
          </div>
        `;
      } else if (chapterDone.isCampaignComplete) {
        chapterBannerHtml = `
          <div class="chapter-clear-banner is-finale" role="status">
            <div class="tower-unlock-banner-ico">${uiIcon(icoCristal, 'relic-drop-img')}</div>
            <div class="tower-unlock-banner-body">
              <div class="tower-unlock-banner-title">✦ CAPÍTULO ${chapterDone.chapter.id} CONCLUÍDO · CAMPANHA COMPLETA!</div>
              <div class="tower-unlock-banner-desc">Você acendeu todas as fendas de ${chapterDone.chapter.name}. Continue o desafio na Torre do Eco!</div>
            </div>
          </div>
        `;
      } else {
        const nextCh = CHAPTERS.find((c) => c.id === chapterDone.chapter.id + 1);
        chapterBannerHtml = `
          <div class="chapter-clear-banner" role="status">
            <div class="tower-unlock-banner-ico">${uiIcon(icoCristal, 'relic-drop-img')}</div>
            <div class="tower-unlock-banner-body">
              <div class="tower-unlock-banner-title">✦ CAPÍTULO ${chapterDone.chapter.id} CONCLUÍDO!</div>
              <div class="tower-unlock-banner-desc">Você concluiu ${chapterDone.chapter.name}!${nextCh ? ` Capítulo ${nextCh.id} (${nextCh.name}) liberado.` : ''}</div>
            </div>
          </div>
        `;
      }
    }

    const gifts = summary.gifts ?? [];
    const guardianAtResult = ownedGuardian(this.save);
    const giftHtml =
      gifts.length > 0
        ? `
          <div class="chapter-clear-banner gift-banner" role="status">
            <div class="tower-unlock-banner-ico">${uiIcon(icoPortal, 'relic-drop-img')}</div>
            <div class="tower-unlock-banner-body">
              <div class="tower-unlock-banner-title">✦ ${gifts.some(isRescueHero) ? 'RESGATE CONCLUÍDO!' : gifts.length === 1 ? 'ALGUÉM OUVIU VOCÊ!' : `${gifts.length} ALIADOS OUVIRAM VOCÊ!`}</div>
              <div class="tower-unlock-banner-desc">${
                gifts.some(isRescueHero)
                  ? `${gifts.filter(isRescueHero).map((id) => CREATURES[id].name).join(' e ')} agora ajuda você nas fendas.`
                  : summary.stage.id === 2
                  ? 'Um Guardião vai lutar ao seu lado. Junte 3 Elos na batalha para chamá-lo!'
                  : summary.stage.id === 10
                    ? 'Você já tem 4 heróis e pode invocar no Portal!'
                    : 'Eles entram na sua equipe agora mesmo.'
              }</div>
            </div>
          </div>
        `
        : '';

    let primaryCtaHtml = '';
    if (gifts.length > 0) {
      primaryCtaHtml = `<button id="btn-res-gift" class="cel-btn primary result-main-cta">✦ Ver quem chegou&nbsp;→</button>`;
    } else if (summary.victory && isTower && towerUnlocked) {
      primaryCtaHtml = towerMaxed
        ? `<button id="btn-res-next-tower" class="cel-btn primary result-main-cta" data-next-floor="${MAX_TOWER_FLOOR}">↻ Torre concluída · Repetir Andar ${MAX_TOWER_FLOOR}</button>`
        : `<button id="btn-res-next-tower" class="cel-btn primary result-main-cta" data-next-floor="${nextTowerFloor}">▶ Próximo: Andar ${nextTowerFloor}&nbsp;→</button>`;
    } else if (summary.victory && nextStage && isStageUnlocked(this.save.clearedStages, nextStage.id)) {
      primaryCtaHtml = `<button id="btn-res-next" class="cel-btn primary result-main-cta" data-next="${nextStage.id}">▶ Próxima fenda: ${nextStage.name}&nbsp;→</button>`;
    } else if (summary.victory && towerUnlocked) {
      primaryCtaHtml = `<button id="btn-res-tower" class="cel-btn primary result-main-cta">${uiIcon(icoTorre, 'btn-ico')} Continuar na Torre do Eco&nbsp;→</button>`;
    } else {
      primaryCtaHtml = `<button id="btn-res-retry" class="cel-btn primary result-main-cta">↻ Tentar de novo</button>`;
    }

    const rankInfo = summary.victory ? this.getRankExplanation(summary) : null;
    const defeatTip = !summary.victory ? this.getDefeatCoachingTip(summary) : null;
    const crystalDisplay = quiet ? summary.reward : 0;
    const essenceDisplay = quiet ? summary.essenceReward : 0;

    const seenNewIds = new Set<string>();
    const newPairCombos: ResonanceComboDef[] = [];
    const newTripleCombos: { id: string; els: ElementType[] }[] = [];
    for (const id of this.newlyDiscoveredCombos) {
      if (seenNewIds.has(id)) continue;
      seenNewIds.add(id);
      const triEls = parseTripleComboElements(id);
      if (triEls) {
        newTripleCombos.push({ id, els: triEls });
      } else {
        const meta = resolveComboMetaById(id);
        if (meta) newPairCombos.push(meta);
      }
    }
    const newCombosTotal = newPairCombos.length + newTripleCombos.length;
    const newComboRows: { html: string; count: number }[] = newPairCombos.map((c) => ({
      count: 1,
      html: `
        <div class="new-elo-row">
          <span class="new-elo-icons">
            ${renderElementChainHtml([c.first, c.second])}
          </span>
          <div class="new-elo-copy">
            <strong>${c.name}</strong>
          </div>
        </div>
      `,
    }));
    if (newTripleCombos.length === 1) {
      newComboRows.push({
        count: 1,
        html: `
          <div class="new-elo-row is-triple">
            <span class="new-elo-icons is-triple">
              ${renderElementChainHtml(newTripleCombos[0].els)}
            </span>
            <div class="new-elo-copy">
              <strong>RESSONÂNCIA TRÍPLICE</strong>
            </div>
          </div>
        `,
      });
    } else if (newTripleCombos.length > 1) {
      const shownTris = newTripleCombos.slice(0, 3);
      const hiddenTris = Math.max(0, newTripleCombos.length - shownTris.length);
      newComboRows.push({
        count: newTripleCombos.length,
        html: `
          <div class="new-elo-row is-triple-group">
            <div class="new-elo-copy">
              <div class="new-elo-tri-title-row">
                <strong>RESSONÂNCIA TRÍPLICE</strong>
                <span class="new-elo-tri-count num-tabular">×${newTripleCombos.length}</span>
              </div>
              <div class="new-elo-tri-chips">
                ${shownTris.map((t) => `<span class="new-elo-icons is-triple is-compact">${renderElementChainHtml(t.els)}</span>`).join('')}
                ${hiddenTris > 0 ? `<span class="new-elo-tri-extra num-tabular">+${hiddenTris}</span>` : ''}
              </div>
            </div>
          </div>
        `,
      });
    }
    const shownNewRows = newComboRows.slice(0, 2);
    const shownItemCount = shownNewRows.reduce((acc, r) => acc + r.count, 0);
    const extraNewCombos = Math.max(0, newCombosTotal - shownItemCount);
    const newCombosHtml =
      shownNewRows.length > 0
        ? `
          <div class="new-elo-discovery-card" role="status">
            <div class="new-elo-head">
              <span class="new-elo-pill">NOVO!</span>
              <span class="new-elo-kicker">${newCombosTotal === 1 ? 'ELO DESCOBERTO NO ÁLBUM' : `${newCombosTotal} ELOS DESCOBERTOS NO ÁLBUM`}</span>
              ${extraNewCombos > 0 ? `<span class="new-elo-more">+${extraNewCombos} no Álbum</span>` : ''}
            </div>
            ${shownNewRows.map((r) => r.html).join('')}
          </div>
        `
        : '';

    const resultStarsHtml =
      progressConfig.enabled && summary.victory && !isTower
        ? (() => {
            const stId = summary.stage.id;
            const bits = stageStars(this.save, stId);
            const newBits = summary.newStars ?? 0;
            const chTxt = challengeText(stId);
            const chSpec = STAGE_CHALLENGES[stId];
            const items = [
              { bit: STAR_WIN, icon: icoPasseVitoria, text: 'Vencer' },
              { bit: STAR_SAFE, icon: icoNinguemCaiu, text: 'Ninguém cair' },
              { bit: STAR_CHALLENGE, icon: chSpec ? getMissionCounterIcon(chSpec.counter) : icoPasseElo, text: chTxt || 'Desafio' },
            ];
            return `
              <div class="result-stars-card" aria-label="Estrelas da fenda">
                <div class="result-stars-head">
                  <span class="result-stars-title">ESTRELAS DA FENDA</span>
                  ${renderStageStarsRowHtml(bits, newBits, 'md')}
                </div>
                <div class="result-stars-criteria">
                  ${items
                    .map(({ bit, icon, text }) => {
                      const has = (bits & bit) !== 0;
                      const isNew = (newBits & bit) !== 0;
                      return `
                        <div class="result-star-crit ${has ? 'is-met' : 'is-miss'}${isNew ? ' is-new-star' : ''}">
                          ${uiIcon(has ? icoEstrelaCheia : icoEstrelaVazia, 'star-goal-ico')}
                          ${uiIcon(icon, 'star-goal-kind-ico')}
                          <span class="result-star-crit-text">${text}</span>
                          ${isNew ? '<span class="result-star-new-pill">NOVA!</span>' : ''}
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            `;
          })()
        : '';

    // Prêmio primeiro; as estrelas já dizem o que faltou, então a nota só repete os critérios na Torre.
    const rewardHtml = rankInfo ? `
                <div class="reward-panel">
                  <div class="reward-panel-head">
                    <span class="reward-panel-title">RECOMPENSAS</span>
                    ${!quiet ? '<span class="result-tap-hint">Toque para acelerar</span>' : ''}
                  </div>
                  <div class="reward-pills num-tabular">
                    <div class="reward-pill gold">${uiIcon(icoCristal, 'inline-ico')}<span>+<span data-count-target="${summary.reward}">${crystalDisplay}</span> Cristais</span></div>
                    <div class="reward-pill cyan">${uiIcon(icoEssencia, 'inline-ico')}<span>+<span data-count-target="${summary.essenceReward}">${essenceDisplay}</span> Essência</span></div>
                  </div>
                  ${relicHtml}
                  ${gearHtml}
                  ${dropsHtml}
                </div>
    ` : '';
    const rankHtml = rankInfo ? `
                <div class="rank-explain-card rank-${rank.toLowerCase()}">
                  ${resultStarsHtml ? '' : `<div class="rank-criteria-row">
                    <span class="rank-crit ${rankInfo.allAlive ? 'is-met' : 'is-miss'}">${rankInfo.allAlive ? '✓' : '○'} Todos vivos</span>
                    <span class="rank-crit ${rankInfo.techMet ? 'is-met' : 'is-miss'}">${rankInfo.techMet ? '✓' : '○'} ${summary.totalSquad > 1 ? '2 Elos ou ' : ''}1 Esquiva perfeita</span>
                  </div>`}
                  ${rankInfo.missingForS && resultStarsHtml ? '' : `<div class="rank-explain-line">${rankInfo.headline}</div>`}
                  ${rankInfo.missingForS ? `<div class="rank-missing-line">${rankInfo.missingForS}</div>` : ''}
                </div>
    ` : '';

    return `
      <div id="battle-result-modal" class="overlay-modal result-overlay" role="dialog" aria-modal="true" aria-label="Resultado da batalha">
        <div class="ritual-box result-celebrate ${summary.victory ? 'is-victory' : 'is-defeat'} ${quiet ? 'is-anim-done' : ''}">
          <div class="result-scroll-body">
          <div class="result-top-row">
            <div class="banner-tag ${summary.victory ? 'victory' : 'defeat'}">
              ${
                summary.victory
                  ? summary.newTowerBest
                    ? '✦ NOVO RECORDE!'
                    : summary.firstClear
                      ? '✦ 1ª VITÓRIA!'
                      : '✦ VITÓRIA!'
                  : '✦ QUASE LÁ!'
              }
            </div>
            <div class="result-stage-meta num-tabular">${timeLabel} · ${summary.skillsUsed} ${summary.skillsUsed === 1 ? 'técnica' : 'técnicas'} · ${summary.orbsCollected} ${summary.orbsCollected === 1 ? 'orbe' : 'orbes'}</div>
          </div>

          <h2 class="modal-heading result-stage-name">${summary.stage.name}</h2>

          <div class="result-hero-strip ${summary.victory ? 'victory' : 'defeat'}">
            <div class="result-leader-wrap">
              ${renderFramedPortrait(leaderId, 'result-leader-frame')}
              ${summary.victory ? '<span class="result-leader-spark" aria-hidden="true">✦</span>' : ''}
            </div>
            <div class="result-leader-speech">
              <div class="result-leader-name">${leader.name}</div>
              <div class="result-leader-quote">“${leaderLine}”</div>
            </div>
            ${
              summary.victory
                ? `
                  <div class="rank-stamp rank-${rank.toLowerCase()}" aria-label="Nota ${rank}">
                    <span class="rank-stamp-label">NOTA</span>
                    <span class="rank-stamp-letter">${rank}</span>
                  </div>
                `
                : ''
            }
          </div>

          ${giftHtml}
          ${rewardHtml}
          ${resultStarsHtml}

          ${
            summary.victory && rankInfo
              ? `
                ${rankHtml}
              `
              : `
                ${defeatInsistenceHtml}
                ${
                  summary.essenceReward > 0
                    ? `<div class="reward-pills num-tabular" style="margin:6px 0;"><div class="reward-pill cyan">${uiIcon(icoEssencia, 'inline-ico')} +${summary.essenceReward} Essência (Progresso)</div></div>`
                    : ''
                }
                ${
                  defeatTip
                    ? `
                      <div class="defeat-tip">
                        <div class="defeat-tip-head">💡 ${defeatTip.title}</div>
                        <div class="defeat-tip-body">${defeatTip.tip}</div>
                      </div>
                    `
                    : ''
                }
              `
          }

          <div class="result-stats num-tabular">
            ${summary.totalSquad > 1 ? `<div class="stat-tile"><strong>${summary.combosUsed}</strong><span>Elos feitos</span></div>` : ''}
            <div class="stat-tile"><strong>${summary.perfectDodges}</strong><span>${(summary.clutchDodges ?? 0) > 0 ? `Esquivas (${summary.clutchDodges} no limite)` : 'Esquivas perfeitas'}</span></div>
            ${guardianAtResult && !gifts.includes(guardianAtResult) ? `<div class="stat-tile"><strong>${summary.overSummons}</strong><span>Guardiões</span></div>` : ''}
          </div>

          ${this.renderContributions(summary)}
          ${summary.fallen.length ? `<div class="result-fallen"><span>${summary.fallen.length === 1 ? 'Caiu na luta' : 'Caíram na luta'}</span>${summary.fallen.map((id) => `<div>${renderFramedPortrait(id, 'fallen-frame', '', true)}<small>${CREATURES[id].name}</small></div>`).join('')}</div>` : ''}
          ${newCombosHtml}
          ${chapterBannerHtml}
          ${savePromptHtml}
          </div>

          <div class="result-footer-sticky">
            ${primaryCtaHtml}

            <div class="result-secondary-row">
              ${summary.victory ? `<button id="btn-res-retry" class="cel-btn ghost compact-btn">↻ Repetir</button>` : ''}
              <button id="btn-res-team" class="cel-btn ghost compact-btn">${uiIcon(icoEquipe, 'inline-ico')} ${summary.victory ? 'Melhorar equipe' : 'Treinar time'}</button>
              ${!summary.victory && towerUnlocked ? `<button id="btn-res-tower" class="cel-btn ghost compact-btn">${uiIcon(icoTorre, 'inline-ico')} Torre</button>` : ''}
              <button id="btn-res-lobby" class="cel-btn ghost compact-btn">Fendas</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderSaveConflictModal(conflict: SaveConflictState): string {
    const accStages = conflict.accountSave.clearedStages.length;
    const accCreatures = Object.keys(conflict.accountSave.owned).length;
    const locStages = conflict.localSave.clearedStages.length;
    const locCreatures = Object.keys(conflict.localSave.owned).length;
    return `
      <div id="save-conflict-modal" class="overlay-modal save-conflict-overlay" role="dialog" aria-modal="true" aria-label="Escolher progresso">
        <div class="ritual-box conflict-box">
          <div class="conflict-head-row">
            <div class="banner-tag" style="margin:0;">☁️ Escolha seu progresso</div>
          </div>
          <h2 class="modal-heading">Qual progresso você quer usar?</h2>
          <p class="modal-sub" style="margin-bottom:10px;">
            Você jogou como visitante, mas esta conta já tem progresso salvo. Nada será gravado antes da sua escolha.
          </p>

          <div class="conflict-grid">
            <div class="conflict-card account">
              <div class="conflict-card-title">Progresso da conta</div>
              <ul class="conflict-stats num-tabular">
                <li><span>Fendas</span><strong>${accStages}/${STAGES.length}${conflict.accountSave.towerBestFloor > 0 ? ` · Torre ${conflict.accountSave.towerBestFloor}` : ''}</strong></li>
                <li><span>Criaturas</span><strong>${accCreatures}/${CREATURE_LIST.length}</strong></li>
                <li><span>Cristais</span><strong>${uiIcon(icoCristal, 'inline-ico')} ${conflict.accountSave.crystals}</strong></li>
              </ul>
              <p class="conflict-warn">Ao escolher a conta, o progresso de visitante deste aparelho será apagado.</p>
              <button id="btn-choose-account" class="cel-btn primary full-btn">Usar o progresso da conta</button>
            </div>

            <div class="conflict-card local">
              <div class="conflict-card-title">Deste aparelho</div>
              <ul class="conflict-stats num-tabular">
                <li><span>Fendas</span><strong>${locStages}/${STAGES.length}${conflict.localSave.towerBestFloor > 0 ? ` · Torre ${conflict.localSave.towerBestFloor}` : ''}</strong></li>
                <li><span>Criaturas</span><strong>${locCreatures}/${CREATURE_LIST.length}</strong></li>
                <li><span>Cristais</span><strong>${uiIcon(icoCristal, 'inline-ico')} ${conflict.localSave.crystals}</strong></li>
              </ul>
              <p class="conflict-warn local">Substitui o progresso salvo na conta pelo progresso deste aparelho.</p>
              <button id="btn-choose-local" class="cel-btn sky full-btn">Usar o deste aparelho</button>
            </div>
          </div>

          <p class="conflict-footnote">Escolha uma das opções acima para continuar.</p>
        </div>
      </div>
    `;
  }

  private renderEloAlbumModal(): string {
    const discoveredCount = countAlbumDiscovered(this.save.discoveredCombos);
    const total = RESONANCE_COMBOS.length;
    const pct = Math.round((discoveredCount / Math.max(1, total)) * 100);

    const entries = RESONANCE_COMBOS.map((combo) => ({
      combo,
      unlocked: isAlbumComboDiscovered(this.save.discoveredCombos, combo),
      makers: describeOwnedComboPair(this.save, combo),
    }));
    const readyEntries = entries
      .filter((e) => e.makers.readyNow)
      .sort((a, b) => Number(a.unlocked) - Number(b.unlocked));
    const otherEntries = entries.filter((e) => !e.makers.readyNow);

    const renderAlbumCard = ({ combo, unlocked, makers }: (typeof entries)[number]) => {
      const elA = ELEMENT_META[combo.first];
      const elB = ELEMENT_META[combo.second];
      const pairHint =
        combo.id === 'eter_any'
          ? 'Éter + qualquer aliado'
          : `${elA.label} → ${elB.label}`;

      return `
        <article class="album-card ${unlocked ? 'is-unlocked' : 'is-locked'} ${makers.readyNow ? 'is-team-ready' : ''}" style="--c-a:${combo.colorA}; --c-b:${combo.colorB};">
          <div class="album-card-top">
            <div class="album-elems">
              <span class="album-el-dot">${uiIcon(ELEMENT_ICONS[combo.first], 'album-el-ico')}</span>
              <span class="album-arrow" aria-hidden="true">${combo.id === 'eter_any' ? '+' : '→'}</span>
              <span class="album-el-dot ${combo.id === 'eter_any' ? 'any-dot' : ''}">${
                combo.id === 'eter_any' ? '✦' : uiIcon(ELEMENT_ICONS[combo.second], 'album-el-ico')
              }</span>
            </div>
            <div class="album-card-head">
              <div class="album-card-title-row">
                <strong class="album-card-name">${unlocked ? combo.name : 'Elo não descoberto'}</strong>
                ${
                  unlocked
                    ? `<span class="album-mult num-tabular">${Math.round(combo.powerMult * 100)}%</span>`
                    : `<span class="album-lock-tag">???</span>`
                }
              </div>
              <div class="album-card-elem-label">${pairHint}</div>
            </div>
          </div>
          ${
            unlocked
              ? `<p class="album-card-desc">${combo.shortDesc}</p>`
              : `<div class="album-silhouette-hint">Arraste de <strong>${elA.label}</strong> até <strong>${combo.id === 'eter_any' ? 'outro aliado' : elB.label}</strong> com Prisma cheio para revelar.</div>`
          }
          <div class="album-makers ${makers.readyNow ? 'is-ready' : ''}">
            ${makers.html}
          </div>
        </article>
      `;
    };

    const discoveredTriples: { id: string; els: ElementType[] }[] = [];
    const seenAlbumTriIds = new Set<string>();
    for (const id of this.save.discoveredCombos) {
      if (seenAlbumTriIds.has(id)) continue;
      const els = parseTripleComboElements(id);
      if (els) {
        seenAlbumTriIds.add(id);
        discoveredTriples.push({ id, els });
      }
    }
    const tripleUnlocked = discoveredTriples.length > 0;
    const tripleCardHtml = `
      <div class="album-section-head">✦ Elo de 3 Heróis</div>
      <article class="album-card album-triple-card ${tripleUnlocked ? 'is-unlocked' : 'is-locked'}" style="--c-a:#ffd15a; --c-b:#11dbff;">
        <div class="album-card-top">
          <div class="album-elems is-triple-head">
            <span class="album-el-dot any-dot">3×</span>
          </div>
          <div class="album-card-head">
            <div class="album-card-title-row">
              <strong class="album-card-name">${tripleUnlocked ? 'RESSONÂNCIA TRÍPLICE' : 'Elo de 3 heróis não descoberto'}</strong>
              ${
                tripleUnlocked
                  ? `<span class="album-mult num-tabular">1070%</span>`
                  : `<span class="album-lock-tag">???</span>`
              }
            </div>
            <div class="album-card-elem-label">${
              tripleUnlocked
                ? `${discoveredTriples.length} ${discoveredTriples.length === 1 ? 'trio descoberto' : 'trios descobertos'}`
                : '3 aliados com Prisma cheio em sequência'
            }</div>
          </div>
        </div>
        ${
          tripleUnlocked
            ? `<p class="album-card-desc">Constelação Suprema! Meteoro + cura + quebra massiva!</p>
               <div class="album-triple-chips">
                 ${discoveredTriples
                   .map(
                     (t) =>
                       `<span class="album-triple-chip" title="${t.els.map((e) => ELEMENT_META[e].label).join(' → ')}">${renderElementChainHtml(t.els, 'album-el-ico')}</span>`
                   )
                   .join('')}
               </div>`
            : `<div class="album-silhouette-hint">Arraste por <strong>3 aliados</strong> com Prisma cheio na mesma jogada para revelar.</div>`
        }
      </article>
    `;

    const cardsHtml =
      (readyEntries.length > 0
        ? `
            <div class="album-section-head ready">✦ Prontos na sua equipe atual (${readyEntries.length})</div>
            ${readyEntries.map(renderAlbumCard).join('')}
            ${otherEntries.length > 0 ? `<div class="album-section-head">Demais Elos da coleção (${otherEntries.length})</div>` : ''}
            ${otherEntries.map(renderAlbumCard).join('')}
          `
        : entries.map(renderAlbumCard).join('')) + tripleCardHtml;

    return `
      <div id="elo-album-modal" class="overlay-modal journal-overlay" role="dialog" aria-modal="true" aria-label="Álbum de Elos">
        <div class="ritual-box journal-box">
          <div class="conflict-head-row">
            <div class="banner-tag" style="margin:0;">✦ Álbum de Elos</div>
            <button id="btn-elo-album-close" class="alert-close conflict-close" aria-label="Fechar Álbum de Elos" title="Fechar">✕</button>
          </div>
          <div class="journal-summary-bar">
            <div class="journal-summary-copy">
              <strong class="num-tabular">${discoveredCount} de ${total} descobertos</strong>
              <span>A ordem de arraste muda o Elo disparado na luta!</span>
            </div>
            <div class="chapter-progress-track journal-track" aria-hidden="true">
              <div class="chapter-progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
          <div class="album-list">${cardsHtml}</div>
          <button id="btn-elo-album-done" class="cel-btn primary full-btn" style="margin-top:10px;">Fechar</button>
        </div>
      </div>
    `;
  }

  private bindEloAlbumEvents(): void {
    const close = () => {
      this.eloAlbumOpen = false;
      sound.playSelect();
      this.render(true);
    };
    this.root.querySelector('#btn-elo-album-close')?.addEventListener('click', close);
    this.root.querySelector('#btn-elo-album-done')?.addEventListener('click', close);
    this.root.querySelector('#elo-album-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) close();
    });
  }

  private renderMilestonesModal(): string {
    const milestones = computeJourneyMilestones(this.save);
    const doneCount = milestones.filter((m) => m.done).length;
    const pct = Math.round((doneCount / Math.max(1, milestones.length)) * 100);

    const listHtml = milestones
      .map((m) => {
        const fillPct = Math.round((Math.min(m.current, m.target) / Math.max(1, m.target)) * 100);
        return `
          <article class="milestone-card ${m.done ? 'is-done' : ''}">
            <div class="milestone-seal ${m.done ? 'is-done' : ''}" aria-hidden="true">
              ${uiIcon(m.icon, 'milestone-ico')}
            </div>
            <div class="milestone-body">
              <div class="milestone-top">
                <strong class="milestone-title">${m.title}</strong>
                <span class="milestone-badge ${m.done ? 'is-done' : ''} num-tabular">
                  ${m.done ? `✓ ${m.seal}` : `${m.current}/${m.target}`}
                </span>
              </div>
              <div class="milestone-desc">${m.desc}</div>
              <div class="milestone-track" aria-hidden="true">
                <div class="milestone-fill" style="width:${fillPct}%"></div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    return `
      <div id="milestones-modal" class="overlay-modal journal-overlay" role="dialog" aria-modal="true" aria-label="Marcos de Jornada">
        <div class="ritual-box journal-box">
          <div class="conflict-head-row">
            <div class="banner-tag" style="margin:0;">★ Marcos de Jornada</div>
            <button id="btn-milestones-close" class="alert-close conflict-close" aria-label="Fechar Marcos de Jornada" title="Fechar">✕</button>
          </div>
          <div class="journal-summary-bar">
            <div class="journal-summary-copy">
              <strong class="num-tabular">${doneCount} de ${milestones.length} selos conquistados</strong>
              <span>Acompanhe sua evolução nas fendas, na Torre e na coleção.</span>
            </div>
            <div class="chapter-progress-track journal-track" aria-hidden="true">
              <div class="chapter-progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
          <div class="milestone-list">${listHtml}</div>
          <button id="btn-milestones-done" class="cel-btn primary full-btn" style="margin-top:10px;">Fechar</button>
        </div>
      </div>
    `;
  }

  private bindMilestonesEvents(): void {
    const close = () => {
      this.milestonesOpen = false;
      sound.playSelect();
      this.render(true);
    };
    this.root.querySelector('#btn-milestones-close')?.addEventListener('click', close);
    this.root.querySelector('#btn-milestones-done')?.addEventListener('click', close);
    this.root.querySelector('#milestones-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) close();
    });
  }

  private renderSummonOddsModal(): string {
    const allOdds = getSummonOdds();
    const groups: { rarity: 5 | 4 | 3; title: string; badgeCls: string }[] = [
      { rarity: 5, title: '5★ Lendárias', badgeCls: 'r5' },
      { rarity: 4, title: '4★ Épicas', badgeCls: 'r4' },
      { rarity: 3, title: '3★ Raras', badgeCls: 'r3' },
    ];

    const groupsHtml = groups
      .map((g) => {
        const rows = allOdds.filter((item) => item.creature.rarity === g.rarity);
        if (rows.length === 0) return '';
        const listHtml = rows
          .map(({ creature, chance }) => {
            const owned = this.save.owned[creature.id];
            const stars = owned?.stars ?? 0;
            return `
              <button type="button" class="odds-row ${owned ? 'is-owned' : ''}" data-open-viewer="${creature.id}" title="Ver ${creature.name} em 3D">
                ${renderFramedPortrait(creature.id, 'odds-portrait', '', true)}
                <div class="odds-row-info">
                  <div class="odds-row-top">
                    ${uiIcon(ELEMENT_ICONS[creature.element], 'odds-el-ico')}
                    <strong class="odds-name">${creature.name}</strong>
                    <span class="odds-pct num-tabular">${formatCreatureOddPercent(chance)}</span>
                  </div>
                  <div class="odds-row-sub">
                    ${
                      owned
                        ? `<span class="odds-owned-pill">Tem</span>${renderStarBarHtml(stars, { compact: true })}<span class="odds-stars-num num-tabular">${stars}/5</span>`
                        : `<span class="odds-missing-lbl">${ROLE_CLEAN_LABEL[creature.role]} · Ainda não possui</span>`
                    }
                  </div>
                </div>
              </button>
            `;
          })
          .join('');

        return `
          <section class="odds-group ${g.badgeCls}">
            <div class="odds-group-head">
              <strong class="odds-group-title">${g.title}</strong>
              <span class="odds-group-rate num-tabular">${formatRatePercent(SUMMON_RATES[g.rarity])} total</span>
              <span class="odds-group-max num-tabular">5★ = +${MAXED_DUPLICATE_ESSENCE[g.rarity]} Essência</span>
            </div>
            <div class="odds-rows">${listHtml}</div>
          </section>
        `;
      })
      .join('');

    return `
      <div id="summon-odds-modal" class="overlay-modal journal-overlay" role="dialog" aria-modal="true" aria-label="Chances de invocação">
        <div class="ritual-box journal-box odds-box">
          <div class="conflict-head-row">
            <div class="banner-tag" style="margin:0;">✦ Chances de Invocação</div>
            <button id="btn-odds-close" class="alert-close conflict-close" aria-label="Fechar chances" title="Fechar">✕</button>
          </div>
          <div class="odds-intro">
            <span>Todas as <strong>${allOdds.length} criaturas</strong> dividem igualmente a chance da sua raridade (soma 100%).</span>
            <span>Repetida na invocação = <strong>+1 estrela (+12% Vida e Ataque)</strong> · 4★+ garantida a cada 10 · 5★ garantida a cada 60.</span>
          </div>
          <div class="odds-scroll-body">
            ${groupsHtml}
          </div>
          <button id="btn-odds-done" class="cel-btn primary full-btn odds-close-footer">Fechar</button>
        </div>
      </div>
    `;
  }

  private bindSummonOddsEvents(): void {
    const close = () => {
      this.summonOddsOpen = false;
      sound.playSelect();
      this.render(true);
    };
    this.root.querySelector('#btn-odds-close')?.addEventListener('click', close);
    this.root.querySelector('#btn-odds-done')?.addEventListener('click', close);
    this.root.querySelector('#summon-odds-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) close();
    });
  }

  private runProgressClaim(
    key: string,
    take: (s: SaveState) => boolean,
    successText: string | (() => string),
    refusedText = 'Você já resgatou esse prêmio em outro aparelho.'
  ): void {
    if (!progressConfig.enabled || this.isAccountLoading() || this.passClaimingKey || this.saveConflict || this.engine) return;
    const scrollEl = this.root.querySelector<HTMLElement>('#pass-body-scroll');
    if (scrollEl) this.passBodyScrollTop = scrollEl.scrollTop;

    const user = this.user;
    const uid = user?.uid ?? null;
    const targetSave = this.save;
    const seq = ++this.passClaimSeq;
    this.clearPassClaimSlowTimer();
    this.passClaimingKey = key;
    this.passClaimDismissed = false;
    this.passClaimFeedback = null;
    this.render(true);

    if (user) {
      this.passClaimSlowTimer = window.setTimeout(() => {
        this.passClaimSlowTimer = 0;
        if (seq !== this.passClaimSeq || !this.passClaimingKey || !this.passModalOpen) return;
        this.passClaimSlow = true;
        this.render(true);
      }, SLOW_CONFIRM_MS);
    }

    void claimReward(user, targetSave, (s) => {
      s.progress ??= emptyProgress();
      return take(s);
    }).then(
      (ok) => {
        if (seq !== this.passClaimSeq) return;
        this.clearPassClaimSlowTimer();
        this.passClaimingKey = null;
        const wasDismissed = this.passClaimDismissed;
        this.passClaimDismissed = false;
        const isCurrent =
          !this.saveConflict &&
          (uid === null ? !this.user : this.user?.uid === uid && this.saveOwnerUid === uid);
        if (!isCurrent) return;
        if (ok) {
          if (!user) {
            persistGuestSave(this.save);
          } else {
            this.syncStatus = 'saved';
          }
          const msg = typeof successText === 'function' ? successText() : successText;
          this.journeyPickerStars = null;
          this.journeyPickerChoice = null;
          if (wasDismissed || !this.passModalOpen) {
            this.authNotice = { message: msg, showExternalLink: false };
          } else {
            this.passClaimFeedback = { text: msg, tone: 'ok', seq };
          }
          sound.playVictory();
        } else {
          this.journeyPickerStars = null;
          this.journeyPickerChoice = null;
          if (wasDismissed || !this.passModalOpen) {
            this.authNotice = { message: refusedText, showExternalLink: false };
          } else {
            this.passClaimFeedback = { text: refusedText, tone: 'err', seq };
          }
        }
        if (!this.engine) this.render(true);
      },
      () => {
        if (seq !== this.passClaimSeq) return;
        this.clearPassClaimSlowTimer();
        this.passClaimingKey = null;
        const wasDismissed = this.passClaimDismissed;
        this.passClaimDismissed = false;
        const isCurrent =
          !this.saveConflict &&
          (uid === null ? !this.user : this.user?.uid === uid && this.saveOwnerUid === uid);
        if (!isCurrent) return;
        if (wasDismissed || !this.passModalOpen) {
          this.authNotice = { message: 'Conecte-se para resgatar.', showExternalLink: false };
        } else {
          this.passClaimFeedback = { text: 'Conecte-se para resgatar.', tone: 'err', seq };
        }
        if (!this.engine) this.render(true);
      }
    );
  }

  private renderPassModal(): string {
    if (!progressConfig.enabled) return '';
    const today = passDay();
    const outdated = passOutdated(this.save);
    const blockedByCloud = this.isAccountLoading();
    const claiming = this.passClaimingKey !== null;
    const pts = passPoints(this.save);
    const lvl = passLevel(this.save);
    const claimableMax = passClaimable(this.save);
    const claimedPass = this.save.progress?.claimed ?? [];
    const unclaimedPassLevels = getUnclaimedPassLevels(this.save);
    const unclaimedJourneySteps = getUnclaimedJourneySteps(this.save);
    const totStars = totalStars(this.save);
    const maxStars = STAGES.length * 3;
    const daysLeft = today !== null ? PASS_DAYS - today : 0;

    // Se a temporada ainda não começou (passDay() === null), mostra a Jornada por padrão
    const activeTab = today === null && this.passTab !== 'journey' ? 'journey' : this.passTab;

    const feedbackHtml = this.passClaimFeedback
      ? `<div class="pass-claim-feedback is-${this.passClaimFeedback.tone}" role="${this.passClaimFeedback.tone === 'err' ? 'alert' : 'status'}">${
          this.passClaimFeedback.tone === 'ok' ? '✦ ' : '⚠ '
        }${this.passClaimFeedback.text}</div>`
      : '';

    const seasonNotStartedBanner =
      today === null && !outdated
        ? `<div class="pass-state-banner is-info" role="status">
            <strong>Temporada ainda não começou.</strong>
            <span>O Passe da Maré abrirá em breve — enquanto isso, sua Jornada do Invocador já está disponível e é permanente!</span>
          </div>`
        : '';

    const outdatedBanner = outdated
      ? `<div class="pass-state-banner is-warn" role="alert">
          <strong>Atualize o jogo para continuar o passe.</strong>
          <span>Sua conta já avançou para uma temporada mais nova. Suas estrelas e a Jornada continuam ativas.</span>
        </div>`
      : '';

    let tabBodyHtml = '';
    if (activeTab === 'track') {
      if (outdated) {
        tabBodyHtml = outdatedBanner;
      } else {
        const ptsInLevel = pts % PASS_LEVEL_POINTS;
        const pct = claimableMax >= PASS_MAX_CLAIM ? 100 : Math.min(100, Math.round((ptsInLevel / PASS_LEVEL_POINTS) * 100));
        const bonusCount = Math.max(0, claimableMax - PASS_LEVELS);
        const claimAllBusy = this.passClaimingKey === 'pass:all';

        const rowsHtml: string[] = [];
        const totalRows = PASS_MAX_CLAIM;
        for (let lv = 1; lv <= totalRows; lv++) {
          const isBonus = lv > PASS_LEVELS;
          const reward = passFreeReward(lv);
          const isUnlocked = lv <= claimableMax;
          const isClaimed = claimedPass.includes(lv);
          const rowBusy = this.passClaimingKey === `pass:${lv}` || claimAllBusy;
          const isMilestone5 = !isBonus && lv % 5 === 0;

          if (lv === PASS_LEVELS + 1) {
            rowsHtml.push(`
              <div class="pass-bonus-divider">
                <span>Bônus pós-40 · +${PASS_BONUS_ESSENCE} Essência a cada 1.000 pts extras (até Nv. ${PASS_MAX_CLAIM})</span>
              </div>
            `);
          }

          let freeActionHtml = `<span class="pass-cell-status is-locked">Nv. ${lv}</span>`;
          if (isClaimed) {
            freeActionHtml = `<span class="pass-cell-status is-done">✓ Resgatado</span>`;
          } else if (isUnlocked) {
            freeActionHtml = `<button type="button" class="cel-btn primary pass-claim-btn" data-claim-pass="${lv}" ${claiming || blockedByCloud ? 'disabled' : ''}>${
              rowBusy ? 'Confirmando…' : 'Resgatar'
            }</button>`;
          }

          rowsHtml.push(`
            <div class="pass-row ${isMilestone5 ? 'is-milestone' : ''} ${isBonus ? 'is-bonus' : ''} ${isUnlocked && !isClaimed ? 'is-ready' : ''} ${isClaimed ? 'is-claimed' : ''}" data-pass-row="${lv}">
              <div class="pass-lv-cell num-tabular">
                <span class="pass-lv-num">${lv}</span>
                ${isBonus ? '<span class="pass-lv-tag">BÔNUS</span>' : ''}
              </div>
              <div class="pass-free-cell">
                <div class="pass-reward-wrap">${renderProgressRewardChipsHtml(reward, true)}</div>
                <div class="pass-action-wrap">${freeActionHtml}</div>
              </div>
              <div class="pass-prem-cell" aria-label="Premium em breve">
                <span class="pass-prem-lock" aria-hidden="true">🔒</span>
              </div>
            </div>
          `);
        }

        tabBodyHtml = `
          <div class="pass-hero-banner" data-bg-key="passe_mare">
            <div class="pass-hero-scrim" aria-hidden="true"></div>
            <div class="pass-hero-copy">
              <div class="pass-hero-kicker">TEMPORADA ${progressConfig.season}</div>
              <h3 class="pass-hero-title">Passe da Maré</h3>
              <div class="pass-hero-days num-tabular">${daysLeft} ${daysLeft === 1 ? 'dia restante' : 'dias restantes'}</div>
              <div class="pass-hero-lv-row num-tabular">
                <strong>Nível ${lvl}/${PASS_LEVELS}</strong>
                ${bonusCount > 0 ? `<span class="pass-bonus-pill">+${bonusCount} bônus</span>` : ''}
              </div>
              <div class="pass-xp-track" aria-hidden="true"><div class="pass-xp-fill" style="width:${pct}%"></div></div>
              <div class="pass-xp-sub num-tabular">${
                claimableMax >= PASS_MAX_CLAIM
                  ? `Máximo atingido (${pts.toLocaleString('pt-BR')} pts)`
                  : lvl >= PASS_LEVELS
                    ? `Bônus: ${ptsInLevel.toLocaleString('pt-BR')} / ${PASS_LEVEL_POINTS.toLocaleString('pt-BR')} pts`
                    : `${ptsInLevel.toLocaleString('pt-BR')} / ${PASS_LEVEL_POINTS.toLocaleString('pt-BR')} pts`
              }</div>
            </div>
          </div>

          <div class="pass-toolbar">
            <span class="pass-toolbar-note">Trilha grátis: 1.600 cristais, 2 relíquias, 75 lascas e 8 Núcleos</span>
            <button type="button" id="btn-pass-claim-all" class="cel-btn primary pass-claim-all-btn num-tabular" ${
              unclaimedPassLevels.length === 0 || claiming || blockedByCloud ? 'disabled' : ''
            }>${
              claimAllBusy
                ? 'Confirmando…'
                : unclaimedPassLevels.length > 0
                  ? `Resgatar tudo (${unclaimedPassLevels.length})`
                  : claimableMax === 0
                    ? 'Nenhum pronto'
                    : 'Tudo resgatado'
            }</button>
          </div>

          <div class="pass-col-headers">
            <span>Nv.</span>
            <span>Grátis</span>
            <span class="prem-col-head" aria-label="Premium · Em breve">
              <span class="prem-head-top"><span class="prem-lock-ico" aria-hidden="true">🔒</span><span>Premium</span></span>
              <span class="prem-head-sub">Em breve</span>
            </span>
          </div>

          <div class="pass-track-list" id="pass-track-list">
            ${rowsHtml.join('')}
          </div>
        `;
      }
    } else if (activeTab === 'missions') {
      if (outdated) {
        tabBodyHtml = outdatedBanner;
      } else {
        const viewSave: SaveState = this.save.progress ? this.save : { ...this.save, progress: emptyProgress() };
        const missions = passMissions(viewSave);
        const groups: { kind: PassMission['kind']; title: string; subtitle: string; icon: string }[] = [
          { kind: 'daily', title: 'Diárias', subtitle: 'Acumulam até 3 dias · 200 pts cada', icon: icoMissaoDiaria },
          { kind: 'weekly', title: 'Semanais', subtitle: 'Ficam abertas até o fim da temporada · 500 pts', icon: icoMissaoSemanal },
          { kind: 'season', title: 'Temporada', subtitle: 'Metas da temporada · 500 pts cada', icon: icoMissaoTemporada },
        ];

        const groupsHtml = groups
          .map((g) => {
            const list = missions.filter((m) => m.kind === g.kind);
            if (list.length === 0) return '';
            // Mostra pendentes primeiro e concluídas abaixo para facilitar a leitura
            const ordered = [...list].sort((a, b) => Number(a.done) - Number(b.done));
            const doneCount = list.filter((m) => m.done).length;
            return `
              <section class="pass-mission-group">
                <div class="pass-mission-group-head">
                  <div class="pass-mission-group-title">
                    ${uiIcon(g.icon, 'pass-group-ico')}
                    <div>
                      <h4>${g.title}</h4>
                      <span>${g.subtitle}</span>
                    </div>
                  </div>
                  <span class="pass-mission-group-count num-tabular">${doneCount}/${list.length}</span>
                </div>
                <div class="pass-mission-list">
                  ${ordered
                    .map((m) => {
                      const pct = Math.min(100, Math.round((m.count / Math.max(1, m.goal)) * 100));
                      const daysChip =
                        m.kind === 'daily' && typeof m.daysLeft === 'number' && !m.done
                          ? `<span class="mission-days-chip ${m.daysLeft === 1 ? 'is-urgent' : ''} num-tabular">${
                              m.daysLeft === 1 ? 'Expira hoje' : `${m.daysLeft}d`
                            }</span>`
                          : '';
                      return `
                        <div class="pass-mission-card ${m.done ? 'is-done' : ''}">
                          ${uiIcon(getMissionCounterIcon(m.counter), 'mission-kind-ico')}
                          <div class="pass-mission-body">
                            <div class="pass-mission-top">
                              <span class="pass-mission-label">${formatPassMissionText(m)}</span>
                              ${daysChip}
                            </div>
                            <div class="pass-mission-bar-row">
                              <div class="pass-mission-track"><div class="pass-mission-fill" style="width:${pct}%"></div></div>
                              <span class="pass-mission-prog num-tabular">${m.count}/${m.goal}</span>
                            </div>
                          </div>
                          <div class="pass-mission-right num-tabular">
                            <span class="pass-mission-pts">+${m.points} pts</span>
                            ${
                              m.done
                                ? '<span class="mission-done-pill">✓ Concluída</span>'
                                : '<span class="mission-auto-pill">Em andamento</span>'
                            }
                          </div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </section>
            `;
          })
          .join('');

        tabBodyHtml = `
          <div class="pass-missions-note">Missões concluídas somam pontos automaticamente no Passe da Maré.</div>
          ${groupsHtml}
        `;
      }
    } else {
      // Tab Jornada do Invocador (12 marcos, permanente e grátis)
      const claimedJourney = this.save.progress?.journey ?? [];
      const pct = Math.min(100, Math.round((totStars / Math.max(1, maxStars)) * 100));
      const stepsHtml = JOURNEY.map((step) => {
        const unlocked = totStars >= step.stars;
        const isClaimed = claimedJourney.includes(step.stars);
        const isBusy = this.passClaimingKey === `journey:${step.stars}`;
        const missing = Math.max(0, step.stars - totStars);

        let actionHtml = `<span class="journey-step-lock num-tabular">Faltam ${missing} ★</span>`;
        if (isClaimed) {
          actionHtml = `<span class="pass-cell-status is-done">✓ Resgatado</span>`;
        } else if (unlocked) {
          if (step.reward.chooseRarity) {
            actionHtml = `<button type="button" class="cel-btn primary pass-claim-btn" data-journey-pick="${step.stars}" ${
              claiming || blockedByCloud ? 'disabled' : ''
            }>${isBusy ? 'Confirmando…' : 'Escolher 4★'}</button>`;
          } else {
            actionHtml = `<button type="button" class="cel-btn primary pass-claim-btn" data-journey-claim="${step.stars}" ${
              claiming || blockedByCloud ? 'disabled' : ''
            }>${isBusy ? 'Confirmando…' : 'Resgatar'}</button>`;
          }
        }

        return `
          <div class="journey-step-card ${isClaimed ? 'is-claimed' : unlocked ? 'is-ready' : 'is-locked'} ${
            step.reward.chooseRarity ? 'is-featured' : ''
          }" data-journey-step="${step.stars}">
            <div class="journey-star-badge num-tabular">
              ${uiIcon(unlocked ? icoEstrelaCheia : icoEstrelaVazia, 'journey-star-ico')}
              <strong>${step.stars}</strong>
            </div>
            <div class="journey-step-rewards">${renderProgressRewardChipsHtml(step.reward, false)}</div>
            <div class="journey-step-action">${actionHtml}</div>
          </div>
        `;
      }).join('');

      tabBodyHtml = `
        ${seasonNotStartedBanner}
        ${outdatedBanner}
        <div class="journey-head-card">
          <div class="journey-head-top">
            <div class="journey-head-title-wrap">
              ${uiIcon(icoMarcoJornada, 'journey-head-ico')}
              <div>
                <h3 class="journey-head-title">Jornada do Invocador</h3>
                <p class="journey-head-sub">Grátis e permanente · ganhe até 3 estrelas em cada fenda</p>
              </div>
            </div>
            <div class="journey-star-total num-tabular">
              ${uiIcon(icoEstrelaCheia, 'star-mini-ico')}
              <strong>${totStars}/${maxStars}</strong>
            </div>
          </div>
          <div class="pass-xp-track" aria-hidden="true"><div class="pass-xp-fill is-gold" style="width:${pct}%"></div></div>
        </div>
        <div class="journey-step-list">${stepsHtml}</div>
      `;
    }

    const slowClaimBannerHtml =
      claiming && this.passClaimSlow
        ? `<div class="pass-state-banner is-info pass-slow-banner" role="status">
            <span>A conexão está lenta. Se a conta confirmar, o resultado aparece na coleção.</span>
            <button type="button" id="btn-pass-slow-back" class="cel-btn ghost pass-claim-btn">← Voltar</button>
          </div>`
        : '';

    // Sub-diálogo de escolha da criatura 4★ (marco 45) com confirmação explícita
    const pickerHtml =
      this.journeyPickerStars !== null
        ? (() => {
            const starsGoal = this.journeyPickerStars;
            const choices = portalHeroes(4);
            const selected = this.journeyPickerChoice ? CREATURES[this.journeyPickerChoice] : null;
            const pickerBusy = this.passClaimingKey === `journey:${starsGoal}`;
            return `
              <div id="journey-4star-picker" class="journey-picker-backdrop" role="dialog" aria-modal="true" aria-label="Escolher criatura 4 estrelas">
                <div class="journey-picker-card">
                  <div class="banner-tag" style="margin-bottom:2px;">✦ Marco ${starsGoal} ★ · Escolha garantida</div>
                  <h3 class="journey-picker-title">Escolha sua criatura 4★</h3>
                  <p class="journey-picker-sub">Toque em uma criatura e confirme sua escolha abaixo.</p>
                  <div class="journey-picker-grid">
                    ${choices
                      .map((c) => {
                        const own = this.save.owned[c.id];
                        const isSel = this.journeyPickerChoice === c.id;
                        const statusTxt = !own
                          ? 'Nova!'
                          : own.stars < 5
                            ? `★ ${own.stars} → ${own.stars + 1}`
                            : `5★ Máx (+${MAXED_DUPLICATE_ESSENCE[4]} Essência)`;
                        return `
                          <button type="button" class="journey-pick-item ${isSel ? 'is-selected' : ''}" data-pick-creature="${c.id}" aria-pressed="${isSel}">
                            ${renderFramedPortrait(c.id, 'journey-pick-portrait', '', true)}
                            <span class="journey-pick-name">${c.name}</span>
                            <span class="journey-pick-status num-tabular">${statusTxt}</span>
                          </button>
                        `;
                      })
                      .join('')}
                  </div>
                  ${slowClaimBannerHtml}
                  ${feedbackHtml}
                  <div class="journey-picker-confirm-bar">
                    <div class="journey-picker-chosen">${
                      selected ? `Selecionada: <strong>${selected.name}</strong>` : 'Selecione uma criatura acima'
                    }</div>
                    <div class="journey-picker-btns">
                      <button type="button" id="btn-journey-pick-cancel" class="cel-btn ghost compact-btn" ${pickerBusy && !this.passClaimSlow ? 'disabled' : ''}>Cancelar</button>
                      <button type="button" id="btn-journey-pick-confirm" class="cel-btn primary compact-btn" ${
                        !selected || pickerBusy || blockedByCloud ? 'disabled' : ''
                      }>${pickerBusy ? 'Confirmando…' : 'Confirmar escolha'}</button>
                    </div>
                  </div>
                </div>
              </div>
            `;
          })()
        : '';

    return `
      <div id="pass-modal" class="overlay-modal pass-overlay" role="dialog" aria-modal="true" aria-label="Passe da Maré e Jornada do Invocador">
        <div class="ritual-box pass-modal-box">
          <div class="pass-modal-head">
            <div class="pass-modal-title-group">
              ${uiIcon(activeTab === 'journey' ? icoMarcoJornada : icoPasse, 'pass-modal-ico')}
              <h2 class="pass-modal-heading">${activeTab === 'journey' ? 'Jornada' : 'Passe da Maré'}</h2>
            </div>
            <button id="btn-pass-close" type="button" class="alert-close conflict-close" aria-label="Fechar" title="Fechar" ${claiming && !this.passClaimSlow ? 'disabled' : ''}>✕</button>
          </div>

          <div class="pass-tabs" role="tablist" aria-label="Seções do Passe e Jornada">
            <button type="button" class="pass-tab-btn ${activeTab === 'track' ? 'active' : ''}" data-pass-tab="track" role="tab" aria-selected="${activeTab === 'track'}" ${today === null ? 'disabled title="Temporada ainda não começou"' : ''}>
              <span>Trilha</span>
              ${unclaimedPassLevels.length > 0 ? `<span class="pass-tab-badge num-tabular">${unclaimedPassLevels.length}</span>` : ''}
            </button>
            <button type="button" class="pass-tab-btn ${activeTab === 'missions' ? 'active' : ''}" data-pass-tab="missions" role="tab" aria-selected="${activeTab === 'missions'}" ${today === null ? 'disabled title="Temporada ainda não começou"' : ''}>
              <span>Missões</span>
            </button>
            <button type="button" class="pass-tab-btn ${activeTab === 'journey' ? 'active' : ''}" data-pass-tab="journey" role="tab" aria-selected="${activeTab === 'journey'}">
              <span>Jornada</span>
              ${unclaimedJourneySteps.length > 0 ? `<span class="pass-tab-badge num-tabular">${unclaimedJourneySteps.length}</span>` : ''}
            </button>
          </div>

          ${this.journeyPickerStars === null ? slowClaimBannerHtml : ''}
          ${this.journeyPickerStars === null ? feedbackHtml : ''}

          <div class="pass-body-scroll" id="pass-body-scroll">
            ${tabBodyHtml}
          </div>

          ${pickerHtml}
        </div>
      </div>
    `;
  }

  private bindPassModalEvents(): void {
    const scrollEl = this.root.querySelector<HTMLElement>('#pass-body-scroll');
    if (scrollEl && this.passBodyScrollTop > 0) {
      scrollEl.scrollTop = this.passBodyScrollTop;
    }

    const close = () => {
      if (this.passClaimingKey && !this.passClaimSlow) return;
      if (this.passClaimingKey && this.passClaimSlow) {
        this.passClaimDismissed = true;
      }
      this.passModalOpen = false;
      this.passClaimFeedback = null;
      this.journeyPickerStars = null;
      this.journeyPickerChoice = null;
      this.passBodyScrollTop = 0;
      sound.playSelect();
      this.render(true);
    };

    this.root.querySelector('#btn-pass-close')?.addEventListener('click', close);
    this.root.querySelector('#btn-pass-slow-back')?.addEventListener('click', close);
    this.root.querySelector('#pass-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) close();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-pass-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.passClaimingKey || btn.disabled) return;
        const tab = btn.dataset.passTab as 'track' | 'missions' | 'journey';
        if (tab && tab !== this.passTab) {
          this.passTab = tab;
          this.passBodyScrollTop = 0;
          this.passClaimFeedback = null;
          sound.playSelect();
          this.render(true);
        }
      });
    });

    this.root.querySelector('#btn-pass-claim-all')?.addEventListener('click', () => {
      const levels = getUnclaimedPassLevels(this.save);
      if (levels.length === 0) return;
      sound.playSelect();
      let sumCrystals = 0;
      let sumEssence = 0;
      let sumRelics: string[] = [];
      let sumItems = 0;
      let sumCount = 0;
      this.runProgressClaim(
        'pass:all',
        (s) => {
          sumCrystals = 0;
          sumEssence = 0;
          sumRelics = [];
          sumItems = 0;
          sumCount = 0;
          const maxLv = passClaimable(s);
          for (let lv = 1; lv <= maxLv; lv++) {
            if (claimPassLevel(s, lv)) {
              const r = passFreeReward(lv);
              sumCrystals += r.crystals ?? 0;
              sumEssence += r.essence ?? 0;
              for (const n of Object.values(r.items ?? {})) sumItems += n;
              if (r.relic) sumRelics.push(relicName(r.relic));
              sumCount += 1;
            }
          }
          return sumCount > 0;
        },
        () => {
          const parts: string[] = [];
          if (sumCrystals > 0) parts.push(`+${sumCrystals.toLocaleString('pt-BR')} Cristais`);
          if (sumEssence > 0) parts.push(`+${sumEssence.toLocaleString('pt-BR')} Essência`);
          if (sumRelics.length === 1) parts.push(`1 Relíquia (${sumRelics[0]})`);
          else if (sumRelics.length > 1) parts.push(`${sumRelics.length} Relíquias (${sumRelics.join(', ')})`);
          if (sumItems > 0) parts.push(`${sumItems} ${sumItems === 1 ? 'material' : 'materiais'} de Despertar`);
          const head = `${sumCount} ${sumCount === 1 ? 'nível resgatado' : 'níveis resgatados'}`;
          return parts.length > 0 ? `${head}: ${parts.join(', ')}!` : `${head} no Passe da Maré!`;
        }
      );
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-claim-pass]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lv = Number(btn.dataset.claimPass);
        if (!Number.isInteger(lv) || lv < 1) return;
        sound.playSelect();
        this.runProgressClaim(
          `pass:${lv}`,
          (s) => claimPassLevel(s, lv),
          `Prêmio do Nível ${lv} resgatado!`
        );
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-journey-claim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stars = Number(btn.dataset.journeyClaim);
        if (!Number.isInteger(stars)) return;
        sound.playSelect();
        this.runProgressClaim(
          `journey:${stars}`,
          (s) => claimJourney(s, stars),
          `Marco de ${stars} ★ resgatado!`
        );
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-journey-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.passClaimingKey) return;
        const stars = Number(btn.dataset.journeyPick);
        if (!Number.isInteger(stars)) return;
        if (scrollEl) this.passBodyScrollTop = scrollEl.scrollTop;
        this.journeyPickerStars = stars;
        this.journeyPickerChoice = null;
        this.passClaimFeedback = null;
        sound.playSelect();
        this.render(true);
        const fourStarIds = portalHeroes(4).map((c) => c.id) as MeshId[];
        if (!areMeshesReady(fourStarIds)) {
          void whenMeshesReady(fourStarIds).then(() => {
            if (this.passModalOpen && this.journeyPickerStars === stars && !this.engine) {
              this.render(true);
            }
          });
        }
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-pick-creature]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.passClaimingKey) return;
        const cid = btn.dataset.pickCreature as CreatureVisualId;
        if (!cid || !CREATURES[cid]) return;
        this.journeyPickerChoice = cid;
        sound.playSelect();
        this.render(true);
      });
    });

    this.root.querySelector('#btn-journey-pick-cancel')?.addEventListener('click', () => {
      if (this.passClaimingKey && !this.passClaimSlow) return;
      if (this.passClaimingKey && this.passClaimSlow) {
        this.passClaimDismissed = true;
        this.passModalOpen = false;
      }
      this.journeyPickerStars = null;
      this.journeyPickerChoice = null;
      this.passClaimFeedback = null;
      sound.playSelect();
      this.render(true);
    });

    this.root.querySelector('#btn-journey-pick-confirm')?.addEventListener('click', () => {
      if (this.journeyPickerStars === null || !this.journeyPickerChoice) return;
      const stars = this.journeyPickerStars;
      const choice = this.journeyPickerChoice;
      const cName = CREATURES[choice]?.name ?? choice;
      sound.playSelect();
      let outcomeMsg = `${cName} despertou pelo Marco de ${stars} ★!`;
      this.runProgressClaim(
        `journey:${stars}`,
        (s) => {
          const before = s.owned[choice]?.stars; // claimJourney muda o próprio objeto
          const granted = claimJourney(s, stars, choice);
          if (granted) {
            if (before === undefined) {
              outcomeMsg = `${cName} despertou pelo Marco de ${stars} ★!`;
            } else if (before < 5) {
              outcomeMsg = `${cName} subiu para ★${before + 1} pelo Marco de ${stars} ★!`;
            } else {
              outcomeMsg = `${cName} já está no máximo (5★): +${MAXED_DUPLICATE_ESSENCE[4]} de Essência pelo Marco de ${stars} ★!`;
            }
          }
          return granted;
        },
        () => outcomeMsg,
        'Você já resgatou esse prêmio em outro aparelho.'
      );
    });
  }

  private renderStoryArchive(): string {
    const chapters = CHAPTERS.map(ch => {
      const stages = ch.stageIds.filter(id => this.save.clearedStages.includes(id) && STAGE_STORY[id]);
      if (!stages.length) return '';
      return `<section><h3>${ch.id} · ${ch.name}</h3>${stages.map(id => `
        <div class="archive-row">
          <strong>${STAGES.find(stage => stage.id === id)?.name ?? STAGE_STORY[id].intro.title}</strong>
          <div class="setting-seg">
            <button type="button" class="seg-opt" data-memory="${id}" data-part="intro">Início</button>
            <button type="button" class="seg-opt" data-memory="${id}" data-part="outro">Desfecho</button>
          </div>
        </div>`).join('')}</section>`;
    }).join('');
    return `<details class="story-archive"><summary>Memórias da campanha</summary>
      ${chapters || '<p>Vença a primeira fase para rever as cenas aqui.</p>'}</details>`;
  }

  /** O presente espera a luta, a cena ou a invocação acabar. */
  private giftOpen(): boolean {
    return (
      this.giftPending && Boolean(this.user) && !this.engine && !this.battleSummary && !this.story &&
      !this.saveConflict && !this.showTitleScreen && this.ritualPhase === 'idle'
    );
  }

  private closeGift(): void {
    this.giftPending = false;
    hushVoice();
    sound.playOrbCollect('prisma');
    this.render(true);
  }

  private renderGiftModal(): string {
    const quiet = prefersReducedMotion();
    if (!this.giftSince) {
      this.giftSince = performance.now();
      sound.playVictory();
      window.setTimeout(() => {
        if (this.giftOpen()) void speak('kitsune_sol', 'chegada', true);
      }, 450);
    }
    const past = ((this.giftSince - performance.now()) / 1000).toFixed(2);
    const art = bgUrlCache.kitsune_presente;
    // Posição, atraso, duração e tamanho de cada cristal que cai.
    const rain = quiet ? '' : Array.from({ length: 14 }, (_, i) =>
      `<img src="${icoCristal}" alt="" style="--x:${(i * 37 + 6) % 96}%;--d:${((i * 0.43) % 3).toFixed(2)}s;--s:${(2.6 + (i % 4) * 0.45).toFixed(2)}s;--w:${14 + (i % 3) * 8}px" />`
    ).join('');
    return `<div class="overlay-modal gift-overlay" style="--past:${past}s" role="dialog" aria-modal="true" aria-labelledby="gift-title">
      <div class="gift-rays" aria-hidden="true"></div>
      <div class="gift-rain" aria-hidden="true">${rain}</div>
      <div class="gift-card">
        <img class="gift-kitsune" data-img-key="kitsune_presente" ${art ? `src="${art}"` : ''} alt="Kitsune Sol com as três caudas acesas" />
        <div class="gift-panel">
          <div class="gift-kicker">Presente para você</div>
          <h2 id="gift-title" class="gift-title">Boas-vindas à Fenda!</h2>
          <p class="gift-quote">“${CREATURES.kitsune_sol.summonQuote}”</p>
          <div class="gift-prize">
            ${uiIcon(icoCristal, 'gift-crystal')}
            <div><strong>1 invocação grátis</strong><span class="num-tabular">+${NEW_ACCOUNT_CRYSTALS} cristais</span></div>
          </div>
          <button id="btn-gift-ok" class="cel-btn primary full-btn" type="button">Receber presente</button>
          <p class="gift-note">${isPortalOpen(this.save) ? 'Use no Portal quando quiser.' : 'Vença as duas primeiras fendas para abrir o Portal e usar.'}</p>
        </div>
      </div></div>`;
  }

  /** Uma vez por Natal, só no lobby livre e depois da primeira vitória. */
  private maybeOpenChristmasCard(): void {
    const year = christmasYear();
    if (!year || this.christmasOpen || this.engine || this.activeTab !== 'battle' || !this.save.clearedStages.length) return;
    if (this.hasBlockingModal() || sawChristmasCard(year)) return;
    try {
      localStorage.setItem(CHRISTMAS_KEY, String(year));
    } catch {
      return;
    }
    this.christmasOpen = true;
  }

  private renderChristmasCard(): string {
    const art = bgUrlCache.kitsune_natal;
    return `<div class="overlay-modal christmas-overlay" role="dialog" aria-modal="true" aria-label="Feliz Natal">
      <div class="ritual-box christmas-card">
        <img class="christmas-kitsune" data-img-key="kitsune_natal" ${art ? `src="${art}"` : ''} alt="Kitsune Sol de gorro e cachecol" />
        <h2 class="modal-heading">Feliz Natal, Invocador!</h2>
        <p class="modal-sub">“Acendi minhas três caudas pra você achar o caminho de casa.”</p>
        <button id="btn-christmas-ok" class="cel-btn primary full-btn" type="button">Feliz Natal, Kitsune!</button>
      </div></div>`;
  }

  private renderSettingsModal(): string {
    const showVib = canVibrate();
    return `
      <div id="settings-modal" class="overlay-modal settings-overlay" role="dialog" aria-modal="true" aria-label="Ajustes">
        <div class="ritual-box settings-box">
          <div class="conflict-head-row">
            <div class="banner-tag" style="margin:0;">${SVG_SETTINGS} Ajustes</div>
            <button id="btn-settings-close" class="alert-close conflict-close" aria-label="Fechar ajustes" title="Fechar ajustes">✕</button>
          </div>
          <h2 class="modal-heading">Preferências do Aparelho</h2>
          <p class="modal-sub settings-sub">Salvas apenas neste aparelho (não alteram o save da conta).</p>

          <div class="settings-list">
            <div class="setting-row">
              <div class="setting-copy">
                <strong>Música</strong>
                <span>Trilha dos menus e das arenas</span>
              </div>
              <button type="button" class="setting-toggle ${settings.music ? 'is-on' : ''}" data-setting-toggle="music" aria-pressed="${settings.music}">
                ${settings.music ? 'Ligada' : 'Desligada'}
              </button>
            </div>

            <div class="setting-row">
              <div class="setting-copy">
                <strong>Efeitos</strong>
                <span>Golpes, combos, botões e portal</span>
              </div>
              <button type="button" class="setting-toggle ${settings.effects ? 'is-on' : ''}" data-setting-toggle="effects" aria-pressed="${settings.effects}">
                ${settings.effects ? 'Ligados' : 'Desligados'}
              </button>
            </div>

            ${
              VOICES_ON
                ? `
                  <div class="setting-row">
                    <div class="setting-copy">
                      <strong>Vozes</strong>
                      <span>Falas dos heróis na chegada e na luta</span>
                    </div>
                    <button type="button" class="setting-toggle ${settings.voices ? 'is-on' : ''}" data-setting-toggle="voices" aria-pressed="${settings.voices}">
                      ${settings.voices ? 'Ligadas' : 'Desligadas'}
                    </button>
                  </div>
                `
                : ''
            }

            ${
              showVib
                ? `
                  <div class="setting-row" data-setting-row="vibration">
                    <div class="setting-copy">
                      <strong>Vibração</strong>
                      <span>Resposta tátil nos gestos e golpes</span>
                    </div>
                    <button type="button" class="setting-toggle ${settings.vibration ? 'is-on' : ''}" data-setting-toggle="vibration" aria-pressed="${settings.vibration}">
                      ${settings.vibration ? 'Ligada' : 'Desligada'}
                    </button>
                  </div>
                `
                : ''
            }

            <div class="setting-row stacked">
              <div class="setting-copy">
                <strong>Movimento reduzido</strong>
                <span>Diminui zoom, tremores e animações contínuas</span>
              </div>
              <div class="setting-seg" role="group" aria-label="Movimento reduzido">
                <button type="button" class="seg-opt ${settings.motion === 'auto' ? 'active' : ''}" data-setting-motion="auto" aria-pressed="${settings.motion === 'auto'}">Seguir o aparelho</button>
                <button type="button" class="seg-opt ${settings.motion === 'reduced' ? 'active' : ''}" data-setting-motion="reduced" aria-pressed="${settings.motion === 'reduced'}">Ligado</button>
              </div>
            </div>

            <div class="setting-row stacked">
              <div class="setting-copy">
                <strong>Qualidade</strong>
                <span>Leve reduz a carga 3D em celulares mais simples</span>
              </div>
              <div class="setting-seg" role="group" aria-label="Qualidade gráfica">
                <button type="button" class="seg-opt ${settings.quality === 'auto' ? 'active' : ''}" data-setting-quality="auto" aria-pressed="${settings.quality === 'auto'}">Automática</button>
                <button type="button" class="seg-opt ${settings.quality === 'light' ? 'active' : ''}" data-setting-quality="light" aria-pressed="${settings.quality === 'light'}">Leve</button>
              </div>
            </div>
            ${this.engine ? '' : `<button id="btn-replay-intro" type="button" class="cel-btn ghost full-btn">
              ${prefersReducedMotion() ? 'Ver abertura sem movimento' : 'Rever abertura'}
            </button>${this.renderStoryArchive()}${this.renderPrivacy()}`}
          </div>

          <button id="btn-settings-done" class="cel-btn primary full-btn" style="margin-top:12px;">Concluir</button>
        </div>
      </div>
    `;
  }

  /** `wipe`: 'ask' pede a confirmação; 'busy' espera o Google e o servidor. */
  private wipe: 'ask' | 'busy' | null = null;
  private wipeError = '';

  private renderPrivacy(): string {
    const account = Boolean(this.user);
    const what = account ? 'minha conta e todo o progresso' : 'o progresso deste aparelho';
    return `<details class="privacy-box" ${this.wipe || this.wipeError ? 'open' : ''}>
      <summary>Privacidade e meus dados</summary>
      <p>${account ? 'Guardamos seu nome e e-mail do Google e o seu progresso, só para você continuar em qualquer aparelho.' : 'Sem login, seu progresso fica só neste aparelho.'} O jogo não tem anúncios nem vende dados.</p>
      <a href="./privacidade.html" target="_blank" rel="noopener">Ler a política de privacidade</a>
      ${this.wipeError ? `<p class="privacy-error" role="alert">${this.wipeError}</p>` : ''}
      ${this.wipe
        ? `<div class="privacy-confirm" role="alert"><strong>Apagar ${what}?</strong><p>Heróis, cristais e fases somem para sempre. Não dá para desfazer.${account ? ' O Google vai pedir para você confirmar.' : ' Isto limpa só este aparelho: para apagar uma conta, entre com ela antes.'}</p>
          <button type="button" id="btn-wipe-no" class="cel-btn primary compact-btn" ${this.wipe === 'busy' ? 'disabled' : ''}>Não, voltar</button>
          <button type="button" id="btn-wipe-yes" class="cel-btn ghost compact-btn" ${this.wipe === 'busy' ? 'disabled' : ''}>${this.wipe === 'busy' ? 'Apagando…' : 'Sim, apagar'}</button></div>`
        : `<button type="button" id="btn-wipe" class="privacy-wipe">Apagar ${what}</button>`}
    </details>`;
  }

  private bindPrivacy(): void {
    const show = (wipe: 'ask' | 'busy' | null, error = '', focus = '') => {
      this.wipe = wipe;
      this.wipeError = error;
      this.render(true);
      const box = this.root.querySelector('.privacy-box');
      box?.scrollIntoView({ block: 'end' });
      if (focus) this.root.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
    };
    this.root.querySelector('#btn-wipe')?.addEventListener('click', () => show('ask', '', '#btn-wipe-no'));
    this.root.querySelector('#btn-wipe-no')?.addEventListener('click', () => show(null, '', '#btn-wipe'));
    this.root.querySelector('#btn-wipe-yes')?.addEventListener('click', () => {
      // A janela do Google só abre se vier direto do toque.
      const gone = this.user ? deleteAccount() : Promise.resolve();
      show('busy');
      gone.then(
        () => {
          try {
            for (const key of Object.keys(localStorage)) if (/^prisma[-_]rift/.test(key)) localStorage.removeItem(key);
          } catch {
            /* sem acesso: não há o que apagar */
          }
          // Recarrega por fora do jogo, para nada ser gravado de novo na saída.
          window.location.replace(window.location.pathname);
        },
        (err: unknown) => {
          const code = String((err as { code?: unknown } | null)?.code ?? '');
          const why = /popup|cancelled/.test(code)
            ? 'A janela do Google fechou antes de confirmar. Toque em apagar de novo e escolha sua conta nela.'
            : code === 'auth/user-mismatch'
              ? 'Você escolheu outra conta no Google. Escolha a mesma com que entrou no jogo.'
              : `Não deu para apagar agora. Confira a internet e tente de novo.${code ? ` (${code})` : ''}`;
          show(null, `${why} Sua conta continua guardada.`, '#btn-wipe');
        }
      );
    });
  }

  private bindSettingsModalEvents(): void {
    this.bindPrivacy();
    this.root.querySelectorAll<HTMLButtonElement>('[data-memory]').forEach(button => {
      button.onclick = () => {
        const id = Number(button.dataset.memory);
        const part = button.dataset.part === 'intro' ? 'intro' : 'outro';
        if (this.engine || !this.save.clearedStages.includes(id) || !STAGE_STORY[id]) return;
        this.settingsOpen = false;
        this.playStory(STAGE_STORY[id][part], () => {
          this.settingsOpen = true;
          this.render(true);
          const archive = this.root.querySelector<HTMLDetailsElement>('.story-archive');
          if (!archive) return;
          archive.open = true;
          const origin = archive.querySelector<HTMLButtonElement>(`[data-memory="${id}"][data-part="${part}"]`);
          origin?.focus({ preventScroll: true });
          origin?.scrollIntoView({ block: 'center' });
        });
      };
    });
    this.root.querySelector('#btn-replay-intro')?.addEventListener('click', () => {
      const modal = this.root.querySelector<HTMLElement>('#settings-modal');
      if (modal) replayRiftIntro(modal, prefersReducedMotion(), [
        getCreaturePortrait3D('raijin_kiba'),
        getCreaturePortrait3D('kitsune_sol'),
        getCreaturePortrait3D('tsukimi'),
      ]);
    });
    const close = () => {
      if (this.wipe === 'busy') return;
      this.wipe = null;
      this.wipeError = '';
      this.settingsOpen = false;
      if (this.engine) {
        this.syncSettingsOverlayInArena();
      } else {
        this.render(true);
      }
    };
    const refreshSettings = () => {
      if (this.engine) {
        this.root.querySelector('#settings-modal')?.remove();
        this.syncSettingsOverlayInArena();
      } else {
        this.render(true);
      }
    };
    this.root.querySelector('#btn-settings-close')?.addEventListener('click', () => {
      sound.playSelect();
      close();
    });
    this.root.querySelector('#btn-settings-done')?.addEventListener('click', () => {
      sound.playSelect();
      close();
    });
    this.root.querySelector('#settings-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) close();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-setting-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.settingToggle as 'music' | 'effects' | 'voices' | 'vibration';
        if (!key) return;
        updateSettings({ [key]: !settings[key] });
        if (key === 'voices') hushVoice();
        sound.playSelect();
        refreshSettings();
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-setting-motion]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.settingMotion as 'auto' | 'reduced';
        if (!val || val === settings.motion) return;
        updateSettings({ motion: val });
        syncReducedMotionAttr();
        sound.playSelect();
        refreshSettings();
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-setting-quality]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.settingQuality as 'auto' | 'light';
        if (!val || val === settings.quality) return;
        updateSettings({ quality: val });
        sound.playSelect();
        refreshSettings();
      });
    });
  }

  private bindSaveConflictEvents(): void {
    this.root.querySelector('#btn-choose-account')?.addEventListener('click', () => {
      if (!this.saveConflict) return;
      const acc = this.saveConflict.accountSave;
      const uid = this.saveConflict.uid;
      this.saveConflict = null;
      this.cloudReady = true;
      setInsistenceOwner(uid);
      clearGuestSave();
      if (this.engine) this.stopBattleLoop();
      this.clearSessionModals();
      Object.assign(this.save, acc);
      sound.muted = this.save.muted;
      this.syncStatus = 'saved';
      sound.playSelect();
      this.render();
    });

    this.root.querySelector('#btn-choose-local')?.addEventListener('click', () => {
      if (!this.saveConflict) return;
      const loc = this.saveConflict.localSave;
      const uid = this.saveConflict.uid;
      this.saveConflict = null;
      this.cloudReady = true;
      setInsistenceOwner(uid);
      clearGuestSave();
      Object.assign(this.save, loc);
      sound.muted = this.save.muted;
      sound.playSelect();
      void this.syncToCloud(true);
      this.render();
    });
  }

  private getLeadRitualPull(): PullResult {
    const pulls = this.ritualPulls ?? [];
    return (
      pulls.find((p) => p.creature.rarity === 5) ??
      pulls.find((p) => p.creature.rarity === 4) ??
      pulls[0]
    );
  }

  private getClimateClass(id: CreatureVisualId): string {
    if (id === 'ignis_rex') return 'climate-ignis';
    if (id === 'tsukimi') return 'climate-tsukimi';
    if (id === 'raijin_kiba') return 'climate-raijin';
    if (id === 'sylphina') return 'climate-sylphina';
    return 'climate-default';
  }

  private renderBattleMeshWaitModal(stage: StageDef, failed = false): string {
    return `
      <div id="mesh-wait-modal" class="overlay-modal mesh-wait-overlay" role="dialog" aria-modal="true" aria-label="Preparando batalha">
        <div class="mesh-wait-card">
          <div class="mesh-wait-crystal-hero">${SVG_OPENING_CRYSTAL}</div>
          <div class="mesh-wait-kicker">${stage.isTower ? 'TORRE DO ECO' : 'PREPARANDO FENDA'}</div>
          <h2 class="mesh-wait-title">${stage.name}</h2>
          <p class="mesh-wait-msg" role="status" aria-live="polite">${
            failed
              ? 'Não foi possível baixar as criaturas desta fenda. Verifique a internet e tente de novo.'
              : 'Preparando criaturas e arena…'
          }</p>
          <div class="mesh-wait-actions">
            ${failed ? `<button id="btn-mesh-wait-retry" type="button" class="cel-btn primary mesh-wait-back-btn">Tentar de novo</button>` : ''}
            <button id="btn-mesh-wait-cancel" type="button" class="cel-btn ghost mesh-wait-back-btn">← Voltar</button>
          </div>
        </div>
      </div>
    `;
  }

  private bindBattleMeshWaitEvents(): void {
    this.root.querySelector('#btn-mesh-wait-retry')?.addEventListener('click', () => {
      if (!this.pendingBattleWait) return;
      const stage = this.pendingBattleWait.stage;
      sound.playSelect();
      this.pendingBattleWait = null;
      this.meshWaitSeq += 1;
      this.startBattle(stage);
    });
    this.root.querySelector('#btn-mesh-wait-cancel')?.addEventListener('click', () => {
      sound.playSelect();
      this.cancelBattleWait(true);
    });
  }

  private renderRitualModal(): string {
    if (this.ritualPhase === 'waiting') {
      const confirming = this.ritualConfirming;
      const slow = confirming && this.ritualSlowNotice;
      return `
        <div id="summon-mesh-wait" class="overlay-modal mesh-wait-overlay" role="dialog" aria-modal="true" aria-label="${confirming ? 'Confirmando invocação' : 'Preparando invocação'}">
          <div class="mesh-wait-card">
            <div class="mesh-wait-crystal-hero">${SVG_OPENING_CRYSTAL}</div>
            <div class="mesh-wait-kicker">${this.ritualCount === 10 ? 'INVOCAÇÃO 10x' : 'CHAMADO DA FENDA'}</div>
            <h2 class="mesh-wait-title">${confirming ? 'Confirmando na conta…' : 'Abrindo a fenda…'}</h2>
            <p class="mesh-wait-msg" role="status" aria-live="polite">${
              slow
                ? 'A conexão está lenta. Se a conta confirmar, o resultado aparece na coleção.'
                : confirming
                  ? 'Aguardando confirmação da conta para abrir a fenda.'
                  : 'Preparando suas criaturas. Seu chamado já foi garantido.'
            }</p>
            ${
              slow
                ? '<button id="btn-ritual-slow-back" type="button" class="cel-btn ghost mesh-wait-back-btn">← Voltar</button>'
                : confirming
                  ? ''
                  : '<button id="btn-ritual-wait-cancel" type="button" class="cel-btn ghost mesh-wait-back-btn">← Voltar</button>'
            }
          </div>
        </div>
      `;
    }
    if (!this.ritualPulls) return '';
    if (this.ritualPhase === 'tear' || this.ritualPhase === 'showcase') {
      const lead = this.getLeadRitualPull();
      const currentPull = this.ritualPulls[this.ritualIndex] ?? lead;
      const isTear = this.ritualPhase === 'tear';
      const activePull = isTear ? lead : currentPull;
      const elMeta = ELEMENT_META[activePull.creature.element];
      const climateCls = isTear ? 'climate-tear' : this.getClimateClass(currentPull.creature.id);
      const skipLabel = this.ritualCount === 10 ? 'Pular tudo ⏭' : 'Pular ⏭';

      return `
        <div id="summon-cinematic" class="summon-cinematic ${climateCls} phase-${this.ritualPhase} sub-${this.ritualShowcaseSub} r-${activePull.creature.rarity}" data-bg-key="portal" role="dialog" aria-modal="true" aria-label="Ritual de invocação" style="--el-color:${elMeta.color};">
          <div class="summon-atmosphere" aria-hidden="true"></div>
          <div class="summon-flash" id="summon-flash" aria-hidden="true"></div>

          <div class="summon-topbar">
            <div class="summon-counter num-tabular" id="summon-counter">
              ${isTear ? (this.ritualCount === 10 ? 'INVOCAÇÃO 10x' : 'CHAMADO DA FENDA') : this.ritualCount === 10 ? `${this.ritualIndex + 1}/${this.ritualPulls.length}` : 'RESPOSTA AO CHAMADO'}
            </div>
            <button id="btn-ritual-skip" class="cel-btn ghost summon-skip-btn" type="button">${skipLabel}</button>
          </div>

          <div class="summon-canvas-wrap" id="summon-stage-tap">
            <canvas id="ritual-canvas" class="summon-webgl-canvas"></canvas>
            <div class="summon-2d-fallback" id="summon-2d-fallback">
              ${renderFramedPortrait(currentPull.creature.id, 'summon-fb-frame')}
            </div>
          </div>

          <div class="summon-hud-bottom" id="summon-hud-bottom">
            ${
              isTear
                ? `
                  <div class="summon-tear-prompt" id="summon-tear-prompt">
                    <div class="summon-tear-kicker" id="summon-tear-kicker">O cristal pulsa… alguém ouve você</div>
                    <button id="btn-ritual-tear" class="cel-btn primary summon-tear-btn" type="button">
                      Arraste ou toque para rasgar a fenda
                    </button>
                  </div>
                `
                : this.renderShowcaseBottomHtml(currentPull, this.ritualShowcaseSub)
            }
          </div>
        </div>
      `;
    }

    const isMulti10 = this.ritualPulls.length > 1;
    const spotlightPull = isMulti10 ? this.getLeadRitualPull() : null;
    const singlePull = !isMulti10 ? this.ritualPulls[0] : null;
    const singleGainHtml = singlePull ? renderPullDuplicateGainHtml(singlePull, this.save, true) : '';
    const multiNewCount = isMulti10 ? this.ritualPulls.filter((p) => p.isNew).length : 0;
    const multiUpCount = isMulti10 ? this.ritualPulls.filter((p) => !p.isNew && !p.wasMaxed).length : 0;
    const multiEssenceTotal = isMulti10 ? this.ritualPulls.reduce((acc, p) => acc + getPullEssence(p), 0) : 0;
    const multiTallyHtml = isMulti10 && !this.ritualGift
      ? `
        <div class="summon-10-tally num-tabular" role="status">
          <span class="tally-chip is-new"><strong>${multiNewCount}</strong> ${multiNewCount === 1 ? 'nova' : 'novas'}</span>
          <span class="tally-chip is-up"><strong>${multiUpCount}</strong> ${multiUpCount === 1 ? 'melhorada' : 'melhoradas'}</span>
          ${
            multiEssenceTotal > 0
              ? `<span class="tally-chip is-ess">${uiIcon(icoEssencia, 'inline-ico')}<strong>+${multiEssenceTotal}</strong> de Essência</span>`
              : `<span class="tally-chip is-ess muted-tally">${uiIcon(icoEssencia, 'inline-ico')}<strong>+0</strong> Essência</span>`
          }
        </div>
      `
      : '';
    const spotlightHtml = spotlightPull
      ? `
        <button type="button" class="legend-spotlight" data-open-viewer="${spotlightPull.creature.id}">
          ${renderFramedPortrait(spotlightPull.creature.id, 'spotlight-pull-frame')}
          <div class="legend-spotlight-body">
            <div class="legend-kicker"><span class="gold-stars">${'★'.repeat(spotlightPull.creature.rarity)}</span> ${spotlightPull.creature.title.toUpperCase()}</div>
            <div class="legend-name">${uiIcon(ELEMENT_ICONS[spotlightPull.creature.element], 'inline-ico')} ${spotlightPull.creature.name}</div>
            <div class="legend-quote">“${spotlightPull.creature.summonQuote}”</div>
          </div>
        </button>
      `
      : singlePull
        ? `<div class="single-pull-quote">“${singlePull.creature.summonQuote}”</div>`
        : '';
    const cardsHtml = this.ritualPulls
      .map((p, idx) => {
        const badgeText = formatPullCardBadge(p);
        const ess = getPullEssence(p);
        return `
          <button type="button" class="pull-card r${p.creature.rarity} ${isMulti10 ? 'compact-10' : ''}" data-open-viewer="${p.creature.id}" style="animation-delay:${idx * 0.04}s;" title="Ver ${p.creature.name} em 3D 360°!">
            ${isMulti10 ? `<span class="pull-el-corner" aria-hidden="true">${uiIcon(ELEMENT_ICONS[p.creature.element], 'pull-el-corner-ico')}</span>` : ''}
            <span class="pull-badge ${p.isNew ? '' : p.wasMaxed ? 'maxed' : 'dupe'}">${badgeText}</span>
            ${renderFramedPortrait(p.creature.id, 'pull-card-frame')}
            <div class="pull-card-name">${isMulti10 ? '' : uiIcon(ELEMENT_ICONS[p.creature.element], 'roster-el-ico')}<span>${p.creature.name}</span></div>
            ${isMulti10 && ess > 0 ? `<div class="pull-card-ess num-tabular">+${ess}</div>` : isMulti10 ? '' : `<div class="pull-card-role">${ROLE_META[p.creature.role].label}</div>`}
          </button>
        `;
      })
      .join('');

    const againCost = this.ritualCount === 10 ? 1600 : 160;
    const canSummonAgain =
      this.save.crystals >= againCost &&
      !this.isAccountLoading() &&
      !this.ritualConfirming &&
      this.ritualPhase === 'summary';
    const guestSaveHtml = !this.user
      ? `<button id="btn-ritual-save-cloud" class="mini-cloud-btn" style="margin-bottom:6px;">${SVG_CLOUD} Salvar com Google · conta nova ganha 1 invocação</button>`
      : '';

    return `
      <div class="overlay-modal" role="dialog" aria-modal="true" aria-label="Resultado da invocação">
        <div class="ritual-box ${isMulti10 ? 'summary-10' : ''}">
          <div class="banner-tag">✦ ${this.ritualGift ? (this.ritualPulls.length === 1 ? 'Chegou para ajudar' : 'Chegaram para ajudar') : 'Invocação concluída'}</div>
          <h2 class="modal-heading">${this.ritualGift ? (this.ritualPulls.length === 1 ? 'Novo aliado!' : 'Novos aliados!') : 'Criaturas Despertadas'}</h2>
          ${spotlightHtml}
          <div class="reveal-grid ${this.ritualPulls.length === 1 ? 'single' : 'multi-10'}">${cardsHtml}</div>
          ${singleGainHtml}
          ${multiTallyHtml}
          ${guestSaveHtml}
          <div class="modal-btn-grid">
            ${
              this.ritualGift
                ? `<button id="btn-ritual-forward" class="cel-btn primary compact-btn">▶ Próxima fenda</button>`
                : `<button id="btn-ritual-again" class="cel-btn primary compact-btn num-tabular" ${canSummonAgain ? '' : 'disabled'}>
              ${uiIcon(icoPortal, 'inline-ico')}
              <span>${this.ritualCount}x</span>
              <span class="inline-cost">${uiIcon(icoCristal, 'inline-ico')} ${againCost}</span>
            </button>`
            }
            <button id="btn-ritual-team" class="cel-btn sky compact-btn">${uiIcon(icoEquipe, 'inline-ico')} Ver Equipe</button>
          </div>
          <button id="btn-ritual-close" class="cel-btn ghost full-btn" style="margin-top:6px;">Confirmar</button>
        </div>
      </div>
    `;
  }

  private renderShowcaseBottomHtml(pull: PullResult, sub: ShowcaseSubPhase): string {
    const def = pull.creature;
    const el = ELEMENT_META[def.element];
    if (sub === 'silhouette') {
      return `
        <div class="summon-silhouette-hint">
          <span class="summon-el-pill" style="--el-color:${el.color};">${uiIcon(ELEMENT_ICONS[def.element], 'inline-ico')} ${el.label} · ${'★'.repeat(def.rarity)}</span>
          <div class="summon-hesitate-text">Alguém atravessa a fenda…</div>
        </div>
      `;
    }
    const isLast = !this.ritualPulls || this.ritualIndex >= this.ritualPulls.length - 1;
    const nextBtnLabel = isLast ? 'Ver resumo' : `Próxima (${this.ritualIndex + 2}/${this.ritualPulls?.length ?? 1}) ▶`;
    const badgeLabel = formatPullShowcaseBadge(pull);
    const dupGainHtml = renderPullDuplicateGainHtml(pull, this.save, false);
    return `
      <div class="summon-reveal-card r${def.rarity}">
        <div class="summon-reveal-head">
          <div class="summon-reveal-meta">
            <span class="gold-stars">${'★'.repeat(def.rarity)}</span>
            <span class="summon-reveal-badge ${pull.isNew ? 'is-new' : pull.wasMaxed ? 'is-maxed' : 'is-dupe'}">${badgeLabel}</span>
          </div>
          <div class="summon-reveal-el">
            ${uiIcon(ELEMENT_ICONS[def.element], 'inline-ico')}
            ${uiIcon(ROLE_ICONS[def.role], 'inline-ico')}
            <span>${ROLE_CLEAN_LABEL[def.role]}</span>
          </div>
        </div>
        <h2 class="summon-reveal-name">${def.name}</h2>
        <div class="summon-reveal-title">${def.title}</div>
        ${dupGainHtml}
        <div class="summon-reveal-quote">“${def.summonQuote}”</div>
        <button id="btn-ritual-next" class="cel-btn primary full-btn summon-next-btn" type="button">
          ${nextBtnLabel}
        </button>
      </div>
    `;
  }

  // ---------------- EVENT BINDINGS ----------------
  private bindGlobalEvents(): void {
    this.root.querySelector('#btn-dismiss-alert')?.addEventListener('click', () => {
      this.authNotice = null;
      this.saveErrorNoticeActive = false;
      this.render(true);
    });

    this.root.querySelector('#btn-retry-cloud')?.addEventListener('click', () => {
      if (!this.user) return;
      this.authNotice = null;
      this.attachCloudSubscription(this.user);
      this.render(true);
    });

    this.root.querySelector('#btn-mute')?.addEventListener('click', () => {
      if (this.isAccountLoading()) {
        sound.muted = !sound.muted;
        hushVoice();
        return;
      }
      this.save.muted = !this.save.muted;
      sound.muted = this.save.muted;
      this.persistProgress();
      this.render(true);
    });

    this.root.querySelector('#btn-open-settings')?.addEventListener('click', () => {
      sound.playSelect();
      this.settingsOpen = true;
      this.render(true);
    });

    this.root.querySelector('#btn-signin')?.addEventListener('click', () => {
      void this.ensureSignedInForSave().then((u) => {
        if (u) this.render();
      });
    });

    this.root.querySelector('#btn-signout')?.addEventListener('click', () => {
      void signOutPlayer();
    });

    this.root.querySelectorAll<HTMLElement>('[data-open-viewer]').forEach((el) => {
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const cid = el.dataset.openViewer as CreatureVisualId;
        if (cid && CREATURES[cid]) {
          if (this.activeTab === 'team' && !this.heroTab) this.sheetOrigin = `.roster-item[data-open-viewer="${cid}"]`;
          this.viewerCreatureId = cid;
          sound.playSelect();
          this.render(true);
        }
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab as TabId;
        if (tab === 'summon' && isPortalOpen(this.save)) this.markPortalVisited();
        if (tab && tab !== this.activeTab) {
          this.activeTab = tab;
          this.render();
        }
      });
    });
  }

  private bindCreatureViewerEvents(): void {
    if (!this.viewerCreatureId) return;
    const cid = this.viewerCreatureId;
    const def = CREATURES[cid];
    const canvas = this.root.querySelector<HTMLCanvasElement>('#viewer-canvas');
    const stageWrap = this.root.querySelector<HTMLElement>('.viewer-stage-wrap');
    const techBtn = this.root.querySelector<HTMLButtonElement>('#btn-viewer-technique');
    const techLabel = this.root.querySelector<HTMLElement>('#viewer-tech-label');
    if (canvas) {
      const mountViewer = () => {
        stageWrap?.querySelector('.mesh-wait-inline')?.remove();
        stageWrap?.classList.remove('is-mesh-loading');
        const v3d = createTransparentSpotlight3D(
          canvas,
          cid,
          () => {
            stageWrap?.classList.remove('has-3d');
            if (techBtn) techBtn.disabled = true;
          },
          () => {
            if (this.viewerCanvas !== canvas || !stageWrap?.isConnected) return;
            stageWrap.classList.add('has-3d');
            if (techBtn && !this.viewerTechniqueTimer) techBtn.disabled = false;
          }
        );
        if (v3d) {
          this.viewerCanvas = canvas;
          this.viewer3D = v3d;
          stageWrap?.classList.add('has-3d');
          if (techBtn) techBtn.disabled = false;
        }
      };
      if (areMeshesReady([cid])) {
        mountViewer();
      } else {
        const token = ++this.viewerMeshWaitToken;
        stageWrap?.classList.add('is-mesh-loading');
        stageWrap?.insertAdjacentHTML('beforeend', renderInlineMeshWaitHtml('Preparando modelo 3D…'));
        void whenMeshesReady([cid]).then(() => {
          if (token !== this.viewerMeshWaitToken || this.viewerCreatureId !== cid || this.engine || !canvas.isConnected) return;
          mountViewer();
        });
      }
    }
    techBtn?.addEventListener('click', () => {
      if (!this.viewer3D || techBtn.disabled) return;
      if (!this.viewer3D.playTechnique()) return;
      sound.playSelect();
      void speak(cid, 'tecnica', true);
      techBtn.disabled = true;
      if (techLabel) {
        techLabel.textContent = `✦ ${def.skillName}`;
        techLabel.classList.add('is-active');
      }
      const lockMs = def.role === 'guardiao' ? 1500 : 900;
      if (this.viewerTechniqueTimer) window.clearTimeout(this.viewerTechniqueTimer);
      this.viewerTechniqueTimer = window.setTimeout(() => {
        this.viewerTechniqueTimer = 0;
        if (this.viewerCreatureId !== cid || !techBtn.isConnected) return;
        techBtn.disabled = !this.viewer3D || !stageWrap?.classList.contains('has-3d');
        if (techLabel) {
          techLabel.textContent = def.skillName;
          techLabel.classList.remove('is-active');
        }
      }, lockMs);
    });
    this.root.querySelector('#btn-viewer-voice')?.addEventListener('click', () => void speak(cid, 'chegada', true));
    this.root.querySelector('#btn-viewer-close')?.addEventListener('click', () => {
      hushVoice();
      this.viewerCreatureId = null;
      this.render(true);
    });
    this.root.querySelector('#btn-viewer-portal')?.addEventListener('click', () => {
      this.viewerCreatureId = null;
      this.heroTab = null;
      this.sheetOrigin = '';
      this.markPortalVisited();
      this.activeTab = 'summon';
      this.render();
    });
  }

  private bindBattleLobbyEvents(autoScrollNext = false): void {
    const tabs = this.root.querySelector<HTMLElement>('.chapter-tabs');
    const activeTab = tabs?.querySelector<HTMLElement>('.chapter-tab.active');
    if (tabs && activeTab) tabs.scrollLeft = activeTab.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - activeTab.offsetWidth) / 2;
    if (autoScrollNext && this.battleMode === 'campaign' && !this.hasBlockingModal()) {
      const nextCard = this.root.querySelector<HTMLElement>('.stage-card.is-next');
      const bodyEl = this.root.querySelector<HTMLElement>('#screen-body');
      if (nextCard && bodyEl) {
        const cRect = nextCard.getBoundingClientRect();
        const bRect = bodyEl.getBoundingClientRect();
        if (cRect.bottom > bRect.bottom - 6 || cRect.top < bRect.top + 6) {
          nextCard.scrollIntoView({ behavior: 'auto', block: 'nearest' });
        }
      }
    }
    if (this.battleMode === 'campaign' && !this.hasBlockingModal()) {
      const leaderCanvas = this.root.querySelector<HTMLCanvasElement>('#leader-canvas-3d');
      const leaderFigure = this.root.querySelector<HTMLElement>('.leader-figure');
      if (leaderCanvas) {
        const leaderId = ownedSquad(this.save)[0] ?? 'kitsune_sol';
        const mountLeader = () => {
          leaderFigure?.querySelector('.mesh-wait-inline')?.remove();
          leaderFigure?.classList.remove('is-mesh-loading');
          const l3d = createTransparentLeader3D(
            leaderCanvas,
            leaderId,
            () => {
              leaderFigure?.classList.remove('has-3d');
            },
            () => {
              if (this.leaderCanvas === leaderCanvas && leaderFigure?.isConnected) {
                leaderFigure.classList.add('has-3d');
              }
            }
          );
          if (l3d) {
            this.leaderCanvas = leaderCanvas;
            this.leader3D = l3d;
            leaderFigure?.classList.add('has-3d');
          }
        };
        const token = ++this.lobbyMeshWaitToken;
        const mountIfStillHere = () => {
          if (
            token === this.lobbyMeshWaitToken &&
            !this.engine &&
            this.activeTab === 'battle' &&
            this.battleMode === 'campaign' &&
            !this.hasBlockingModal() &&
            leaderCanvas.isConnected &&
            (ownedSquad(this.save)[0] ?? 'kitsune_sol') === leaderId
          ) mountLeader();
        };
        if (areMeshesReady([leaderId])) {
          // O menu aparece primeiro, com o retrato; a líder em 3D entra logo depois
          requestAnimationFrame(() => window.setTimeout(() => void warmCreature(leaderId).then(mountIfStillHere)));
        } else {
          leaderFigure?.classList.add('is-mesh-loading');
          leaderFigure?.insertAdjacentHTML('beforeend', renderInlineMeshWaitHtml('', true));
          void whenMeshesReady([leaderId]).then(mountIfStillHere);
        }
      }
    }

    this.root.querySelector('#btn-open-pass')?.addEventListener('click', () => {
      if (!progressConfig.enabled) return;
      sound.playSelect();
      this.passModalOpen = true;
      this.passTab = passDay() === null ? 'journey' : 'track';
      this.passBodyScrollTop = 0;
      this.passClaimFeedback = null;
      this.render(true);
    });

    this.root.querySelector('#btn-open-journey')?.addEventListener('click', () => {
      if (!progressConfig.enabled) return;
      sound.playSelect();
      this.passModalOpen = true;
      this.passTab = 'journey';
      this.passBodyScrollTop = 0;
      this.passClaimFeedback = null;
      this.render(true);
    });

    this.root.querySelector('#btn-cycle-quote')?.addEventListener('click', () => {
      this.lobbyQuoteStep += 1;
      sound.playSelect();
      this.render(true);
    });

    this.root.querySelector<HTMLButtonElement>('#btn-lobby-goal')?.addEventListener('click', (ev) => {
      const action = (ev.currentTarget as HTMLElement).dataset.goalAction;
      sound.playSelect();
      if (action === 'tower' && isTowerUnlocked(this.save)) {
        this.battleMode = 'tower';
        this.render();
      } else if (action === 'portal') {
        this.markPortalVisited();
        this.activeTab = 'summon';
        this.render();
      } else if (action === 'team') {
        this.activeTab = 'team';
        this.render();
      } else if (action === 'elo') {
        this.eloAlbumOpen = true;
        this.render(true);
      } else if (action === 'milestones') {
        this.milestonesOpen = true;
        this.render(true);
      } else {
        this.selectedChapterId = null;
        this.render();
        this.root.querySelector<HTMLElement>('.stage-card.is-next')?.scrollIntoView({
          behavior: prefersReducedMotion() ? 'instant' : 'smooth',
          block: 'center',
        });
      }
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.dataset.mode as BattleMode;
        if (m && m !== this.battleMode) {
          this.battleMode = m;
          sound.playSelect();
          this.render();
        }
      });
    });

    this.root.querySelector('#btn-goto-cap1')?.addEventListener('click', () => {
      this.battleMode = 'campaign';
      this.selectedChapterId = 1;
      sound.playSelect();
      this.render();
    });

    this.root.querySelector('#btn-play-tower')?.addEventListener('click', () => {
      if (!isTowerUnlocked(this.save) || this.isAccountLoading()) return;
      const targetFloor = this.save.towerBestFloor >= MAX_TOWER_FLOOR ? MAX_TOWER_FLOOR : this.save.towerBestFloor + 1;
      this.startBattle(createTowerStage(targetFloor));
    });

    this.root.querySelector('#btn-replay-tower-1')?.addEventListener('click', () => {
      if (!isTowerUnlocked(this.save) || this.isAccountLoading()) return;
      this.startBattle(createTowerStage(1));
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-chapter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chId = Number(btn.dataset.chapter);
        if (chId && chId !== this.getActiveChapter().id) {
          this.selectedChapterId = chId;
          this.expandedStageId = null;
          sound.playSelect();
          this.render(true);
        }
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-toggle-stage-info]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stId = Number(btn.dataset.toggleStageInfo);
        if (!stId) return;
        this.sheetOrigin = `[data-toggle-stage-info="${stId}"]`;
        this.expandedStageId = stId;
        sound.playSelect();
        this.render(true);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-play-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stageId = Number(btn.dataset.playStage);
        const stage = STAGES.find((s) => s.id === stageId);
        if (stage && isStageUnlocked(this.save.clearedStages, stage.id)) {
          this.expandedStageId = null;
          this.sheetOrigin = '';
          this.startBattle(stage);
        }
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-story-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stId = Number(btn.dataset.storyStage);
        if (!this.save.clearedStages.includes(stId)) return;
        const story = STAGE_STORY[stId];
        if (story) this.playStory(story.intro, () => this.playStory(story.outro, () => this.render(true)));
      });
    });
  }

  private startBattle(stage: StageDef): void {
    if (this.isAccountLoading()) return;
    if (this.pendingBattleWait) return;
    if (this.ritualConfirming || this.ritualPhase === 'waiting') return;
    if (this.engine && !this.engine.finished) return;
    if (stage.isTower) {
      if (!isTowerUnlocked(this.save)) return;
    } else if (!isStageUnlocked(this.save.clearedStages, stage.id)) {
      return;
    }
    const intro = STAGE_STORY[stage.id]?.intro;
    if (this.story && intro && this.story.scene.id === intro.id) return;
    this.story = null;
    if (this.engine?.finished) {
      this.stopBattleLoop();
    }
    this.battleSummary = null;
    this.newlyDiscoveredCombos = [];
    this.battlePaused = false;
    this.battlePauseReason = null;
    this.resultAnimDone = false;
    this.authNotice = null;
    const initialMeshes = getBattleInitialMeshIds(stage, this.save);
    if (intro && !this.save.clearedStages.includes(stage.id) && !this.seenScenes.has(intro.id)) {
      if (!areMeshesReady(initialMeshes)) {
        void whenMeshesReady(initialMeshes);
      }
      this.playStory(intro, () => this.startBattle(stage));
      return;
    }
    if (areMeshesReady(initialMeshes)) {
      this.mountBattleNow(stage);
      return;
    }
    const token = ++this.meshWaitSeq;
    this.pendingBattleWait = { token, stage, failed: false };
    this.render(true);
    const waitAndMount = (targetIds: MeshId[]): void => {
      void whenMeshesReady(targetIds).then(() => {
        if (!this.pendingBattleWait || this.pendingBattleWait.token !== token) return;
        if (!areMeshesReady(targetIds)) {
          // Regra dura: nunca entrar com modelo oval antigo; oferece tentar de novo ou voltar
          this.pendingBattleWait = { token, stage, failed: true };
          this.render(true);
          return;
        }
        if (this.isAccountLoading() || (this.engine && !this.engine.finished) || this.story || this.saveConflict) {
          this.pendingBattleWait = null;
          this.render(true);
          return;
        }
        if (stage.isTower ? !isTowerUnlocked(this.save) : !isStageUnlocked(this.save.clearedStages, stage.id)) {
          this.pendingBattleWait = null;
          this.render(true);
          return;
        }
        // Recalcula malhas atuais (equipe + onda 0 + guardião) logo antes de montar: se a conta trouxe outra equipe ou guardião, continua esperando
        const latestIds = getBattleInitialMeshIds(stage, this.save);
        const guardian = ownedGuardian(this.save);
        if (guardian && !latestIds.includes(guardian)) latestIds.push(guardian);
        if (!areMeshesReady(latestIds)) {
          waitAndMount(latestIds);
          return;
        }
        this.pendingBattleWait = null;
        this.mountBattleNow(stage);
      });
    };
    waitAndMount(initialMeshes);
  }

  private ensureBattleGuardianReadyOrWarn(): boolean {
    const gid = ownedGuardian(this.save);
    if (!gid || areMeshesReady([gid])) return true;
    this.battleGuardianLoadFailed = false;
    if (!this.battleGuardianInflight) {
      this.battleGuardianInflight = true;
      const eng = this.engine;
      void whenMeshesReady([gid]).then(() => {
        this.battleGuardianInflight = false;
        if (this.engine !== eng) return;
        if (!areMeshesReady([gid])) {
          this.battleGuardianLoadFailed = true;
          this.battleGuardianWaitUntil = performance.now() + 2600;
        }
      });
    }
    this.battleGuardianWaitUntil = performance.now() + 2200;
    return false;
  }

  private retryFailedWaveLoad(): void {
    const failed = this.battleWaveLoadFailed;
    const engRef = this.engine;
    if (!failed || !engRef) return;
    this.battleWaveLoadFailed = null;
    if (this.battleWaveInflight.has(failed.waveIndex)) return;
    this.battleWaveInflight.add(failed.waveIndex);
    void whenMeshesReady(failed.ids).then(() => {
      this.battleWaveInflight.delete(failed.waveIndex);
      if (this.engine !== engRef) return;
      if (!areMeshesReady(failed.ids)) {
        this.battleWaveLoadFailed = failed;
      }
    });
  }

  private mountBattleNow(stage: StageDef): void {
    this.preBattleCombos = new Set(this.save.discoveredCombos);
    this.battleWaveInflight = new Set<number>();
    this.battleWaveLoadFailed = null;
    this.battleGuardianInflight = false;
    this.battleGuardianLoadFailed = false;
    this.battleGuardianWaitUntil = 0;

    // As artes do final descem durante a luta: o quadro abre pronto, sem piscar escuro.
    for (const { frame, portrait } of STAGE_STORY[stage.id]?.outro?.lines ?? []) {
      for (const key of [frame, portrait && (`busto_${portrait}` as const)]) {
        if (key) void loadStoryAsset(key).then((url) => { if (url) new Image().src = url; });
      }
    }
    this.engine = new BattleEngine(
      stage,
      this.save,
      (summary) => {
        this.battlePaused = false;
        this.battlePauseReason = null;
        sound.muted = this.save.muted;
        this.newlyDiscoveredCombos = this.save.discoveredCombos.filter((id) => !this.preBattleCombos.has(id));
        // Se login aconteceu durante a batalha, atualiza e persiste a cópia do visitante já com as recompensas desta luta.
        if (this.pendingGuestSnapshot) {
          this.pendingGuestSnapshot = structuredClone(this.save);
          if (hasGuestProgress(this.pendingGuestSnapshot)) {
            persistGuestSave(this.pendingGuestSnapshot);
          }
        }
        if (this.saveConflict) {
          if (hasGuestProgress(this.save)) {
            this.saveConflict.localSave = structuredClone(this.save);
            persistGuestSave(this.saveConflict.localSave);
          } else {
            // Visitante perdeu sem nenhum progresso: aplica a conta direto sem conflito desnecessário
            const acc = this.saveConflict.accountSave;
            const uid = this.saveConflict.uid;
            this.saveConflict = null;
            this.cloudReady = true;
            setInsistenceOwner(uid);
            clearGuestSave();
            Object.assign(this.save, acc);
            sound.muted = this.save.muted;
            this.syncStatus = 'saved';
          }
        }
        this.battleSummary = summary;
        this.resultAnimDone = false;
        if (summary.victory && !stage.isTower) {
          // Point lobby automatically to the chapter of the newly unlocked next stage
          this.selectedChapterId = null;
          this.expandedStageId = null;
        }
        this.persistProgress();
        const outro = summary.newTowerBest
          ? TOWER_STORY[stage.towerFloor ?? 0]
          : summary.firstClear
            ? STAGE_STORY[stage.id]?.outro
            : undefined;
        if (summary.victory && outro) this.playStory(outro, () => this.render());
        else this.render();
      },
      (choices) => {
        this.showBlessingOverlay(choices);
      }
    );

    const engRef = this.engine;
    engRef.speedMult = engRef.tutorialActive ? 1 : this.battleSpeedPref;
    engRef.canSpawnWave = (waveIndex: number) => {
      const ids = getWaveRequiredMeshIds(stage, waveIndex);
      if (ids.length === 0 || areMeshesReady(ids)) {
        if (this.battleWaveLoadFailed?.waveIndex === waveIndex) {
          this.battleWaveLoadFailed = null;
        }
        return true;
      }
      // Não tenta em loop se já deu falha/timeout; aguarda o jogador clicar em "Tentar de novo"
      if (this.battleWaveLoadFailed?.waveIndex === waveIndex) {
        return false;
      }
      if (!this.battleWaveInflight.has(waveIndex)) {
        this.battleWaveInflight.add(waveIndex);
        void whenMeshesReady(ids).then(() => {
          this.battleWaveInflight.delete(waveIndex);
          if (this.engine !== engRef) return;
          if (!areMeshesReady(ids)) {
            this.battleWaveLoadFailed = { waveIndex, ids };
          }
        });
      }
      return false;
    };

    // Baixa o restante da fase em segundo plano: primeiro chefe (+ reforços/totens) e guardião, depois ondas intermediárias
    const bossIdx = stage.waves.length - 1;
    const bossIds = bossIdx > 0 ? getWaveRequiredMeshIds(stage, bossIdx) : [];
    const guardianId = ownedGuardian(this.save);
    const priorityIds = Array.from(new Set<MeshId>([...bossIds, ...(guardianId ? [guardianId] : [])]));
    const midWaveIndices: number[] = [];
    for (let wi = 1; wi < bossIdx; wi++) midWaveIndices.push(wi);

    const fetchMidWaves = () => {
      if (this.engine !== engRef) return;
      const midIds = Array.from(new Set<MeshId>(midWaveIndices.flatMap((wi) => getWaveRequiredMeshIds(stage, wi))));
      if (midIds.length > 0 && !areMeshesReady(midIds)) {
        void whenMeshesReady(midIds);
      }
    };

    if (priorityIds.length > 0 && !areMeshesReady(priorityIds)) {
      void whenMeshesReady(priorityIds).then(() => {
        if (this.engine !== engRef) return;
        fetchMidWaves();
      });
    } else {
      fetchMidWaves();
    }

    if (this.isLandscape) {
      this.battlePaused = true;
      this.battlePauseReason = 'landscape';
      sound.muted = true;
    }
    this.render();
  }

  private showBlessingOverlay(choices: BlessingDef[]): void {
    const host = this.root.querySelector<HTMLElement>('#blessing-modal-host');
    if (!host || !this.engine) return;
    const cards = choices
      .map(
        (b) => `
          <button class="blessing-card" data-pick-blessing="${b.id}">
            <div class="blessing-ico" style="border-color:${b.color}; background:${b.color}28;">${renderBlessingIcon(b.icon)}</div>
            <div class="blessing-text">
              <strong>${b.name}</strong>
              <span>${b.desc}</span>
            </div>
          </button>
        `
      )
      .join('');

    host.innerHTML = `
      <div class="overlay-modal" role="dialog" aria-modal="true" aria-label="Escolha uma bênção">
        <div class="ritual-box">
          <div class="banner-tag">✦ Bênção da fenda · Onda ${this.engine.waveIndex + 2}</div>
          <h2 class="modal-heading">Escolha 1 Poder para Esta Luta</h2>
          <div class="blessing-list">${cards}</div>
        </div>
      </div>
    `;

    host.querySelectorAll<HTMLButtonElement>('[data-pick-blessing]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.pickBlessing;
        if (id && this.engine) {
          this.engine.applyBlessing(id);
          host.innerHTML = '';
        }
      });
    });
  }

  private bindArenaCanvas(): void {
    const glCanvas = this.root.querySelector<HTMLCanvasElement>('#battle-canvas-3d');
    const hudCanvas = this.root.querySelector<HTMLCanvasElement>('#battle-canvas-hud');
    const exitBtn = this.root.querySelector<HTMLButtonElement>('#btn-exit-battle');
    exitBtn?.addEventListener('click', () => {
      this.syncPendingGuestAfterBattleExit();
      this.stopBattleLoop();
      this.battleSummary = null;
      this.render();
    });

    const pauseBtn = this.root.querySelector<HTMLButtonElement>('#btn-pause-battle');
    pauseBtn?.addEventListener('click', () => {
      if (!this.engine || this.engine.finished) return;
      sound.playSelect();
      if (this.battlePaused) this.resumeBattle();
      else this.pauseBattle('manual');
    });
    if (this.battlePaused) this.syncBattlePauseDom();

    const speedBtn = this.root.querySelector<HTMLButtonElement>('#btn-speed-toggle');
    speedBtn?.addEventListener('click', () => {
      if (!this.engine || this.engine.tutorialActive) return;
      const nextSpd = this.engine.toggleSpeed();
      this.battleSpeedPref = nextSpd;
      speedBtn.textContent = `${nextSpd}x`;
      speedBtn.classList.toggle('fast', nextSpd > 1);
    });

    const quickEloBtn = this.root.querySelector<HTMLButtonElement>('#btn-quick-elo');
    quickEloBtn?.addEventListener('click', () => {
      this.engine?.triggerQuickResonance();
    });

    const quickPortalBtn = this.root.querySelector<HTMLButtonElement>('#btn-quick-portal');
    quickPortalBtn?.addEventListener('click', () => {
      if (!this.ensureBattleGuardianReadyOrWarn()) return;
      this.engine?.castOverSummonAuto();
    });

    const floatingActions = this.root.querySelector<HTMLElement>('#arena-floating-actions');
    const waveWaitEl = this.root.querySelector<HTMLElement>('#arena-wave-wait');
    const waveWaitTextEl = this.root.querySelector<HTMLElement>('#arena-wave-wait-text');
    const waveWaitActionsEl = this.root.querySelector<HTMLElement>('#arena-wave-wait-actions');
    const coachPill = this.root.querySelector<HTMLElement>('#arena-coach-pill');

    this.root.querySelector('#btn-wave-retry')?.addEventListener('click', () => {
      sound.playSelect();
      this.retryFailedWaveLoad();
    });
    this.root.querySelector('#btn-wave-exit')?.addEventListener('click', () => {
      sound.playSelect();
      this.syncPendingGuestAfterBattleExit();
      this.stopBattleLoop();
      this.battleSummary = null;
      this.render();
    });
    const tutorialLayer = this.root.querySelector<HTMLElement>('#arena-tutorial-layer');
    const tutorialSkipBtn = this.root.querySelector<HTMLButtonElement>('#btn-tutorial-skip');
    const stageTitleEl = this.root.querySelector<HTMLElement>('#arena-stage-title');
    const skillDock = this.root.querySelector<HTMLElement>('#skill-dock');
    const tutorialSkillPointer = this.root.querySelector<HTMLElement>('#tutorial-skill-pointer');
    let tutorialGestureActive = false;

    tutorialSkipBtn?.addEventListener('click', () => {
      tutorialGestureActive = false;
      sound.playSelect();
      this.engine?.skipTutorial();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-skill-idx]').forEach((btn) => {
      btn.addEventListener('pointerdown', (ev) => {
        if (ev.isPrimary) tutorialGestureActive = true;
      });
      const clearSkillTouch = () => {
        tutorialGestureActive = false;
      };
      btn.addEventListener('pointerup', clearSkillTouch);
      btn.addEventListener('pointercancel', clearSkillTouch);
      btn.addEventListener('pointerleave', clearSkillTouch);
      btn.addEventListener('click', () => {
        tutorialGestureActive = false;
        const idx = Number(btn.dataset.skillIdx);
        this.engine?.triggerUnitSkill(idx);
      });
    });

    this.keyHandler = (e: KeyboardEvent) => {
      if (!this.engine || this.engine.finished || this.engine.pendingBlessings) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (this.battlePaused) this.resumeBattle();
        else this.pauseBattle('manual');
        return;
      }
      if (this.battlePaused || this.isLandscape) return;
      if (e.key >= '1' && e.key <= '4') {
        e.preventDefault();
        this.engine.triggerUnitSkill(Number(e.key) - 1);
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        this.engine.triggerQuickResonance();
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (!this.ensureBattleGuardianReadyOrWarn()) return;
        this.engine.castOverSummonAuto();
      }
    };
    window.addEventListener('keydown', this.keyHandler);

    if (!glCanvas || !hudCanvas || !this.engine) return;

    let renderer3D: Arena3DRenderer | null = null;
    try {
      renderer3D = new Arena3DRenderer(glCanvas, hudCanvas, this.engine.stage.theme);
      this.arena3D = renderer3D;
      renderer3D.onContextLost = () => this.pauseBattle('background');
      this.resizeHandler = () => renderer3D?.resize();
      window.addEventListener('resize', this.resizeHandler);
    } catch (err) {
      console.warn('WebGL unavailable, falling back to 2D renderer:', err);
      renderer3D = null;
    }
    glCanvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
    this.root.querySelector<HTMLElement>('.arena-wrap')?.addEventListener('contextmenu', (ev) => ev.preventDefault());

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let fallbackCtx: CanvasRenderingContext2D | null = null;
    if (!renderer3D) {
      glCanvas.width = ARENA_W * dpr;
      glCanvas.height = ARENA_H * dpr;
      fallbackCtx = glCanvas.getContext('2d');
    }

    const toArenaCoords = (ev: PointerEvent): { x: number; y: number } => {
      if (renderer3D) {
        return renderer3D.screenToArena(ev.clientX, ev.clientY);
      }
      const rect = glCanvas.getBoundingClientRect();
      return {
        x: ((ev.clientX - rect.left) / rect.width) * ARENA_W,
        y: ((ev.clientY - rect.top) / rect.height) * ARENA_H,
      };
    };

    glCanvas.addEventListener('pointerdown', (e) => {
      if (!this.engine || !e.isPrimary || this.battlePaused || this.isLandscape) return;
      const p = toArenaCoords(e);
      if (
        this.engine.isPortalReady() &&
        Math.hypot(p.x - PORTAL_ORB_X, p.y - PORTAL_ORB_Y) <= PORTAL_ORB_R + 20 &&
        !this.ensureBattleGuardianReadyOrWarn()
      ) {
        return;
      }
      tutorialGestureActive = true;
      glCanvas.setPointerCapture(e.pointerId);
      this.engine.pointerDown(p.x, p.y);
      if (floatingActions && (this.engine.dragMode !== 'none' || this.engine.previewCombo)) {
        floatingActions.classList.add('is-dragging');
        lastDragging = true;
      }
    });

    glCanvas.addEventListener('pointermove', (e) => {
      if (!this.engine || !e.isPrimary) return;
      const p = toArenaCoords(e);
      this.engine.pointerMove(p.x, p.y);
    });

    const release = (e: PointerEvent) => {
      if (!this.engine || !e.isPrimary) return;
      tutorialGestureActive = false;
      const p = toArenaCoords(e);
      this.engine.pointerUp(p.x, p.y);
      if (floatingActions && this.engine.dragMode === 'none' && !this.engine.previewCombo) {
        floatingActions.classList.remove('is-dragging');
        lastDragging = false;
      }
    };
    glCanvas.addEventListener('pointerup', release);
    glCanvas.addEventListener('pointercancel', () => {
      tutorialGestureActive = false;
      this.engine?.pointerCancel();
      if (floatingActions) {
        floatingActions.classList.remove('is-dragging');
        lastDragging = false;
      }
    });

    const projCamera = new THREE.PerspectiveCamera(38, ARENA_W / ARENA_H, 0.5, 110);
    const projectArenaPoint = (
      ax: number,
      ay: number,
      wy: number,
      nowMs: number,
      boxW: number,
      boxH: number
    ): { x: number; y: number } => {
      if (!renderer3D) {
        return {
          x: (ax / ARENA_W) * boxW,
          y: (ay / ARENA_H) * boxH,
        };
      }
      const t = nowMs * 0.001;
      const zoom = this.engine?.cutIn ? 1.45 : this.engine && this.engine.dragMode !== 'none' ? 0.55 : 0;
      projCamera.aspect = boxW / Math.max(1, boxH);
      projCamera.updateProjectionMatrix();
      projCamera.position.set(Math.sin(t * 0.45) * 0.22, 11.2 - zoom * 0.65, 18.8 - zoom * 1.15);
      projCamera.lookAt(0, 0.55, 0.6);
      projCamera.updateMatrixWorld();
      const wp = arenaToWorld(ax, ay);
      const v = new THREE.Vector3(wp.x, wy, wp.z).project(projCamera);
      return {
        x: (v.x * 0.5 + 0.5) * boxW,
        y: (-v.y * 0.5 + 0.5) * boxH,
      };
    };

    const skillBtns = Array.from(this.root.querySelectorAll<HTMLButtonElement>('[data-skill-idx]'));
    const skillStatuses = Array.from(this.root.querySelectorAll<HTMLElement>('[data-skill-status]'));
    const skillPrismas = Array.from(this.root.querySelectorAll<HTMLElement>('[data-skill-prisma]'));
    const lastSkillText = new Array<string>(skillBtns.length).fill('');
    const lastSkillPrisma = new Array<number>(skillBtns.length).fill(-1);
    let lastQuickEloLabel = '';
    let lastReadyMask = -1;
    let lastPortalReady = false;
    let lastDragging = false;
    let showcaseFadeActive = false;
    let showcaseClearAt = 0;
    let lastCoachKey = '';
    let lastWaveWaitText = '';
    let lastTutorialKey = '';
    let lastTutorialFocusIdx = -1;
    let lastTutorialGestureBusy = false;

    this.lastFrameMs = performance.now();
    const tick = (now: number) => {
      if (!this.engine) return;
      if (this.battlePaused || this.isLandscape || document.hidden) {
        this.lastFrameMs = now;
        if (!this.engine.finished) {
          this.rafId = requestAnimationFrame(tick);
        }
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;
      // A luta espera a arena aparecer
      if (renderer3D?.ready !== false) this.engine.update(dt);

      const activeGuardian = ownedGuardian(this.save);
      if (waveWaitEl && waveWaitTextEl) {
        let nextWaitText = '';
        let showActions = false;
        if (this.engine.waitingForWave) {
          const nextIdx = this.engine.waveIndex + 1;
          if (this.battleWaveLoadFailed && this.battleWaveLoadFailed.waveIndex === nextIdx) {
            nextWaitText =
              nextIdx >= this.engine.stage.waves.length - 1
                ? 'Sem sinal para baixar o chefe.'
                : 'Sem sinal para baixar a próxima onda.';
            showActions = true;
          } else {
            nextWaitText =
              nextIdx >= this.engine.stage.waves.length - 1
                ? 'Preparando chefe…'
                : 'Preparando próxima onda…';
          }
        } else if (
          now < this.battleGuardianWaitUntil &&
          activeGuardian &&
          !areMeshesReady([activeGuardian])
        ) {
          nextWaitText = this.battleGuardianLoadFailed
            ? 'Sem sinal para o guardião. Toque de novo.'
            : 'Preparando guardião…';
        }
        const waitKey = `${nextWaitText}|${showActions ? 1 : 0}`;
        if (waitKey !== lastWaveWaitText) {
          lastWaveWaitText = waitKey;
          if (nextWaitText) {
            waveWaitTextEl.textContent = nextWaitText;
            waveWaitEl.classList.remove('hidden');
            waveWaitEl.classList.toggle('has-actions', showActions);
            waveWaitActionsEl?.classList.toggle('hidden', !showActions);
          } else {
            waveWaitEl.classList.add('hidden');
            waveWaitEl.classList.remove('has-actions');
            waveWaitActionsEl?.classList.add('hidden');
          }
        }
      }

      let slotIdx = 0;
      let readyMask = 0;
      let readyCount = 0;
      for (let i = 0; i < this.engine.units.length; i++) {
        const u = this.engine.units[i];
        if (u.isGuardian) continue;
        const btn = skillBtns[slotIdx];
        const st = skillStatuses[slotIdx];
        const pr = skillPrismas[slotIdx];
        if (btn && st && pr) {
          const ready = u.alive && u.skillCooldown <= 0;
          const prismaPct = Math.round(u.prisma);
          const prismaFull = u.alive && u.prisma >= 100;
          if (prismaFull) {
            readyMask |= 1 << slotIdx;
            readyCount++;
          }
          btn.classList.toggle('ready', ready);
          btn.classList.toggle('prisma-full', prismaFull);
          btn.classList.toggle('dead', !u.alive);
          btn.disabled = !ready;

          const nextText = !u.alive ? 'Caído' : ready ? 'Pronto!' : `${u.skillCooldown.toFixed(1)}s`;
          if (nextText !== lastSkillText[slotIdx]) {
            st.textContent = nextText;
            lastSkillText[slotIdx] = nextText;
          }
          if (prismaPct !== lastSkillPrisma[slotIdx]) {
            pr.style.width = `${prismaPct}%`;
            pr.classList.toggle('full', prismaPct >= 100);
            lastSkillPrisma[slotIdx] = prismaPct;
          }
        }
        slotIdx++;
      }

      const isDragging = this.engine.dragMode !== 'none';
      const hideFloatingQuick = isDragging || Boolean(this.engine.previewCombo);
      const tut = this.engine.tutorial;
      const gestureBusy = tutorialGestureActive || isDragging;
      if (floatingActions && hideFloatingQuick !== lastDragging) {
        floatingActions.classList.toggle('is-dragging', hideFloatingQuick);
        lastDragging = hideFloatingQuick;
      }

      const portalReady = Boolean(activeGuardian) && this.engine.isPortalReady();
      // Um único botão compacto na faixa ELOS mostrando sempre a ação mais forte disponível: GUARDIÃO > ELO 3× > ELO
      if (quickPortalBtn) {
        if (portalReady !== lastPortalReady) {
          lastPortalReady = portalReady;
          if (portalReady && activeGuardian) {
            const gDef = CREATURES[activeGuardian];
            quickPortalBtn.textContent = '✦ GUARDIÃO';
            quickPortalBtn.title = `Chamar Guardião: ${gDef.name}`;
            quickPortalBtn.classList.remove('hidden');
          } else {
            quickPortalBtn.classList.add('hidden');
          }
        }
      }

      if (quickEloBtn) {
        const effectiveMask = !portalReady && readyCount >= 2 && !tut ? readyMask : 0;
        if (effectiveMask !== lastReadyMask) {
          lastReadyMask = effectiveMask;
          if (effectiveMask !== 0) {
            const readyCombo = this.engine.getReadyComboPreview();
            if (readyCombo) {
              const label = readyCombo.units.length >= 3 ? '✦ ELO 3×' : '✦ ELO';
              if (label !== lastQuickEloLabel) {
                quickEloBtn.textContent = label;
                lastQuickEloLabel = label;
              }
              quickEloBtn.title = `Disparar Elo: ${readyCombo.combo.name}`;
              quickEloBtn.classList.remove('hidden');
            }
          } else {
            quickEloBtn.classList.add('hidden');
            lastQuickEloLabel = '';
          }
        }
      }

      // Esmaece e desativa o botão rápido durante cenas de destaque (engine.showcase), com histerese anti-pisca
      const toggleShowcaseAction = (btn: HTMLButtonElement | null, hide: boolean) => {
        if (!btn) return;
        btn.classList.toggle('is-showcase', hide);
        btn.disabled = hide;
        if (hide) {
          btn.setAttribute('aria-hidden', 'true');
          btn.tabIndex = -1;
        } else {
          btn.removeAttribute('aria-hidden');
          btn.tabIndex = 0;
        }
      };
      if (this.engine.showcase) {
        showcaseClearAt = 0;
        if (!showcaseFadeActive) {
          showcaseFadeActive = true;
          toggleShowcaseAction(quickEloBtn, true);
          toggleShowcaseAction(quickPortalBtn, true);
        }
      } else if (showcaseFadeActive) {
        if (showcaseClearAt === 0) {
          showcaseClearAt = now + 220;
        } else if (now >= showcaseClearAt) {
          showcaseFadeActive = false;
          showcaseClearAt = 0;
          toggleShowcaseAction(quickEloBtn, false);
          toggleShowcaseAction(quickPortalBtn, false);
        }
      }

      if (coachPill) {
        const hint =
          this.engine.cutIn || this.engine.bossAlert || (!tut && isDragging)
            ? null
            : this.engine.getContextualHint();
        const coachKey = hint ? `${hint.id}:${hint.urgent ? '1' : '0'}:${tut ? 'T' : 'H'}:${hint.text}` : '';
        if (coachKey !== lastCoachKey) {
          lastCoachKey = coachKey;
          if (hint) {
            coachPill.textContent = `${hint.icon} ${hint.text}`;
            coachPill.classList.remove('hidden');
            coachPill.classList.toggle('urgent', Boolean(hint.urgent));
            coachPill.classList.toggle('is-tutorial', Boolean(tut));
          } else {
            coachPill.classList.add('hidden');
            coachPill.classList.remove('urgent', 'is-tutorial');
          }
        }
      }

      if (tutorialLayer) {
        if (!tut || this.engine.finished || this.engine.pendingBlessings) {
          if (lastTutorialKey !== '') {
            lastTutorialKey = '';
            tutorialLayer.classList.add('hidden');
            tutorialLayer.classList.remove('is-gesture-active');
            tutorialLayer.innerHTML = '';
            delete tutorialLayer.dataset.tutorialStep;
            delete tutorialLayer.dataset.fromX;
            delete tutorialLayer.dataset.fromY;
            delete tutorialLayer.dataset.toX;
            delete tutorialLayer.dataset.toY;
          }
          if (lastTutorialFocusIdx !== -1) {
            skillBtns[lastTutorialFocusIdx]?.classList.remove('tutorial-focus');
            lastTutorialFocusIdx = -1;
          }
          skillDock?.classList.remove('tutorial-skill-active');
          tutorialSkillPointer?.classList.add('hidden');
          tutorialSkillPointer?.classList.remove('is-gesture-active');
          tutorialSkipBtn?.classList.add('hidden');
          stageTitleEl?.classList.remove('hidden');
          lastTutorialGestureBusy = false;
        } else {
          tutorialSkipBtn?.classList.remove('hidden');
          stageTitleEl?.classList.add('hidden');
          const box = glCanvas.parentElement;
          const boxW = Math.max(240, Math.round(box?.clientWidth || ARENA_W));
          const boxH = Math.max(320, Math.round(box?.clientHeight || ARENA_H));

          let fromPt: { x: number; y: number } | null = null;
          let toPt: { x: number; y: number } | null = null;
          let dangerRadiusPx = 64;

          if (tut.id === 'skill') {
            const idx = tut.skillIdx ?? 0;
            const combatUnits = this.engine.units.filter((u) => !u.isGuardian);
            const focusUnit = combatUnits[idx];
            if (focusUnit) {
              const p = projectArenaPoint(focusUnit.x, focusUnit.y, 0.45, now, boxW, boxH);
              fromPt = { x: Math.round(p.x), y: Math.round(p.y) };
            }
            if (lastTutorialFocusIdx !== idx) {
              if (lastTutorialFocusIdx !== -1) skillBtns[lastTutorialFocusIdx]?.classList.remove('tutorial-focus');
              skillBtns[idx]?.classList.add('tutorial-focus');
              lastTutorialFocusIdx = idx;
            }
            skillDock?.classList.add('tutorial-skill-active');
            const targetBtn = skillBtns[idx];
            if (tutorialSkillPointer && targetBtn) {
              const cx = Math.round(targetBtn.offsetLeft + targetBtn.offsetWidth / 2);
              tutorialSkillPointer.style.left = `${cx}px`;
              tutorialSkillPointer.classList.remove('hidden');
            }
          } else {
            if (lastTutorialFocusIdx !== -1) {
              skillBtns[lastTutorialFocusIdx]?.classList.remove('tutorial-focus');
              lastTutorialFocusIdx = -1;
            }
            skillDock?.classList.remove('tutorial-skill-active');
            tutorialSkillPointer?.classList.add('hidden');

            if (tut.from && tut.to) {
              const wyFrom = tut.id === 'dodge' ? 0.45 : 0.82;
              const wyTo = tut.id === 'dodge' ? 0.14 : 0.82;
              const pFrom = projectArenaPoint(tut.from.x, tut.from.y, wyFrom, now, boxW, boxH);
              const pTo = projectArenaPoint(tut.to.x, tut.to.y, wyTo, now, boxW, boxH);
              fromPt = { x: Math.round(pFrom.x), y: Math.round(pFrom.y) };
              toPt = { x: Math.round(pTo.x), y: Math.round(pTo.y) };
              if (tut.id === 'dodge') {
                const pEdge = projectArenaPoint(tut.from.x + 60, tut.from.y, 0.05, now, boxW, boxH);
                dangerRadiusPx = Math.max(48, Math.round(Math.hypot(pEdge.x - pFrom.x, pEdge.y - pFrom.y)));
              }
            }
          }

          let ctrlPt: { x: number; y: number } | null = null;
          if (fromPt && toPt && (tut.id === 'dodge' || tut.id === 'combo')) {
            const mx = (fromPt.x + toPt.x) / 2;
            const my = (fromPt.y + toPt.y) / 2;
            const vx = toPt.x - fromPt.x;
            const vy = toPt.y - fromPt.y;
            const segLen = Math.max(1, Math.hypot(vx, vy));
            // Perpendicular unit vector pointing upward on screen (negative y)
            let nx = -vy / segLen;
            let ny = vx / segLen;
            if (ny > 0) {
              nx = -nx;
              ny = -ny;
            }
            if (tut.id === 'dodge') {
              // Curve clearly above Glacius / nearby allies so it never crosses another hero
              ctrlPt = {
                x: Math.round(mx + nx * 62),
                y: Math.round(Math.max(96, my + ny * 62)),
              };
            } else {
              // Gentle upward arc between Kitsune's torso and Zephyra's torso, staying clear of Voltlynx
              ctrlPt = {
                x: Math.round(mx + nx * 28),
                y: Math.round(Math.max(96, my + ny * 28)),
              };
            }
          }

          // Quantize slightly (4px) so subtle camera sway doesn't constantly reset CSS hand animation!
          const q = (n: number) => Math.round(n / 4) * 4;
          const tutKey = `${tut.id}:${tut.skillIdx ?? 0}:${boxW}x${boxH}:${fromPt ? `${q(fromPt.x)},${q(fromPt.y)}` : 'n'}:${toPt ? `${q(toPt.x)},${q(toPt.y)}` : 'n'}`;
          if (tutKey !== lastTutorialKey) {
            lastTutorialKey = tutKey;
            tutorialLayer.classList.remove('hidden');
            tutorialLayer.dataset.tutorialStep = tut.id;
            if (fromPt) {
              tutorialLayer.dataset.fromX = String(fromPt.x);
              tutorialLayer.dataset.fromY = String(fromPt.y);
            }
            if (toPt) {
              tutorialLayer.dataset.toX = String(toPt.x);
              tutorialLayer.dataset.toY = String(toPt.y);
            }
            tutorialLayer.innerHTML = renderTutorialArenaSvg(tut, boxW, boxH, fromPt, toPt, dangerRadiusPx, ctrlPt);
          }

          if (gestureBusy !== lastTutorialGestureBusy) {
            lastTutorialGestureBusy = gestureBusy;
            tutorialLayer.classList.toggle('is-gesture-active', gestureBusy);
            tutorialSkillPointer?.classList.toggle('is-gesture-active', gestureBusy);
          }
        }
      }

      if (speedBtn) {
        const tutLock = this.engine.tutorialActive;
        if (tutLock && this.engine.speedMult !== 1) {
          this.engine.speedMult = 1;
        }
        const spd = tutLock ? 1 : this.engine.speedMult;
        if (speedBtn.disabled !== tutLock) {
          speedBtn.disabled = tutLock;
          speedBtn.title = tutLock ? 'Velocidade fixa em 1x durante o tutorial' : 'Velocidade de Combate';
        }
        const lbl = `${spd}x`;
        if (speedBtn.textContent !== lbl) speedBtn.textContent = lbl;
        speedBtn.classList.toggle('fast', spd > 1);
      }

      if (renderer3D) {
        renderer3D.render(this.engine, now);
      } else if (fallbackCtx) {
        fallbackCtx.save();
        fallbackCtx.scale(dpr, dpr);
        renderArena(fallbackCtx, this.engine, now);
        fallbackCtx.restore();
      }

      if (!this.engine.finished) {
        this.rafId = requestAnimationFrame(tick);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private bindBattleResultEvents(): void {
    const overlay = this.root.querySelector<HTMLElement>('#battle-result-modal');
    const card = this.root.querySelector<HTMLElement>('.result-celebrate');
    const countEls = Array.from(this.root.querySelectorAll<HTMLElement>('[data-count-target]'));

    const completeResultAnimNow = () => {
      this.stopResultAnim();
      this.resultAnimDone = true;
      for (const el of countEls) {
        el.textContent = el.dataset.countTarget ?? el.textContent;
      }
      card?.classList.add('is-anim-done');
      this.root.querySelector('.result-tap-hint')?.remove();
    };

    if (this.battleSummary?.victory && !prefersReducedMotion() && !this.resultAnimDone && countEls.length > 0) {
      const startMs = performance.now();
      const delayMs = 340;
      const countDurMs = 1050; // Total choreography <= 1.4s (well under 2s cap)
      const targets = countEls.map((el) => ({
        el,
        val: Math.max(0, Number(el.dataset.countTarget) || 0),
      }));

      const step = (now: number) => {
        if (!card || !card.isConnected) {
          this.stopResultAnim();
          return;
        }
        const elapsed = now - startMs;
        if (elapsed < delayMs) {
          this.resultAnimRaf = requestAnimationFrame(step);
          return;
        }
        const t = Math.min(1, (elapsed - delayMs) / countDurMs);
        const eased = 1 - Math.pow(1 - t, 3);
        for (const item of targets) {
          item.el.textContent = String(Math.round(item.val * eased));
        }
        if (t >= 1) {
          completeResultAnimNow();
        } else {
          this.resultAnimRaf = requestAnimationFrame(step);
        }
      };
      this.resultAnimRaf = requestAnimationFrame(step);

      // One tap anywhere on the modal completes all counters & animations immediately
      overlay?.addEventListener('pointerdown', (ev) => {
        if (this.resultAnimDone) return;
        const target = ev.target as HTMLElement | null;
        if (target?.closest('button, a')) {
          completeResultAnimNow();
          return;
        }
        completeResultAnimNow();
      });
    } else {
      completeResultAnimNow();
    }

    this.root.querySelector('#btn-res-save-cloud')?.addEventListener('click', () => {
      void this.ensureSignedInForSave().then(async (u) => {
        if (u && !this.saveConflict) {
          await this.syncToCloud();
          this.render();
        }
      });
    });

    this.root.querySelector('#btn-res-retry')?.addEventListener('click', () => {
      if (!this.battleSummary) return;
      const st = this.battleSummary.stage;
      this.stopBattleLoop();
      this.startBattle(st);
    });

    this.root.querySelector('#btn-res-next')?.addEventListener('click', (e) => {
      const nextId = Number((e.currentTarget as HTMLElement).dataset.next);
      const nextStage = STAGES.find((s) => s.id === nextId);
      if (!nextStage || !isStageUnlocked(this.save.clearedStages, nextStage.id)) return;
      this.stopBattleLoop();
      this.startBattle(nextStage);
    });

    this.root.querySelector('#btn-res-gift')?.addEventListener('click', () => {
      const gifts = this.battleSummary?.gifts ?? [];
      if (gifts.length === 0) return;
      this.stopBattleLoop();
      this.battleSummary = null;
      this.ritualCount = 1;
      this.ritualGift = true;
      this.openConfirmedRitual(
        gifts.map((id) => ({ creature: CREATURES[id], isNew: true, newStars: 0, wasMaxed: false, essence: 0, prevStars: 0, levelAtPull: 1 })),
        ++this.ritualMeshWaitToken,
        null
      );
    });

    this.root.querySelector('#btn-res-next-tower')?.addEventListener('click', (e) => {
      if (!isTowerUnlocked(this.save) || this.isAccountLoading()) return;
      const nextFloor = Math.min(MAX_TOWER_FLOOR, Number((e.currentTarget as HTMLElement).dataset.nextFloor));
      this.stopBattleLoop();
      if (nextFloor >= 1) this.startBattle(createTowerStage(nextFloor));
    });

    this.root.querySelector('#btn-res-tower')?.addEventListener('click', () => {
      if (!isTowerUnlocked(this.save)) return;
      this.stopBattleLoop();
      this.battleSummary = null;
      this.activeTab = 'battle';
      this.battleMode = 'tower';
      this.render();
    });

    this.root.querySelector('#btn-res-team')?.addEventListener('click', () => {
      this.stopBattleLoop();
      this.battleSummary = null;
      this.activeTab = 'team';
      this.render();
    });

    this.root.querySelector('#btn-res-lobby')?.addEventListener('click', () => {
      this.stopBattleLoop();
      this.battleSummary = null;
      this.render();
    });
  }

  private buildPullResults(s: SaveState, count: 1 | 10): PullResult[] {
    const preStars: Record<string, number> = {};
    const preLevels: Record<string, number> = {};
    const preRelics: Record<string, RelicId | undefined> = {};
    for (const [cid, entry] of Object.entries(s.owned)) {
      preStars[cid] = entry.stars;
      preLevels[cid] = entry.level;
    }
    for (const [cid, rid] of Object.entries(s.equippedRelics)) {
      preRelics[cid] = rid as RelicId | undefined;
    }
    const rawPulls = rollGacha(s, count);
    const runningStars: Record<string, number> = { ...preStars };
    return rawPulls.map((p) => {
      const lv = preLevels[p.creature.id] ?? s.owned[p.creature.id]?.level ?? 1;
      const relicId = preRelics[p.creature.id] ?? (s.equippedRelics[p.creature.id] as RelicId | undefined);
      if (p.isNew) {
        runningStars[p.creature.id] = 0;
        return { ...p, wasMaxed: false, prevStars: 0, levelAtPull: lv, relicIdAtPull: relicId };
      }
      const prev = runningStars[p.creature.id] ?? 0;
      const wasMaxed = p.essence > 0 || prev >= 5;
      runningStars[p.creature.id] = p.newStars;
      return { ...p, wasMaxed, prevStars: prev, levelAtPull: lv, relicIdAtPull: relicId };
    });
  }

  private openConfirmedRitual(pulls: PullResult[], token: number, expectedUid: string | null): void {
    if (
      token !== this.ritualMeshWaitToken ||
      this.saveConflict ||
      this.engine ||
      (expectedUid !== null && (this.user?.uid !== expectedUid || this.saveOwnerUid !== expectedUid))
    ) {
      return;
    }
    this.ritualPulls = pulls;
    this.ritualIndex = 0;
    this.ritualShowcaseSub = 'silhouette';
    const pullMeshIds = Array.from(new Set(pulls.map((p) => p.creature.id))) as MeshId[];
    if (areMeshesReady(pullMeshIds)) {
      this.ritualPhase = 'tear';
      this.render();
      return;
    }
    this.ritualPhase = 'waiting';
    this.render();
    void whenMeshesReady(pullMeshIds).then(() => {
      if (
        token !== this.ritualMeshWaitToken ||
        this.ritualPhase !== 'waiting' ||
        this.ritualConfirming ||
        !this.ritualPulls ||
        this.engine ||
        this.saveConflict ||
        (expectedUid !== null && (this.user?.uid !== expectedUid || this.saveOwnerUid !== expectedUid))
      ) {
        return;
      }
      this.ritualPhase = 'tear';
      this.render();
    });
  }

  private executeSummon(count: 1 | 10): void {
    if (this.isAccountLoading()) return;
    if (this.pendingBattleWait || this.saveConflict || this.engine) return;
    if (this.ritualConfirming || this.ritualPhase === 'waiting' || this.ritualPhase === 'tear' || this.ritualPhase === 'showcase') return;
    const cost = count === 1 ? 160 : 1600;
    if (this.save.crystals < cost || !isPortalOpen(this.save)) return;

    this.ritualCount = count;
    this.ritualGift = false;
    this.ritualIndex = 0;
    this.ritualShowcaseSub = 'silhouette';

    // Visitante segue síncrono, exatamente como antes.
    if (!this.user) {
      this.save.crystals -= cost;
      const pulls = this.buildPullResults(this.save, count);
      this.persistProgress();
      const token = ++this.ritualMeshWaitToken;
      this.openConfirmedRitual(pulls, token, null);
      return;
    }

    // Conta logada: confirma gasto + sorteio na transação do servidor antes de abrir o ritual.
    const user = this.user;
    const uid = user.uid;
    const targetSave = this.save;
    const token = ++this.ritualMeshWaitToken;
    this.clearRitualSlowTimer();
    this.ritualPulls = null;
    this.ritualConfirming = true;
    this.ritualWaitingDismissed = false;
    this.ritualPhase = 'waiting';
    this.authNotice = null;
    this.render();

    this.ritualSlowTimer = window.setTimeout(() => {
      this.ritualSlowTimer = 0;
      if (token !== this.ritualMeshWaitToken || !this.ritualConfirming || this.ritualPhase !== 'waiting') return;
      this.ritualSlowNotice = true;
      this.render(true);
    }, SLOW_CONFIRM_MS);

    let confirmedPulls: PullResult[] = [];
    const take = (s: SaveState): boolean => {
      if (s.crystals < cost) {
        confirmedPulls = [];
        return false;
      }
      s.crystals -= cost;
      confirmedPulls = this.buildPullResults(s, count);
      return true;
    };

    void claimReward(user, targetSave, take).then(
      (confirmed) => {
        // Resposta de um token velho NUNCA pode tocar em ritualPhase, ritualConfirming ou no ritual atual.
        if (token !== this.ritualMeshWaitToken) return;
        this.clearRitualSlowTimer();
        this.ritualConfirming = false;
        const wasDismissed = this.ritualWaitingDismissed;
        this.ritualWaitingDismissed = false;

        const sameAccount =
          this.user?.uid === uid &&
          this.saveOwnerUid === uid &&
          !this.saveConflict;
        if (!sameAccount) return;

        if (!confirmed) {
          if (this.ritualPhase === 'waiting') {
            this.ritualPhase = 'idle';
            this.ritualPulls = null;
          }
          this.authNotice = {
            message: 'Invocação não concluída: cristais insuficientes após atualizar a conta.',
            showExternalLink: false,
          };
          if (!this.engine) this.render(true);
          return;
        }
        this.syncStatus = 'saved';
        if (wasDismissed || this.engine || this.ritualPhase !== 'waiting') {
          this.authNotice = {
            message: formatArrivedCreaturesNotice(confirmedPulls),
            showExternalLink: false,
          };
          if (!this.engine && !this.isRitualAnimating()) this.render(true);
          return;
        }
        this.openConfirmedRitual(confirmedPulls, token, uid);
      },
      () => {
        if (token !== this.ritualMeshWaitToken) return;
        this.clearRitualSlowTimer();
        this.ritualConfirming = false;
        this.ritualWaitingDismissed = false;

        const sameAccount =
          this.user?.uid === uid &&
          this.saveOwnerUid === uid &&
          !this.saveConflict;
        if (!sameAccount) return;

        if (this.ritualPhase === 'waiting') {
          this.ritualPhase = 'idle';
          this.ritualPulls = null;
        }
        this.authNotice = {
          message: 'Conecte-se para invocar.',
          showExternalLink: false,
        };
        if (!this.engine) this.render(true);
      }
    );
  }

  private bindSummonEvents(): void {
    if (!this.hasBlockingModal()) {
      const canvas = this.root.querySelector<HTMLCanvasElement>('#portal-crystal-3d');
      const stage = this.root.querySelector<HTMLElement>('.portal-crystal-stage');
      if (canvas) {
        const p3d = createPortalCrystalShowcase3D(
          canvas,
          () => {
            stage?.classList.remove('has-3d');
          },
          () => {
            if (this.portalCanvas === canvas && stage?.isConnected) stage.classList.add('has-3d');
          }
        );
        if (p3d) {
          this.portalCanvas = canvas;
          this.portal3D = p3d;
          stage?.classList.add('has-3d');
        }
      }
    }

    this.root.querySelector('#btn-summon-1')?.addEventListener('click', () => this.executeSummon(1));
    this.root.querySelector('#btn-summon-10')?.addEventListener('click', () => this.executeSummon(10));
    this.root.querySelector('#btn-open-odds')?.addEventListener('click', () => {
      sound.playSelect();
      this.summonOddsOpen = true;
      this.render(true);
    });
  }

  private bindRitualModalEvents(): void {
    if (this.ritualPhase === 'waiting') {
      this.root.querySelector('#btn-ritual-wait-cancel')?.addEventListener('click', () => {
        sound.playSelect();
        this.cancelRitualWait(true);
      });
      this.root.querySelector('#btn-ritual-slow-back')?.addEventListener('click', () => {
        sound.playSelect();
        this.dismissSlowRitualWait();
      });
      return;
    }
    if ((this.ritualPhase === 'tear' || this.ritualPhase === 'showcase') && this.ritualPulls) {
      const pulls = this.ritualPulls;
      const lead = this.getLeadRitualPull();
      const overlay = this.root.querySelector<HTMLElement>('#summon-cinematic');
      const canvas = this.root.querySelector<HTMLCanvasElement>('#ritual-canvas');
      const bottomHost = this.root.querySelector<HTMLElement>('#summon-hud-bottom');
      const counterEl = this.root.querySelector<HTMLElement>('#summon-counter');
      const flashEl = this.root.querySelector<HTMLElement>('#summon-flash');
      const kickerEl = this.root.querySelector<HTMLElement>('#summon-tear-kicker');

      prepareVoices(pulls.map((p) => p.creature.id), ['chegada']);
      const skipToSummary = () => {
        hushVoice();
        this.stopRitualLoop();
        this.ritualPhase = 'summary';
        this.render();
      };

      this.root.querySelector('#btn-ritual-skip')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        sound.playSelect();
        skipToSummary();
      });

      let ritualInputLockedUntil = performance.now() + 260;
      let ritualContextGone = false;
      let lastShowcasePull: PullResult | null = null;
      const lockRitualInput = (ms = 260) => {
        ritualInputLockedUntil = performance.now() + ms;
      };
      const renderRitual2DFallback = (pull: PullResult) => {
        const fb = this.root.querySelector<HTMLElement>('#summon-2d-fallback');
        if (fb) {
          fb.innerHTML = renderFramedPortrait(pull.creature.id, 'summon-fb-frame');
        }
      };

      const updateShowcaseDom = (pull: PullResult, sub: ShowcaseSubPhase) => {
        const prevSub = this.ritualShowcaseSub;
        this.ritualShowcaseSub = sub;
        lastShowcasePull = pull;
        // Avoid re-locking when emerge transitions naturally into pose while #btn-ritual-next is already on screen
        if (!(prevSub === 'emerge' && sub === 'pose')) {
          lockRitualInput(260);
        }
        const elMeta = ELEMENT_META[pull.creature.element];
        const show3D = Boolean(this.ritual3D) && !ritualContextGone;
        if (overlay) {
          overlay.className = `summon-cinematic ${this.getClimateClass(pull.creature.id)} phase-showcase sub-${sub} r-${pull.creature.rarity}${show3D ? ' has-3d' : ''}`;
          overlay.style.setProperty('--el-color', elMeta.color);
        }
        if (counterEl) {
          counterEl.textContent =
            this.ritualCount === 10
              ? `${this.ritualIndex + 1}/${pulls.length}`
              : 'RESPOSTA AO CHAMADO';
        }
        // No chamado de 10 os repetidos passam depressa demais para uma fala inteira.
        const staysOnScreen = this.ritualCount !== 10 || pull.creature.rarity === 5 || pull.isNew;
        if (staysOnScreen && prevSub !== sub && (sub === 'emerge' || (sub === 'pose' && prevSub !== 'emerge'))) {
          void speak(pull.creature.id, 'chegada', true);
        }
        if (sub === 'emerge' && flashEl && !prefersReducedMotion()) {
          flashEl.classList.remove('is-active');
          void flashEl.offsetWidth;
          flashEl.classList.add('is-active');
        }
        if (bottomHost) {
          bottomHost.innerHTML = this.renderShowcaseBottomHtml(pull, sub);
          bottomHost.querySelector('#btn-ritual-next')?.addEventListener('click', (ev) => {
            ev.stopPropagation();
            advanceShowcase(true);
          });
        }
        if (!show3D) {
          renderRitual2DFallback(pull);
        }
      };

      const startCreatureAt = (idx: number) => {
        if (this.ritualAutoTimer) {
          window.clearTimeout(this.ritualAutoTimer);
          this.ritualAutoTimer = 0;
        }
        if (idx >= pulls.length) {
          skipToSummary();
          return;
        }
        hushVoice();
        this.ritualIndex = idx;
        this.ritualPhase = 'showcase';
        lockRitualInput(260);
        const pull = pulls[idx];
        const fastMode = this.ritualCount === 10;
        const isHighlight = pull.creature.rarity === 5 || pull.isNew;

        if (this.ritual3D) {
          this.ritual3D.showCreature(pull, fastMode, (sub) => {
            updateShowcaseDom(pull, sub);
            if (sub === 'pose' && fastMode && !isHighlight) {
              this.ritualAutoTimer = window.setTimeout(() => {
                if (this.ritualPhase === 'showcase' && this.ritualIndex === idx) {
                  startCreatureAt(idx + 1);
                }
              }, prefersReducedMotion() ? 1050 : 900);
            }
          });
        } else {
          // Lightweight non-WebGL fallback
          updateShowcaseDom(pull, 'silhouette');
          this.ritualAutoTimer = window.setTimeout(() => {
            if (this.ritualPhase !== 'showcase' || this.ritualIndex !== idx) return;
            updateShowcaseDom(pull, 'pose');
            if (fastMode && !isHighlight) {
              this.ritualAutoTimer = window.setTimeout(() => {
                if (this.ritualPhase === 'showcase' && this.ritualIndex === idx) {
                  startCreatureAt(idx + 1);
                }
              }, 850);
            }
          }, fastMode && !isHighlight ? 340 : 650);
        }
      };

      const advanceShowcase = (fromNextBtn = false) => {
        if (this.ritualPhase !== 'showcase') return;
        if (performance.now() < ritualInputLockedUntil) return;
        sound.playSelect();
        if (!fromNextBtn && this.ritualShowcaseSub !== 'pose' && this.ritual3D) {
          lockRitualInput(320);
          this.ritual3D.jumpToPose();
          return;
        }
        startCreatureAt(this.ritualIndex + 1);
      };

      this.root.querySelector('#summon-stage-tap')?.addEventListener('click', () => {
        if (this.ritualPhase === 'showcase') {
          advanceShowcase();
        }
      });

      if (canvas) {
        const controller = createSummonExperience3D(canvas, lead, {
          onTearProgress: (p) => {
            if (!kickerEl) return;
            if (p >= 0.8) {
              kickerEl.textContent =
                lead.creature.rarity === 5
                  ? '✦ RESSONÂNCIA LENDÁRIA 5★!'
                  : lead.creature.rarity === 4
                    ? '✦ BRILHO ÉPICO 4★!'
                    : `✦ ${ELEMENT_META[lead.creature.element].label.toUpperCase()} RESPONDE!`;
            } else if (p > 0.2) {
              kickerEl.textContent = 'Continue rasgando a fenda…';
            }
          },
          onTearComplete: () => {
            if (this.ritualPhase === 'tear') {
              startCreatureAt(0);
            }
          },
          onContextGone: () => {
            ritualContextGone = true;
            overlay?.classList.remove('has-3d');
            renderRitual2DFallback(lastShowcasePull ?? pulls[this.ritualIndex] ?? lead);
          },
          onContextBack: () => {
            ritualContextGone = false;
            if (this.ritualCanvas === canvas && overlay?.isConnected) {
              overlay.classList.add('has-3d');
            }
          },
        });
        if (controller) {
          this.ritualCanvas = canvas;
          this.ritual3D = controller;
          overlay?.classList.add('has-3d');
        }
      }

      this.root.querySelector('#btn-ritual-tear')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (this.ritualPhase !== 'tear') return;
        if (this.ritual3D) {
          this.ritual3D.triggerTear();
        } else {
          sound.playRiftTear(lead.creature.rarity);
          startCreatureAt(0);
        }
      });

      if (this.ritualPhase === 'showcase') {
        startCreatureAt(this.ritualIndex);
      }
      return;
    }

    this.root.querySelector('#btn-ritual-save-cloud')?.addEventListener('click', () => {
      void this.ensureSignedInForSave().then(async (u) => {
        if (u && !this.saveConflict) {
          await this.syncToCloud();
          this.render();
        }
      });
    });

    this.root.querySelector('#btn-ritual-again')?.addEventListener('click', () => {
      if (this.ritualConfirming || this.ritualPhase !== 'summary') return;
      this.executeSummon(this.ritualCount);
    });

    this.root.querySelector('#btn-ritual-forward')?.addEventListener('click', () => {
      const next = STAGES.find((s) => s.id === this.getNextCampaignStageId());
      this.ritualPhase = 'idle';
      this.ritualPulls = null;
      this.activeTab = 'battle';
      if (next && isStageUnlocked(this.save.clearedStages, next.id)) this.startBattle(next);
      else this.render();
    });

    this.root.querySelector('#btn-ritual-close')?.addEventListener('click', () => {
      this.ritualPhase = 'idle';
      this.ritualPulls = null;
      this.render();
    });

    this.root.querySelector('#btn-ritual-team')?.addEventListener('click', () => {
      const pulls = this.ritualPulls ?? [];
      const bestNew =
        pulls.find((p) => p.isNew && p.creature.rarity === 5) ??
        pulls.find((p) => p.isNew && p.creature.rarity === 4) ??
        pulls.find((p) => p.isNew) ??
        this.getLeadRitualPull();
      if (bestNew && this.save.owned[bestNew.creature.id]) {
        this.inspectedId = bestNew.creature.id;
      }
      this.ritualPhase = 'idle';
      this.ritualPulls = null;
      this.activeTab = 'team';
      this.render();
      this.root.querySelector<HTMLElement>('.inspector-card')?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'instant' : 'smooth',
        block: 'center',
      });
    });
  }

  private canMountTeamSpotlight(): boolean {
    return (
      !this.engine &&
      this.activeTab === 'team' &&
      !this.hasBlockingModal(true) &&
      this.kitsuneLive3DEnabled &&
      !this.kitsuneWebGLUnavailable &&
      this.teamSpotlightInView &&
      !document.hidden
    );
  }

  private triggerTeamTechniquePreview(scrollToStage = false): void {
    const stageBtn = this.root.querySelector<HTMLButtonElement>('#btn-kitsune-technique');
    const cardBtn = this.root.querySelector<HTMLButtonElement>('#btn-inspector-technique');
    if (this.teamTechniqueTimer || this.teamTechniqueScrollTimer) return;
    const cid = this.inspectedId;

    const runPlay = (): void => {
      if (this.inspectedId !== cid || this.activeTab !== 'team' || this.engine) return;
      if (!this.teamSpotlight3D) {
        this.teamSpotlightInView = true;
        this.syncTeamSpotlight();
      }
      if (!this.teamSpotlight3D || !this.teamSpotlight3D.playTechnique()) {
        const alive = Boolean(this.teamSpotlight3D);
        if (stageBtn && stageBtn.isConnected) stageBtn.disabled = !alive;
        if (cardBtn && cardBtn.isConnected) {
          cardBtn.disabled = !this.kitsuneLive3DEnabled || this.kitsuneWebGLUnavailable;
        }
        return;
      }
      const def = CREATURES[cid];
      const hintEl = this.root.querySelector<HTMLElement>('#kitsune-stage-hint');
      sound.playSelect();
      if (stageBtn) stageBtn.disabled = true;
      if (cardBtn) cardBtn.disabled = true;
      if (hintEl) {
        hintEl.classList.add('is-tech-active');
        hintEl.textContent = `✦ ${def.skillName}`;
      }
      const lockMs = def.role === 'guardiao' ? 1500 : 900;
      this.teamTechniqueTimer = window.setTimeout(() => {
        this.teamTechniqueTimer = 0;
        if (this.inspectedId !== cid) return;
        const alive = Boolean(this.teamSpotlight3D);
        if (stageBtn && stageBtn.isConnected) stageBtn.disabled = !alive;
        if (cardBtn && cardBtn.isConnected) {
          cardBtn.disabled = !this.kitsuneLive3DEnabled || this.kitsuneWebGLUnavailable;
        }
        if (hintEl && hintEl.isConnected) {
          hintEl.classList.remove('is-tech-active');
          hintEl.innerHTML = `${SVG_SPIN}<span>Arraste para girar</span>`;
        }
      }, lockMs);
    };

    if (scrollToStage) {
      const frame = this.root.querySelector<HTMLElement>('#kitsune-stage-frame');
      const body = this.root.querySelector<HTMLElement>('#screen-body');
      if (frame) {
        const fRect = frame.getBoundingClientRect();
        const bRect = body?.getBoundingClientRect();
        const topBound = bRect ? bRect.top + 4 : 4;
        const bottomBound = bRect ? bRect.bottom - 4 : window.innerHeight - 4;
        const outOfView = fRect.top < topBound || fRect.bottom > bottomBound;
        if (outOfView) {
          const reduced = prefersReducedMotion();
          frame.scrollIntoView({
            behavior: reduced ? 'auto' : 'smooth',
            block: 'center',
          });
          this.teamSpotlightInView = true;
          this.syncTeamSpotlight();
          if (!reduced) {
            if (stageBtn) stageBtn.disabled = true;
            if (cardBtn) cardBtn.disabled = true;
            this.teamTechniqueScrollTimer = window.setTimeout(() => {
              this.teamTechniqueScrollTimer = 0;
              runPlay();
            }, 280);
            return;
          }
        }
      }
    }

    runPlay();
  }

  private syncTeamSpotlight(allowAfterWait = false): void {
    const frame = this.root.querySelector<HTMLElement>('#kitsune-stage-frame');
    const host = this.root.querySelector<HTMLElement>('#kitsune-stage-host');
    const techBtn = this.root.querySelector<HTMLButtonElement>('#btn-kitsune-technique');
    const cardTechBtn = this.root.querySelector<HTMLButtonElement>('#btn-inspector-technique');
    const toggleBtn = this.root.querySelector<HTMLButtonElement>('#btn-toggle-kitsune-3d');
    const hintEl = this.root.querySelector<HTMLElement>('#kitsune-stage-hint');

    if (!frame || !host) {
      this.disposeTeamSpotlightViewer();
      return;
    }

    if (!this.canMountTeamSpotlight()) {
      this.teamMeshWaitToken += 1;
      this.disposeTeamSpotlightViewer();
      frame.classList.remove('is-live', 'is-mesh-loading');
      host.querySelector('.mesh-wait-inline')?.remove();
      if (techBtn) techBtn.disabled = true;
      if (cardTechBtn) {
        cardTechBtn.disabled = !this.kitsuneLive3DEnabled || this.kitsuneWebGLUnavailable;
      }
      if (toggleBtn && this.kitsuneWebGLUnavailable) {
        toggleBtn.disabled = true;
        toggleBtn.textContent = '3D indisponível';
      }
      if (hintEl) {
        hintEl.classList.remove('is-tech-active');
        hintEl.textContent = this.kitsuneWebGLUnavailable
          ? 'Prévia 3D indisponível neste dispositivo'
          : !this.kitsuneLive3DEnabled
            ? '3D pausado · toque em Ativar 3D'
            : 'Prévia em espera';
      }
      return;
    }

    if (this.teamSpotlight3D) {
      frame.classList.add('is-live');
      frame.classList.remove('is-mesh-loading');
      if (!this.teamTechniqueTimer && !this.teamTechniqueScrollTimer) {
        if (techBtn) techBtn.disabled = false;
        if (cardTechBtn) cardTechBtn.disabled = false;
      }
      if (hintEl && !this.teamTechniqueTimer) {
        hintEl.classList.remove('is-tech-active');
        hintEl.innerHTML = `${SVG_SPIN}<span>Arraste para girar</span>`;
      }
      return;
    }

    const targetId = this.inspectedId;
    if (!allowAfterWait && !areMeshesReady([targetId])) {
      const token = ++this.teamMeshWaitToken;
      frame.classList.remove('is-live');
      frame.classList.add('is-mesh-loading');
      host.innerHTML = renderInlineMeshWaitHtml('Preparando modelo 3D…');
      if (techBtn) techBtn.disabled = true;
      if (cardTechBtn) cardTechBtn.disabled = true;
      if (hintEl) {
        hintEl.classList.remove('is-tech-active');
        hintEl.textContent = 'Preparando modelo 3D…';
      }
      void whenMeshesReady([targetId]).then(() => {
        if (
          token !== this.teamMeshWaitToken ||
          this.inspectedId !== targetId ||
          !frame.isConnected ||
          !this.canMountTeamSpotlight()
        ) {
          return;
        }
        this.syncTeamSpotlight(true);
      });
      return;
    }

    frame.classList.remove('is-mesh-loading');
    const canvas = document.createElement('canvas');
    canvas.className = 'kitsune-spotlight-canvas';
    canvas.setAttribute('aria-label', `Visualizador 3D interativo de ${CREATURES[targetId].name}`);
    host.replaceChildren(canvas);

    const viewer = createTransparentSpotlight3D(canvas, targetId, () => {
      // Se o contexto nunca voltar neste menu, volta ao retrato sem travar "3D indisponível" para sempre
      if (this.teamSpotlightCanvas !== canvas) return;
      this.disposeTeamSpotlightViewer();
      frame.classList.remove('is-live');
      if (techBtn) techBtn.disabled = true;
      if (cardTechBtn) cardTechBtn.disabled = true;
      if (hintEl) {
        hintEl.classList.remove('is-tech-active');
        hintEl.textContent = '3D em repouso · usando retrato';
      }
    });
    if (!viewer) {
      canvas.remove();
      this.kitsuneWebGLUnavailable = true;
      frame.classList.remove('is-live');
      if (techBtn) techBtn.disabled = true;
      if (cardTechBtn) cardTechBtn.disabled = true;
      if (toggleBtn) {
        toggleBtn.disabled = true;
        toggleBtn.textContent = '3D indisponível';
      }
      if (hintEl) hintEl.textContent = 'Prévia 3D indisponível neste dispositivo';
      return;
    }

    this.teamSpotlightCanvas = canvas;
    this.teamSpotlight3D = viewer;
    frame.classList.add('is-live');
    if (techBtn) techBtn.disabled = false;
    if (cardTechBtn) cardTechBtn.disabled = false;
    if (hintEl) {
      hintEl.classList.remove('is-tech-active');
      hintEl.innerHTML = `${SVG_SPIN}<span>Arraste para girar</span>`;
    }
  }

  private bindKitsuneSpotlightEvents(): void {
    const frame = this.root.querySelector<HTMLElement>('#kitsune-stage-frame');
    if (!frame) return;

    this.root.querySelector('#btn-toggle-kitsune-3d')?.addEventListener('click', () => {
      if (this.kitsuneWebGLUnavailable) return;
      this.kitsuneLive3DEnabled = !this.kitsuneLive3DEnabled;
      sound.playSelect();
      this.render(true);
    });

    this.root.querySelector('#btn-kitsune-activate')?.addEventListener('click', () => {
      if (this.kitsuneWebGLUnavailable) return;
      this.kitsuneLive3DEnabled = true;
      sound.playSelect();
      this.render(true);
    });

    this.root.querySelector('#btn-kitsune-technique')?.addEventListener('click', () => {
      this.triggerTeamTechniquePreview(false);
    });

    this.root.querySelector('#btn-inspector-technique')?.addEventListener('click', () => {
      this.triggerTeamTechniquePreview(true);
    });

    if (this.hasBlockingModal(true) || this.engine) {
      return;
    }

    const screenBody = this.root.querySelector<HTMLElement>('#screen-body');
    this.teamSpotlightVisibilityHandler = () => {
      this.syncTeamSpotlight();
    };
    document.addEventListener('visibilitychange', this.teamSpotlightVisibilityHandler);

    if (typeof IntersectionObserver !== 'undefined') {
      this.teamSpotlightObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          this.teamSpotlightInView = entry.isIntersecting;
          this.syncTeamSpotlight();
        },
        {
          root: this.heroTab ? null : screenBody ?? null,
          threshold: 0.08,
        }
      );
      this.teamSpotlightObserver.observe(frame);
    } else {
      this.teamSpotlightInView = true;
      this.syncTeamSpotlight();
    }
  }

  private bindTeamEvents(): void {
    this.bindKitsuneSpotlightEvents();

    this.bindBag();
    this.bindTeamEditor();

    this.root.querySelector('#btn-open-elo-album')?.addEventListener('click', () => {
      this.sheetOrigin = '#btn-open-elo-album';
      sound.playSelect();
      this.eloAlbumOpen = true;
      this.render(true);
    });

    this.root.querySelector('#btn-open-milestones')?.addEventListener('click', () => {
      sound.playSelect();
      this.milestonesOpen = true;
      this.render(true);
    });

    this.root.querySelectorAll<HTMLElement>('[data-roster-element]').forEach((btn) => {
      btn.addEventListener('click', () => {
        // Só esconde e mostra: redesenhar a página reiniciaria o 3D do herói
        this.rosterElement = btn.dataset.rosterElement as ElementType | '';
        this.root.querySelectorAll('[data-roster-element]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        this.root.querySelectorAll<HTMLElement>('.roster-item').forEach((item) => {
          item.hidden = Boolean(this.rosterElement) && item.dataset.element !== this.rosterElement;
        });
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-inspect]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.inspect as CreatureVisualId;
        if (!id || !this.save.owned[id]) return;
        this.sheetOrigin = `.${el.classList.contains('roster-item') ? 'roster-item' : 'slot-card'}[data-inspect="${id}"]`;
        this.inspectedId = id;
        this.heroTab = 'Resumo';
        sound.playSelect();
        this.render(true);
      });
    });

    this.root.querySelector('#btn-levelup-creature')?.addEventListener('click', () => {
      if (this.isAccountLoading()) return;
      const owned = this.save.owned[this.inspectedId];
      if (!owned || owned.level >= 30) return;
      const cost = getLevelUpCost(owned.level);
      if (this.save.essence < cost) return;

      this.save.essence -= cost;
      owned.level += 1;
      this.flashInspector = true;
      sound.playLinkNode(3);
      this.persistProgress();
      this.render(true);
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-equip-relic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.isAccountLoading()) return;
        const relicId = btn.dataset.equipRelic as RelicId;
        if (!relicId || !this.save.owned[this.inspectedId]) return;
        if ((this.save.relics[relicId] ?? 0) <= 0) return;

        if (this.save.equippedRelics[this.inspectedId] === relicId) {
          delete this.save.equippedRelics[this.inspectedId];
        } else {
          this.save.equippedRelics[this.inspectedId] = relicId;
        }
        this.flashInspector = true;
        sound.playLinkNode(2);
        this.persistProgress();
        this.render(true);
      });
    });

    this.root.querySelector('#btn-make-leader')?.addEventListener('click', () => {
      if (this.isAccountLoading()) return;
      const idx = ownedSquad(this.save).indexOf(this.inspectedId);
      if (idx <= 0) return;
      const prevLeader = ownedSquad(this.save)[0];
      this.save.squad[0] = this.inspectedId;
      this.save.squad[idx] = prevLeader;
      this.flashInspector = true;
      sound.playLinkNode(2);
      this.persistProgress();
      this.render(true);
    });

    this.root.querySelector('#btn-equip-creature')?.addEventListener('click', () => {
      if (this.isAccountLoading()) return;
      const def = CREATURES[this.inspectedId];
      if (!this.save.owned[def.id]) return;

      if (def.role === 'guardiao') {
        this.save.guardian = def.id;
      } else {
        this.openTeamEditor(def.id);
        return;
      }
      this.flashInspector = true;
      sound.playLinkNode(2);
      this.persistProgress();
      this.render(true);
    });
  }
}
