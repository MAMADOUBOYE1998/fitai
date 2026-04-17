"use client";

import type { BeatType } from "@/lib/tempo/metronome";
import type { TempoPattern } from "@/types/exercise";

interface TempoGuideProps {
  isRunning: boolean;
  currentBeat: BeatType | null;
  beatIndex: number;
  pattern: TempoPattern;
  onToggle: () => void;
}

export default function TempoGuide({
  isRunning,
  currentBeat,
  beatIndex,
  pattern,
  onToggle,
}: TempoGuideProps) {
  const totalBeats = pattern.downBeats + pattern.holdBeats + pattern.upBeats;
  const currentBeatInPattern = isRunning ? beatIndex % totalBeats : -1;

  const beats = [
    ...Array(pattern.downBeats).fill("down"),
    ...Array(pattern.holdBeats).fill("hold"),
    ...Array(pattern.upBeats).fill("up"),
  ] as BeatType[];

  const beatColors: Record<BeatType, string> = {
    down: "bg-blue-500",
    hold: "bg-purple-500",
    up: "bg-green-500",
    tick: "bg-gray-500",
  };

  const beatLabel: Record<BeatType, string> = {
    down: "Descente",
    hold: "Pause",
    up: "Montée",
    tick: "Tick",
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-gray-400 text-xs uppercase tracking-widest font-semibold">
          Tempo
        </span>
        <button
          onClick={onToggle}
          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
            isRunning
              ? "bg-green-600 hover:bg-green-700 text-white"
              : "bg-gray-700 hover:bg-gray-600 text-gray-300"
          }`}
        >
          {isRunning ? "⏸ Stop" : "▶ Start"}
        </button>
      </div>

      {/* Beat dots */}
      <div className="flex items-center gap-2 justify-center">
        {beats.map((beat, i) => {
          const isActive = isRunning && i === currentBeatInPattern;
          return (
            <div
              key={i}
              className={`rounded-full transition-all duration-75 ${
                beatColors[beat]
              } ${isActive ? "w-6 h-6 scale-125 shadow-lg" : "w-3 h-3 opacity-40"}`}
            />
          );
        })}
      </div>

      {/* Current phase label */}
      {isRunning && currentBeat && (
        <div className="text-center text-white font-bold text-sm tracking-wide">
          {beatLabel[currentBeat]}
        </div>
      )}

      {/* BPM & pattern info */}
      <div className="flex justify-between text-gray-500 text-xs">
        <span>{pattern.defaultBpm} BPM</span>
        <span>
          {pattern.downBeats}-{pattern.holdBeats}-{pattern.upBeats}
        </span>
      </div>
    </div>
  );
}
