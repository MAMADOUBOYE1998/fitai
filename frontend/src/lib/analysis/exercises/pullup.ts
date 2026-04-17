import type { ExerciseConfig } from "@/types/exercise";
import { calculateAngle, midpoint } from "../angles";
import { LM } from "@/lib/mediapipe/landmarks";

export const PULLUP_CONFIG: ExerciseConfig = {
  id: "pull_up",
  name: "Pull-Up",
  emoji: "🏋️",
  category: "pull",
  muscleGroups: ["back", "biceps", "core"],
  difficulty: 4,
  isTimeBased: false,
  defaultTargetReps: 8,
  defaultSets: 3,
  defaultRestSec: 90,
  tempoPattern: { downBeats: 2, holdBeats: 1, upBeats: 2, defaultBpm: 40 },
  cues: [
    "Omoplates rétractées avant de tirer",
    "Menton au-dessus de la barre",
    "Descente contrôlée",
  ],
  stateMachine: {
    primaryAngleGetter: (lm) => {
      const leftElbow = calculateAngle(lm[LM.LEFT_SHOULDER], lm[LM.LEFT_ELBOW], lm[LM.LEFT_WRIST]);
      const rightElbow = calculateAngle(lm[LM.RIGHT_SHOULDER], lm[LM.RIGHT_ELBOW], lm[LM.RIGHT_WRIST]);
      return (leftElbow + rightElbow) / 2;
    },
    // Pull-up: starts at bottom (arms extended = high angle), top = chin over bar (low angle)
    topThreshold: 90,
    bottomThreshold: 155,
    hysteresis: 15,
    minRepDurationMs: 500,
  },
  formRules: [
    {
      id: "chin_over_bar",
      check: (lm) => {
        const noseY = lm[LM.NOSE].y;
        const wristMidY = (lm[LM.LEFT_WRIST].y + lm[LM.RIGHT_WRIST].y) / 2;
        // When at top, nose should be above (smaller y) wrists
        return noseY < wristMidY + 0.05;
      },
      message: "Monte plus haut — menton au-dessus de la barre",
      severity: "info",
      affectedLandmarks: [LM.NOSE],
    },
    {
      id: "no_kipping",
      check: (lm) => {
        const hipMid = midpoint(lm[LM.LEFT_HIP], lm[LM.RIGHT_HIP]);
        const shoulderMid = midpoint(lm[LM.LEFT_SHOULDER], lm[LM.RIGHT_SHOULDER]);
        // Hip should not swing forward relative to shoulders
        const hipForward = hipMid.z - shoulderMid.z;
        return Math.abs(hipForward) < 0.15;
      },
      message: "Évite le kipping — contrôle le mouvement",
      severity: "warning",
      affectedLandmarks: [LM.LEFT_HIP, LM.RIGHT_HIP],
    },
  ],
};
