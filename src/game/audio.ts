import { settings } from './settings';

// Lightweight Web Audio API sound synthesizer (zero external assets required)
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastHitMs = 0;
  private resuming = false;
  public muted = false;

  private ensure(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.12;
      const gain = this.ctx.createGain();
      gain.gain.value = 0.92;
      gain.connect(comp);
      comp.connect(this.ctx.destination);
      this.masterGain = gain;
    }
    if (this.ctx.state !== 'running' && !this.resuming) this.resume();
    return this.ctx;
  }

  private resume(): void {
    if (!this.ctx) return;
    this.resuming = true;
    this.ctx
      .resume()
      .catch(() => {})
      .finally(() => {
        this.resuming = false;
      });
  }

  /** Chame dentro de um toque: é a única hora em que o iPhone libera o som. */
  public unlock(): void {
    const ctx = this.ensure();
    if (ctx && ctx.state !== 'running') this.resume();
  }

  /** Saída compartilhada com a trilha, para passar pelo mesmo compressor. */
  public output(): { ctx: AudioContext; node: GainNode } | null {
    const ctx = this.ensure();
    return ctx && this.masterGain ? { ctx, node: this.masterGain } : null;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const length = Math.floor(ctx.sampleRate * 0.25);
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.12,
    delay = 0
  ): void {
    if (!settings.effects) return;
    const ctx = this.ensure();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.012, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noise(
    duration: number,
    filterFreq: number,
    filterType: BiquadFilterType = 'bandpass',
    gainPeak = 0.08,
    delay = 0
  ): void {
    if (!settings.effects) return;
    const ctx = this.ensure();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  playSelect(): void {
    this.tone(540, 720, 0.075, 'triangle', 0.08);
  }

  playCooldownTick(): void {
    this.tone(240, 180, 0.055, 'triangle', 0.05);
  }

  playDodgeDash(): void {
    this.noise(0.11, 1400, 'highpass', 0.055);
    this.tone(360, 680, 0.1, 'sine', 0.065);
  }

  playLinkNode(count: number): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const base = notes[Math.min(notes.length - 1, Math.max(0, count - 1))];
    this.tone(base, base * 1.14, 0.18, 'triangle', 0.13);
    this.tone(base * 1.5, base * 1.54, 0.15, 'sine', 0.075, 0.018);
    if (count >= 3) {
      this.tone(base * 2, base * 2.04, 0.2, 'triangle', 0.08, 0.04);
    }
  }

  playPerfectDodge(isClutch = false): void {
    this.tone(660, 1320, 0.16, 'sine', 0.11);
    this.tone(990, 1480, 0.18, 'triangle', 0.095, 0.045);
    if (isClutch) {
      // Clutch last-moment dodge: crisp time-snap + crystalline chord + bass punch
      this.tone(175, 58, 0.18, 'sine', 0.14);
      this.noise(0.08, 2800, 'highpass', 0.07);
      this.tone(1318.5, 1975.5, 0.22, 'triangle', 0.1, 0.075);
      this.tone(1567.98, 2093, 0.24, 'sine', 0.08, 0.11);
    }
  }

  playOrbCollect(kind: 'prisma' | 'heal' | 'fury'): void {
    if (kind === 'prisma') {
      this.tone(587.33, 880, 0.12, 'triangle', 0.1);
      this.tone(1174.66, 1567.98, 0.16, 'sine', 0.08, 0.05);
    } else if (kind === 'heal') {
      this.tone(523.25, 659.25, 0.15, 'sine', 0.095);
      this.tone(783.99, 1046.5, 0.18, 'sine', 0.085, 0.055);
    } else {
      this.tone(330, 660, 0.13, 'sawtooth', 0.07);
      this.tone(660, 990, 0.16, 'triangle', 0.09, 0.045);
    }
  }

  playSkillCast(role: 'bastiao' | 'cacador' | 'tecelao' | 'guardiao'): void {
    if (role === 'bastiao') {
      this.tone(210, 110, 0.22, 'triangle', 0.13);
      this.tone(420, 630, 0.18, 'sine', 0.09, 0.03);
    } else if (role === 'tecelao') {
      this.tone(523.25, 783.99, 0.18, 'sine', 0.1);
      this.tone(783.99, 1174.66, 0.22, 'triangle', 0.09, 0.045);
    } else {
      this.noise(0.08, 2200, 'bandpass', 0.065);
      this.tone(460, 920, 0.14, 'sawtooth', 0.075);
      this.tone(740, 1180, 0.16, 'triangle', 0.09, 0.03);
    }
  }

  playCombo(isTriple = false): void {
    const chord = isTriple ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98] : [440, 554.37, 659.25, 880];
    chord.forEach((f, i) => {
      this.tone(f, f * 1.03, isTriple ? 0.4 : 0.34, 'triangle', isTriple ? 0.1 : 0.09, i * 0.032);
    });
    this.tone(isTriple ? 160 : 185, isTriple ? 44 : 60, isTriple ? 0.38 : 0.3, 'sawtooth', isTriple ? 0.14 : 0.11, 0.05);
    this.noise(isTriple ? 0.18 : 0.12, 1600, 'bandpass', isTriple ? 0.095 : 0.065, 0.05);
  }

  playPortalSummon(): void {
    this.tone(220, 880, 0.38, 'sawtooth', 0.09);
    this.tone(440, 1320, 0.45, 'triangle', 0.12, 0.08);
    this.tone(130, 44, 0.52, 'sine', 0.2, 0.16);
    this.noise(0.22, 950, 'bandpass', 0.09, 0.16);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, f, 0.42, 'sine', 0.085, 0.18 + i * 0.05);
    });
  }

  playHit(heavy = false, isCrit = false): void {
    const nowMs = performance.now();
    if (!heavy && !isCrit && nowMs - this.lastHitMs < 48) return;
    this.lastHitMs = nowMs;
    const jitter = 0.92 + Math.random() * 0.16;
    if (heavy || isCrit) {
      this.tone(195 * jitter, 52, 0.15, 'triangle', 0.11);
      this.tone(360 * jitter, 140, 0.1, 'square', 0.055);
      this.noise(0.065, 2100, 'bandpass', 0.06);
    } else {
      this.tone(300 * jitter, 125 * jitter, 0.065, 'triangle', 0.042);
    }
  }

  playRiftTear(rarity: 3 | 4 | 5): void {
    this.tone(240, 960, 0.28, 'sawtooth', 0.08);
    const notes =
      rarity === 5
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
        : rarity === 4
          ? [440, 554.37, 659.25, 880]
          : [392, 493.88, 587.33];
    notes.forEach((f, i) => {
      this.tone(f, f * 1.01, 0.42, 'triangle', rarity === 5 ? 0.12 : 0.09, 0.12 + i * 0.065);
    });
  }

  playCutIn(): void {
    // Crisp anime blade "SHING!" + bass impact sub-drop
    this.tone(1180, 2640, 0.14, 'triangle', 0.11);
    this.tone(1760, 3136, 0.12, 'sine', 0.07, 0.02);
    this.tone(150, 42, 0.28, 'sawtooth', 0.13, 0.03);
  }

  playShieldBreak(): void {
    // Crystalline shatter + deep boom + triumphant anime break chord
    this.noise(0.18, 3200, 'highpass', 0.11);
    this.tone(140, 40, 0.34, 'sine', 0.18);
    this.tone(1480, 420, 0.18, 'sawtooth', 0.095);
    this.tone(1980, 740, 0.16, 'triangle', 0.09, 0.03);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, f * 1.04, 0.36, 'triangle', 0.105, 0.06 + i * 0.035);
    });
  }

  playWaveClear(): void {
    this.tone(587.33, 783.99, 0.14, 'triangle', 0.085);
    this.tone(880, 1174.66, 0.18, 'sine', 0.075, 0.07);
  }

  playBossDefeat(): void {
    // Heavy dramatic finisher boom + radiant rising sweep
    this.tone(125, 34, 0.55, 'sine', 0.22);
    this.noise(0.24, 1200, 'lowpass', 0.11);
    this.tone(392, 783.99, 0.34, 'triangle', 0.11, 0.08);
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this.tone(f, f * 1.02, 0.44, 'triangle', 0.1, 0.14 + i * 0.055);
    });
  }

  playVictory(): void {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this.tone(f, f, 0.38, 'triangle', 0.11, i * 0.085);
    });
  }

  playDefeat(): void {
    [392, 349.23, 311.13, 261.63].forEach((f, i) => {
      this.tone(f, f * 0.96, 0.32, 'sine', 0.1, i * 0.11);
    });
  }
}

export const sound = new SoundEngine();
