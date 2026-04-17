"use client";

import { EXERCISE_LIST } from "@/lib/analysis/exercises";
import type { ExerciseConfig } from "@/types/exercise";

interface ExerciseSelectorProps {
  onSelect: (exercise: ExerciseConfig) => void;
  selectedId?: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  push: "Poussée",
  pull: "Tirage",
  legs: "Jambes",
  core: "Gainage",
  full_body: "Corps complet",
};

const DIFFICULTY_DOTS = (d: number) =>
  Array(5)
    .fill(0)
    .map((_, i) => (
      <span
        key={i}
        className={`w-1.5 h-1.5 rounded-full ${
          i < d ? "bg-orange-400" : "bg-gray-600"
        }`}
      />
    ));

export default function ExerciseSelector({
  onSelect,
  selectedId,
}: ExerciseSelectorProps) {
  return (
    <div className="w-full">
      <h2 className="text-white text-xl font-bold mb-4">
        Choisis ton exercice
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {EXERCISE_LIST.map((exercise) => (
          <button
            key={exercise.id}
            onClick={() => onSelect(exercise)}
            className={`
              flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all
              hover:scale-105 hover:border-green-500 text-left
              ${
                selectedId === exercise.id
                  ? "border-green-500 bg-green-900/30"
                  : "border-gray-700 bg-gray-800/50 hover:bg-gray-800"
              }
            `}
          >
            <span className="text-3xl">{exercise.emoji}</span>
            <span className="text-white font-semibold text-sm text-center leading-tight">
              {exercise.name}
            </span>
            <span className="text-gray-400 text-xs">
              {CATEGORY_LABELS[exercise.category]}
            </span>
            <div className="flex items-center gap-0.5">
              {DIFFICULTY_DOTS(exercise.difficulty)}
            </div>
            {exercise.isTimeBased && (
              <span className="text-xs text-purple-400 font-medium">⏱ Durée</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
