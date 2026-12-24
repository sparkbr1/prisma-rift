// Lightweight Web Audio API sound synthesizer (zero external assets required)
class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensure(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.12,
    delay = 0
  ): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSelect(): void {
    this.tone(520, 660, 0.09, 'triangle', 0.08);
  }

  playLinkNode(count: number): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const base = notes[Math.min(notes.length - 1, Math.max(0, count - 1))];
    this.tone(base, base * 1.12, 0.18, 'triangle', 0.13);
    this.tone(base * 1.5, base * 1.5, 0.14, 'sine', 0.06, 0.02);
  }

  playPerfectDodge(): void {
    this.tone(660, 1320, 0.16, 'sine', 0.11);
    this.tone(990, 1480, 0.18, 'triangle', 0.09, 0.05);
  }

  playCombo(isTriple = false): void {
    const chord = isTriple ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [440, 554.37, 659.25, 880];
    chord.forEach((f, i) => {
      this.tone(f, f * 1.03, 0.34, 'triangle', 0.09, i * 0.035);
    });
    this.tone(180, 62, 0.32, 'sawtooth', 0.11, 0.06);
  }

  playPortalSummon(): void {
    this.tone(220, 880, 0.38, 'sawtooth', 0.09);
    this.tone(440, 1320, 0.45, 'triangle', 0.12, 0.08);
    this.tone(130, 48, 0.5, 'sine', 0.18, 0.18);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, f, 0.42, 'sine', 0.08, 0.18 + i * 0.05);
    });
  }

  playHit(heavy = false): void {
    this.tone(heavy ? 180 : 280, heavy ? 55 : 110, heavy ? 0.14 : 0.07, 'square', heavy ? 0.07 : 0.035);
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
    // Crystalline shatter + triumphant anime break chord
    this.tone(1480, 420, 0.18, 'sawtooth', 0.1);
    this.tone(1980, 740, 0.16, 'triangle', 0.09, 0.03);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, f * 1.04, 0.34, 'triangle', 0.1, 0.06 + i * 0.035);
    });
  }

  playVictory(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, f, 0.35, 'triangle', 0.11, i * 0.09);
    });
  }

  playDefeat(): void {
    [392, 349.23, 311.13, 261.63].forEach((f, i) => {
      this.tone(f, f * 0.96, 0.32, 'sine', 0.1, i * 0.11);
    });
  }
}

export const sound = new SoundEngine();
