import type { Landmarks } from "@/types/pose";
import type { RepPhase, RepStateMachineConfig } from "@/types/exercise";

export interface RepStateMachineResult {
  repCount: number;
  phase: RepPhase;
  currentAngle: number;
  repCompleted: boolean;
}

export class RepStateMachine {
  private phase: RepPhase = "IDLE";
  private repCount = 0;
  private lastRepTime = 0;
  private angleHistory: number[] = [];

  constructor(private config: RepStateMachineConfig) {}

  process(landmarks: Landmarks, timestampMs: number): RepStateMachineResult {
    const rawAngle = this.config.primaryAngleGetter(landmarks);

    // Rolling 5-frame average to smooth jitter
    this.angleHistory.push(rawAngle);
    if (this.angleHistory.length > 5) this.angleHistory.shift();
    const angle =
      this.angleHistory.reduce((a, b) => a + b, 0) / this.angleHistory.length;

    const { topThreshold, bottomThreshold, hysteresis, minRepDurationMs } =
      this.config;

    let repCompleted = false;

    switch (this.phase) {
      case "IDLE":
        if (angle > topThreshold - hysteresis) {
          this.phase = "TOP";
        }
        break;

      case "TOP":
        if (angle < topThreshold - hysteresis) {
          this.phase = "DESCENDING";
        }
        break;

      case "DESCENDING":
        if (angle < bottomThreshold + hysteresis) {
          this.phase = "BOTTOM";
        } else if (angle > topThreshold - hysteresis) {
          // Incomplete descent — go back to TOP without counting
          this.phase = "TOP";
        }
        break;

      case "BOTTOM":
        if (angle > bottomThreshold + hysteresis) {
          this.phase = "ASCENDING";
        }
        break;

      case "ASCENDING":
        if (angle > topThreshold - hysteresis) {
          const now = timestampMs;
          if (now - this.lastRepTime > minRepDurationMs) {
            this.repCount++;
            this.lastRepTime = now;
            repCompleted = true;
          }
          this.phase = "TOP";
        } else if (angle < bottomThreshold + hysteresis) {
          // Dropped back to bottom during ascent
          this.phase = "BOTTOM";
        }
        break;
    }

    return {
      repCount: this.repCount,
      phase: this.phase,
      currentAngle: angle,
      repCompleted,
    };
  }

  reset() {
    this.phase = "IDLE";
    this.repCount = 0;
    this.lastRepTime = 0;
    this.angleHistory = [];
  }

  getPhase(): RepPhase {
    return this.phase;
  }

  getRepCount(): number {
    return this.repCount;
  }
}
