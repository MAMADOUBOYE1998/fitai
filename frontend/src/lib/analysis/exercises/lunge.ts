import type { ExerciseConfig } from "@/types/exercise";
import { calculateAngle, calculateSegmentAngle, midpoint } from "../angles";
import { LM } from "@/lib/mediapipe/landmarks";

export const LUNGE_CONFIG: ExerciseConfig = {
  id: "lunge",
  name: "Fente",
  emoji: "🚶",
  category: "legs",
  muscleGroups: ["quadriceps", "glutes", "hamstrings", "balance"],
  difficulty: 2,
  isTimeBased: false,
  defaultTargetReps: 12,
  defaultSets: 3,
  defaultRestSec: 60,
  tempoPattern: { downBeats: 2, holdBeats: 1, upBeats: 2, defaultBpm: 45 },
  cues: [
    "Genou avant dans l'axe du pied",
    "Torse vertical",
    "Genou arrière proche du sol sans le toucher",
  ],
  stateMachine: {
    // Use front knee angle (left knee by default, user can face camera)
    primaryAngleGetter: (lm) => {
      const leftKnee = calculateAngle(lm[LM.LEFT_HIP], lm[LM.LEFT_KNEE], lm[LM.LEFT_ANKLE]);
      const rightKnee = calculateAngle(lm[LM.RIGHT_HIP], lm[LM.RIGHT_KNEE], lm[LM.RIGHT_ANKLE]);
      // Use the more flexed knee (lower angle) as the front leg
      return Math.min(leftKnee, rightKnee);
    },
    topThreshold: 155,
    bottomThreshold: 95,
    hysteresis: 15,
    minRepDurationMs: 500,
  },
  formRules: [
    {
      id: "torso_vertical",
      check: (lm) => {
        const shoulderMid = midpoint(lm[LM.LEFT_SHOULDER], lm[LM.RIGHT_SHOULDER]);
        const hipMid = midpoint(lm[LM.LEFT_HIP], lm[LM.RIGHT_HIP]);
        const angle = Math.abs(calculateSegmentAngle(shoulderMid, hipMid));
        return angle < 15;
      },
      message: "Garde le torse vertical — ne te penche pas en avant",
      severity: "warning",
      affectedLandmarks: [LM.LEFT_SHOULDER, LM.RIGHT_SHOULDER],
    },
    {
      id: "front_knee_alignment",
      check: (lm) => {
        const leftOffset = Math.abs(lm[LM.LEFT_KNEE].x - lm[LM.LEFT_FOOT_INDEX].x);
        const rightOffset = Math.abs(lm[LM.RIGHT_KNEE].x - lm[LM.RIGHT_FOOT_INDEX].x);
        return leftOffset < 0.06 || rightOffset < 0.06;
      },
      message: "Genou avant hors de l'axe — aligne-le avec le pied",
      severity: "warning",
      affectedLandmarks: [LM.LEFT_KNEE, LM.RIGHT_KNEE],
    },
  ],
};
