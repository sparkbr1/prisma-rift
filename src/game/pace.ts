/** Below about 42 frames a second */
const SLOW_FRAME_MS = 24;
const SLOW_SECONDS = 3;
/** The first moments build models and compile programs, so they say nothing about the phone */
const PACE_FROM_MS = 1500;
const PACE_UNTIL_MS = 14000;
/** Longer than this is a hidden tab, not a slow frame */
const PAUSE_MS = 1000;

/** Battery savers hold the screen at 30 frames a second */
const CAP_FRAME_MS = 1000 / 30;
/** A 130 or 144 Hz screen cannot show exactly 30, so it alternates one refresh around it */
const CAP_MARGIN_MS = 6;
const CAP_STEADY_SHARE = 0.8;
/** Work this short would fit a 60 Hz frame with room to spare, so the wait is not ours */
const CAP_WORK_MS = 10;

const middle = (list: number[]): number => list.sort((a, b) => a - b)[list.length >> 1];

/**
 * Times a stretch of the battle and tells when the device cannot keep up: only slow seconds in a row count, a single
 * hitch does not. A steady 30 with idle time is the device saving battery, and drawing less would not make it faster.
 * The graphics card's own time is invisible here, so a card that always needs 17 to 33 ms looks just like that limit.
 */
export class PaceWatch {
  private last = 0;
  private watched = 0;
  private slowSeconds = 0;
  private gaps: number[] = [];
  private works: number[] = [];
  private secondMs = 0;

  /** Watches again from the start, for a moment heavier than the ones already seen */
  restart(): void {
    this.watched = 0;
    this.slowSeconds = 0;
    this.clearSecond();
  }

  /** `workMs` is what the previous frame took to prepare. True once the device proved slow. */
  frame(nowMs: number, workMs: number): boolean {
    const gap = nowMs - this.last;
    const first = this.last === 0;
    this.last = nowMs;
    if (first || gap > PAUSE_MS || this.watched > PACE_UNTIL_MS) return false;
    this.watched += gap;
    if (this.watched < PACE_FROM_MS) return false;
    this.gaps.push(gap);
    this.works.push(workMs);
    this.secondMs += gap;
    if (this.secondMs < 1000) return false;
    this.slowSeconds = this.isSlowSecond() ? this.slowSeconds + 1 : 0;
    this.clearSecond();
    return this.slowSeconds >= SLOW_SECONDS;
  }

  private isSlowSecond(): boolean {
    if (middle(this.gaps) <= SLOW_FRAME_MS) return false;
    const steady = this.gaps.filter((gap) => Math.abs(gap - CAP_FRAME_MS) <= CAP_MARGIN_MS).length / this.gaps.length;
    return steady < CAP_STEADY_SHARE || middle(this.works) > CAP_WORK_MS;
  }

  private clearSecond(): void {
    this.gaps = [];
    this.works = [];
    this.secondMs = 0;
  }
}
