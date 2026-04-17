"use client";

export type BeatType = "down" | "hold" | "up" | "tick";

interface MetronomeOptions {
  onBeat: (beat: BeatType, beatIndex: number) => void;
}

/**
 * High-precision metronome using Web Audio API lookahead scheduling.
 * Never uses setInterval for note timing — avoids browser throttling drift.
 */
export class Metronome {
  private audioCtx: AudioContext | null = null;
  private nextNoteTime = 0;
  private schedulerTimerId: ReturnType<typeof setTimeout> | null = null;
  private bpm = 50;
  private beatIndex = 0;
  private pattern: BeatType[] = [];
  private running = false;
  private readonly scheduleAheadTime = 0.1; // 100ms lookahead
  private readonly schedulerInterval = 25;   // check every 25ms

  constructor(private options: MetronomeOptions) {}

  start(bpm: number, pattern: BeatType[]) {
    if (this.running) this.stop();

    this.bpm = bpm;
    this.pattern = pattern;
    this.beatIndex = 0;

    if (!this.audioCtx) {
      this.audioCtx = new AudioContext();
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }

    this.running = true;
    this.nextNoteTime = this.audioCtx.currentTime + 0.05;
    this.scheduler();
  }

  private scheduler() {
    if (!this.running || !this.audioCtx) return;

    while (this.nextNoteTime < this.audioCtx.currentTime + this.scheduleAheadTime) {
      this.scheduleNote(this.nextNoteTime);
      this.advance();
    }

    this.schedulerTimerId = setTimeout(
      () => this.scheduler(),
      this.schedulerInterval
    );
  }

  private scheduleNote(time: number) {
    if (!this.audioCtx) return;
    const beat = this.pattern[this.beatIndex % this.pattern.length];

    // Audible click — frequency depends on beat type
    const freq = beat === "down" ? 1000 : beat === "up" ? 700 : 500;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(beat === "hold" ? 0 : 0.25, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);
    osc.start(time);
    osc.stop(time + 0.05);

    // Schedule visual callback with setTimeout offset
    const delayMs = (time - this.audioCtx.currentTime) * 1000;
    setTimeout(
      () => this.options.onBeat(beat, this.beatIndex),
      Math.max(0, delayMs)
    );
  }

  private advance() {
    this.beatIndex++;
    const secondsPerBeat = 60 / this.bpm;
    this.nextNoteTime += secondsPerBeat;
  }

  stop() {
    this.running = false;
    if (this.schedulerTimerId !== null) {
      clearTimeout(this.schedulerTimerId);
      this.schedulerTimerId = null;
    }
  }

  setBpm(bpm: number) {
    this.bpm = bpm;
  }

  isRunning() {
    return this.running;
  }

  dispose() {
    this.stop();
    this.audioCtx?.close();
    this.audioCtx = null;
  }
}

/**
 * Build a BeatType[] pattern from a TempoPattern config.
 */
export function buildPattern(
  downBeats: number,
  holdBeats: number,
  upBeats: number
): BeatType[] {
  return [
    ...Array(downBeats).fill("down"),
    ...Array(holdBeats).fill("hold"),
    ...Array(upBeats).fill("up"),
  ] as BeatType[];
}
