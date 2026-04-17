"use client";

import { useState, useRef, useCallback } from "react";
import { useAudioFeedback } from "./useAudioFeedback";

interface RestTimerState {
  isResting: boolean;
  secondsRemaining: number;
  totalSeconds: number;
  progress: number; // 0-1
}

export function useRestTimer(defaultRestSec = 90) {
  const [state, setState] = useState<RestTimerState>({
    isResting: false,
    secondsRemaining: 0,
    totalSeconds: 0,
    progress: 0,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { playWarningBeep, playRestEndBeep } = useAudioFeedback();

  const clear = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startRest = useCallback(
    (customSec?: number) => {
      clear();
      const total = customSec ?? defaultRestSec;

      setState({
        isResting: true,
        secondsRemaining: total,
        totalSeconds: total,
        progress: 1,
      });

      intervalRef.current = setInterval(() => {
        setState((prev) => {
          const remaining = prev.secondsRemaining - 1;

          if (remaining === 10) playWarningBeep();

          if (remaining <= 0) {
            clear();
            playRestEndBeep();
            return {
              isResting: false,
              secondsRemaining: 0,
              totalSeconds: prev.totalSeconds,
              progress: 0,
            };
          }

          return {
            ...prev,
            secondsRemaining: remaining,
            progress: remaining / prev.totalSeconds,
          };
        });
      }, 1000);
    },
    [clear, defaultRestSec, playWarningBeep, playRestEndBeep]
  );

  const skipRest = useCallback(() => {
    clear();
    setState((prev) => ({
      ...prev,
      isResting: false,
      secondsRemaining: 0,
      progress: 0,
    }));
  }, [clear]);

  return { ...state, startRest, skipRest };
}
