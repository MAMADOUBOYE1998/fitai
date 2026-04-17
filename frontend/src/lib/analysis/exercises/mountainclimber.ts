import type { ExerciseConfig } from "@/types/exercise";
import { calculateAngle, midpoint } from "../angles";
import { LM } from "@/lib/mediapipe/landmarks";

export const MOUNTAIN_CLIMBER_CONFIG: ExerciseConfig = {
  id: "mountain_climber",
  name: "Mountain Climber",
  emoji: "🧗",
  category: "core",
  muscleGroups: ["core", "hip_flexors", "shoulders", "cardio"],
  difficulty: 3,
  isTimeBased: false,
  defaultTargetReps: 20,
  defaultSets: 3,
  defaultRestSec: 60,
  tempoPattern: { downBeats: 1, holdBeats: 0, upBeats: 1, defaultBpm: 80 },
  cues: [
    "Hanches stables — ne les laisse pas monter",
    "Ramène le genou vers la poitrine",
    "Épaules au-dessus des poignets",
  ],
  stateMachine: {
    // Count alternating knee drives by tracking hip angle (knee approaching chest)
    primaryAngleGetter: (lm) => {
      const leftHipAngle = calculateAngle(lm[LM.LEFT_SHOULDER], lm[LM.LEFT_HIP], lm[LM.LEFT_KNEE]);
      const rightHipAngle = calculateAngle(lm[LM.RIGHT_SHOULDER], lm[LM.RIGHT_HIP], lm[LM.RIGHT_KNEE]);
      // Use the more flexed hip (knee closer to chest = smaller angle)
      return Math.min(leftHipAngle, rightHipAngle);
    },
    topThreshold: 150,
    bottomThreshold: 70,
    hysteresis: 20,
    minRepDurationMs: 150, // fast exercise
  },
  formRules: [
    {
      id: "hip_stability",
      check: (lm) => {
        const hipMid = midpoint(lm[LM.LEFT_HIP], lm[LM.RIGHT_HIP]);
        const shoulderMid = midpoint(lm[LM.LEFT_SHOULDER], lm[LM.RIGHT_SHOULDER]);
        // Hips should not rise significantly above shoulder level during the movement
        return hipMid.y > shoulderMid.y - 0.10;
      },
      message: "Garde les hanches basses — ne les laisse pas monter",
      severity: "warning",
      affectedLandmarks: [LM.LEFT_HIP, LM.RIGHT_HIP],
    },
    {
      id: "shoulder_over_wrist",
      check: (lm) => {
        const leftDiff = Math.abs(lm[LM.LEFT_SHOULDER].x - lm[LM.LEFT_WRIST].x);
        const rightDiff = Math.abs(lm[LM.RIGHT_SHOULDER].x - lm[LM.RIGHT_WRIST].x);
        return leftDiff < 0.10 && rightDiff < 0.10;
      },
      message: "Épaules au-dessus des poignets",
      severity: "info",
      affectedLandmarks: [LM.LEFT_SHOULDER, LM.RIGHT_SHOULDER],
    },
  ],
};
