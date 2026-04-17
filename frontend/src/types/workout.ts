import type { FormAlert, RepPhase } from "./exercise";

export interface RepData {
  repNumber: number;
  timestampMs: number;
  durationMs: number;
  minAngle: number;
  maxAngle: number;
  formAlerts: FormAlert[];
}

export interface SetRecord {
  id?: number;
  sessionId: number;
  setNumber: number;
  exerciseId: string;
  repsCompleted: number;
  targetReps: number;
  durationSec?: number;
  formScore: number;        // 0-1
  restDurationSec: number;
  repsData: RepData[];
  completedAt: Date;
}

export interface WorkoutSession {
  id?: number;
  exerciseId: string;
  exerciseName: string;
  startedAt: Date;
  endedAt?: Date;
  totalDurationSec: number;
  totalReps: number;
  totalSets: number;
  avgFormScore: number;
  sets: SetRecord[];
}

export interface ActiveWorkoutState {
  sessionId: string | null;
  exerciseId: string;
  currentSet: number;
  targetSets: number;
  targetReps: number;
  repCount: number;
  phase: RepPhase;
  formAlerts: FormAlert[];
  isResting: boolean;
  restSecondsRemaining: number;
  restTotalSeconds: number;
  currentAngle: number;
  formScore: number;
  isActive: boolean;
  startedAt: Date | null;
  repsData: RepData[];
  setsData: SetRecord[];
  tempoActive: boolean;
  tempoBpm: number;
}
