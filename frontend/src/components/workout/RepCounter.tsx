"use client";

import { useEffect, useRef, useState } from "react";
import type { RepPhase } from "@/types/exercise";

interface RepCounterProps {
  count: number;
  targetReps: number;
  phase: RepPhase;
  currentAngle: number;
}

export default function RepCounter({
  count,
  targetReps,
  phase,
  currentAngle,
}: RepCounterProps) {
  const [animate, setAnimate] = useState(false);
  const prevCount = useRef(count);

  useEffect(() => {
    if (count > prevCount.current) {
      setAnimate(true);
      const t = setTimeout(() => setAnimate(false), 350);
      prevCount.current = count;
      return () => clearTimeout(t);
    }
  }, [count]);

  const phaseColor = {
    IDLE: "text-gray-400",
    TOP: "text-green-400",
    DESCENDING: "text-blue-400",
    BOTTOM: "text-purple-400",
    ASCENDING: "text-yellow-400",
  }[phase];

  const phaseLabel = {
    IDLE: "Prêt",
    TOP: "Haut",
    DESCENDING: "Descente",
    BOTTOM: "Bas",
    ASCENDING: "Montée",
  }[phase];

  const progress = Math.min(count / targetReps, 1);

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Rep Count */}
      <div
        className={`text-8xl font-black tabular-nums leading-none transition-transform duration-150
          ${animate ? "scale-125 text-green-400" : "text-white"}`}
        style={{ textShadow: animate ? "0 0 30px rgba(74,222,128,0.8)" : "none" }}
      >
        {count}
      </div>

      {/* Target */}
      <div className="text-gray-400 text-lg font-medium">
        / {targetReps} reps
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all duration-300"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      {/* Phase indicator */}
      <div className="flex items-center gap-3 mt-1">
        <div className={`text-sm font-semibold uppercase tracking-widest ${phaseColor}`}>
          {phaseLabel}
        </div>
        <div className="text-gray-500 text-xs">
          {currentAngle.toFixed(0)}°
        </div>
      </div>
    </div>
  );
}
