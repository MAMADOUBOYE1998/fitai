"use client";

import { useRef, useCallback } from "react";
import type { FormRule, FormAlert } from "@/types/exercise";
import type { Landmarks } from "@/types/pose";

interface UseFormAnalysisOptions {
  rules: FormRule[];
  /** How many consecutive frames a rule must fail before triggering an alert */
  debounceFrames?: number;
}

export function useFormAnalysis({
  rules,
  debounceFrames = 8,
}: UseFormAnalysisOptions) {
  // Track how many consecutive frames each rule has failed
  const failCountsRef = useRef<Record<string, number>>({});
  // Rolling window for form score (1 = no errors, 0 = all errors)
  const scoreHistoryRef = useRef<number[]>([]);

  const analyze = useCallback(
    (landmarks: Landmarks): { alerts: FormAlert[]; formScore: number } => {
      if (!landmarks || landmarks.length === 0) {
        return { alerts: [], formScore: 1 };
      }

      const alerts: FormAlert[] = [];
      let errorCount = 0;

      for (const rule of rules) {
        try {
          const passed = rule.check(landmarks);
          if (!passed) {
            failCountsRef.current[rule.id] =
              (failCountsRef.current[rule.id] ?? 0) + 1;
            if (failCountsRef.current[rule.id] >= debounceFrames) {
              alerts.push({
                ruleId: rule.id,
                message: rule.message,
                severity: rule.severity,
                affectedLandmarks: rule.affectedLandmarks,
              });
              if (rule.severity === "error" || rule.severity === "warning") {
                errorCount++;
              }
            }
          } else {
            // Reset on pass
            failCountsRef.current[rule.id] = 0;
          }
        } catch {
          // Landmark not visible / calculation error — skip rule
        }
      }

      // Rolling form score over 30 frames
      const frameScore = Math.max(0, 1 - errorCount / Math.max(1, rules.length));
      scoreHistoryRef.current.push(frameScore);
      if (scoreHistoryRef.current.length > 30) scoreHistoryRef.current.shift();
      const formScore =
        scoreHistoryRef.current.reduce((a, b) => a + b, 0) /
        scoreHistoryRef.current.length;

      return { alerts, formScore };
    },
    [rules, debounceFrames]
  );

  const reset = useCallback(() => {
    failCountsRef.current = {};
    scoreHistoryRef.current = [];
  }, []);

  return { analyze, reset };
}
