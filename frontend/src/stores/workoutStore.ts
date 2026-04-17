"use client";

import { create } from "zustand";
import type { ActiveWorkoutState } from "@/types/workout";
import type { FormAlert, RepPhase } from "@/types/exercise";
import type { RepData, SetRecord } from "@/types/workout";

interface WorkoutStore extends ActiveWorkoutState {
  // Actions
  setExercise: (exerciseId: string) => void;
  startSession: (exerciseId: string, targetSets: number, targetReps: number) => void;
  endSession: () => void;
  updateFrame: (params: {
    repCount: number;
    phase: RepPhase;
    currentAngle: number;
    formAlerts: FormAlert[];
    formScore: number;
  }) => void;
  completeSet: (setData: Omit<SetRecord, "id" | "sessionId" | "setNumber" | "completedAt">) => void;
  addRepData: (rep: RepData) => void;
  startRest: () => void;
  endRest: () => void;
  toggleTempo: () => void;
  reset: () => void;
}

const INITIAL_STATE: ActiveWorkoutState = {
  sessionId: null,
  exerciseId: "",
  currentSet: 1,
  targetSets: 3,
  targetReps: 12,
  repCount: 0,
  phase: "IDLE",
  formAlerts: [],
  isResting: false,
  restSecondsRemaining: 0,
  restTotalSeconds: 0,
  currentAngle: 0,
  formScore: 1,
  isActive: false,
  startedAt: null,
  repsData: [],
  setsData: [],
  tempoActive: false,
  tempoBpm: 50,
};

export const useWorkoutStore = create<WorkoutStore>((set, get) => ({
  ...INITIAL_STATE,

  setExercise: (exerciseId) => set({ exerciseId }),

  startSession: (exerciseId, targetSets, targetReps) =>
    set({
      ...INITIAL_STATE,
      sessionId: crypto.randomUUID(),
      exerciseId,
      targetSets,
      targetReps,
      isActive: true,
      startedAt: new Date(),
      currentSet: 1,
    }),

  endSession: () =>
    set((state) => ({
      isActive: false,
      isResting: false,
    })),

  updateFrame: ({ repCount, phase, currentAngle, formAlerts, formScore }) =>
    set({ repCount, phase, currentAngle, formAlerts, formScore }),

  completeSet: (setData) =>
    set((state) => {
      const setRecord: SetRecord = {
        ...setData,
        sessionId: 0, // Will be assigned when saving to DB
        setNumber: state.currentSet,
        completedAt: new Date(),
      };
      return {
        setsData: [...state.setsData, setRecord],
        currentSet: state.currentSet + 1,
        repCount: 0,
        repsData: [],
        phase: "IDLE",
      };
    }),

  addRepData: (rep) =>
    set((state) => ({ repsData: [...state.repsData, rep] })),

  startRest: () =>
    set({ isResting: true }),

  endRest: () =>
    set({ isResting: false }),

  toggleTempo: () =>
    set((state) => ({ tempoActive: !state.tempoActive })),

  reset: () => set(INITIAL_STATE),
}));
