import { CREATURES, ELEMENT_META } from './data';
import type { CreatureVisualId, EnemyArchetype } from './types';

const INK = '#16233b';
const portraitCache = new Map<string, string>();

/**
 * Draws a crisp, cel-shaded stylized anime creature centered at (0, 0) with radius ~r.
 */
export function drawCreatureSprite(
  ctx: CanvasRenderingContext2D,
  id: CreatureVisualId,
  r: number,
  phase = 0,
  hitFlash = false
): void {
  const def = CREATURES[id];
  ctx.save();
  const breathe = Math.sin(phase) * (r * 0.045);
  ctx.translate(0, breathe);

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const strokeW = Math.max(1.8, r * 0.095);

  const fill = (color: string) => {
    ctx.fillStyle = hitFlash ? '#ffffff' : color;
    ctx.fill();
    ctx.lineWidth = strokeW;
    ctx.strokeStyle = INK;
    ctx.stroke();
  };

  // --- Back accessories (wings / tails / halos) ---
  if (id === 'kitsune_sol') {
    // Twin flame tails
    for (const side of [-1, 1]) {
      ctx.beginPath();
      const sway = Math.sin(phase * 1.4 + side) * r * 0.14;
      ctx.moveTo(side * r * 0.2, r * 0.4);
      ctx.quadraticCurveTo(side * r * 1.15, r * 0.25 + sway, side * r * 0.95, -r * 0.55 + sway);
      ctx.quadraticCurveTo(side * r * 0.45, -r * 0.15, side * r * 0.15, r * 0.2);
      ctx.closePath();
      fill(side === -1 ? def.primaryColor : def.accentColor);
    }
  } else if (id === 'zephyra' || id === 'ignis_rex' || id === 'aurelion' || id === 'sylphina' || id === 'lumina') {
    const flap = Math.sin(phase * 1.6) * r * 0.14;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.35, 0);
      ctx.quadraticCurveTo(side * r * 1.38, -r * 0.72 + flap, side * r * 1.18, r * 0.1 + flap);
      ctx.quadraticCurveTo(side * r * 0.85, r * 0.38 + flap * 0.6, side * r * 0.35, r * 0.28);
      ctx.closePath();
      fill(id === 'aurelion' ? '#fbbf24' : id === 'ignis_rex' ? '#f97316' : def.accentColor);
    }
  } else if (id === 'glacius') {
    // Crystal back shell
    ctx.beginPath();
    ctx.moveTo(-r * 0.95, r * 0.2);
    ctx.lineTo(-r * 0.65, -r * 0.85);
    ctx.lineTo(0, -r * 1.05);
    ctx.lineTo(r * 0.65, -r * 0.85);
    ctx.lineTo(r * 0.95, r * 0.2);
    ctx.closePath();
    fill('#38bdf8');
  }

  // --- Main Stylized Body / Head ---
  ctx.beginPath();
  ctx.ellipse(0, r * 0.08, r * 0.78, r * 0.72, 0, 0, Math.PI * 2);
  fill(def.secondaryColor);

  // Colored top hood / hair / crest shading (cel-shaded anime look)
  ctx.beginPath();
  ctx.arc(0, -r * 0.04, r * 0.76, Math.PI * 1.05, Math.PI * 1.95);
  ctx.quadraticCurveTo(0, -r * 0.1, -r * 0.75, -r * 0.04);
  ctx.closePath();
  fill(def.primaryColor);

  // --- Species-specific Ears / Horns / Crowns ---
  if (id === 'kitsune_sol' || id === 'voltlynx' || id === 'raijin_kiba') {
    // Sharp fox / lynx / wolf anime ears
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.24, -r * 0.56);
      ctx.lineTo(side * r * 0.72, -r * 1.12);
      ctx.lineTo(side * r * 0.68, -r * 0.32);
      ctx.closePath();
      fill(def.primaryColor);

      // Inner ear highlight
      ctx.beginPath();
      ctx.moveTo(side * r * 0.34, -r * 0.56);
      ctx.lineTo(side * r * 0.62, -r * 0.92);
      ctx.lineTo(side * r * 0.59, -r * 0.44);
      ctx.closePath();
      ctx.fillStyle = hitFlash ? '#ffffff' : def.accentColor;
      ctx.fill();
    }
  } else if (id === 'tsukimi') {
    // Tall crescent lunar rabbit ears + floating moon halo
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * r * 0.36, -r * 0.92, r * 0.19, r * 0.46, side * 0.18, 0, Math.PI * 2);
      fill(def.secondaryColor);
      ctx.beginPath();
      ctx.ellipse(side * r * 0.36, -r * 0.88, r * 0.09, r * 0.28, side * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = hitFlash ? '#ffffff' : '#67e8f9';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, -r * 1.02, r * 0.22, 0.4, Math.PI * 1.6);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = strokeW * 1.2;
    ctx.stroke();
  } else if (id === 'aurelion' || id === 'ignis_rex') {
    // Imperial dragon/phoenix golden horns + forehead gem
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.26, -r * 0.6);
      ctx.quadraticCurveTo(side * r * 0.78, -r * 1.15, side * r * 0.95, -r * 0.92);
      ctx.lineTo(side * r * 0.55, -r * 0.46);
      ctx.closePath();
      fill('#fbbf24');
    }
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.82);
    ctx.lineTo(r * 0.16, -r * 0.54);
    ctx.lineTo(0, -r * 0.36);
    ctx.lineTo(-r * 0.16, -r * 0.54);
    ctx.closePath();
    fill('#38bdf8');
  } else if (id === 'pyropup') {
    // Floppy volcanic pup ears
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * r * 0.72, -r * 0.05, r * 0.24, r * 0.42, side * -0.25, 0, Math.PI * 2);
      fill(def.primaryColor);
    }
  } else if (id === 'coralli') {
    // Coral fins + pearl tiara
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.55, -r * 0.25);
      ctx.lineTo(side * r * 1.08, -r * 0.55);
      ctx.lineTo(side * r * 0.92, r * 0.05);
      ctx.closePath();
      fill(def.accentColor);
    }
    ctx.beginPath();
    ctx.arc(0, -r * 0.62, r * 0.16, 0, Math.PI * 2);
    fill('#fef3c7');
  } else if (id === 'lumina' || id === 'sylphina') {
    // Floating golden star halo
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.94, r * 0.44, r * 0.14, 0, 0, Math.PI * 2);
    ctx.lineWidth = strokeW * 1.15;
    ctx.strokeStyle = '#fbbf24';
    ctx.stroke();
  }

  // --- Expressive Anime Eyes ---
  const eyeY = r * 0.08;
  const eyeX = r * 0.29;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * eyeX, eyeY, r * 0.14, r * 0.19, 0, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();

    // Iris color
    ctx.beginPath();
    ctx.ellipse(side * eyeX, eyeY + r * 0.04, r * 0.09, r * 0.11, 0, 0, Math.PI * 2);
    ctx.fillStyle = hitFlash ? '#ffffff' : def.accentColor;
    ctx.fill();

    // Anime specular shine
    ctx.beginPath();
    ctx.arc(side * eyeX - r * 0.04, eyeY - r * 0.06, r * 0.055, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  // Cute anime mouth / scarf accent
  ctx.beginPath();
  ctx.arc(0, r * 0.26, r * 0.1, 0.15, Math.PI - 0.15);
  ctx.lineWidth = Math.max(1.4, strokeW * 0.7);
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Scarf / collar ribbon
  ctx.beginPath();
  ctx.roundRect(-r * 0.56, r * 0.48, r * 1.12, r * 0.24, r * 0.12);
  fill(def.accentColor);

  ctx.restore();
}

