import type { ExerciseConfig } from "@/types/exercise";
import { calculateAngle, calculateSegmentAngle, midpoint } from "../angles";
import { LM } from "@/lib/mediapipe/landmarks";

export const PUSHUP_CONFIG: ExerciseConfig = {
  id: "push_up",
  name: "Push-Up",
  emoji: "💪",
  category: "push",
  muscleGroups: ["chest", "triceps", "shoulders", "core"],
  difficulty: 2,
  isTimeBased: false,
  defaultTargetReps: 12,
  defaultSets: 3,
  defaultRestSec: 60,
  tempoPattern: { downBeats: 2, holdBeats: 0, upBeats: 1, defaultBpm: 50 },
  cues: [
    "Corps bien droit de la tête aux talons",
    "Descends jusqu'à ce que ta poitrine frôle le sol",
    "Pousse fort sur le chemin du retour",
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
      id: "body_straight",
      check: (lm) => {
        const shoulderMid = midpoint(lm[LM.LEFT_SHOULDER], lm[LM.RIGHT_SHOULDER]);
        const hipMid = midpoint(lm[LM.LEFT_HIP], lm[LM.RIGHT_HIP]);
        const ankleMid = midpoint(lm[LM.LEFT_ANKLE], lm[LM.RIGHT_ANKLE]);
        const expectedHipY = shoulderMid.y + (ankleMid.y - shoulderMid.y) * 0.5;
        return Math.abs(hipMid.y - expectedHipY) < 0.06;
      },
      message: "Corps droit ! Évite de camber ou de pointer les hanches vers le haut",
      severity: "warning",
      affectedLandmarks: [LM.LEFT_HIP, LM.RIGHT_HIP],
    },
    {
      id: "elbow_flare",
      check: (lm) => {
        const leftAngle = calculateAngle(lm[LM.LEFT_HIP], lm[LM.LEFT_SHOULDER], lm[LM.LEFT_ELBOW]);
        const rightAngle = calculateAngle(lm[LM.RIGHT_HIP], lm[LM.RIGHT_SHOULDER], lm[LM.RIGHT_ELBOW]);
        return Math.max(leftAngle, rightAngle) < 55;
      },
      message: "Coudes trop écartés — rapproche-les du corps (45° max)",
      severity: "warning",
      affectedLandmarks: [LM.LEFT_ELBOW, LM.RIGHT_ELBOW],
    },
    {
      id: "head_neutral",
      check: (lm) => {
        const noseY = lm[LM.NOSE].y;
        const shoulderMidY = (lm[LM.LEFT_SHOULDER].y + lm[LM.RIGHT_SHOULDER].y) / 2;
        return noseY > shoulderMidY - 0.12;
      },
      message: "Garde la nuque neutre — ne relève pas la tête",
      severity: "info",
      affectedLandmarks: [LM.NOSE],
    },
  ],
};
