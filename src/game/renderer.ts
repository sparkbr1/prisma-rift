import { drawCreatureSprite, drawEnemySprite } from './creatureArt';
import { ELEMENT_META } from './data';
import { ARENA_H, ARENA_W, BattleEngine, PORTAL_ORB_R, PORTAL_ORB_X, PORTAL_ORB_Y } from './engine';

const INK = '#16233b';

export function renderArena(ctx: CanvasRenderingContext2D, engine: BattleEngine, nowMs: number): void {
  const t = nowMs * 0.001;
  ctx.save();

  // Camera micro-shake on heavy impacts & Over-Summon
  if (engine.screenShake > 0.2) {
    const sx = (Math.random() - 0.5) * engine.screenShake;
    const sy = (Math.random() - 0.5) * engine.screenShake;
    ctx.translate(sx, sy);
  }

  // 1. Vibrant Cel-Shaded Sky Sanctuary Backdrop
  drawSkyArenaBackdrop(ctx, engine.stage.theme, t);

  // 2. Telegraphed Enemy Danger Zones (drawn on ground below units)
  for (const tel of engine.telegraphs) {
    const progress = Math.min(1, tel.elapsed / tel.duration);
    ctx.save();
    if (tel.kind === 'circle') {
      ctx.beginPath();
      ctx.arc(tel.x, tel.y, tel.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.85)';
      ctx.stroke();

      // Filling inner blast ring showing exact detonation timing
      ctx.beginPath();
      ctx.arc(tel.x, tel.y, tel.radius * progress, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.34)';
      ctx.fill();
    } else if (tel.kind === 'line' && tel.x2 !== undefined && tel.y2 !== undefined) {
      const w = tel.width ?? 52;
      ctx.beginPath();
      ctx.moveTo(tel.x, tel.y);
      ctx.lineTo(tel.x2, tel.y2);
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.18)';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(tel.x, tel.y);
      ctx.lineTo(tel.x2, tel.y2);
      ctx.lineWidth = w * progress;
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.36)';
      ctx.stroke();
    } else if (tel.kind === 'cross') {
      const w = tel.width ?? 48;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
      ctx.fillRect(tel.x - w / 2, 70, w, ARENA_H - 130);
      ctx.fillRect(20, tel.y - w / 2, ARENA_W - 40, w);
      const pw = w * progress;
      ctx.fillStyle = 'rgba(239, 68, 68, 0.36)';
      ctx.fillRect(tel.x - pw / 2, 70, pw, ARENA_H - 130);
      ctx.fillRect(20, tel.y - pw / 2, ARENA_W - 40, pw);
    }
    ctx.restore();
  }

  // 3. Slow-motion tactical focus veil when dragging a unit or aiming portal
  if (engine.dragMode !== 'none') {
    ctx.fillStyle = 'rgba(14, 30, 58, 0.24)';
    ctx.fillRect(0, 0, ARENA_W, ARENA_H);
  }

  // 4. Subtle link suggestion line when >= 2 units have 100% Prisma and player isn't dragging yet
  const readyUnits = engine.units.filter((u) => u.alive && !u.isGuardian && u.prisma >= 100);
  if (readyUnits.length >= 2 && engine.dragMode === 'none') {
    ctx.save();
    ctx.setLineDash([7, 7]);
    ctx.lineDashOffset = -t * 28;
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.beginPath();
    ctx.moveTo(readyUnits[0].x, readyUnits[0].y);
    ctx.lineTo(readyUnits[1].x, readyUnits[1].y);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Active Gesture Overlays (Reposition marker OR Constellation Resonance Link OR Portal Aim)
  if (engine.dragMode === 'unit' && engine.dragUnit) {
    if (engine.linkedUnits.length >= 2) {
      // Glowing Constellation Chain!
      ctx.save();
      ctx.beginPath();
      engine.linkedUnits.forEach((u, idx) => {
        if (idx === 0) ctx.moveTo(u.x, u.y);
        else ctx.lineTo(u.x, u.y);
      });
      if (engine.linkedUnits.length < 3) {
        ctx.lineTo(engine.pointerX, engine.pointerY);
      }
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.38)';
      ctx.stroke();

      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // Order badges (1, 2, 3)
      engine.linkedUnits.forEach((u, idx) => {
        ctx.beginPath();
        ctx.arc(u.x, u.y - 34, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(idx + 1), u.x, u.y - 33.5);
      });
      ctx.restore();
    } else {
      // Single-unit drag: show smooth reposition preview + highlight linkable allies if Prisma is 100%
      const clampedX = Math.max(38, Math.min(ARENA_W - 38, engine.pointerX));
      const clampedY = Math.max(210, Math.min(ARENA_H - 96, engine.pointerY));
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(engine.dragUnit.x, engine.dragUnit.y);
      ctx.lineTo(clampedX, clampedY);
      ctx.lineWidth = 3;
      ctx.strokeStyle = engine.dragUnit.prisma >= 100 ? '#fbbf24' : '#38bdf8';
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(clampedX, clampedY, 22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#0284c7';
      ctx.stroke();
      ctx.restore();
    }
  } else if (engine.dragMode === 'portal') {
    const px = Math.max(46, Math.min(ARENA_W - 46, engine.pointerX));
    const py = Math.max(105, Math.min(ARENA_H - 120, engine.pointerY));
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, 92, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = '#f59e0b';
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(px, py, 24 + Math.sin(t * 9) * 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(254, 243, 199, 0.7)';
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.stroke();
    ctx.restore();
  }

  // 6. Enemies (sorted by y)
  const sortedEnemies = [...engine.enemies].sort((a, b) => a.y - b.y);
  for (const e of sortedEnemies) {
    // Ground shadow
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + e.radius * 0.72, e.radius * 0.85, e.radius * 0.3, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(22, 35, 59, 0.22)';
    ctx.fill();

    ctx.save();
    ctx.translate(e.x, e.y);
    drawEnemySprite(ctx, e.archetype, e.radius, e.bobPhase, e.hitFlash > 0, e.freezeTimer > 0, e.enraged);
    ctx.restore();

    // Status badges
    if (e.armorBreakTimer > 0 || e.burnTimer > 0 || e.freezeTimer > 0) {
      const icons = `${e.burnTimer > 0 ? '🔥' : ''}${e.freezeTimer > 0 ? '❄️' : ''}${e.armorBreakTimer > 0 ? '💔' : ''}`;
      ctx.font = '12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(icons, e.x, e.y - e.radius - 15);
    }

    // Enemy HP bar (normal enemies; Boss gets top HUD bar too)
    if (!e.isBoss) {
      drawMiniBar(ctx, e.x - 22, e.y - e.radius - 10, 44, 6, e.hp / e.maxHp, '#ef4444');
    }
  }

  // 7. Friendly Units (sorted by y)
  const sortedUnits = [...engine.units].filter((u) => u.alive).sort((a, b) => a.y - b.y);
  for (const u of sortedUnits) {
    const r = u.isGuardian ? 34 : 23;
    const isReady = !u.isGuardian && u.prisma >= 100;
    const isLinked = engine.linkedUnits.includes(u);

    // Ground shadow
    ctx.beginPath();
    ctx.ellipse(u.x, u.y + r * 0.74, r * 0.9, r * 0.32, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(22, 35, 59, 0.22)';
    ctx.fill();

    // Prisma radial ring around base
    if (!u.isGuardian) {
      const ringR = r + 7;
      ctx.beginPath();
      ctx.arc(u.x, u.y + 4, ringR, 0, Math.PI * 2);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.stroke();

      const pct = Math.min(1, u.prisma / 100);
      ctx.beginPath();
      ctx.arc(u.x, u.y + 4, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.lineWidth = isReady ? 4.5 : 3.5;
      ctx.strokeStyle = isLinked ? '#ffffff' : isReady ? '#f59e0b' : ELEMENT_META[u.def.element].color;
      ctx.stroke();

      if (isReady) {
        const pulse = (Math.sin(t * 7 + u.bobPhase) + 1) * 0.5;
        ctx.beginPath();
        ctx.arc(u.x, u.y + 4, ringR + 3 + pulse * 4, 0, Math.PI * 2);
        ctx.lineWidth = 2;
        ctx.strokeStyle = `rgba(245, 158, 11, ${0.7 - pulse * 0.45})`;
        ctx.stroke();
      }
    } else {
      // Guardian celestial portal aura
      ctx.beginPath();
      ctx.arc(u.x, u.y + 4, r + 9 + Math.sin(t * 6) * 2, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#f59e0b';
      ctx.stroke();
    }

    // Creature sprite
    ctx.save();
    ctx.translate(u.x, u.y);
    drawCreatureSprite(ctx, u.def.id, r, u.bobPhase, u.hitFlash > 0);
    ctx.restore();

    // HP & Shield bar
    drawMiniBar(ctx, u.x - 24, u.y + r + 8, 48, 6, u.hp / u.maxHp, '#10b981', u.shield / u.maxHp);

    // Ready "ELO!" micro-tag
    if (isReady && engine.dragMode === 'none') {
      ctx.save();
      ctx.font = '800 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#92400e';
      ctx.fillText('✦ ELO', u.x, u.y - r - 8);
      ctx.restore();
    }
  }

  // 8. Projectiles
  for (const p of engine.projectiles) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius + 3, 0, Math.PI * 2);
    ctx.fillStyle = p.trailColor + '88';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();
  }

  // 9. Particles
  for (const pt of engine.particles) {
    ctx.save();
    ctx.globalAlpha = pt.alpha;
    if (pt.kind === 'ring') {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = pt.color;
      ctx.stroke();
    } else if (pt.kind === 'petal') {
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.angle ?? 0);
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fillStyle = pt.color;
      ctx.fill();
    } else if (pt.kind === 'star') {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.restore();
  }

  // 10. Floating Combat Texts
  for (const ft of engine.texts) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
    ctx.font = `900 ${Math.round(14 * ft.scale)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  // 11. Top Boss Bar + Wave Pill
  drawTopHud(ctx, engine);

  // 12. Bottom Over-Summon Portal Orb & Combo Preview Pill
  drawBottomControls(ctx, engine, t);

  // 13. Anime Cut-in Flash Banner (Resonance Link or Over-Summon!)
  if (engine.cutIn) {
    drawCutInBanner(ctx, engine);
  }

  ctx.restore();
}

function drawSkyArenaBackdrop(ctx: CanvasRenderingContext2D, theme: 'meadow' | 'crystal' | 'altar', t: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, ARENA_H);
  if (theme === 'crystal') {
    sky.addColorStop(0, '#bae6fd');
    sky.addColorStop(0.45, '#e0f2fe');
    sky.addColorStop(1, '#cffafe');
  } else if (theme === 'altar') {
    sky.addColorStop(0, '#fed7aa');
    sky.addColorStop(0.42, '#fef3c7');
    sky.addColorStop(1, '#fde68a');
  } else {
    sky.addColorStop(0, '#93c5fd');
    sky.addColorStop(0.38, '#e0f2fe');
    sky.addColorStop(1, '#d1fae5');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ARENA_W, ARENA_H);

  // Drifting sunlit clouds in upper sky
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t * (10 + i * 4) + i * 155) % (ARENA_W + 120)) - 60;
    const cy = 48 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 42, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 22, cy - 5, 28, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sunlit Sanctuary Terrace Platform
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(16, 74, ARENA_W - 32, ARENA_H - 96, 28);
  ctx.fillStyle = theme === 'crystal' ? '#f0f9ff' : theme === 'altar' ? '#fffbeb' : '#f8fafc';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#cbd5e1';
  ctx.stroke();

  // Decorative sanctuary inner ring & tactical dividing arc
  ctx.beginPath();
  ctx.arc(ARENA_W / 2, 330, 124, 0, Math.PI * 2);
  ctx.strokeStyle =
    theme === 'crystal'
      ? 'rgba(6, 182, 212, 0.16)'
      : theme === 'altar'
        ? 'rgba(245, 158, 11, 0.18)'
        : 'rgba(16, 185, 129, 0.16)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(ARENA_W / 2, 330, 82, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.stroke();

  // Friendly tactical zone soft tint at bottom
  ctx.beginPath();
  ctx.roundRect(22, 355, ARENA_W - 44, ARENA_H - 385, 22);
  ctx.fillStyle =
    theme === 'crystal'
      ? 'rgba(186, 230, 253, 0.24)'
      : theme === 'altar'
        ? 'rgba(254, 215, 170, 0.22)'
        : 'rgba(167, 243, 208, 0.22)';
  ctx.fill();
  ctx.restore();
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

function drawTopHud(ctx: CanvasRenderingContext2D, engine: BattleEngine): void {
  // Wave pill top-left
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(16, 14, 108, 30, 15);
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`ONDA ${engine.waveIndex + 1} / ${engine.stage.waves.length}`, 70, 29.5);

  // Boss HP bar if present
  const boss = engine.enemies.find((e) => e.isBoss);
  if (boss) {
    const bx = 134;
    const bw = ARENA_W - bx - 16;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(bx, 12, bw, 36, 12);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = '#b91c1c';
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`👑 ${boss.name}`, bx + 10, 23);

    drawMiniBar(ctx, bx + 10, 32, bw - 20, 9, boss.hp / boss.maxHp, boss.enraged ? '#dc2626' : '#f97316');
  } else {
    // Slow-mo / gesture tip pill top-right
    const readyCount = engine.units.filter((u) => u.alive && !u.isGuardian && u.prisma >= 100).length;
    const tipText =
      engine.portalGems >= 3
        ? '🌀 Arraste o Portal!'
        : readyCount >= 2
          ? '✦ Ligue 2+ criaturas!'
          : '👆 Arraste para desviar';
    ctx.fillStyle = readyCount >= 2 || engine.portalGems >= 3 ? '#fef3c7' : '#ffffff';
    ctx.beginPath();
    ctx.roundRect(134, 14, ARENA_W - 150, 30, 15);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tipText, 134 + (ARENA_W - 150) / 2, 29.5);
  }
  ctx.restore();
}

function drawBottomControls(ctx: CanvasRenderingContext2D, engine: BattleEngine, t: number): void {
  ctx.save();

  // Live Combo Preview Banner while linking!
  if (engine.previewCombo) {
    const c = engine.previewCombo;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(22, ARENA_H - 94, ARENA_W - 116, 66, 16);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = c.colorA;
    ctx.stroke();

    ctx.fillStyle = c.colorA;
    ctx.font = '900 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`✦ ${c.name}`, 34, ARENA_H - 72);

    ctx.fillStyle = '#334155';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillText(c.shortDesc.slice(0, 44), 34, ARENA_H - 50);
  } else if (engine.hasGuardian) {
    // 3 Over-Summon Resonance Gems tray on bottom-left
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.roundRect(22, ARENA_H - 74, 176, 40, 20);
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = '800 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('ELOS:', 34, ARENA_H - 54);

    for (let i = 0; i < 3; i++) {
      const gx = 88 + i * 32;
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

  // Guardian Over-Summon Portal Orb (bottom-right)
  if (!engine.hasGuardian) {
    ctx.restore();
    return;
  }
  const hasGuardianActive = engine.units.some((u) => u.isGuardian && u.alive);
  const ready = engine.portalGems >= 3 && !hasGuardianActive;
  const pulse = ready ? Math.sin(t * 7) * 3 : 0;

  if (ready) {
    ctx.beginPath();
    ctx.arc(PORTAL_ORB_X, PORTAL_ORB_Y, PORTAL_ORB_R + 7 + pulse, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
    ctx.fill();
  }

  ctx.beginPath();
  ctx.arc(PORTAL_ORB_X, PORTAL_ORB_Y, PORTAL_ORB_R, 0, Math.PI * 2);
  ctx.fillStyle = ready ? '#fef3c7' : '#e2e8f0';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = ready ? '#d97706' : '#64748b';
  ctx.stroke();

  // Mini guardian sprite inside orb
  ctx.save();
  ctx.translate(PORTAL_ORB_X, PORTAL_ORB_Y - 2);
  ctx.globalAlpha = ready ? 1 : 0.45;
  drawCreatureSprite(ctx, engine.save.guardian, 17, t * 3, false);
  ctx.restore();

  ctx.fillStyle = ready ? '#92400e' : '#475569';
  ctx.font = '900 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(hasGuardianActive ? 'EM CAMPO' : ready ? 'PORTAL!' : `${engine.portalGems}/3`, PORTAL_ORB_X, PORTAL_ORB_Y + 25);

  ctx.restore();
}

function drawCutInBanner(ctx: CanvasRenderingContext2D, engine: BattleEngine): void {
  const c = engine.cutIn;
  if (!c) return;
  const p = c.timer / c.duration;
  const slideIn = p < 0.18 ? p / 0.18 : p > 0.8 ? (1 - p) / 0.2 : 1;

  ctx.save();
  const y = 215;
  const h = 104;
  ctx.globalAlpha = Math.max(0, Math.min(1, slideIn));

  // Diagonal anime speed strip
  ctx.save();
  ctx.translate((1 - slideIn) * -120, 0);
  const grad = ctx.createLinearGradient(0, y, ARENA_W, y + h);
  grad.addColorStop(0, c.colorA);
  grad.addColorStop(1, c.colorB);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, y + 10);
  ctx.lineTo(ARENA_W, y - 6);
  ctx.lineTo(ARENA_W, y + h - 8);
  ctx.lineTo(0, y + h + 8);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // White speed lines
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const ly = y + 14 + i * 15;
    ctx.beginPath();
    ctx.moveTo(10, ly);
    ctx.lineTo(ARENA_W - 10, ly - 5);
    ctx.stroke();
  }

  // Linked creature silhouettes on left of banner
  c.creatureIds.forEach((cid, i) => {
    ctx.save();
    ctx.translate(46 + i * 38, y + h * 0.54);
    drawCreatureSprite(ctx, cid, 24, p * 8, false);
    ctx.restore();
  });

  // Dramatic Anime Skill Title
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.strokeText(c.title, ARENA_W - 18, y + 46);
  ctx.fillText(c.title, ARENA_W - 18, y + 46);

  ctx.font = '800 12px system-ui, sans-serif';
  ctx.strokeText(c.subtitle, ARENA_W - 18, y + 72);
  ctx.fillStyle = '#fef3c7';
  ctx.fillText(c.subtitle, ARENA_W - 18, y + 72);
  ctx.restore();
  ctx.restore();
}
