import type { Landmarks } from "./pose";

export type RepPhase = "IDLE" | "TOP" | "DESCENDING" | "BOTTOM" | "ASCENDING";

export type AlertSeverity = "info" | "warning" | "error";

export interface FormAlert {
  ruleId: string;
  message: string;
  severity: AlertSeverity;
  affectedLandmarks?: number[];
  arrowFrom?: number;
  arrowTo?: { x: number; y: number };
}

export interface FormRule {
  id: string;
  check: (landmarks: Landmarks) => boolean;
  message: string;
  severity: AlertSeverity;
  affectedLandmarks?: number[];
}

export interface RepStateMachineConfig {
  primaryAngleGetter: (landmarks: Landmarks) => number;
  topThreshold: number;
  bottomThreshold: number;
  hysteresis: number;
  minRepDurationMs: number;
}

export interface TempoPattern {
  downBeats: number;
  holdBeats: number;
  upBeats: number;
  defaultBpm: number;
}

export interface ExerciseConfig {
  id: string;
  name: string;
  emoji: string;
  category: "push" | "pull" | "legs" | "core" | "full_body";
  muscleGroups: string[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  isTimeBased: boolean;
  defaultTargetReps?: number;
  defaultTargetDurationSec?: number;
  defaultSets: number;
  defaultRestSec: number;
  stateMachine?: RepStateMachineConfig;
  formRules: FormRule[];
  tempoPattern: TempoPattern;
  cues: string[];
}
