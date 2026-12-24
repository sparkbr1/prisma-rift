import type { User } from 'firebase/auth';
import type { Unsubscribe } from 'firebase/firestore';
import {
  createDefaultSave,
  getStandaloneAuthUrl,
  isEmbeddedPreview,
  observeAuth,
  persistPlayerSaveToCloud,
  signInWithGoogle,
  signOutPlayer,
  subscribePlayerSave,
} from '../firebase';
import { sound } from '../game/audio';
import {
  CREATURES,
  CREATURE_LIST,
  ELEMENT_META,
  RELICS,
  RELIC_LIST,
  ROLE_META,
  STAGES,
  createTowerStage,
  getCreatureStats,
  getLevelUpCost,
  resolveCombo,
  rollGacha,
} from '../game/data';
import { ARENA_H, ARENA_W, BattleEngine, type BattleEndSummary } from '../game/engine';
import { create3DGachaRitual, create3DTurntableViewer, getCreaturePortrait3D } from '../game/models3d';
import { renderArena } from '../game/renderer';
import { Arena3DRenderer } from '../game/renderer3d';
import type { BlessingDef, CreatureDef, CreatureVisualId, RelicId, SaveState, StageDef } from '../game/types';

type TabId = 'battle' | 'summon' | 'team';
type BattleMode = 'campaign' | 'tower';

interface PullResult {
  creature: CreatureDef;
  isNew: boolean;
  newStars: number;
}

export class PrismaRiftApp {
  private root: HTMLElement;
  private save: SaveState;
  private user: User | null = null;
  private authReady = false;
  private syncStatus: 'idle' | 'saving' | 'saved' | 'error' = 'idle';
  private authNotice: { message: string; showExternalLink: boolean } | null = null;
  private saveUnsub: Unsubscribe | null = null;

  private activeTab: TabId = 'battle';
  private battleMode: BattleMode = 'campaign';
  private engine: BattleEngine | null = null;
  private arena3D: Arena3DRenderer | null = null;
  private resizeHandler: (() => void) | null = null;
  private keyHandler: ((e: KeyboardEvent) => void) | null = null;
  private rafId = 0;
  private lastFrameMs = 0;
  private battleSummary: BattleEndSummary | null = null;

  private inspectedId: CreatureVisualId = 'kitsune_sol';
  private viewerCreatureId: CreatureVisualId | null = null;
  private viewer3D: { dispose: () => void; triggerPose: () => void } | null = null;
  private viewerCanvas: HTMLCanvasElement | null = null;
  private teamSpotlight3D: { dispose: () => void; triggerPose: () => void } | null = null;
  private teamSpotlightCanvas: HTMLCanvasElement | null = null;
  private teamSpotlightContextLostHandler: ((e: Event) => void) | null = null;
  private teamSpotlightObserver: IntersectionObserver | null = null;
  private teamSpotlightVisibilityHandler: (() => void) | null = null;
  private teamSpotlightInView = false;
  private kitsuneLive3DEnabled = true;
  private kitsuneWebGLUnavailable = false;
  private lobbyQuoteStep = 0;
  private flashInspector = false;

  // Interactive Gacha Ritual state (3D Three.js + 2D fallback)
  private ritualPulls: PullResult[] | null = null;
  private ritualCount: 1 | 10 = 1;
  private ritualPhase: 'idle' | 'tear' | 'reveal' = 'idle';
  private ritualRaf = 0;
  private ritual3D: { dispose: () => void } | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    this.save = createDefaultSave();
    sound.muted = this.save.muted;
    window.addEventListener('pagehide', () => {
      this.stopTeamSpotlight();
      this.stopViewer();
      this.stopRitualLoop();
      this.stopBattleLoop();
    });
    this.render();

