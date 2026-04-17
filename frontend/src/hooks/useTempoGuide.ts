"use client";

import { useRef, useCallback, useState } from "react";
import { Metronome, buildPattern } from "@/lib/tempo/metronome";
import type { BeatType } from "@/lib/tempo/metronome";
import type { TempoPattern } from "@/types/exercise";

export function useTempoGuide() {
  const metronomeRef = useRef<Metronome | null>(null);
  const [currentBeat, setCurrentBeat] = useState<BeatType | null>(null);
  const [beatIndex, setBeatIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const start = useCallback((pattern: TempoPattern) => {
    if (!metronomeRef.current) {
      metronomeRef.current = new Metronome({
        onBeat: (beat, idx) => {
          setCurrentBeat(beat);
          setBeatIndex(idx);
        },
      });
    }

    const beats = buildPattern(
      pattern.downBeats,
      pattern.holdBeats,
      pattern.upBeats
    );

    metronomeRef.current.start(pattern.defaultBpm, beats);
    setIsRunning(true);
  }, []);

  const stop = useCallback(() => {
    metronomeRef.current?.stop();
    setIsRunning(false);
    setCurrentBeat(null);
  }, []);

  const toggle = useCallback(
    (pattern: TempoPattern) => {
      if (isRunning) stop();
      else start(pattern);
    },
    [isRunning, start, stop]
  );

  const dispose = useCallback(() => {
    metronomeRef.current?.dispose();
    metronomeRef.current = null;
    setIsRunning(false);
  }, []);

  return { start, stop, toggle, dispose, currentBeat, beatIndex, isRunning };
}
