import * as THREE from 'three';
import { ELEMENT_META } from './data';
import { ARENA_H, ARENA_W, BattleEngine, PORTAL_ORB_R, PORTAL_ORB_X, PORTAL_ORB_Y } from './engine';
import {
  animateRig3D,
  buildCreatureModel3D,
  buildEnemyModel3D,
  getCreaturePortrait3D,
  type AnimatedRig,
} from './models3d';

const WORLD_W = 11.4;
const WORLD_D = 17.6;
const INK = '#16233b';

export function arenaToWorld(ax: number, ay: number): { x: number; z: number } {
  return {
    x: ((ax / ARENA_W) - 0.5) * WORLD_W,
    z: ((ay / ARENA_H) - 0.5) * WORLD_D,
  };
}

export function worldToArena(wx: number, wz: number): { x: number; y: number } {
  return {
    x: (wx / WORLD_W + 0.5) * ARENA_W,
    y: (wz / WORLD_D + 0.5) * ARENA_H,
  };
}

interface UnitNode {
  rig: AnimatedRig;
  ring: THREE.Mesh;
  pulseRing: THREE.Mesh;
  shadow: THREE.Mesh;
}

interface EnemyNode {
  rig: AnimatedRig;
  shadow: THREE.Mesh;
}

export class Arena3DRenderer {
  private glCanvas: HTMLCanvasElement;
  private hudCanvas: HTMLCanvasElement;
  private hudCtx: CanvasRenderingContext2D;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private raycaster = new THREE.Raycaster();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  private unitNodes = new Map<string, UnitNode>();
  private enemyNodes = new Map<string, EnemyNode>();
  private clouds: THREE.Object3D[] = [];
  private crystals: THREE.Object3D[] = [];
  private dynamicGroup = new THREE.Group();
  private portraitImages = new Map<string, HTMLImageElement>();

  private width = ARENA_W;
  private height = ARENA_H;
  private dpr = Math.min(2, window.devicePixelRatio || 1);
  private disposed = false;

  // Reusable shared geometries for fast 60fps dynamic effects (zero per-frame VRAM leaks!)
  private sphereGeo = new THREE.SphereGeometry(1, 12, 10);
  private ringGeo = new THREE.RingGeometry(0.82, 1.0, 28);
  private circleGeo = new THREE.CircleGeometry(1, 28);
  private cylGeo = new THREE.CylinderGeometry(1, 1, 1, 10);
  private coneGeo = new THREE.ConeGeometry(0.45, 2.8, 5);
  private planeGeo = new THREE.PlaneGeometry(1, 1);
  private octaGeo = new THREE.OctahedronGeometry(0.38, 0);

  constructor(glCanvas: HTMLCanvasElement, hudCanvas: HTMLCanvasElement, theme: 'meadow' | 'crystal' | 'altar') {
    this.glCanvas = glCanvas;
    this.hudCanvas = hudCanvas;
    this.hudCtx = hudCanvas.getContext('2d')!;

    this.renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = false; // crisp mobile shadow blobs = 60fps everywhere!

    this.scene = new THREE.Scene();
    const skyColors =
      theme === 'crystal'
        ? { bg: 0xcffafe, fog: 0xe0f2fe }
        : theme === 'altar'
          ? { bg: 0xfde68a, fog: 0xfef3c7 }
          : { bg: 0xbae6fd, fog: 0xe0f2fe };
    this.scene.background = new THREE.Color(skyColors.bg);
    this.scene.fog = new THREE.Fog(skyColors.fog, 22, 48);

    this.camera = new THREE.PerspectiveCamera(38, ARENA_W / ARENA_H, 0.5, 110);
    this.camera.position.set(0, 11.2, 18.8);
    this.camera.lookAt(0, 0.55, 0.6);

    this.setupLighting(theme);
    this.buildSkySanctuary(theme);
    this.scene.add(this.dynamicGroup);
    this.resize();
  }

  private setupLighting(theme: 'meadow' | 'crystal' | 'altar'): void {
    const hemi = new THREE.HemisphereLight(
      0xffffff,
      theme === 'altar' ? 0xf59e0b : theme === 'crystal' ? 0x38bdf8 : 0x6ee7b7,
      1.2
    );
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(theme === 'altar' ? 0xfffbeb : 0xffffff, 1.6);
    sun.position.set(8, 18, 14);
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(theme === 'crystal' ? 0x67e8f9 : 0xfde68a, 0.72);
    rim.position.set(-10, 8, -12);
    this.scene.add(rim);
  }

  private buildSkySanctuary(theme: 'meadow' | 'crystal' | 'altar'): void {
    const topColor = theme === 'crystal' ? 0xf0f9ff : theme === 'altar' ? 0xfffbeb : 0xf8fafc;
    const rimColor = theme === 'crystal' ? 0x0ea5e9 : theme === 'altar' ? 0xf59e0b : 0x10b981;
    const stoneColor = theme === 'crystal' ? 0x7dd3fc : theme === 'altar' ? 0xd97706 : 0x64748b;

    // Floating Sanctuary Island Deck (top surface strictly at y = 0.0, zero coplanar overlap!)
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(WORLD_W + 0.8, 0.88, WORLD_D + 0.8),
      new THREE.MeshToonMaterial({ color: topColor })
    );
    deck.position.set(0, -0.44, 0);
    this.scene.add(deck);

    // Tapered floating island underside rock
    const under = new THREE.Mesh(
      new THREE.ConeGeometry(8.6, 5.2, 6),
      new THREE.MeshToonMaterial({ color: stoneColor })
    );
    under.rotation.x = Math.PI;
    under.position.set(0, -3.55, 0);
    this.scene.add(under);

