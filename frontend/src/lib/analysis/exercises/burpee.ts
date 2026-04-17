import type { ExerciseConfig } from "@/types/exercise";
import { calculateAngle, midpoint } from "../angles";
import { LM } from "@/lib/mediapipe/landmarks";

export const BURPEE_CONFIG: ExerciseConfig = {
  id: "burpee",
  name: "Burpee",
  emoji: "⚡",
  category: "full_body",
  muscleGroups: ["full_body", "cardio"],
  difficulty: 4,
  isTimeBased: false,
  defaultTargetReps: 10,
  defaultSets: 3,
  defaultRestSec: 90,
  tempoPattern: { downBeats: 1, holdBeats: 0, upBeats: 1, defaultBpm: 60 },
  cues: [
    "Explose vers le haut à chaque saut",
    "Atterris en douceur, genoux fléchis",
    "Corps gainé en position planche",
  ],
  stateMachine: {
    // Track hip height as proxy for the full burpee cycle
    // Down: hips close to ground (high y value), Up: hips high (low y) = standing/jump
    primaryAngleGetter: (lm) => {
      const hipMid = midpoint(lm[LM.LEFT_HIP], lm[LM.RIGHT_HIP]);
      const ankleMid = midpoint(lm[LM.LEFT_ANKLE], lm[LM.RIGHT_ANKLE]);
      // Use vertical distance from ankle to hip as percentage of frame
      // Low value = standing/jumping (hips high up), High value = planked/crouched
      return (1 - (ankleMid.y - hipMid.y)) * 180;
    },
    topThreshold: 140,   // standing position
    bottomThreshold: 60, // plank position
    hysteresis: 20,
    minRepDurationMs: 800,
  },
  formRules: [
    {
      id: "plank_alignment",
      check: (lm) => {
        const shoulderMid = midpoint(lm[LM.LEFT_SHOULDER], lm[LM.RIGHT_SHOULDER]);
        const hipMid = midpoint(lm[LM.LEFT_HIP], lm[LM.RIGHT_HIP]);
        const ankleMid = midpoint(lm[LM.LEFT_ANKLE], lm[LM.RIGHT_ANKLE]);
        const expectedHipY = shoulderMid.y + (ankleMid.y - shoulderMid.y) * 0.45;
        return Math.abs(hipMid.y - expectedHipY) < 0.10;
      },
      message: "Corps droit en position planche",
      severity: "warning",
      affectedLandmarks: [LM.LEFT_HIP, LM.RIGHT_HIP],
    },
  ],
};
