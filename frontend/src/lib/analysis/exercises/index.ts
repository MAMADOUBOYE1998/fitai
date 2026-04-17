import type { ExerciseConfig } from "@/types/exercise";
import { PUSHUP_CONFIG } from "./pushup";
import { SQUAT_CONFIG } from "./squat";
import { PULLUP_CONFIG } from "./pullup";
import { DIP_CONFIG } from "./dip";
import { LUNGE_CONFIG } from "./lunge";
import { PLANK_CONFIG } from "./plank";
import { BURPEE_CONFIG } from "./burpee";
import { MOUNTAIN_CLIMBER_CONFIG } from "./mountainclimber";

export const EXERCISES: Record<string, ExerciseConfig> = {
  push_up: PUSHUP_CONFIG,
  squat: SQUAT_CONFIG,
  pull_up: PULLUP_CONFIG,
  dip: DIP_CONFIG,
  lunge: LUNGE_CONFIG,
  plank: PLANK_CONFIG,
  burpee: BURPEE_CONFIG,
  mountain_climber: MOUNTAIN_CLIMBER_CONFIG,
};

export const EXERCISE_LIST: ExerciseConfig[] = Object.values(EXERCISES);

export function getExercise(id: string): ExerciseConfig | undefined {
  return EXERCISES[id];
}

export {
  PUSHUP_CONFIG,
  SQUAT_CONFIG,
  PULLUP_CONFIG,
  DIP_CONFIG,
  LUNGE_CONFIG,
  PLANK_CONFIG,
  BURPEE_CONFIG,
  MOUNTAIN_CLIMBER_CONFIG,
};