    // Sunlit Golden/Elemental Trim Border tucked strictly below deck top (top at y = -0.14, ZERO z-fighting!)
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(WORLD_W + 1.35, 0.52, WORLD_D + 1.35),
      new THREE.MeshStandardMaterial({ color: rimColor, roughness: 0.35, metalness: 0.35 })
    );
    trim.position.set(0, -0.4, 0);
    this.scene.add(trim);

    // Decorative Sanctuary Magic Circle Runes cleanly elevated at y = 0.03
    const runeMat = new THREE.MeshBasicMaterial({
      color: rimColor,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    for (const r of [3.9, 2.5]) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.12, r, 48), runeMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 0.03, 0.4);
      this.scene.add(ring);
    }

    // Friendly lower zone subtle glow carpet (elevated at y = 0.02, depthWrite: false)
    const allyZone = new THREE.Mesh(
      new THREE.PlaneGeometry(WORLD_W - 0.6, WORLD_D * 0.42),
      new THREE.MeshBasicMaterial({ color: rimColor, transparent: true, opacity: 0.11, depthWrite: false })
    );
    allyZone.rotation.x = -Math.PI / 2;
    allyZone.position.set(0, 0.02, WORLD_D * 0.25);
    this.scene.add(allyZone);

    // 4 Corner Floating Sanctuary Prism Obelisks
    const crystalMat = new THREE.MeshStandardMaterial({
      color: rimColor,
      emissive: rimColor,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.3,
    });
    const corners = [
      [-WORLD_W * 0.52, -WORLD_D * 0.46],
      [WORLD_W * 0.52, -WORLD_D * 0.46],
      [-WORLD_W * 0.52, WORLD_D * 0.44],
      [WORLD_W * 0.52, WORLD_D * 0.44],
    ];
    for (const [cx, cz] of corners) {
      const spire = new THREE.Group();
      spire.position.set(cx, 1.35, cz);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), crystalMat);
      gem.scale.set(0.75, 1.65, 0.75);
      spire.add(gem);
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.62, 0.6, 6),
        new THREE.MeshToonMaterial({ color: topColor })
      );
      pedestal.position.y = -1.05;
      spire.add(pedestal);
      this.scene.add(spire);
      this.crystals.push(spire);
    }

    // Drifting 3D Fluffy Anime Sky Clouds around the floating island
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.84 });
    for (let i = 0; i < 8; i++) {
      const cGroup = new THREE.Group();
      const puffs = 3 + (i % 2);
      for (let p = 0; p < puffs; p++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.95 + (p === 1 ? 0.35 : 0), 10, 8), cloudMat);
        puff.position.set((p - 1) * 0.95, p === 1 ? 0.25 : 0, 0);
        puff.scale.set(1.25, 0.72, 0.95);
        cGroup.add(puff);
      }
      cGroup.position.set(-14 + i * 4.2, -1.8 + (i % 3) * 1.4, -14 - (i % 3) * 2.5);
      this.scene.add(cGroup);
      this.clouds.push(cGroup);
    }
  }

  public resize(): void {
    const rect = this.glCanvas.parentElement?.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect?.width || ARENA_W));
    const h = Math.max(360, Math.round(rect?.height || ARENA_H));
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();

    this.hudCanvas.width = Math.round(w * this.dpr);
    this.hudCanvas.height = Math.round(h * this.dpr);
  }

  /**
   * Maps screen pointer coordinates to logical arena (0..390, 0..620) using exact 3D ground raycasting!
   * Also detects HUD Over-Summon Portal Orb hits directly in HUD space.
   */
  public screenToArena(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.glCanvas.getBoundingClientRect();
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;

    // 1. Check bottom-right HUD Portal Orb region first (in normalized HUD space)
    const hudX = (lx / rect.width) * ARENA_W;
    const hudY = (ly / rect.height) * ARENA_H;
    if (Math.hypot(hudX - PORTAL_ORB_X, hudY - PORTAL_ORB_Y) <= PORTAL_ORB_R + 14) {
      return { x: PORTAL_ORB_X, y: PORTAL_ORB_Y };
    }

    // 2. Raycast onto exact 3D sanctuary floor plane (y = 0)
    const ndc = new THREE.Vector2((lx / rect.width) * 2 - 1, -(ly / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const hit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.groundPlane, hit)) {
      return worldToArena(hit.x, hit.z);
    }
    return { x: hudX, y: hudY };
  }

  private projectToHud(wx: number, wy: number, wz: number): { x: number; y: number } {
    const v = new THREE.Vector3(wx, wy, wz).project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * this.width,
      y: (-v.y * 0.5 + 0.5) * this.height,
    };
  }

  private getPortraitImg(id: string): HTMLImageElement {
    let img = this.portraitImages.get(id);
    if (!img) {
      img = new Image();
      img.src = getCreaturePortrait3D(id as Parameters<typeof getCreaturePortrait3D>[0]);
      this.portraitImages.set(id, img);
    }
    return img;
  }

  public render(engine: BattleEngine, nowMs: number): void {
    if (this.disposed) return;
    const t = nowMs * 0.001;

    // 1. Heroic ~31-degree anime RPG camera with gentle sway, impact shake, and combo zoom
    const zoom = engine.cutIn ? 1.45 : engine.dragMode !== 'none' ? 0.55 : 0;
    const shakeX = engine.screenShake > 0.2 ? (Math.random() - 0.5) * engine.screenShake * 0.06 : 0;
    const shakeY = engine.screenShake > 0.2 ? (Math.random() - 0.5) * engine.screenShake * 0.06 : 0;
    this.camera.position.set(
      Math.sin(t * 0.45) * 0.22 + shakeX,
      11.2 - zoom * 0.65 + shakeY,
      18.8 - zoom * 1.15
    );
    this.camera.lookAt(0, 0.55, 0.6);

    // Animate ambient floating clouds & corner prism obelisks
    this.clouds.forEach((c, i) => {
      c.position.x += 0.008 + (i % 3) * 0.003;
      if (c.position.x > 18) c.position.x = -18;
    });
    this.crystals.forEach((c, i) => {
      c.position.y = 1.35 + Math.sin(t * 1.8 + i) * 0.22;
      c.children[0].rotation.y = t * 0.9 + i;
    });

    // 2. Sync Friendly 3D Units
    const aliveUnitIds = new Set<string>();
    for (const u of engine.units) {
      if (!u.alive) continue;
      aliveUnitIds.add(u.uid);
      let node = this.unitNodes.get(u.uid);
      if (!node) {
        const rig = buildCreatureModel3D(u.def.id);
        const scale = u.isGuardian ? 1.65 : 1.24;
        rig.root.scale.setScalar(scale);

        const ring = new THREE.Mesh(
          this.ringGeo,
          new THREE.MeshBasicMaterial({
            color: ELEMENT_META[u.def.element].color,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.scale.setScalar(u.isGuardian ? 1.25 : 0.82);

        const pulseRing = new THREE.Mesh(
          this.ringGeo,
          new THREE.MeshBasicMaterial({
            color: 0xf59e0b,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
          })
        );
        pulseRing.rotation.x = -Math.PI / 2;

        const shadow = new THREE.Mesh(
          this.circleGeo,
          new THREE.MeshBasicMaterial({ color: 0x16233b, transparent: true, opacity: 0.26 })
        );
        shadow.rotation.x = -Math.PI / 2;
        shadow.scale.setScalar(u.isGuardian ? 0.95 : 0.64);

        this.scene.add(rig.root, ring, pulseRing, shadow);
        node = { rig, ring, pulseRing, shadow };
        this.unitNodes.set(u.uid, node);
      }

      const wp = arenaToWorld(u.x, u.y);
      node.rig.root.position.set(wp.x, 0.02, wp.z);
      // Heroic 3/4 diagonal stance so player admires their cute anime faces & wings!
      const sideTilt = wp.x < 0 ? 0.34 : -0.34;
      node.rig.root.rotation.y = sideTilt;

      node.shadow.position.set(wp.x, 0.02, wp.z);
      node.ring.position.set(wp.x, 0.035, wp.z);
      node.pulseRing.position.set(wp.x, 0.04, wp.z);

      const isReady = !u.isGuardian && u.prisma >= 100;
      const isLinked = engine.linkedUnits.includes(u);
      const ringMat = node.ring.material as THREE.MeshBasicMaterial;
      ringMat.color.set(isLinked ? '#ffffff' : isReady ? '#f59e0b' : ELEMENT_META[u.def.element].color);
      ringMat.opacity = isReady || u.isGuardian ? 0.95 : 0.35 + (u.prisma / 100) * 0.45;

      const pMat = node.pulseRing.material as THREE.MeshBasicMaterial;
      if (isReady || u.isGuardian) {
        const pulse = (Math.sin(t * 7 + u.bobPhase) + 1) * 0.5;
        node.pulseRing.scale.setScalar((u.isGuardian ? 1.35 : 0.92) + pulse * 0.28);
        pMat.opacity = 0.72 - pulse * 0.5;
      } else {
        pMat.opacity = 0;
      }

      animateRig3D(node.rig, u.bobPhase, u.attackAnim, u.hitFlash > 0, false, false);
    }

    for (const [uid, node] of this.unitNodes) {
      if (!aliveUnitIds.has(uid)) {
        this.scene.remove(node.rig.root, node.ring, node.pulseRing, node.shadow);
        this.unitNodes.delete(uid);
      }
    }

    // 3. Sync 3D Enemies & Bosses
    const aliveEnemyIds = new Set<string>();
    for (const e of engine.enemies) {
      aliveEnemyIds.add(e.uid);
      let node = this.enemyNodes.get(e.uid);
      if (!node) {
        const rig = buildEnemyModel3D(e.archetype);
        const scale = e.isBoss ? 1.58 : 1.12;
        rig.root.scale.setScalar(scale);

        const shadow = new THREE.Mesh(
          this.circleGeo,
          new THREE.MeshBasicMaterial({ color: 0x16233b, transparent: true, opacity: 0.28 })
        );
        shadow.rotation.x = -Math.PI / 2;
        shadow.scale.setScalar(e.isBoss ? 1.45 : 0.65);

        this.scene.add(rig.root, shadow);
        node = { rig, shadow };
        this.enemyNodes.set(e.uid, node);
      }
      const wp = arenaToWorld(e.x, e.y);
      node.rig.root.position.set(wp.x, 0.02, wp.z);
      node.rig.root.rotation.y = Math.sin(e.bobPhase * 0.4) * 0.14;
      node.shadow.position.set(wp.x, 0.02, wp.z);

      animateRig3D(node.rig, e.bobPhase, e.attackAnim, e.hitFlash > 0, e.freezeTimer > 0, true);
    }

    for (const [uid, node] of this.enemyNodes) {
      if (!aliveEnemyIds.has(uid)) {
        this.scene.remove(node.rig.root, node.shadow);
        this.enemyNodes.delete(uid);
      }
    }

    // 4. Dynamic 3D FX (Telegraphs, Constellation 3D Beam, Projectiles, Shockwave Rings, Particles)
    this.rebuildDynamicFX(engine, t);

    // 5. Render WebGL 3D Scene
    this.renderer.render(this.scene, this.camera);

    // 6. Render Crisp 2D HUD Overlay projected onto 3D positions
    this.renderHudOverlay(engine, t);
  }

  private rebuildDynamicFX(engine: BattleEngine, t: number): void {
    while (this.dynamicGroup.children.length > 0) {
      const child = this.dynamicGroup.children.pop()!;
      if (child instanceof THREE.Mesh && child.material instanceof THREE.Material) {
        child.material.dispose();
      }
    }

    // Telegraphs on 3D sanctuary floor
    for (const tel of engine.telegraphs) {
      const p = Math.min(1, tel.elapsed / tel.duration);
      const wp = arenaToWorld(tel.x, tel.y);
      if (tel.kind === 'circle') {
        const wr = (tel.radius / ARENA_W) * WORLD_W;
        const outer = new THREE.Mesh(
          this.circleGeo,
          new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.22 })
        );
        outer.rotation.x = -Math.PI / 2;
        outer.position.set(wp.x, 0.045, wp.z);
        outer.scale.setScalar(wr);
        this.dynamicGroup.add(outer);

        const fill = new THREE.Mesh(
          this.circleGeo,
          new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.44 })
        );
        fill.rotation.x = -Math.PI / 2;
        fill.position.set(wp.x, 0.055, wp.z);
        fill.scale.setScalar(Math.max(0.05, wr * p));
        this.dynamicGroup.add(fill);

        const border = new THREE.Mesh(
          this.ringGeo,
          new THREE.MeshBasicMaterial({ color: 0xdc2626, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
        );
        border.rotation.x = -Math.PI / 2;
        border.position.set(wp.x, 0.06, wp.z);
        border.scale.setScalar(wr);
        this.dynamicGroup.add(border);
      } else if (tel.kind === 'line' && tel.x2 !== undefined && tel.y2 !== undefined) {
        const wp2 = arenaToWorld(tel.x2, tel.y2);
        const dx = wp2.x - wp.x;
        const dz = wp2.z - wp.z;
        const len = Math.hypot(dx, dz);
        const ww = ((tel.width ?? 52) / ARENA_W) * WORLD_W;
        const beam = new THREE.Mesh(
          this.planeGeo,
          new THREE.MeshBasicMaterial({ color: tel.color, transparent: true, opacity: 0.24 + p * 0.38, depthWrite: false })
        );
        beam.scale.set(ww, len, 1);
        beam.rotation.x = -Math.PI / 2;
        beam.rotation.z = -Math.atan2(dx, dz);
        beam.position.set((wp.x + wp2.x) / 2, 0.05, (wp.z + wp2.z) / 2);
        this.dynamicGroup.add(beam);
      } else if (tel.kind === 'cross') {
        const ww = ((tel.width ?? 48) / ARENA_W) * WORLD_W;
        const m1 = new THREE.Mesh(
          this.planeGeo,
          new THREE.MeshBasicMaterial({ color: tel.color, transparent: true, opacity: 0.22 + p * 0.38, depthWrite: false })
        );
        m1.scale.set(ww, WORLD_D * 0.85, 1);
        m1.rotation.x = -Math.PI / 2;
        m1.position.set(wp.x, 0.05, 0);
        const m2 = new THREE.Mesh(
          this.planeGeo,
          new THREE.MeshBasicMaterial({ color: tel.color, transparent: true, opacity: 0.22 + p * 0.38, depthWrite: false })
        );
        m2.scale.set(WORLD_W * 0.92, ww, 1);
        m2.rotation.x = -Math.PI / 2;
        m2.position.set(0, 0.052, wp.z);
        this.dynamicGroup.add(m1, m2);
      }
    }

    // 3D Luminous Constellation Link Beam & Reposition Aim Ring!
    if (engine.dragMode === 'unit' && engine.dragUnit) {
      if (engine.linkedUnits.length >= 2) {
        const pts = engine.linkedUnits.map((u) => {
          const w = arenaToWorld(u.x, u.y);
          return new THREE.Vector3(w.x, 0.72, w.z);
        });
        if (engine.linkedUnits.length < 3) {
          const pw = arenaToWorld(engine.pointerX, engine.pointerY);
          pts.push(new THREE.Vector3(pw.x, 0.72, pw.z));
        }
        for (let i = 0; i < pts.length - 1; i++) {
          this.addBeam3D(pts[i], pts[i + 1], 0.13, 0xfbbf24, 0.95);
          this.addBeam3D(pts[i], pts[i + 1], 0.06, 0xffffff, 1.0);
        }
      } else {
        const uW = arenaToWorld(engine.dragUnit.x, engine.dragUnit.y);
        const cx = Math.max(38, Math.min(ARENA_W - 38, engine.pointerX));
        const cy = Math.max(210, Math.min(ARENA_H - 96, engine.pointerY));
        const pW = arenaToWorld(cx, cy);
        this.addBeam3D(
          new THREE.Vector3(uW.x, 0.28, uW.z),
          new THREE.Vector3(pW.x, 0.28, pW.z),
          0.06,
          engine.dragUnit.prisma >= 100 ? 0xfbbf24 : 0x38bdf8,
          0.85
        );
        // If dragging an ELO-ready hero, highlight valid combo teammates with glowing golden tethers!
        if (engine.dragUnit.prisma >= 100) {
          for (const partner of engine.units) {
            if (!partner.alive || partner.isGuardian || partner === engine.dragUnit || partner.prisma < 100) continue;
            const partW = arenaToWorld(partner.x, partner.y);
            const beacon = new THREE.Mesh(
              this.ringGeo,
              new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
            );
            beacon.rotation.x = -Math.PI / 2;
            beacon.position.set(partW.x, 0.09, partW.z);
            beacon.scale.setScalar(1.25 + Math.sin(t * 10) * 0.16);
            this.dynamicGroup.add(beacon);
          }
        }
        const targetDisc = new THREE.Mesh(
          this.ringGeo,
          new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
        );
        targetDisc.rotation.x = -Math.PI / 2;
        targetDisc.position.set(pW.x, 0.07, pW.z);
        targetDisc.scale.setScalar(0.75);
        this.dynamicGroup.add(targetDisc);
      }
    } else if (engine.dragMode === 'portal') {
      const px = Math.max(46, Math.min(ARENA_W - 46, engine.pointerX));
      const py = Math.max(105, Math.min(ARENA_H - 120, engine.pointerY));
      const pW = arenaToWorld(px, py);
      const portalDisc = new THREE.Mesh(
        this.circleGeo,
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.28 })
      );
      portalDisc.rotation.x = -Math.PI / 2;
      portalDisc.position.set(pW.x, 0.07, pW.z);
      portalDisc.scale.setScalar(2.7);
      const portalRing = new THREE.Mesh(
        this.ringGeo,
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.95, side: THREE.DoubleSide })
      );
      portalRing.rotation.x = -Math.PI / 2;
      portalRing.position.set(pW.x, 0.08, pW.z);
      portalRing.scale.setScalar(2.7 + Math.sin(t * 8) * 0.14);
      this.dynamicGroup.add(portalDisc, portalRing);
    }

    // 3D Collectible Rift Orbs (spin & bob on arena floor!)
    for (const orb of engine.orbs) {
      const wp = arenaToWorld(orb.x, orb.y);
      const col = orb.kind === 'prisma' ? 0xeab308 : orb.kind === 'heal' ? 0x10b981 : 0xf97316;
      const crystal = new THREE.Mesh(
        this.octaGeo,
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.7, roughness: 0.2 })
      );
      crystal.position.set(wp.x, 0.72 + Math.sin(orb.bobPhase) * 0.16, wp.z);
      crystal.rotation.y = orb.bobPhase * 0.9;
      crystal.rotation.x = 0.35;

      const orbRing = new THREE.Mesh(
        this.ringGeo,
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
      );
      orbRing.rotation.x = -Math.PI / 2;
      orbRing.position.set(wp.x, 0.06, wp.z);
      orbRing.scale.setScalar(0.85 + Math.sin(orb.bobPhase * 1.5) * 0.12);
      this.dynamicGroup.add(crystal, orbRing);
    }

    // 3D Boss/Elite Break Shield Ring & Stagger Halo
    for (const e of engine.enemies) {
      if (e.breakShield <= 0 && e.staggerTimer <= 0) continue;
      const wp = arenaToWorld(e.x, e.y);
      if (e.breakShield > 0) {
        const shieldRing = new THREE.Mesh(
          this.ringGeo,
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
        );
        shieldRing.rotation.x = -Math.PI / 2;
        shieldRing.position.set(wp.x, 0.08, wp.z);
        shieldRing.scale.setScalar(e.isBoss ? 1.85 : 1.15);
        this.dynamicGroup.add(shieldRing);
      } else if (e.staggerTimer > 0) {
        const stunRing = new THREE.Mesh(
          this.ringGeo,
          new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.95, side: THREE.DoubleSide })
        );
        stunRing.rotation.x = -Math.PI / 2;
        stunRing.position.set(wp.x, e.isBoss ? 2.5 : 1.55, wp.z);
        stunRing.scale.setScalar((e.isBoss ? 1.15 : 0.75) + Math.sin(t * 10) * 0.1);
        this.dynamicGroup.add(stunRing);
      }
    }

    // 3D Glowing Projectiles
    for (const pr of engine.projectiles) {
      const wp = arenaToWorld(pr.x, pr.y);
      const orb = new THREE.Mesh(
        this.sphereGeo,
        new THREE.MeshBasicMaterial({ color: pr.color })
      );
      orb.position.set(wp.x, 0.78, wp.z);
      orb.scale.setScalar((pr.radius / ARENA_W) * WORLD_W * 1.15);
      this.dynamicGroup.add(orb);

      const halo = new THREE.Mesh(
        this.sphereGeo,
        new THREE.MeshBasicMaterial({ color: pr.trailColor, transparent: true, opacity: 0.45 })
      );
      halo.position.set(wp.x, 0.78, wp.z);
      halo.scale.setScalar((pr.radius / ARENA_W) * WORLD_W * 1.85);
      this.dynamicGroup.add(halo);
    }

    // 3D Spectacular Spell VFX (Resonance Combos & Over-Summon!)
    for (const vfx of engine.spellVfx) {
      const p = Math.min(1, vfx.elapsed / vfx.duration);
      const fade = p < 0.72 ? 1 : Math.max(0, 1 - (p - 0.72) / 0.28);
      const wp = arenaToWorld(vfx.x, vfx.y);
      const colA = new THREE.Color(vfx.colorA);
      const colB = new THREE.Color(vfx.colorB);

      if (vfx.kind === 'meteor') {
        // Giant blazing 3D meteor crashing from sky + expanding magma shockwave crater!
        const impactP = Math.min(1, p / 0.42);
        if (impactP < 1) {
          const dropY = (1 - impactP) * 14 + 0.85;
          const dropX = wp.x + (1 - impactP) * 2.8;
          const dropZ = wp.z - (1 - impactP) * 2.2;
          const meteor = new THREE.Mesh(
            this.sphereGeo,
            new THREE.MeshBasicMaterial({ color: colA })
          );
          meteor.position.set(dropX, dropY, dropZ);
          meteor.scale.setScalar(1.15);
          const aura = new THREE.Mesh(
            this.sphereGeo,
            new THREE.MeshBasicMaterial({ color: colB, transparent: true, opacity: 0.55 })
          );
          aura.position.set(dropX, dropY, dropZ);
          aura.scale.setScalar(1.75);
          this.dynamicGroup.add(meteor, aura);
          // Blazing meteor tail beam
          this.addBeam3D(
            new THREE.Vector3(dropX, dropY, dropZ),
            new THREE.Vector3(dropX + 1.5, dropY + 4.5, dropZ - 1.2),
            0.42,
            colB.getHex(),
            0.55
          );
        } else {
          const blastP = (p - 0.42) / 0.58;
          const crater = new THREE.Mesh(
            this.circleGeo,
            new THREE.MeshBasicMaterial({ color: colA, transparent: true, opacity: (1 - blastP) * 0.55, depthWrite: false })
          );
          crater.rotation.x = -Math.PI / 2;
          crater.position.set(wp.x, 0.09, wp.z);
          crater.scale.setScalar(0.8 + blastP * 4.2);

          const dome = new THREE.Mesh(
            this.sphereGeo,
            new THREE.MeshBasicMaterial({ color: colB, transparent: true, opacity: (1 - blastP) * 0.5 })
          );
          dome.position.set(wp.x, 0.3, wp.z);
          dome.scale.set(1.2 + blastP * 3.0, 0.9 + blastP * 2.1, 1.2 + blastP * 3.0);

          const shockRing = new THREE.Mesh(
            this.ringGeo,
            new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: (1 - blastP) * 0.9, side: THREE.DoubleSide })
          );
          shockRing.rotation.x = -Math.PI / 2;
          shockRing.position.set(wp.x, 0.12, wp.z);
          shockRing.scale.setScalar(1.0 + blastP * 4.8);
          this.dynamicGroup.add(crater, dome, shockRing);
        }
      } else if (vfx.kind === 'tornado') {
        // Towering 3D spinning wind/flame vortex with 5 stacked luminous funnel rings + swirling shards!
        for (let i = 0; i < 6; i++) {
          const h = 0.25 + i * 0.72;
          const rad = (0.75 + i * 0.42) * (0.85 + Math.sin(p * Math.PI) * 0.35);
          const ring = new THREE.Mesh(
            this.ringGeo,
            new THREE.MeshBasicMaterial({
              color: i % 2 === 0 ? colA : colB,
              transparent: true,
              opacity: fade * 0.82,
              side: THREE.DoubleSide,
            })
          );
          ring.rotation.x = -Math.PI / 2 + Math.sin(t * 14 + i) * 0.16;
          ring.rotation.z = t * (10 + i * 2);
          ring.position.set(wp.x + Math.cos(t * 12 + i) * 0.16, h, wp.z + Math.sin(t * 12 + i) * 0.16);
          ring.scale.setScalar(rad);
          this.dynamicGroup.add(ring);
        }
        const coreCol = new THREE.Mesh(
          this.cylGeo,
          new THREE.MeshBasicMaterial({ color: colB, transparent: true, opacity: fade * 0.35 })
        );
        coreCol.position.set(wp.x, 2.2, wp.z);
        coreCol.scale.set(0.55, 4.4, 0.55);
        this.dynamicGroup.add(coreCol);
      } else if (vfx.kind === 'chain_lightning') {
        // Jagged segmented 3D lightning arcs jumping through enemies in mid-air!
        const pts = vfx.points && vfx.points.length >= 2 ? vfx.points : [{ x: vfx.x, y: vfx.y + 120 }, { x: vfx.x, y: vfx.y }];
        for (let i = 0; i < pts.length - 1; i++) {
          const w1 = arenaToWorld(pts[i].x, pts[i].y);
          const w2 = arenaToWorld(pts[i + 1].x, pts[i + 1].y);
          const pA = new THREE.Vector3(w1.x, 1.15, w1.z);
          const pB = new THREE.Vector3(w2.x, 1.15, w2.z);
          const segs = 4;
          let prev = pA;
          for (let s = 1; s <= segs; s++) {
            const frac = s / segs;
            const next = new THREE.Vector3().lerpVectors(pA, pB, frac);
            if (s < segs) {
              const jitter = Math.sin(t * 48 + i * 7 + s * 13) * 0.48;
              next.x += jitter;
              next.y += Math.cos(t * 42 + s * 9) * 0.36;
            }
            this.addBeam3D(prev, next, 0.14, colA.getHex(), fade * 0.92);
            this.addBeam3D(prev, next, 0.06, 0xffffff, fade);
            prev = next;
          }
          // Vertical sky thunderbolt strike onto each chained target!
          this.addBeam3D(
            new THREE.Vector3(w2.x, 0.1, w2.z),
            new THREE.Vector3(w2.x + Math.sin(t * 30 + i) * 0.35, 8.5, w2.z),
            0.16,
            colB.getHex(),
            fade * 0.8
          );
        }
      } else if (vfx.kind === 'frost_pillars') {
        // Cluster of 7 jagged translucent cyan 3D crystal spikes erupting from the sanctuary floor!
        const erupt = Math.min(1, p / 0.24);
        for (let i = 0; i < 7; i++) {
          const ang = (i / 6) * Math.PI * 2;
          const dist = i === 0 ? 0 : 1.75;
          const hScale = (i === 0 ? 1.35 : 0.82 + (i % 2) * 0.25) * erupt;
          const spike = new THREE.Mesh(
            this.coneGeo,
            new THREE.MeshBasicMaterial({
              color: i % 2 === 0 ? colA : colB,
              transparent: true,
              opacity: fade * 0.85,
            })
          );
          spike.position.set(wp.x + Math.cos(ang) * dist, 1.15 * hScale, wp.z + Math.sin(ang) * dist);
          spike.scale.set(0.85, Math.max(0.05, hScale), 0.85);
          spike.rotation.z = i === 0 ? 0 : -Math.cos(ang) * 0.28;
          spike.rotation.x = i === 0 ? 0 : Math.sin(ang) * 0.28;
          this.dynamicGroup.add(spike);
        }
        const frostRing = new THREE.Mesh(
          this.ringGeo,
          new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: fade * 0.9, side: THREE.DoubleSide })
        );
        frostRing.rotation.x = -Math.PI / 2;
        frostRing.position.set(wp.x, 0.1, wp.z);
        frostRing.scale.setScalar(1.2 + p * 3.1);
        this.dynamicGroup.add(frostRing);
      } else if (vfx.kind === 'solar_beam') {
        // Towering celestial light pillar crashing from the heavens + twin expanding sanctuary rings!
        const widthFactor = Math.sin(p * Math.PI) * 1.15 + 0.25;
        const outerBeam = new THREE.Mesh(
          this.cylGeo,
          new THREE.MeshBasicMaterial({ color: colA, transparent: true, opacity: fade * 0.45 })
        );
        outerBeam.position.set(wp.x, 7.2, wp.z);
        outerBeam.scale.set(1.25 * widthFactor, 14.5, 1.25 * widthFactor);

        const innerBeam = new THREE.Mesh(
          this.cylGeo,
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: fade * 0.9 })
        );
        innerBeam.position.set(wp.x, 7.2, wp.z);
        innerBeam.scale.set(0.52 * widthFactor, 14.5, 0.52 * widthFactor);

        const gRing = new THREE.Mesh(
          this.ringGeo,
          new THREE.MeshBasicMaterial({ color: colB, transparent: true, opacity: fade * 0.92, side: THREE.DoubleSide })
        );
        gRing.rotation.x = -Math.PI / 2;
        gRing.position.set(wp.x, 0.11, wp.z);
        gRing.scale.setScalar(1.2 + p * 4.2);
        this.dynamicGroup.add(outerBeam, innerBeam, gRing);
      } else if (vfx.kind === 'portal_rift') {
        // Giant Over-Summon 3D dimensional vortex opening beneath the Guardian!
        const openScale = Math.min(1, p / 0.28);
        for (let r = 0; r < 3; r++) {
          const ring = new THREE.Mesh(
            this.ringGeo,
            new THREE.MeshBasicMaterial({
              color: r === 1 ? 0xffffff : r === 0 ? colA : colB,
              transparent: true,
              opacity: fade * (0.9 - r * 0.15),
              side: THREE.DoubleSide,
            })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.rotation.z = t * (r % 2 === 0 ? 4.5 : -5.5);
          ring.position.set(wp.x, 0.08 + r * 0.12, wp.z);
          ring.scale.setScalar((3.8 - r * 0.95) * openScale);
          this.dynamicGroup.add(ring);
        }
        const pillar = new THREE.Mesh(
          this.cylGeo,
          new THREE.MeshBasicMaterial({ color: colB, transparent: true, opacity: fade * 0.35 })
        );
        pillar.position.set(wp.x, 4.8, wp.z);
        pillar.scale.set(1.8 * openScale, 9.6, 1.8 * openScale);
        this.dynamicGroup.add(pillar);
      }
    }

    // 3D Shockwaves & Sparkle Particles
    for (const pt of engine.particles) {
      if (pt.kind === 'petal') continue;
      const wp = arenaToWorld(pt.x, pt.y);
      if (pt.kind === 'ring') {
        const r = new THREE.Mesh(
          this.ringGeo,
          new THREE.MeshBasicMaterial({ color: pt.color, transparent: true, opacity: pt.alpha, side: THREE.DoubleSide })
        );
        r.rotation.x = -Math.PI / 2;
        r.position.set(wp.x, 0.12, wp.z);
        r.scale.setScalar((pt.size / ARENA_W) * WORLD_W);
        this.dynamicGroup.add(r);
      } else {
        const sp = new THREE.Mesh(
          this.sphereGeo,
          new THREE.MeshBasicMaterial({ color: pt.color, transparent: true, opacity: pt.alpha })
        );
        sp.position.set(wp.x, 0.65 + (1 - pt.alpha) * 0.9, wp.z);
        sp.scale.setScalar(0.11 + pt.size * 0.02);
        this.dynamicGroup.add(sp);
      }
    }
  }

  private addBeam3D(a: THREE.Vector3, b: THREE.Vector3, radius: number, color: number, opacity: number): void {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    if (len < 0.05) return;
    const mesh = new THREE.Mesh(
      this.cylGeo,
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity })
    );
    mesh.scale.set(radius, len, radius);
    mesh.position.copy(a).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    this.dynamicGroup.add(mesh);
  }

  private renderHudOverlay(engine: BattleEngine, t: number): void {
    const ctx = this.hudCtx;
    const sx = this.width / ARENA_W;
    const sy = this.height / ARENA_H;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, this.width, this.height);

    // Subtle slow-motion cinematic edge vignette when dragging
    if (engine.dragMode !== 'none') {
      const vg = ctx.createRadialGradient(
        this.width / 2,
        this.height / 2,
        this.width * 0.28,
        this.width / 2,
        this.height / 2,
        this.height * 0.65
      );
      vg.addColorStop(0, 'rgba(14, 30, 58, 0)');
      vg.addColorStop(1, 'rgba(14, 30, 58, 0.34)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // Project Collectible Rift Orb labels
    for (const orb of engine.orbs) {
      const wp = arenaToWorld(orb.x, orb.y);
      const sp = this.projectToHud(wp.x, 1.4, wp.z);
      const label = orb.kind === 'prisma' ? '⚡ PRISMA' : orb.kind === 'heal' ? '💚 CURA' : '🔥 FÚRIA';
      const col = orb.kind === 'prisma' ? '#b45309' : orb.kind === 'heal' ? '#047857' : '#c2410c';
      ctx.font = '900 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(label, sp.x, sp.y);
      ctx.fillStyle = col;
      ctx.fillText(label, sp.x, sp.y);
    }

    // Project HP bars, Break Shield bars & status icons above every 3D enemy
    for (const e of engine.enemies) {
      const wp = arenaToWorld(e.x, e.y);
      const sp = this.projectToHud(wp.x, e.isBoss ? 2.9 : e.isElite ? 1.95 : 1.55, wp.z);
      if (!e.isBoss && !e.isElite) {
        drawMiniBar(ctx, sp.x - 22, sp.y - 6, 44, 6, e.hp / e.maxHp, '#ef4444');
      }
      if (e.staggerTimer > 0) {
        ctx.font = '900 10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText('💥 QUEBRADO +75%', sp.x, sp.y - 14);
        ctx.fillStyle = '#d97706';
        ctx.fillText('💥 QUEBRADO +75%', sp.x, sp.y - 14);
      } else if (e.armorBreakTimer > 0 || e.burnTimer > 0 || e.freezeTimer > 0) {
        const icons = `${e.burnTimer > 0 ? '🔥' : ''}${e.freezeTimer > 0 ? '❄️' : ''}${e.armorBreakTimer > 0 ? '💔' : ''}`;
        ctx.font = '12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(icons, sp.x, sp.y - 12);
      }
    }

    // Project HP/Shield bars & Ready ELO badges onto 3D friendly heroes
    for (const u of engine.units) {
      if (!u.alive) continue;
      const wp = arenaToWorld(u.x, u.y);
      const baseSp = this.projectToHud(wp.x, 0.05, wp.z + 0.65);
      drawMiniBar(ctx, baseSp.x - 24, baseSp.y + 4, 48, 6, u.hp / u.maxHp, '#10b981', u.shield / u.maxHp);

      const topSp = this.projectToHud(wp.x, u.isGuardian ? 2.4 : 1.75, wp.z);
      const linkIdx = engine.linkedUnits.indexOf(u);
      if (linkIdx >= 0 && engine.linkedUnits.length >= 2) {
        ctx.beginPath();
        ctx.arc(topSp.x, topSp.y - 8, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(linkIdx + 1), topSp.x, topSp.y - 7.5);
      } else if (!u.isGuardian && u.prisma >= 100 && engine.dragMode === 'none') {
        ctx.font = '900 10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText('✦ ELO', topSp.x, topSp.y - 4);
        ctx.fillStyle = '#b45309';
        ctx.fillText('✦ ELO', topSp.x, topSp.y - 4);
      }
    }

    // Project Floating Combat Numbers & Alerts (clamped horizontally so wide banners never clip!)
    for (const ft of engine.texts) {
      const wp = arenaToWorld(ft.x, ft.y);
      const sp = this.projectToHud(wp.x, 1.85, wp.z);
      const pad = Math.min(this.width * 0.44, Math.max(24, ft.text.length * 4.7 * ft.scale));
      const tx = Math.max(pad, Math.min(this.width - pad, sp.x));
      ctx.save();
      ctx.globalAlpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
      ctx.font = `900 ${Math.round(13.5 * ft.scale)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(ft.text, tx, sp.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, tx, sp.y);
      ctx.restore();
    }

    // Screen-space Top HUD, Bottom Over-Summon Orb & Anime Cut-In Banner (scaled cleanly to arena logical coords)
    ctx.save();
    ctx.scale(sx, sy);
    this.drawTopHud(ctx, engine, t);
    this.drawBottomControls(ctx, engine, t);
    if (engine.cutIn) this.drawCutInBanner(ctx, engine);
    ctx.restore();

    ctx.restore();
  }

  private drawTopHud(ctx: CanvasRenderingContext2D, engine: BattleEngine, t: number): void {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(14, 12, 108, 30, 15);
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.font = '800 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`ONDA ${engine.waveIndex + 1} / ${engine.stage.waves.length}`, 68, 27.5);

    const boss = engine.enemies.find((e) => e.isBoss || e.isElite);
    if (boss) {
      const bx = 130;
      const bw = ARENA_W - bx - 14;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(bx, 8, bw, 46, 12);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.fillStyle = boss.isBoss ? '#b91c1c' : '#0369a1';
      ctx.font = '800 10.5px system-ui, sans-serif';
      ctx.textAlign = 'left';
      const shortName = boss.name.length > 18 ? boss.name.slice(0, 17) + '…' : boss.name;
      const statusLabel = boss.staggerTimer > 0 ? ' 💥+75%' : boss.breakShield > 0 ? ' 🛡️' : '';
      ctx.fillText(`${boss.isBoss ? '👑' : '★'} ${shortName}${statusLabel}`, bx + 10, 19);

      const barX = bx + 10;
      const barW = bw - 20;
      drawMiniBar(ctx, barX, 27, barW, 8, boss.hp / boss.maxHp, boss.enraged ? '#dc2626' : '#f97316');

      // 50% Boss Enrage threshold notch!
      if (boss.isBoss) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(barX + barW * 0.5 - 1, 26, 2, 10);
      }

      if (boss.maxBreakShield > 0) {
        drawMiniBar(
          ctx,
          barX,
          39,
          barW,
          5,
          boss.breakShield / boss.maxBreakShield,
          boss.staggerTimer > 0 ? '#fbbf24' : '#38bdf8'
        );
      }
    } else {
      const readyCount = engine.units.filter((u) => u.alive && !u.isGuardian && u.prisma >= 100).length;
      const tipText =
        engine.portalGems >= 3
          ? '🌀 Arraste o Portal ou [Espaço]!'
          : readyCount >= 2
            ? '✦ Elo Pronto! Ligue ou [E]'
            : '👆 Arraste p/ desviar & Orbes';
      ctx.fillStyle = readyCount >= 2 || engine.portalGems >= 3 ? '#fef3c7' : '#ffffff';
      ctx.beginPath();
      ctx.roundRect(130, 12, ARENA_W - 144, 30, 15);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = INK;
      ctx.font = '700 11.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(tipText, 130 + (ARENA_W - 144) / 2, 27.5);
    }

    // Dramatic Anime Boss Attack Alert Banner!
    if (engine.bossAlert) {
      const a = engine.bossAlert;
      const pulse = 0.85 + Math.sin(t * 22) * 0.15;
      ctx.save();
      ctx.globalAlpha = Math.min(1, a.timer * 2.5) * pulse;
      ctx.fillStyle = a.color;
      ctx.beginPath();
      ctx.roundRect(22, 60, ARENA_W - 44, 24, 10);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 10.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const alertTxt = a.text.length > 42 ? a.text.slice(0, 41) + '…' : a.text;
      ctx.fillText(alertTxt, ARENA_W / 2, 72.5);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawBottomControls(ctx: CanvasRenderingContext2D, engine: BattleEngine, t: number): void {
    ctx.save();
    if (engine.previewCombo) {
      const c = engine.previewCombo;
      const boxW = ARENA_W - 118;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(14, ARENA_H - 92, boxW, 64, 16);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = c.colorA;
      ctx.stroke();

      ctx.fillStyle = c.colorA;
      ctx.font = '900 13px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`✦ ${c.name}`, 24, ARENA_H - 70);

      ctx.fillStyle = '#334155';
      ctx.font = '700 10px system-ui, sans-serif';
      const desc = c.shortDesc.length > 35 ? c.shortDesc.slice(0, 34).trimEnd() + '…' : c.shortDesc;
      ctx.fillText(desc, 24, ARENA_H - 49);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.beginPath();
      ctx.roundRect(18, ARENA_H - 74, 176, 40, 20);
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.fillStyle = '#334155';
      ctx.font = '800 11px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('ELOS:', 30, ARENA_H - 54);

      for (let i = 0; i < 3; i++) {
        const gx = 84 + i * 32;
        const gy = ARENA_H - 54;
        const lit = i < engine.portalGems;
        ctx.beginPath();
        ctx.moveTo(gx, gy - 10);
        ctx.lineTo(gx + 9, gy);
        ctx.lineTo(gx, gy + 10);
        ctx.lineTo(gx - 9, gy);
        ctx.closePath();
        ctx.fillStyle = lit ? '#f59e0b' : '#e2e8f0';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
    }

    const hasGuardianActive = engine.units.some((u) => u.isGuardian && u.alive);
    const ready = engine.portalGems >= 3 && !hasGuardianActive;
    const pulse = ready ? Math.sin(t * 7) * 3 : 0;

    if (ready) {
      ctx.beginPath();
      ctx.arc(PORTAL_ORB_X, PORTAL_ORB_Y, PORTAL_ORB_R + 7 + pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.34)';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(PORTAL_ORB_X, PORTAL_ORB_Y, PORTAL_ORB_R, 0, Math.PI * 2);
    ctx.fillStyle = ready ? '#fef3c7' : '#e2e8f0';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = ready ? '#d97706' : '#64748b';
    ctx.stroke();

    // Draw 3D Studio Portrait clipped inside Guardian Orb!
    const img = this.getPortraitImg(engine.save.guardian);
    if (img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(PORTAL_ORB_X, PORTAL_ORB_Y, PORTAL_ORB_R - 3, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalAlpha = ready ? 1 : 0.55;
      ctx.drawImage(img, PORTAL_ORB_X - 31, PORTAL_ORB_Y - 31, 62, 62);
      ctx.restore();
    }

    // Pill label under Guardian Orb
    ctx.fillStyle = ready ? '#fef3c7' : '#ffffff';
    ctx.beginPath();
    ctx.roundRect(PORTAL_ORB_X - 28, PORTAL_ORB_Y + 18, 56, 16, 8);
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.fillStyle = ready ? '#92400e' : '#334155';
    ctx.font = '900 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hasGuardianActive ? 'EM CAMPO' : ready ? 'ESPAÇO!' : `${engine.portalGems}/3`, PORTAL_ORB_X, PORTAL_ORB_Y + 26.5);
    ctx.restore();
  }

  private drawCutInBanner(ctx: CanvasRenderingContext2D, engine: BattleEngine): void {
    const c = engine.cutIn;
    if (!c) return;
    const p = c.timer / c.duration;
    const slideIn = p < 0.16 ? p / 0.16 : p > 0.82 ? (1 - p) / 0.18 : 1;

    ctx.save();

    // Brief anime white impact flash in first 140ms!
    if (c.timer < 0.14) {
      const flashAlpha = (1 - c.timer / 0.14) * 0.52;
      ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
      ctx.fillRect(0, 0, ARENA_W, ARENA_H);
    }

    const y = 204;
    const h = 114;
    ctx.globalAlpha = Math.max(0, Math.min(1, slideIn));

    ctx.save();
    ctx.translate((1 - slideIn) * -140, 0);

    // Slanted manga cut-in ribbon
    const grad = ctx.createLinearGradient(0, y, ARENA_W, y + h);
    grad.addColorStop(0, c.colorA);
    grad.addColorStop(0.55, c.colorB);
    grad.addColorStop(1, '#16233b');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, y + 12);
    ctx.lineTo(ARENA_W, y - 8);
    ctx.lineTo(ARENA_W, y + h - 10);
    ctx.lineTo(0, y + h + 10);
    ctx.closePath();
    ctx.fill();

    // Animated diagonal manga speedlines clipped inside the ribbon!
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    for (let i = 0; i < 11; i++) {
      const ly = y + i * 11;
      const offset = ((c.timer * 760 + i * 73) % (ARENA_W + 140)) - 70;
      ctx.lineWidth = i % 3 === 0 ? 3.5 : 1.8;
      ctx.beginPath();
      ctx.moveTo(offset - 60, ly + 4);
      ctx.lineTo(offset + 75, ly - 5);
      ctx.stroke();
    }
    ctx.restore();

    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Enlarged glowing 3D character portraits bursting slightly past the ribbon edge!
    c.creatureIds.forEach((cid, i) => {
      const img = this.getPortraitImg(cid);
      if (img.complete && img.naturalWidth > 0) {
        const px = 14 + i * 40;
        const py = y + 14;
        const sz = 72;
        ctx.save();
        ctx.beginPath();
        ctx.arc(px + sz / 2, py + sz / 2, sz / 2, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.clip();
        ctx.drawImage(img, px, py, sz, sz);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(px + sz / 2, py + sz / 2, sz / 2, 0, Math.PI * 2);
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#fef08a';
        ctx.stroke();
      }
    });

    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 17.5px system-ui, sans-serif';
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.strokeText(c.title, ARENA_W - 14, y + 36);
    ctx.fillText(c.title, ARENA_W - 14, y + 36);

    ctx.font = '800 11.5px system-ui, sans-serif';
    ctx.strokeText(c.subtitle, ARENA_W - 14, y + 60);
    ctx.fillStyle = '#fef08a';
    ctx.fillText(c.subtitle, ARENA_W - 14, y + 60);

    if (c.quote) {
      ctx.font = 'italic 800 10.5px system-ui, sans-serif';
      const q = c.quote.length > 36 ? c.quote.slice(0, 35) + '…"' : c.quote;
      ctx.lineWidth = 3;
      ctx.strokeText(q, ARENA_W - 14, y + 86);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(q, ARENA_W - 14, y + 86);
    }

    ctx.restore();
    ctx.restore();
  }

  public dispose(): void {
    this.disposed = true;
    this.sphereGeo.dispose();
    this.ringGeo.dispose();
    this.circleGeo.dispose();
    this.cylGeo.dispose();
    this.coneGeo.dispose();
    this.planeGeo.dispose();
    this.octaGeo.dispose();
    this.renderer.dispose();
  }
}

function drawMiniBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  ratio: number,
  color: string,
  shieldRatio = 0
): void {
  ctx.save();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(x - 1, y - 1, w + 2, h + 2, 4);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(0, Math.min(1, ratio)) * w, h, 3);
  ctx.fill();

  if (shieldRatio > 0.01) {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(x, y, Math.min(1, shieldRatio) * w, h * 0.45, 2);
    ctx.fill();
  }
  ctx.restore();
}