export function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  archetype: EnemyArchetype,
  r: number,
  phase = 0,
  hitFlash = false,
  frozen = false,
  enraged = false
): void {
  ctx.save();
  const bob = Math.sin(phase) * (r * 0.06);
  ctx.translate(0, bob);
  const strokeW = Math.max(2, r * 0.09);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const fill = (color: string) => {
    ctx.fillStyle = hitFlash ? '#ffffff' : frozen ? '#7dd3fc' : color;
    ctx.fill();
    ctx.lineWidth = strokeW;
    ctx.strokeStyle = enraged ? '#dc2626' : INK;
    ctx.stroke();
  };

  if (archetype === 'boss_solar_dragon') {
    // Massive boss dragon wings
    const flap = Math.sin(phase * 1.4) * r * 0.18;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.4, -r * 0.1);
      ctx.lineTo(side * r * 1.45, -r * 0.85 + flap);
      ctx.lineTo(side * r * 1.25, r * 0.22 + flap);
      ctx.lineTo(side * r * 0.42, r * 0.35);
      ctx.closePath();
      fill(enraged ? '#dc2626' : '#ea580c');
    }
    // Armored body
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.86, r * 0.78, 0, 0, Math.PI * 2);
    fill('#334155');
    // Horns
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.35, -r * 0.55);
      ctx.lineTo(side * r * 0.88, -r * 1.05);
      ctx.lineTo(side * r * 0.65, -r * 0.3);
      ctx.closePath();
      fill('#f59e0b');
    }
  } else if (archetype === 'serpent_frost') {
    // Coiled glacial serpent
    ctx.beginPath();
    ctx.arc(0, r * 0.15, r * 0.88, 0, Math.PI * 2);
    fill('#0ea5e9');
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.5, -r * 0.35);
      ctx.lineTo(side * r * 1.08, -r * 0.72);
      ctx.lineTo(side * r * 0.8, 0);
      ctx.closePath();
      fill('#bae6fd');
    }
  } else if (archetype === 'golem_moss') {
    // Chunky stone boss golem
    ctx.beginPath();
    ctx.roundRect(-r * 0.86, -r * 0.78, r * 1.72, r * 1.56, r * 0.32);
    fill('#64748b');
    // Moss cap
    ctx.beginPath();
    ctx.roundRect(-r * 0.82, -r * 0.82, r * 1.64, r * 0.48, r * 0.24);
    fill('#22c55e');
  } else if (archetype === 'slime_moss') {
    ctx.beginPath();
    ctx.arc(0, r * 0.12, r * 0.82, Math.PI, 0);
    ctx.quadraticCurveTo(r * 0.88, r * 0.76, 0, r * 0.76);
    ctx.quadraticCurveTo(-r * 0.88, r * 0.76, -r * 0.82, r * 0.12);
    ctx.closePath();
    fill('#4ade80');
  } else if (archetype === 'crab_frost') {
    ctx.beginPath();
    ctx.ellipse(0, r * 0.08, r * 0.86, r * 0.64, 0, 0, Math.PI * 2);
    fill('#38bdf8');
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(side * r * 0.9, -r * 0.22, r * 0.32, 0, Math.PI * 2);
      fill('#0284c7');
    }
  } else {
    // Wolf / Drake / Wisp
    const bodyCol =
      archetype === 'wolf_ember' ? '#f97316' : archetype === 'drake_ash' ? '#dc2626' : '#eab308';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.78, r * 0.72, 0, 0, Math.PI * 2);
    fill(bodyCol);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.24, -r * 0.5);
      ctx.lineTo(side * r * 0.72, -r * 0.95);
      ctx.lineTo(side * r * 0.62, -r * 0.22);
      ctx.closePath();
      fill('#1e293b');
    }
  }

  // Fierce glowing enemy eyes
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * r * 0.14, -r * 0.04);
    ctx.lineTo(side * r * 0.44, -r * 0.16);
    ctx.lineTo(side * r * 0.38, r * 0.1);
    ctx.closePath();
    ctx.fillStyle = enraged ? '#fef08a' : '#fef3c7';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.2, strokeW * 0.6);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Generates a cached high-DPI data URL portrait of any creature for UI cards (Gacha, Team, Codex).
 */
export function getCreaturePortrait(id: CreatureVisualId, size = 128): string {
  const key = `${id}_${size}`;
  const cached = portraitCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const def = CREATURES[id];
  const el = ELEMENT_META[def.element];

  // Vibrant sunlit anime card backdrop
  const grad = ctx.createRadialGradient(size * 0.5, size * 0.38, size * 0.08, size * 0.5, size * 0.5, size * 0.62);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.55, el.bg);
  grad.addColorStop(1, def.primaryColor + '55');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle decorative celestial ring
  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.54, size * 0.36, 0, Math.PI * 2);
  ctx.strokeStyle = def.primaryColor + '44';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.save();
  ctx.translate(size * 0.5, size * 0.58);
  drawCreatureSprite(ctx, id, size * 0.27, 0.3, false);
  ctx.restore();

  const url = canvas.toDataURL('image/png');
  portraitCache.set(key, url);
  return url;
}
