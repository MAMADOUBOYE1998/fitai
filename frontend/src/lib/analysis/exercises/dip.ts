import type { ExerciseConfig } from "@/types/exercise";
import { calculateAngle, midpoint } from "../angles";
import { LM } from "@/lib/mediapipe/landmarks";

export const DIP_CONFIG: ExerciseConfig = {
  id: "dip",
  name: "Dip",
  emoji: "🤸",
  category: "push",
  muscleGroups: ["triceps", "chest", "shoulders"],
  difficulty: 3,
  isTimeBased: false,
  defaultTargetReps: 10,
  defaultSets: 3,
  defaultRestSec: 75,
  tempoPattern: { downBeats: 2, holdBeats: 0, upBeats: 1, defaultBpm: 45 },
  cues: [
    "Légèrement penché en avant pour cibler la poitrine",
    "Coudes derrière toi, pas sur les côtés",
    "Descends jusqu'à 90° de flexion",
  ],
  stateMachine: {
    primaryAngleGetter: (lm) => {
      const leftElbow = calculateAngle(lm[LM.LEFT_SHOULDER], lm[LM.LEFT_ELBOW], lm[LM.LEFT_WRIST]);
      const rightElbow = calculateAngle(lm[LM.RIGHT_SHOULDER], lm[LM.RIGHT_ELBOW], lm[LM.RIGHT_WRIST]);
      return (leftElbow + rightElbow) / 2;
    },
    topThreshold: 155,
    bottomThreshold: 90,
    hysteresis: 15,
    minRepDurationMs: 400,
  },
  formRules: [
    {
      id: "elbow_behind",
      check: (lm) => {
        const leftElbowBehind = lm[LM.LEFT_ELBOW].z - lm[LM.LEFT_SHOULDER].z;
        const rightElbowBehind = lm[LM.RIGHT_ELBOW].z - lm[LM.RIGHT_SHOULDER].z;
        return leftElbowBehind > -0.1 && rightElbowBehind > -0.1;
      },
      message: "Coudes trop écartés — garde-les derrière toi",
      severity: "warning",
      affectedLandmarks: [LM.LEFT_ELBOW, LM.RIGHT_ELBOW],
    },
    {
      id: "depth",
      check: (lm) => {
        const elbowAngle = (
          calculateAngle(lm[LM.LEFT_SHOULDER], lm[LM.LEFT_ELBOW], lm[LM.LEFT_WRIST]) +
          calculateAngle(lm[LM.RIGHT_SHOULDER], lm[LM.RIGHT_ELBOW], lm[LM.RIGHT_WRIST])
        ) / 2;
        return elbowAngle <= 100;
      },
      message: "Descends plus bas — vise 90° au niveau des coudes",
      severity: "info",
      affectedLandmarks: [LM.LEFT_ELBOW, LM.RIGHT_ELBOW],
    },
  ],
};
