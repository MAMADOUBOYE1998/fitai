"use client";

import { useRef, useCallback } from "react";
import { RepStateMachine } from "@/lib/analysis/stateMachine";
import type { RepStateMachineConfig, RepPhase } from "@/types/exercise";
import type { Landmarks } from "@/types/pose";
import type { RepData } from "@/types/workout";

interface UseRepCounterOptions {
  config: RepStateMachineConfig;
  onRepCompleted: (repData: RepData) => void;
}

interface RepCounterState {
  repCount: number;
  phase: RepPhase;
  currentAngle: number;
}

export function useRepCounter({ config, onRepCompleted }: UseRepCounterOptions) {
  const machineRef = useRef<RepStateMachine | null>(null);
  const repStartTimeRef = useRef<number>(0);
  const repStartAngleRef = useRef<number>(0);
  const anglesThisRepRef = useRef<number[]>([]);
  const stateRef = useRef<RepCounterState>({
    repCount: 0,
    phase: "IDLE",
    currentAngle: 0,
  });

  // Lazy-init or reinit when config changes
  const getMachine = useCallback(() => {
    if (!machineRef.current) {
      machineRef.current = new RepStateMachine(config);
    }
    return machineRef.current;
  }, [config]);

  const process = useCallback(
    (landmarks: Landmarks, timestampMs: number): RepCounterState => {
      const machine = getMachine();
      const result = machine.process(landmarks, timestampMs);

      // Track angle history for this rep
      anglesThisRepRef.current.push(result.currentAngle);

      if (result.phase === "DESCENDING" && stateRef.current.phase === "TOP") {
        repStartTimeRef.current = timestampMs;
        repStartAngleRef.current = result.currentAngle;
        anglesThisRepRef.current = [];
      }

      if (result.repCompleted) {
        const angles = anglesThisRepRef.current;
        const repData: RepData = {
          repNumber: result.repCount,
          timestampMs,
          durationMs: timestampMs - repStartTimeRef.current,
          minAngle: angles.length > 0 ? Math.min(...angles) : 0,
          maxAngle: angles.length > 0 ? Math.max(...angles) : 0,
          formAlerts: [],
        };
        anglesThisRepRef.current = [];
        onRepCompleted(repData);
      }

      stateRef.current = {
        repCount: result.repCount,
        phase: result.phase,
        currentAngle: result.currentAngle,
      };

      return stateRef.current;
    },
    [getMachine, onRepCompleted]
  );

  const reset = useCallback(() => {
    machineRef.current?.reset();
    machineRef.current = null;
    stateRef.current = { repCount: 0, phase: "IDLE", currentAngle: 0 };
    anglesThisRepRef.current = [];
  }, []);

  return { process, reset, getState: () => stateRef.current };
}