    observeAuth((user) => {
      this.saveUnsub?.();
      this.saveUnsub = null;
      this.user = user;
      this.authReady = true;

      if (!user) {
        this.save = createDefaultSave();
        this.syncStatus = 'idle';
        sound.muted = this.save.muted;
        this.render();
        return;
      }

      this.authNotice = null;
      this.saveUnsub = subscribePlayerSave(
        user.uid,
        (cloudSave) => {
          if (cloudSave) {
            this.save = cloudSave;
            sound.muted = this.save.muted;
            this.syncStatus = 'saved';
          } else {
            // First sign-in: persist current starter/session state to cloud
            void this.syncToCloud();
          }
          if (!this.engine) this.render();
        },
        (errMsg) => {
          this.syncStatus = 'error';
          this.authNotice = { message: errMsg, showExternalLink: false };
          if (!this.engine) this.render();
        }
      );
      if (!this.engine) this.render();
    });
  }

  private async ensureSignedInForSave(): Promise<User | null> {
    if (this.user) return this.user;
    const res = await signInWithGoogle();
    if (res.user) {
      this.user = res.user;
      this.authNotice = null;
      return res.user;
    }
    if (res.errorMessage) {
      this.authNotice = {
        message: res.errorMessage,
        showExternalLink: Boolean(res.needsExternalBrowser || isEmbeddedPreview()),
      };
      this.render();
    }
    return null;
  }

  private async syncToCloud(): Promise<void> {
    if (!this.user) return;
    this.syncStatus = 'saving';
    try {
      await persistPlayerSaveToCloud(this.user, this.save);
      this.syncStatus = 'saved';
      if (!this.engine) this.render();
    } catch {
      this.syncStatus = 'error';
      this.authNotice = {
        message: 'Não foi possível salvar seu progresso na nuvem. Verifique sua conexão e tente novamente.',
        showExternalLink: false,
      };
      if (!this.engine) this.render();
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
    this.engine = null;
  }

  private stopRitualLoop(): void {
    if (this.ritualRaf) {
      cancelAnimationFrame(this.ritualRaf);
      this.ritualRaf = 0;
    }
    if (this.ritual3D) {
      this.ritual3D.dispose();
      this.ritual3D = null;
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

  private disposeTeamSpotlightViewer(): void {
    if (this.teamSpotlightCanvas && this.teamSpotlightContextLostHandler) {
      this.teamSpotlightCanvas.removeEventListener('webglcontextlost', this.teamSpotlightContextLostHandler);
      this.teamSpotlightContextLostHandler = null;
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

  private render(preserveScroll = false): void {
    const prevScroll = preserveScroll ? this.root.querySelector<HTMLElement>('#screen-body')?.scrollTop ?? 0 : 0;
    this.stopRitualLoop();
    this.stopViewer();
    this.stopTeamSpotlight();
    const inArena = Boolean(this.engine);

    const authBannerHtml =
      this.authNotice && !inArena
        ? `
        <div class="auth-alert" role="alert">
          <div style="flex:1;">
            <div>${this.authNotice.message}</div>
            ${
              this.authNotice.showExternalLink
                ? `<a class="cel-btn primary" style="margin-top:6px; padding:6px 10px; font-size:11px; text-decoration:none;" href="${getStandaloneAuthUrl()}" target="_blank" rel="noopener noreferrer">Abrir no Navegador para Entrar</a>`
                : ''
            }
          </div>
          <button id="btn-dismiss-alert" class="alert-close" title="Fechar aviso">✕</button>
        </div>
      `
        : '';

    const accountStripHtml = inArena
      ? ''
      : this.user
        ? `
          <div class="account-strip">
            <div class="account-who">
              <span class="account-dot"></span>
              <span>${(this.user.displayName || 'Invocador').split(' ')[0]}</span>
              <span class="sync-tag">${this.syncStatus === 'saving' ? 'Salvando...' : '☁️ Salvo'}</span>
            </div>
            <button id="btn-signout" class="mini-link-btn">Sair</button>
          </div>
        `
        : `
          <div class="account-strip guest">
            <span>Salve sua coleção e jogue no celular</span>
            <button id="btn-signin" class="cel-btn sky" style="padding:5px 10px; font-size:11px;" ${!this.authReady ? 'disabled' : ''}>
              Entrar com Google
            </button>
          </div>
        `;

    this.root.innerHTML = `
      <div class="phone-shell">
        <header class="top-bar">
          <div class="brand-mark">
            <div class="brand-crest">✦</div>
            <div>
              <h1 class="brand-title">PRISMA RIFT</h1>
              <div class="brand-sub">Arena 3D</div>
            </div>
          </div>
          <div class="top-actions">
            <div class="crystal-pill compact" title="Cristais de Prisma">💎 <span id="crystal-count">${this.save.crystals}</span></div>
            <div class="essence-pill" title="Essência de Evolução">✨ <span id="essence-count">${this.save.essence}</span></div>
            <button id="btn-mute" class="icon-btn" title="Som">${this.save.muted ? '🔇' : '🔊'}</button>
          </div>
        </header>

        ${accountStripHtml}
        ${authBannerHtml}

        <section id="screen-body" class="screen-body ${inArena ? 'arena-mode' : ''}">
          ${inArena ? this.renderArenaShell() : this.renderActiveTab()}
        </section>

        ${
          inArena
            ? ''
            : `
          <nav class="bottom-nav">
            <button class="nav-btn ${this.activeTab === 'battle' ? 'active' : ''}" data-tab="battle">
              <span class="nav-ico">⚔️</span><span>Batalha</span>
            </button>
            <button class="nav-btn ${this.activeTab === 'summon' ? 'active' : ''}" data-tab="summon">
              <span class="nav-ico">🌀</span><span>Portal</span>
            </button>
            <button class="nav-btn ${this.activeTab === 'team' ? 'active' : ''}" data-tab="team">
              <span class="nav-ico">✨</span><span>Equipe</span>
            </button>
          </nav>
        `
        }

        ${this.battleSummary ? this.renderBattleResultModal(this.battleSummary) : ''}
        ${this.ritualPhase !== 'idle' && this.ritualPulls ? this.renderRitualModal() : ''}
        ${this.viewerCreatureId ? this.renderCreatureViewerModal(this.viewerCreatureId) : ''}
      </div>
    `;

    this.flashInspector = false;
    if (preserveScroll) {
      const bodyEl = this.root.querySelector<HTMLElement>('#screen-body');
      if (bodyEl) bodyEl.scrollTop = prevScroll;
    }

    this.bindGlobalEvents();
    if (inArena) {
      this.bindArenaCanvas();
    } else if (this.activeTab === 'battle') {
      this.bindBattleLobbyEvents();
    } else if (this.activeTab === 'summon') {
      this.bindSummonEvents();
    } else if (this.activeTab === 'team') {
      this.bindTeamEvents();
    }

    if (this.battleSummary) this.bindBattleResultEvents();
    if (this.ritualPhase !== 'idle' && this.ritualPulls) this.bindRitualModalEvents();
    if (this.viewerCreatureId) this.bindCreatureViewerEvents();
  }

  private renderActiveTab(): string {
    if (this.activeTab === 'battle') return this.renderBattleLobby();
    if (this.activeTab === 'summon') return this.renderSummonTab();
    return this.renderTeamTab();
  }

  // ---------------- BATTLE LOBBY ----------------
  private renderBattleLobby(): string {
    const ownedCount = Object.keys(this.save.owned).length;
    const modeSwitcher = `
      <div class="mode-toggle" role="tablist">
        <button class="mode-tab ${this.battleMode === 'campaign' ? 'active' : ''}" data-mode="campaign">🗺️ Campanha</button>
        <button class="mode-tab ${this.battleMode === 'tower' ? 'active' : ''}" data-mode="tower">🗼 Torre do Eco</button>
      </div>
    `;

    if (this.battleMode === 'tower') {
      const nextFloor = this.save.towerBestFloor + 1;
      const preview = createTowerStage(nextFloor);
      const scaleText = `${Math.round((preview.statScale ?? 1) * 100)}%`;
      return `
        ${modeSwitcher}

        <div class="tower-card">
          <div class="tower-best-row">
            <span class="banner-tag" style="margin:0;">🗼 MODO INFINITO</span>
            <span class="tag-badge cleared">Recorde: Andar ${this.save.towerBestFloor}</span>
          </div>
          <h3>Torre do Eco · Andar ${nextFloor}</h3>
          <p style="margin:0 0 10px; font-size:12px; font-weight:700; color:var(--ink-soft); line-height:1.4;">
            Enfrente Chefes 3D rotativos com poder crescente! Cada vitória garante <strong>Cristais, Essência e 1 Relíquia</strong> para evoluir sua equipe.
          </p>

          <div class="stage-meta" style="margin-bottom:12px;">
            <span class="tag-badge">👑 Chefe: ${preview.bossName}</span>
            <span class="tag-badge">⚔️ Força ${scaleText}</span>
            <span class="tag-badge reward">💎 +${preview.rewardFirst}</span>
            <span class="tag-badge">✨ +${preview.essenceReward}</span>
            <span class="tag-badge cleared">🔮 1 Relíquia</span>
          </div>

          <button id="btn-play-tower" class="cel-btn primary" style="width:100%; font-size:14px;">
            ⚔️ DESAFIAR ANDAR ${nextFloor}
          </button>
          ${
            this.save.towerBestFloor >= 1
              ? `<button id="btn-replay-tower-1" class="cel-btn" style="width:100%; margin-top:8px; font-size:12px;">↻ Farmar Andar 1 (Relíquias & Essência)</button>`
              : ''
          }
        </div>

        <div class="cel-card">
          <div class="section-title"><span>Chefes 3D em Rotação</span><span>4 Ondas/Andar</span></div>
          <div style="font-size:12px; font-weight:700; color:var(--ink-soft); line-height:1.5;">
            • <strong>⚡ Soberano da Tempestade:</strong> Raios em cruz e ataques duplos!<br/>
            • <strong>❄️ Arconte de Cristal:</strong> Invoca Cristais Curativos — destrua-os primeiro!<br/>
            • <strong>🔥 Drakon Solar & Serpente Glacial:</strong> Escudos de Quebra e Fúria aos 50% HP!
          </div>
        </div>
      `;
    }

    // Living Anime Lobby Leader Greeting Card!
    const leaderId = this.save.squad[0] ?? 'kitsune_sol';
    const leader = CREATURES[leaderId];
    const leaderQuotes = [leader.lobbyQuote, leader.battleShout, leader.summonQuote];
    const currentQuote = leaderQuotes[this.lobbyQuoteStep % leaderQuotes.length];

    const stagesHtml = STAGES.map((st) => {
      const cleared = this.save.clearedStages.includes(st.id);
      const stars = '★'.repeat(st.difficulty);
      return `
        <article class="stage-card">
          <div class="stage-info">
            <h3>${st.name}</h3>
            <div class="stage-sub">${st.subtitle} · Chefe: ${st.bossName}</div>
            <div class="stage-meta">
              <span class="tag-badge">Dif. ${stars}</span>
              <span class="tag-badge reward">💎 +${cleared ? st.rewardRepeat : st.rewardFirst}</span>
              <span class="tag-badge">✨ +${st.essenceReward}</span>
              <span class="tag-badge cleared">🔮 Relíquia</span>
            </div>
          </div>
          <button class="cel-btn primary" data-play-stage="${st.id}">JOGAR</button>
        </article>
      `;
    }).join('');

    return `
      ${modeSwitcher}

      <div class="leader-hero">
        <div class="leader-top">
          <img class="leader-avatar" data-open-viewer="${leader.id}" src="${getCreaturePortrait3D(leader.id)}" alt="${leader.name}" title="Ver ${leader.name} em 3D 360°" />
          <div id="btn-cycle-quote" class="leader-bubble" title="Toque para ouvir outra fala!">
            <div class="leader-bubble-head">
              <span>${ELEMENT_META[leader.element].icon} ${leader.name} · Líder</span>
              <span style="font-size:10px; color:var(--muted);">🔍 3D · 💬</span>
            </div>
            <div class="leader-bubble-quote">“${currentQuote}”</div>
          </div>
        </div>
        <div class="gesture-strip">
          <div class="gesture-chip">👆 Arrastar<br/>Desviar & Orbes</div>
          <div class="gesture-chip">⚡ Teclas 1–4<br/>Técnica Única</div>
          <div class="gesture-chip">✦ Elo [E]<br/>Magia 3D!</div>
        </div>
      </div>

      <div class="section-title">
        <span>Fendas de Campanha</span>
        <span>${ownedCount}/${CREATURE_LIST.length} Criaturas · ${this.save.discoveredCombos.length} Elos</span>
      </div>

      ${stagesHtml}
    `;
  }

  private renderArenaShell(): string {
    if (!this.engine) return '';
    const combatUnits = this.engine.units.filter((u) => !u.isGuardian);
    const skillButtons = combatUnits
      .map(
        (u, idx) => `
          <button class="skill-btn" data-skill-idx="${idx}" title="${u.def.name}: ${u.def.skillName} (Tecla ${idx + 1})">
            <span class="skill-key">${idx + 1}</span>
            <img src="${getCreaturePortrait3D(u.def.id)}" alt="${u.def.name}" />
            <span class="skill-status" data-skill-status="${idx}">Pronto!</span>
            <div class="skill-prisma-track"><div class="skill-prisma-fill" data-skill-prisma="${idx}" style="width:${Math.round(u.prisma)}%"></div></div>
          </button>
        `
      )
      .join('');

    return `
      <div class="arena-wrap">
        <div class="arena-toolbar">
          <button id="btn-exit-battle" class="cel-btn" style="padding: 4px 9px; font-size: 11px;">← Sair</button>
          <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:175px;">${this.engine.stage.name}</span>
          <div style="display:flex; align-items:center; gap:5px;">
            <button id="btn-speed-toggle" class="speed-pill ${this.engine.speedMult > 1 ? 'fast' : ''}" title="Velocidade de Combate">${this.engine.speedMult}x</button>
          </div>
        </div>
        <div class="arena-canvas-box">
          <canvas id="battle-canvas-3d"></canvas>
          <canvas id="battle-canvas-hud"></canvas>
        </div>
        <button id="btn-quick-elo" class="quick-elo-btn hidden" title="Atalho: tecla E">✦ DISPARAR ELO! [E]</button>
        <div id="skill-dock" class="skill-dock">${skillButtons}</div>
        <div id="blessing-modal-host"></div>
      </div>
    `;
  }

  // ---------------- SUMMON (GACHA) TAB ----------------
  private renderSummonTab(): string {
    const epicPct = Math.min(100, (this.save.pityEpic / 10) * 100);
    const legPct = Math.min(100, (this.save.pityLegend / 60) * 100);

    return `
      <div class="banner-showcase">
        <div class="banner-tag">✦ BANNER 5★ · TOQUE P/ VER EM 3D!</div>
        <h2>Fenda Prismática do Alvorecer</h2>
        <p style="margin: 0; font-size: 12px; font-weight: 700; color: var(--ink-soft);">
          Estilhace o cristal 3D agora mesmo e desperte Lendários com armas mágicas!
        </p>

        <div class="featured-portraits">
          <div class="featured-mini" data-open-viewer="ignis_rex" title="Inspecionar Ignis Rex em 3D 360°">
            <img src="${getCreaturePortrait3D('ignis_rex')}" alt="Ignis Rex" />
            <span>🔥 Ignis Rex 5★</span>
          </div>
          <div class="featured-mini" data-open-viewer="tsukimi" title="Inspecionar Tsukimi em 3D 360°">
            <img src="${getCreaturePortrait3D('tsukimi')}" alt="Tsukimi" />
            <span>❄️ Tsukimi 5★</span>
          </div>
          <div class="featured-mini" data-open-viewer="sylphina" title="Inspecionar Sylphina em 3D 360°">
            <img src="${getCreaturePortrait3D('sylphina')}" alt="Sylphina" />
            <span>🍃 Sylphina 5★</span>
          </div>
        </div>

        <div class="pity-bar-row">
          <div class="pity-box">
            Épica Garantida (4★+): ${this.save.pityEpic}/10
            <div class="pity-track"><div class="pity-fill epic" style="width:${epicPct}%"></div></div>
          </div>
          <div class="pity-box">
            Lendária (5★): ${this.save.pityLegend}/60
            <div class="pity-track"><div class="pity-fill" style="width:${legPct}%"></div></div>
          </div>
        </div>
      </div>

      <div class="summon-actions">
        <button id="btn-summon-1" class="cel-btn sky summon-btn-col" ${this.save.crystals < 160 ? 'disabled' : ''}>
          <span>🌀 Invocar 1x</span>
          <span class="summon-cost">💎 160 Cristais</span>
        </button>
        <button id="btn-summon-10" class="cel-btn primary summon-btn-col" ${this.save.crystals < 1600 ? 'disabled' : ''}>
          <span>✦ Invocar 10x</span>
          <span class="summon-cost">💎 1.600 (4★+ Garantido!)</span>
        </button>
      </div>

      <div class="cel-card">
        <div class="section-title"><span>Taxas & Pity Transparente</span><span>Total: ${this.save.totalSummons}</span></div>
        <div style="font-size: 12px; font-weight: 700; color: var(--ink-soft); line-height: 1.55;">
          • <strong>5★ Lendária:</strong> 5,5% base (100% garantida a cada 60 invocações)<br/>
          • <strong>4★ Épica:</strong> 18,5% base (100% garantida a cada 10 invocações)<br/>
          • <strong>Duplicatas:</strong> Despertam <strong>Estrelas de Ressonância (+12% atributos por ★)</strong>!
        </div>
      </div>
    `;
  }

  // ---------------- TEAM, LEVEL-UP & RELICS TAB ----------------
  private renderTeamTab(): string {
    const squadSlots = this.save.squad
      .map((id) => {
        const def = CREATURES[id];
        const owned = this.save.owned[id];
        const lv = owned?.level ?? 1;
        const eqRelic = this.save.equippedRelics[id] as RelicId | undefined;
        const el = ELEMENT_META[def.element];
        return `
          <div class="slot-card ${this.inspectedId === id ? 'selected' : ''}" data-inspect="${id}">
            <img src="${getCreaturePortrait3D(id)}" alt="${def.name}" />
            <div class="slot-name">${el.icon} ${def.name.split(' ')[0]}</div>
            <div style="font-size:9px; font-weight:900; color:var(--teal-deep);">Nv.${lv}${eqRelic ? ` ${RELICS[eqRelic].icon}` : ''}</div>
          </div>
        `;
      })
      .join('');

    const gDef = CREATURES[this.save.guardian];
    const gLv = this.save.owned[gDef.id]?.level ?? 1;
    const gRelic = this.save.equippedRelics[gDef.id] as RelicId | undefined;
    const guardianSlot = `
      <div class="slot-card guardian ${this.inspectedId === gDef.id ? 'selected' : ''}" data-inspect="${gDef.id}">
        <img src="${getCreaturePortrait3D(gDef.id)}" alt="${gDef.name}" />
        <div class="slot-name">🌀 ${gDef.name.split(' ')[0]}</div>
        <div style="font-size:9px; font-weight:900; color:#92400e;">Nv.${gLv}${gRelic ? ` ${RELICS[gRelic].icon}` : ''}</div>
      </div>
    `;

    const pairCombos = new Map<string, ReturnType<typeof resolveCombo>>();
    for (let i = 0; i < this.save.squad.length; i++) {
      for (let j = 0; j < this.save.squad.length; j++) {
        if (i === j) continue;
        const e1 = CREATURES[this.save.squad[i]].element;
        const e2 = CREATURES[this.save.squad[j]].element;
        const c = resolveCombo([e1, e2]);
        if (!pairCombos.has(c.id)) pairCombos.set(c.id, c);
      }
    }
    const combosHtml = Array.from(pairCombos.values())
      .slice(0, 4)
      .map(
        (c) => `
          <div class="synergy-row">
            <span>${ELEMENT_META[c.first].icon} → ${ELEMENT_META[c.second].icon} <strong>${c.name}</strong></span>
            <span style="color:${c.colorA}; font-size:10px;">${Math.round(c.powerMult * 100)}% Dano</span>
          </div>
        `
      )
      .join('');

    const insp = CREATURES[this.inspectedId];
    const inspOwned = this.save.owned[insp.id];
    const inSquad = this.save.squad.includes(insp.id);
    const isCurrentGuardian = this.save.guardian === insp.id;
    const inspLevel = inspOwned?.level ?? 1;
    const inspStars = inspOwned?.stars ?? 0;
    const equippedRelicId = this.save.equippedRelics[insp.id] as RelicId | undefined;
    const liveStats = getCreatureStats(insp.id, inspStars, inspLevel, equippedRelicId);
    const lvCost = getLevelUpCost(inspLevel);
    const canLevelUp = Boolean(inspOwned) && inspLevel < 30 && this.save.essence >= lvCost;

    let equipButtonHtml = '';
    let levelButtonHtml = '';
    if (inspOwned) {
      if (insp.role === 'guardiao') {
        equipButtonHtml = isCurrentGuardian
          ? `<span class="tag-badge cleared">🌀 Guardião Ativo</span>`
          : `<button id="btn-equip-creature" class="cel-btn primary" style="padding:6px 10px; font-size:11px;">Equipar Guardião</button>`;
      } else {
        equipButtonHtml = inSquad
          ? `<span class="tag-badge cleared">✓ Na Equipe</span>`
          : `<button id="btn-equip-creature" class="cel-btn emerald" style="padding:6px 10px; font-size:11px;">Colocar no Time</button>`;
      }

      levelButtonHtml =
        inspLevel >= 30
          ? `<span class="tag-badge reward">★ Nível Máximo!</span>`
          : `<button id="btn-levelup-creature" class="cel-btn sky" style="padding:6px 10px; font-size:11px;" ${canLevelUp ? '' : 'disabled'}>
              ⬆ Subir Nv. (✨ ${lvCost})
            </button>`;
    }

    const ownedRelics = RELIC_LIST.filter((r) => (this.save.relics[r.id] ?? 0) > 0);
    const relicStripHtml = inspOwned
      ? `
        <div class="relic-panel">
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:10px; font-weight:900; color:var(--ink-soft);">
            <span>🔮 RELÍQUIA ${equippedRelicId ? `· ${RELICS[equippedRelicId].name} (${RELICS[equippedRelicId].statLabel})` : '· Nenhuma equipada'}</span>
            <span>Toque p/ equipar</span>
          </div>
          <div class="relic-strip">
            ${
              ownedRelics.length > 0
                ? ownedRelics
                    .map((r) => {
                      const count = this.save.relics[r.id] ?? 0;
                      const isEq = equippedRelicId === r.id;
                      return `
                        <button class="relic-chip ${isEq ? 'equipped' : ''}" data-equip-relic="${r.id}" title="${r.desc}">
                          <span>${r.icon} ${r.name.split(' ')[0]}</span>
                          <span style="color:${r.color};">${r.statLabel}</span>
                          <span style="color:var(--muted);">x${count}</span>
                        </button>
                      `;
                    })
                    .join('')
                : `<span style="font-size:11px; font-weight:700; color:var(--muted);">Vença Fendas ou a Torre do Eco para ganhar Relíquias!</span>`
            }
          </div>
        </div>
      `
      : '';

    const rosterHtml = CREATURE_LIST.map((c) => {
      const owned = this.save.owned[c.id];
      const equipped = this.save.squad.includes(c.id) || this.save.guardian === c.id;
      const el = ELEMENT_META[c.element];
      const eqRelic = this.save.equippedRelics[c.id] as RelicId | undefined;
      return `
        <div class="roster-item ${owned ? '' : 'locked'} ${equipped ? 'in-team' : ''}" ${owned ? `data-inspect="${c.id}"` : `data-open-viewer="${c.id}"`} title="${owned ? `Selecionar ${c.name}` : `Ver preview 3D de ${c.name}`}">
          <img src="${getCreaturePortrait3D(c.id)}" alt="${c.name}" />
          <div class="stars-line">${'★'.repeat(c.rarity)}${owned && owned.stars > 0 ? ` +${owned.stars}` : ''}</div>
          <div class="slot-name">${el.icon} ${c.name}</div>
          <div style="font-size:9px; font-weight:800; color:var(--muted);">
            ${owned ? `Nv.${owned.level}${eqRelic ? ` ${RELICS[eqRelic].icon}` : ''}` : '🔍 Preview 3D'}
          </div>
        </div>
      `;
    }).join('');

    const isKitsuneSpotlight = insp.id === 'kitsune_sol';
    const kitsuneSpotlightHtml = isKitsuneSpotlight
      ? `
        <div class="kitsune-spotlight-head">
          <span class="kitsune-spotlight-badge">✦ DESTAQUE 3D · KITSUNE SOL</span>
          <button id="btn-toggle-kitsune-3d" class="kitsune-mini-btn" ${this.kitsuneWebGLUnavailable ? 'disabled' : ''}>
            ${this.kitsuneWebGLUnavailable ? '3D indisponível' : this.kitsuneLive3DEnabled ? '⏸ Pausar 3D' : '▶ Ativar 3D'}
          </button>
        </div>
        <div id="kitsune-stage-frame" class="kitsune-stage-frame">
          <div class="kitsune-stage-viewport">
            <div class="kitsune-stage-fallback">
              <img src="${getCreaturePortrait3D('kitsune_sol')}" alt="${insp.name}" />
              ${
                !this.kitsuneLive3DEnabled && !this.kitsuneWebGLUnavailable
                  ? `<button id="btn-kitsune-activate" class="cel-btn primary kitsune-resume-btn">▶ Interagir em 3D</button>`
                  : ''
              }
            </div>
            <div id="kitsune-stage-host" class="kitsune-stage-host"></div>
          </div>
          <div class="kitsune-stage-bar">
            <span id="kitsune-stage-hint" class="kitsune-stage-hint">
              ${
                this.kitsuneWebGLUnavailable
                  ? 'Prévia 3D indisponível neste dispositivo'
                  : this.kitsuneLive3DEnabled
                    ? '👆 Gire 360° · Toque p/ pose'
                    : '3D pausado · toque em Ativar 3D'
              }
            </span>
            <div class="kitsune-stage-controls">
              <button id="btn-kitsune-pose" class="kitsune-stage-pill" ${this.kitsuneLive3DEnabled && !this.kitsuneWebGLUnavailable ? '' : 'disabled'} title="Executar pose de ataque">⚡ Pose</button>
              <button class="kitsune-stage-pill" data-open-viewer="kitsune_sol" title="Abrir visualizador 3D ampliado">🔍 360°</button>
            </div>
          </div>
        </div>
      `
      : '';

    return `
      <div class="cel-card">
        <div class="section-title"><span>Equipe Ativa (4 + Guardião)</span><span>Toque p/ evoluir</span></div>
        <div class="squad-grid">
          ${squadSlots}
          ${guardianSlot}
        </div>
        <div class="synergy-list">${combosHtml}</div>
      </div>

      <div class="cel-card ${isKitsuneSpotlight ? 'kitsune-spotlight-card' : ''} ${this.flashInspector ? 'upgrade-pop' : ''}" ${isKitsuneSpotlight ? '' : 'style="background:#fffbeb;"'}>
        ${kitsuneSpotlightHtml}
        <div class="inspector-box ${isKitsuneSpotlight ? 'spotlight-info' : ''}" style="border:none; padding:0; background:transparent;">
          ${
            isKitsuneSpotlight
              ? ''
              : `<img src="${getCreaturePortrait3D(insp.id)}" alt="${insp.name}" data-open-viewer="${insp.id}" style="cursor:pointer;" title="Ver em 3D 360°!" />`
          }
          <div style="flex:1; min-width:0;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <strong style="font-size:14px;">${ELEMENT_META[insp.element].icon} ${insp.name}</strong>
              <span class="lv-pill">Nv. ${inspLevel}/30</span>
            </div>
            <div style="font-size:10px; font-weight:800; color:#b45309;">${insp.title} · ${'★'.repeat(insp.rarity)}${inspStars > 0 ? ` (+${inspStars})` : ''}</div>
            <div style="font-size:11px; font-weight:800; color:var(--muted); margin:2px 0 4px;">
              ${ROLE_META[insp.role].badge} · HP ${liveStats.hp} · ATQ ${liveStats.atk}
            </div>
            <div style="font-size:11px; font-weight:600; color:var(--ink-soft); line-height:1.3; margin-bottom:6px;">
              <strong>⚡ ${insp.skillName}</strong> · ${insp.passiveDesc}
            </div>
            <div class="inspector-actions">
              ${levelButtonHtml}
              ${equipButtonHtml}
              ${isKitsuneSpotlight ? '' : `<button class="cel-btn" data-open-viewer="${insp.id}" style="padding:5px 8px; font-size:11px;">🔍 3D</button>`}
            </div>
          </div>
        </div>
        ${relicStripHtml}
      </div>

      <div class="section-title"><span>Coleção (${Object.keys(this.save.owned).length}/${CREATURE_LIST.length})</span><span>Toque p/ ver 3D</span></div>
      <div class="roster-grid">${rosterHtml}</div>
    `;
  }

  // ---------------- MODALS ----------------
  private renderCreatureViewerModal(id: CreatureVisualId): string {
    const def = CREATURES[id];
    const el = ELEMENT_META[def.element];
    const owned = this.save.owned[id];
    const stats = getCreatureStats(id, owned?.stars ?? 0, owned?.level ?? 1, this.save.equippedRelics[id]);
    return `
      <div class="overlay-modal">
        <div class="ritual-box">
          <div class="banner-tag" style="background:${def.rarity === 5 ? '#fbbf24' : def.rarity === 4 ? '#38bdf8' : '#34d399'};">
            ${'★'.repeat(def.rarity)} · ${el.icon} ${el.label.toUpperCase()} · ${ROLE_META[def.role].badge}
          </div>
          <h2 style="margin:2px 0 0; font-size:18px;">${def.name}</h2>
          <div style="font-size:11px; font-weight:800; color:var(--muted); margin-bottom:8px;">${def.title}</div>

          <canvas id="viewer-canvas"></canvas>
          <div style="font-size:10px; font-weight:800; color:var(--muted); margin-top:4px;">
            👆 Arraste para girar 360° · Toque no personagem para pose de ataque!
          </div>

          <div class="viewer-quote">“${def.summonQuote}”</div>

          <div style="text-align:left; font-size:11.5px; font-weight:700; color:var(--ink-soft); background:#ffffff; border:2px solid var(--ink); border-radius:12px; padding:8px 10px; margin-bottom:10px; line-height:1.4;">
            <div><strong>⚔️ Técnica Ativa:</strong> ${def.skillName}</div>
            <div><strong>✦ Passiva (${def.passiveName}):</strong> ${def.passiveDesc}</div>
            <div style="margin-top:4px; color:var(--teal-deep);">❤️ HP ${stats.hp} · ⚔️ ATQ ${stats.atk} · ${owned ? `✓ Obtido (Nv.${owned.level})` : '🔒 Disponível no Portal'}</div>
          </div>

          <div style="display:grid; grid-template-columns:${owned || this.activeTab === 'summon' ? '1fr' : '1fr 1fr'}; gap:8px;">
            ${!owned && this.activeTab !== 'summon' ? `<button id="btn-viewer-portal" class="cel-btn primary">🌀 Ir ao Portal</button>` : ''}
            <button id="btn-viewer-close" class="cel-btn">Fechar</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderBattleResultModal(summary: BattleEndSummary): string {
    const isTower = Boolean(summary.stage.isTower && summary.stage.towerFloor);
    const nextTowerFloor = isTower ? (summary.stage.towerFloor ?? 1) + 1 : 0;
    const nextStage = !isTower ? STAGES.find((s) => s.id === summary.stage.id + 1) : undefined;

    const savePromptHtml =
      summary.victory && !this.user
        ? `<button id="btn-res-save-cloud" class="cel-btn sky" style="width:100%; margin-top:8px;">☁️ Entrar com Google e Salvar Recompensa</button>`
        : '';

    const relicHtml = summary.droppedRelic
      ? `
        <div class="relic-drop-card">
          <div style="font-size:24px;">${summary.droppedRelic.icon}</div>
          <div>
            <div style="font-size:10px; font-weight:900; color:#b45309;">🔮 RELÍQUIA ENCONTRADA!</div>
            <div style="font-size:13px; font-weight:900; color:var(--ink);">${summary.droppedRelic.name} (${summary.droppedRelic.statLabel})</div>
          </div>
        </div>
      `
      : '';

    return `
      <div class="overlay-modal">
        <div class="ritual-box">
          <div class="banner-tag" style="background:${summary.victory ? '#34d399' : '#fca5a5'};">
            ${summary.victory ? (summary.newTowerBest ? '🏆 NOVO RECORDE NA TORRE!' : '✦ VITÓRIA DA FENDA!') : '✕ EQUIPE DERROTADA'}
          </div>
          <h2 style="margin:4px 0 6px;">${summary.stage.name}</h2>
          ${
            summary.victory
              ? `
                <div class="reward-pills">
                  <div class="crystal-pill compact">💎 +${summary.reward} Cristais</div>
                  <div class="essence-pill">✨ +${summary.essenceReward} Essência</div>
                </div>
                ${relicHtml}
              `
              : `
                ${summary.essenceReward > 0 ? `<div class="reward-pills"><div class="essence-pill">✨ +${summary.essenceReward} Essência (Progresso)</div></div>` : ''}
                <p style="font-size:12px; font-weight:700; color:var(--ink-soft); margin:4px 0;">Dica: ${summary.stage.tip}</p>
              `
          }
          <div class="result-stats">
            <div class="stat-tile"><strong>${summary.combosUsed}</strong><span>Elos Feitos</span></div>
            <div class="stat-tile"><strong>${summary.perfectDodges}</strong><span>Esquivas Perf.</span></div>
            <div class="stat-tile"><strong>${summary.overSummons}</strong><span>Over-Summons</span></div>
          </div>
          ${savePromptHtml}
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px;">
            <button id="btn-res-retry" class="cel-btn">↻ Repetir</button>
            ${
              summary.victory && isTower
                ? `<button id="btn-res-next-tower" class="cel-btn primary" data-next-floor="${nextTowerFloor}">Andar ${nextTowerFloor} →</button>`
                : summary.victory && nextStage
                  ? `<button id="btn-res-next" class="cel-btn primary" data-next="${nextStage.id}">Próxima →</button>`
                  : `<button id="btn-res-team" class="cel-btn emerald">✨ Evoluir Time</button>`
            }
          </div>
          <button id="btn-res-lobby" class="cel-btn" style="width:100%; margin-top:8px;">Voltar às Fendas</button>
        </div>
      </div>
    `;
  }

  private renderRitualModal(): string {
    if (!this.ritualPulls) return '';
    if (this.ritualPhase === 'tear') {
      const topRarity = Math.max(...this.ritualPulls.map((p) => p.creature.rarity));
      const hint =
        topRarity === 5
          ? '✦ ENERGIA LENDÁRIA 5★ DETECTADA!'
          : topRarity === 4
            ? '✦ RESSONÂNCIA ÉPICA 4★ DETECTADA!'
            : 'Fenda Prismática Estável';
      return `
        <div class="overlay-modal">
          <div class="ritual-box">
            <div class="banner-tag">${hint}</div>
            <h2 style="margin:2px 0 8px; font-size:17px;">Estilhace o Cristal 3D!</h2>
            <canvas id="ritual-canvas"></canvas>
            <p style="margin:8px 0 0; font-size:12px; font-weight:700; color:var(--muted);">
              Arraste ou toque no cristal 3D para rasgar a fenda!
            </p>
          </div>
        </div>
      `;
    }

    // Highlight best 5★ (or 4★ / newest pull) with anime quote spotlight!
    const spotlightPull =
      this.ritualPulls.find((p) => p.creature.rarity === 5) ??
      this.ritualPulls.find((p) => p.creature.rarity === 4) ??
      this.ritualPulls[0];
    const spotlightHtml = spotlightPull
      ? `
        <div class="legend-spotlight" data-open-viewer="${spotlightPull.creature.id}" style="cursor:pointer;">
          <img src="${getCreaturePortrait3D(spotlightPull.creature.id)}" alt="${spotlightPull.creature.name}" />
          <div style="flex:1; min-width:0;">
            <div style="font-size:10px; font-weight:900; color:#b45309;">${'★'.repeat(spotlightPull.creature.rarity)} ${spotlightPull.creature.title.toUpperCase()}</div>
            <div style="font-size:14px; font-weight:900;">${ELEMENT_META[spotlightPull.creature.element].icon} ${spotlightPull.creature.name}</div>
            <div style="font-size:11px; font-weight:700; font-style:italic; color:var(--ink-soft); line-height:1.25; margin-top:2px;">
              “${spotlightPull.creature.summonQuote}”
            </div>
          </div>
        </div>
      `
      : '';

    const cardsHtml = this.ritualPulls
      .map((p, idx) => {
        const el = ELEMENT_META[p.creature.element];
        return `
          <div class="pull-card r${p.creature.rarity}" data-open-viewer="${p.creature.id}" style="animation-delay:${idx * 0.05}s; cursor:pointer;" title="Ver ${p.creature.name} em 3D 360°!">
            <span class="pull-badge ${p.isNew ? '' : 'dupe'}">${p.isNew ? 'NOVO!' : `★+${p.newStars}`}</span>
            <img src="${getCreaturePortrait3D(p.creature.id)}" alt="${p.creature.name}" />
            <div class="stars-line">${'★'.repeat(p.creature.rarity)}</div>
            <div style="font-size:11px; font-weight:900;">${el.icon} ${p.creature.name}</div>
            <div style="font-size:10px; font-weight:700; color:var(--muted);">${ROLE_META[p.creature.role].label}</div>
          </div>
        `;
      })
      .join('');

    const againCost = this.ritualCount === 10 ? 1600 : 160;
    const canSummonAgain = this.save.crystals >= againCost;
    const guestSaveHtml = !this.user
      ? `<button id="btn-ritual-save-cloud" class="cel-btn sky" style="width:100%; margin-bottom:8px; font-size:11px;">☁️ Entrar com Google e Salvar Coleção</button>`
      : '';

    return `
      <div class="overlay-modal">
        <div class="ritual-box">
          <div class="banner-tag">✦ INVOCAÇÃO CONCLUÍDA</div>
          <h2 style="margin:2px 0 4px;">Criaturas Despertadas</h2>
          ${spotlightHtml}
          <div class="reveal-grid ${this.ritualPulls.length === 1 ? 'single' : ''}">${cardsHtml}</div>
          ${guestSaveHtml}
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <button id="btn-ritual-again" class="cel-btn primary" ${canSummonAgain ? '' : 'disabled'}>🌀 ${this.ritualCount}x (💎 ${againCost})</button>
            <button id="btn-ritual-team" class="cel-btn sky">✨ Ver Equipe</button>
          </div>
          <button id="btn-ritual-close" class="cel-btn" style="width:100%; margin-top:7px;">Confirmar</button>
        </div>
      </div>
    `;
  }

  // ---------------- EVENT BINDINGS ----------------
  private bindGlobalEvents(): void {
    this.root.querySelector('#btn-dismiss-alert')?.addEventListener('click', () => {
      this.authNotice = null;
      this.render(true);
    });

    this.root.querySelector('#btn-mute')?.addEventListener('click', () => {
      this.save.muted = !this.save.muted;
      sound.muted = this.save.muted;
      if (this.user) void this.syncToCloud();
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
          this.viewerCreatureId = cid;
          sound.playSelect();
          this.render(true);
        }
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab as TabId;
        if (tab && tab !== this.activeTab) {
          this.activeTab = tab;
          this.render();
        }
      });
    });
  }

  private bindCreatureViewerEvents(): void {
    if (!this.viewerCreatureId) return;
    const canvas = this.root.querySelector<HTMLCanvasElement>('#viewer-canvas');
    if (canvas) {
      this.viewerCanvas = canvas;
      this.viewer3D = create3DTurntableViewer(canvas, this.viewerCreatureId);
    }
    this.root.querySelector('#btn-viewer-close')?.addEventListener('click', () => {
      this.viewerCreatureId = null;
      this.render(true);
    });
    this.root.querySelector('#btn-viewer-portal')?.addEventListener('click', () => {
      this.viewerCreatureId = null;
      this.activeTab = 'summon';
      this.render();
    });
  }

  private bindBattleLobbyEvents(): void {
    this.root.querySelector('#btn-cycle-quote')?.addEventListener('click', () => {
      this.lobbyQuoteStep += 1;
      sound.playSelect();
      this.render(true);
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

    this.root.querySelector('#btn-play-tower')?.addEventListener('click', () => {
      const nextFloor = this.save.towerBestFloor + 1;
      this.startBattle(createTowerStage(nextFloor));
    });

    this.root.querySelector('#btn-replay-tower-1')?.addEventListener('click', () => {
      this.startBattle(createTowerStage(1));
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-play-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stageId = Number(btn.dataset.playStage);
        const stage = STAGES.find((s) => s.id === stageId);
        if (stage) this.startBattle(stage);
      });
    });
  }

  private startBattle(stage: StageDef): void {
    this.battleSummary = null;
    this.authNotice = null;
    this.engine = new BattleEngine(
      stage,
      this.save,
      (summary) => {
        this.battleSummary = summary;
        if (this.user) {
          void this.syncToCloud();
        }
        this.render();
      },
      (choices) => {
        this.showBlessingOverlay(choices);
      }
    );
    this.render();
  }

  private showBlessingOverlay(choices: BlessingDef[]): void {
    const host = this.root.querySelector<HTMLElement>('#blessing-modal-host');
    if (!host || !this.engine) return;
    const cards = choices
      .map(
        (b) => `
          <button class="blessing-card" data-pick-blessing="${b.id}">
            <div class="blessing-ico" style="background:${b.color}22;">${b.icon}</div>
            <div>
              <strong style="font-size:13px; color:var(--ink); display:block;">${b.name}</strong>
              <span style="font-size:11px; font-weight:700; color:var(--ink-soft);">${b.desc}</span>
            </div>
          </button>
        `
      )
      .join('');

    host.innerHTML = `
      <div class="overlay-modal">
        <div class="ritual-box">
          <div class="banner-tag">✦ BÊNÇÃO DA FENDA · ONDA ${this.engine.waveIndex + 2}</div>
          <h2 style="margin:2px 0 4px; font-size:17px;">Escolha 1 Poder para Esta Luta</h2>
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
      this.stopBattleLoop();
      this.battleSummary = null;
      this.render();
    });

    const speedBtn = this.root.querySelector<HTMLButtonElement>('#btn-speed-toggle');
    speedBtn?.addEventListener('click', () => {
      if (!this.engine) return;
      const nextSpd = this.engine.toggleSpeed();
      speedBtn.textContent = `${nextSpd}x`;
      speedBtn.classList.toggle('fast', nextSpd > 1);
    });

    const quickEloBtn = this.root.querySelector<HTMLButtonElement>('#btn-quick-elo');
    quickEloBtn?.addEventListener('click', () => {
      this.engine?.triggerQuickResonance();
    });

    // Bind bottom active skill buttons (clickable on PC and tappable on mobile!)
    this.root.querySelectorAll<HTMLButtonElement>('[data-skill-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.skillIdx);
        this.engine?.triggerUnitSkill(idx);
      });
    });

    // Bind PC keyboard shortcuts: 1-4 for active skills, E for Resonance Combo, Space for Over-Summon!
    this.keyHandler = (e: KeyboardEvent) => {
      if (!this.engine || this.engine.finished || this.engine.pendingBlessings) return;
      if (e.key >= '1' && e.key <= '4') {
        e.preventDefault();
        this.engine.triggerUnitSkill(Number(e.key) - 1);
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        this.engine.triggerQuickResonance();
      } else if (e.code === 'Space') {
        e.preventDefault();
        this.engine.castOverSummonAuto();
      }
    };
    window.addEventListener('keydown', this.keyHandler);

    if (!glCanvas || !hudCanvas || !this.engine) return;

    let renderer3D: Arena3DRenderer | null = null;
    try {
      renderer3D = new Arena3DRenderer(glCanvas, hudCanvas, this.engine.stage.theme);
      this.arena3D = renderer3D;
      this.resizeHandler = () => renderer3D?.resize();
      window.addEventListener('resize', this.resizeHandler);
    } catch (err) {
      console.warn('WebGL unavailable, falling back to 2D renderer:', err);
      renderer3D = null;
    }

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
      if (!this.engine) return;
      glCanvas.setPointerCapture(e.pointerId);
      const p = toArenaCoords(e);
      this.engine.pointerDown(p.x, p.y);
    });

    glCanvas.addEventListener('pointermove', (e) => {
      if (!this.engine) return;
      const p = toArenaCoords(e);
      this.engine.pointerMove(p.x, p.y);
    });

    const release = (e: PointerEvent) => {
      if (!this.engine) return;
      const p = toArenaCoords(e);
      this.engine.pointerUp(p.x, p.y);
    };
    glCanvas.addEventListener('pointerup', release);
    glCanvas.addEventListener('pointercancel', release);

    const skillBtns = Array.from(this.root.querySelectorAll<HTMLButtonElement>('[data-skill-idx]'));
    const skillStatuses = Array.from(this.root.querySelectorAll<HTMLElement>('[data-skill-status]'));
    const skillPrismas = Array.from(this.root.querySelectorAll<HTMLElement>('[data-skill-prisma]'));
    let lastQuickEloLabel = '';

    this.lastFrameMs = performance.now();
    const tick = (now: number) => {
      if (!this.engine) return;
      const dt = (now - this.lastFrameMs) / 1000;
      this.lastFrameMs = now;
      this.engine.update(dt);

      // Update lightweight Skill Dock status indicators
      const combatUnits = this.engine.units.filter((u) => !u.isGuardian);
      for (let i = 0; i < combatUnits.length; i++) {
        const u = combatUnits[i];
        const btn = skillBtns[i];
        const st = skillStatuses[i];
        const pr = skillPrismas[i];
        if (!btn || !st || !pr) continue;
        const ready = u.alive && u.skillCooldown <= 0;
        btn.classList.toggle('ready', ready);
        btn.classList.toggle('dead', !u.alive);
        btn.disabled = !ready;
        st.textContent = !u.alive ? 'K.O.' : ready ? '✦ PRONTO!' : `${u.skillCooldown.toFixed(1)}s`;
        pr.style.width = `${Math.round(u.prisma)}%`;
        pr.classList.toggle('full', u.prisma >= 100);
      }

      // Show pulsing Quick ELO [E] button as soon as 2+ heroes hit 100% Prisma!
      if (quickEloBtn) {
        const readyCombo = this.engine.getReadyComboPreview();
        if (readyCombo) {
          const icons = readyCombo.units.map((u) => ELEMENT_META[u.def.element].icon).join('');
          const label = `✦ ${icons} ${readyCombo.combo.name.toUpperCase()} [E]`;
          if (label !== lastQuickEloLabel) {
            quickEloBtn.textContent = label;
            lastQuickEloLabel = label;
          }
          quickEloBtn.classList.remove('hidden');
        } else {
          quickEloBtn.classList.add('hidden');
          lastQuickEloLabel = '';
        }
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
    this.root.querySelector('#btn-res-save-cloud')?.addEventListener('click', () => {
      void this.ensureSignedInForSave().then(async (u) => {
        if (u) {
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
      this.stopBattleLoop();
      if (nextStage) this.startBattle(nextStage);
    });

    this.root.querySelector('#btn-res-next-tower')?.addEventListener('click', (e) => {
      const nextFloor = Number((e.currentTarget as HTMLElement).dataset.nextFloor);
      this.stopBattleLoop();
      if (nextFloor >= 1) this.startBattle(createTowerStage(nextFloor));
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

  private executeSummon(count: 1 | 10): void {
    const cost = count === 1 ? 160 : 1600;
    if (this.save.crystals < cost) return;
    this.save.crystals -= cost;
    this.ritualCount = count;
    this.ritualPulls = rollGacha(this.save, count);
    this.ritualPhase = 'tear';
    if (this.user) void this.syncToCloud();
    this.render();
  }

  private bindSummonEvents(): void {
    this.root.querySelector('#btn-summon-1')?.addEventListener('click', () => this.executeSummon(1));
    this.root.querySelector('#btn-summon-10')?.addEventListener('click', () => this.executeSummon(10));
  }

  private bindRitualModalEvents(): void {
    if (this.ritualPhase === 'tear' && this.ritualPulls) {
      const canvas = this.root.querySelector<HTMLCanvasElement>('#ritual-canvas');
      if (!canvas) return;
      const topRarity = Math.max(...this.ritualPulls.map((p) => p.creature.rarity)) as 3 | 4 | 5;

      // Try interactive 3D Three.js Crystal Shatter ritual first!
      const ritual3D = create3DGachaRitual(
        canvas,
        topRarity,
        () => sound.playRiftTear(topRarity),
        () => {
          this.stopRitualLoop();
          this.ritualPhase = 'reveal';
          this.render();
        }
      );
      if (ritual3D) {
        this.ritual3D = ritual3D;
        return;
      }

      // Automatic 2D Canvas fallback if WebGL is unavailable
      const W = 320;
      const H = 290;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const beamColor = topRarity === 5 ? '#fbbf24' : topRarity === 4 ? '#38bdf8' : '#34d399';
      let dragging = false;
      let torn = false;
      let tearFlash = 0;
      const trail: { x: number; y: number }[] = [];

      const triggerTear = () => {
        if (torn) return;
        torn = true;
        sound.playRiftTear(topRarity);
        setTimeout(() => {
          this.stopRitualLoop();
          this.ritualPhase = 'reveal';
          this.render();
        }, 580);
      };

      const toLocal = (ev: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        return {
          x: ((ev.clientX - r.left) / r.width) * W,
          y: ((ev.clientY - r.top) / r.height) * H,
        };
      };

      canvas.addEventListener('pointerdown', (e) => {
        dragging = true;
        trail.length = 0;
        trail.push(toLocal(e));
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!dragging || torn) return;
        const p = toLocal(e);
        trail.push(p);
        if (trail.length > 22) trail.shift();
        const first = trail[0];
        if (Math.hypot(p.x - first.x, p.y - first.y) > 70) {
          triggerTear();
        }
      });
      canvas.addEventListener('pointerup', () => {
        if (dragging && !torn) triggerTear();
        dragging = false;
      });

      const drawRitual = (now: number) => {
        const t = now * 0.001;
        if (torn) tearFlash = Math.min(1, tearFlash + 0.08);

        ctx.save();
        ctx.scale(dpr, dpr);

        const bg = ctx.createRadialGradient(W / 2, H / 2, 16, W / 2, H / 2, 185);
        bg.addColorStop(0, torn ? '#ffffff' : beamColor + '55');
        bg.addColorStop(0.55, '#1e3a5f');
        bg.addColorStop(1, '#0f172a');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.rotate(t * (torn ? 3.5 : 0.6));
        for (let i = 0; i < 12; i++) {
          ctx.rotate((Math.PI * 2) / 12);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-10, -170);
          ctx.lineTo(10, -170);
          ctx.closePath();
          ctx.fillStyle = beamColor + (torn ? '66' : '22');
          ctx.fill();
        }
        ctx.restore();

        const bob = Math.sin(t * 4) * 7;
        const split = torn ? tearFlash * 36 : 0;
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(W / 2 + side * split, H / 2 + bob - side * split * 0.35);
          ctx.beginPath();
          if (side === -1) {
            ctx.moveTo(0, -68);
            ctx.lineTo(-42, 0);
            ctx.lineTo(0, 68);
          } else {
            ctx.moveTo(0, -68);
            ctx.lineTo(42, 0);
            ctx.lineTo(0, 68);
          }
          ctx.closePath();
          ctx.fillStyle = side === -1 ? beamColor : '#ffffff';
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#16233b';
          ctx.stroke();
          ctx.restore();
        }

        if (!torn) {
          const sx = W / 2 - 75 + ((t * 110) % 150);
          ctx.beginPath();
          ctx.moveTo(W / 2 - 75, H / 2 + 25);
          ctx.lineTo(W / 2 + 75, H / 2 - 25);
          ctx.setLineDash([7, 7]);
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.beginPath();
          ctx.arc(sx, H / 2 + 25 - ((sx - (W / 2 - 75)) / 150) * 50, 7, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
        }

        if (trail.length > 1) {
          ctx.beginPath();
          trail.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();
        }

        if (tearFlash > 0.1) {
          ctx.fillStyle = `rgba(255,255,255,${tearFlash * 0.75})`;
          ctx.fillRect(0, 0, W, H);
        }

        ctx.restore();
        this.ritualRaf = requestAnimationFrame(drawRitual);
      };
      this.ritualRaf = requestAnimationFrame(drawRitual);
      return;
    }

    this.root.querySelector('#btn-ritual-save-cloud')?.addEventListener('click', () => {
      void this.ensureSignedInForSave().then(async (u) => {
        if (u) {
          await this.syncToCloud();
          this.render();
        }
      });
    });

    this.root.querySelector('#btn-ritual-again')?.addEventListener('click', () => {
      this.executeSummon(this.ritualCount);
    });

    this.root.querySelector('#btn-ritual-close')?.addEventListener('click', () => {
      this.ritualPhase = 'idle';
      this.ritualPulls = null;
      this.render();
    });

    this.root.querySelector('#btn-ritual-team')?.addEventListener('click', () => {
      this.ritualPhase = 'idle';
      this.ritualPulls = null;
      this.activeTab = 'team';
      this.render();
    });
  }

  private canMountTeamSpotlight(): boolean {
    return (
      !this.engine &&
      this.activeTab === 'team' &&
      this.inspectedId === 'kitsune_sol' &&
      !this.viewerCreatureId &&
      this.ritualPhase === 'idle' &&
      !this.battleSummary &&
      this.kitsuneLive3DEnabled &&
      !this.kitsuneWebGLUnavailable &&
      this.teamSpotlightInView &&
      !document.hidden
    );
  }

  private syncTeamSpotlight(): void {
    const frame = this.root.querySelector<HTMLElement>('#kitsune-stage-frame');
    const host = this.root.querySelector<HTMLElement>('#kitsune-stage-host');
    const poseBtn = this.root.querySelector<HTMLButtonElement>('#btn-kitsune-pose');
    const toggleBtn = this.root.querySelector<HTMLButtonElement>('#btn-toggle-kitsune-3d');
    const hintEl = this.root.querySelector<HTMLElement>('#kitsune-stage-hint');

    if (!frame || !host) {
      this.disposeTeamSpotlightViewer();
      return;
    }

    if (!this.canMountTeamSpotlight()) {
      this.disposeTeamSpotlightViewer();
      frame.classList.remove('is-live');
      if (poseBtn) poseBtn.disabled = true;
      if (toggleBtn && this.kitsuneWebGLUnavailable) {
        toggleBtn.disabled = true;
        toggleBtn.textContent = '3D indisponível';
      }
      if (hintEl) {
        hintEl.textContent = this.kitsuneWebGLUnavailable
          ? 'Prévia 3D indisponível neste dispositivo'
          : !this.kitsuneLive3DEnabled
            ? '3D pausado · toque em Ativar 3D'
            : 'Prévia em espera fora da tela';
      }
      return;
    }

    if (this.teamSpotlight3D) {
      frame.classList.add('is-live');
      if (poseBtn) poseBtn.disabled = false;
      if (hintEl) hintEl.textContent = '👆 Gire 360° · Toque p/ pose';
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.className = 'kitsune-spotlight-canvas';
    canvas.setAttribute('aria-label', 'Visualizador 3D interativo da Kitsune Sol');
    host.replaceChildren(canvas);

    const viewer = create3DTurntableViewer(canvas, 'kitsune_sol');
    if (!viewer) {
      canvas.remove();
      this.kitsuneWebGLUnavailable = true;
      frame.classList.remove('is-live');
      if (poseBtn) poseBtn.disabled = true;
      if (toggleBtn) {
        toggleBtn.disabled = true;
        toggleBtn.textContent = '3D indisponível';
      }
      if (hintEl) hintEl.textContent = 'Prévia 3D indisponível neste dispositivo';
      return;
    }

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      this.kitsuneWebGLUnavailable = true;
      this.disposeTeamSpotlightViewer();
      frame.classList.remove('is-live');
      if (poseBtn) poseBtn.disabled = true;
      if (toggleBtn) {
        toggleBtn.disabled = true;
        toggleBtn.textContent = '3D indisponível';
      }
      if (hintEl) hintEl.textContent = 'Contexto 3D interrompido · usando retrato';
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    this.teamSpotlightCanvas = canvas;
    this.teamSpotlightContextLostHandler = onContextLost;
    this.teamSpotlight3D = viewer;
    frame.classList.add('is-live');
    if (poseBtn) poseBtn.disabled = false;
    if (hintEl) hintEl.textContent = '👆 Gire 360° · Toque p/ pose';
  }

  private bindKitsuneSpotlightEvents(): void {
    const frame = this.root.querySelector<HTMLElement>('#kitsune-stage-frame');
    if (!frame || this.inspectedId !== 'kitsune_sol') return;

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

    this.root.querySelector('#btn-kitsune-pose')?.addEventListener('click', () => {
      if (!this.teamSpotlight3D) return;
      this.teamSpotlight3D.triggerPose();
      sound.playSelect();
    });

    if (this.viewerCreatureId || this.ritualPhase !== 'idle' || this.battleSummary || this.engine) {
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
          root: screenBody ?? null,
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

    this.root.querySelectorAll<HTMLElement>('[data-inspect]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.inspect as CreatureVisualId;
        if (!id || !this.save.owned[id]) return;
        this.inspectedId = id;
        sound.playSelect();
        this.render(true);
      });
    });

    this.root.querySelector('#btn-levelup-creature')?.addEventListener('click', () => {
      const owned = this.save.owned[this.inspectedId];
      if (!owned || owned.level >= 30) return;
      const cost = getLevelUpCost(owned.level);
      if (this.save.essence < cost) return;

      this.save.essence -= cost;
      owned.level += 1;
      this.flashInspector = true;
      sound.playLinkNode(3);
      if (this.user) void this.syncToCloud();
      this.render(true);
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-equip-relic]').forEach((btn) => {
      btn.addEventListener('click', () => {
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
        if (this.user) void this.syncToCloud();
        this.render(true);
      });
    });

    this.root.querySelector('#btn-equip-creature')?.addEventListener('click', () => {
      const def = CREATURES[this.inspectedId];
      if (!this.save.owned[def.id]) return;

      if (def.role === 'guardiao') {
        this.save.guardian = def.id;
      } else if (!this.save.squad.includes(def.id)) {
        let replaceIdx = 3;
        for (let i = 0; i < this.save.squad.length; i++) {
          if (CREATURES[this.save.squad[i]].role === def.role) {
            replaceIdx = i;
            break;
          }
        }
        this.save.squad[replaceIdx] = def.id;
      }
      this.flashInspector = true;
      sound.playLinkNode(2);
      if (this.user) void this.syncToCloud();
      this.render(true);
    });
  }
}
