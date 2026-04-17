import type { ExerciseConfig } from "@/types/exercise";
import { calculateAngle, calculateSegmentAngle, midpoint } from "../angles";
import { LM } from "@/lib/mediapipe/landmarks";

export const SQUAT_CONFIG: ExerciseConfig = {
  id: "squat",
  name: "Squat",
  emoji: "🦵",
  category: "legs",
  muscleGroups: ["quadriceps", "glutes", "hamstrings", "core"],
  difficulty: 2,
  isTimeBased: false,
  defaultTargetReps: 15,
  defaultSets: 3,
  defaultRestSec: 75,
  tempoPattern: { downBeats: 3, holdBeats: 1, upBeats: 2, defaultBpm: 45 },
  cues: [
    "Pieds écartés à la largeur des épaules",
    "Genoux dans l'axe des pieds",
    "Poids sur les talons, poitrine haute",
  ],
  stateMachine: {
    primaryAngleGetter: (lm) => {
      const leftKnee = calculateAngle(lm[LM.LEFT_HIP], lm[LM.LEFT_KNEE], lm[LM.LEFT_ANKLE]);
      const rightKnee = calculateAngle(lm[LM.RIGHT_HIP], lm[LM.RIGHT_KNEE], lm[LM.RIGHT_ANKLE]);
      return (leftKnee + rightKnee) / 2;
    },
    topThreshold: 160,
    bottomThreshold: 100,
    hysteresis: 15,
    minRepDurationMs: 500,
  },
  formRules: [
    {
      id: "knee_over_toe",
      check: (lm) => {
        const leftKneePast = lm[LM.LEFT_KNEE].x - lm[LM.LEFT_FOOT_INDEX].x;
        const rightKneePast = lm[LM.RIGHT_KNEE].x - lm[LM.RIGHT_FOOT_INDEX].x;
        return Math.abs(leftKneePast) < 0.08 && Math.abs(rightKneePast) < 0.08;
      },
      message: "Genoux qui dépassent trop les orteils — recule ton poids sur les talons",
      severity: "warning",
      affectedLandmarks: [LM.LEFT_KNEE, LM.RIGHT_KNEE],
    },
    {
      id: "knee_valgus",
      check: (lm) => {
        // Detect knee caving: knee z closer to camera than hip z
        const leftValgus = lm[LM.LEFT_KNEE].z - lm[LM.LEFT_HIP].z;
        const rightValgus = lm[LM.RIGHT_KNEE].z - lm[LM.RIGHT_HIP].z;
        return Math.abs(leftValgus) < 0.12 && Math.abs(rightValgus) < 0.12;
      },
      message: "Genoux qui rentrent vers l'intérieur — pousse-les vers l'extérieur",
      severity: "error",
      affectedLandmarks: [LM.LEFT_KNEE, LM.RIGHT_KNEE],
    },
    {
      id: "torso_upright",
      check: (lm) => {
        const shoulderMid = midpoint(lm[LM.LEFT_SHOULDER], lm[LM.RIGHT_SHOULDER]);
        const hipMid = midpoint(lm[LM.LEFT_HIP], lm[LM.RIGHT_HIP]);
        const angle = Math.abs(calculateSegmentAngle(shoulderMid, hipMid));
        return angle < 40;
      },
      message: "Buste trop penché en avant — garde la poitrine haute",
      severity: "warning",
      affectedLandmarks: [LM.LEFT_SHOULDER, LM.RIGHT_SHOULDER],
    },
  ],
};
