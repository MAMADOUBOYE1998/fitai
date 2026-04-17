import type { ExerciseConfig } from "@/types/exercise";
import { midpoint } from "../angles";
import { LM } from "@/lib/mediapipe/landmarks";

export const PLANK_CONFIG: ExerciseConfig = {
  id: "plank",
  name: "Planche",
  emoji: "🏄",
  category: "core",
  muscleGroups: ["core", "shoulders", "glutes"],
  difficulty: 2,
  isTimeBased: true,
  defaultTargetDurationSec: 60,
  defaultSets: 3,
  defaultRestSec: 45,
  tempoPattern: { downBeats: 4, holdBeats: 0, upBeats: 0, defaultBpm: 30 },
  cues: [
    "Corps en ligne droite de la tête aux talons",
    "Serre les abdos et les fessiers",
    "Regarde le sol (nuque neutre)",
  ],
  formRules: [
    {
      id: "hip_sagging",
      check: (lm) => {
        const shoulderMid = midpoint(lm[LM.LEFT_SHOULDER], lm[LM.RIGHT_SHOULDER]);
        const hipMid = midpoint(lm[LM.LEFT_HIP], lm[LM.RIGHT_HIP]);
        const ankleMid = midpoint(lm[LM.LEFT_ANKLE], lm[LM.RIGHT_ANKLE]);
        const expectedHipY = shoulderMid.y + (ankleMid.y - shoulderMid.y) * 0.45;
        const hipDeviation = hipMid.y - expectedHipY;
        return hipDeviation < 0.07; // positive = sagging (y increases downward)
      },
      message: "Hanches qui s'affaissent — serre le ventre et les fessiers !",
      severity: "error",
      affectedLandmarks: [LM.LEFT_HIP, LM.RIGHT_HIP],
    },
    {
      id: "hip_pike",
      check: (lm) => {
        const shoulderMid = midpoint(lm[LM.LEFT_SHOULDER], lm[LM.RIGHT_SHOULDER]);
        const hipMid = midpoint(lm[LM.LEFT_HIP], lm[LM.RIGHT_HIP]);
        // Hip should not be higher (smaller y) than shoulders by more than threshold
        return hipMid.y > shoulderMid.y - 0.08;
      },
      message: "Hanches trop hautes — baisse-les pour aligner ton corps",
      severity: "warning",
      affectedLandmarks: [LM.LEFT_HIP, LM.RIGHT_HIP],
    },
    {
      id: "head_neutral",
      check: (lm) => {
        const noseY = lm[LM.NOSE].y;
        const shoulderMidY = (lm[LM.LEFT_SHOULDER].y + lm[LM.RIGHT_SHOULDER].y) / 2;
        return noseY > shoulderMidY - 0.10;
      },
      message: "Garde la nuque neutre — ne relève pas la tête",
      severity: "info",
      affectedLandmarks: [LM.NOSE],
    },
  ],
};
