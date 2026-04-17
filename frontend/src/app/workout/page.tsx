"use client";

import { useState } from "react";
import Link from "next/link";
import WorkoutController from "@/components/workout/WorkoutController";
import type { WorkoutSession } from "@/types/workout";

export default function WorkoutPage() {
  const [completedSession, setCompletedSession] = useState<WorkoutSession | null>(null);

  if (completedSession) {
    const mins = Math.floor(completedSession.totalDurationSec / 60);
    const secs = completedSession.totalDurationSec % 60;

    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-gray-800 rounded-3xl p-8 text-center space-y-6">
          <div className="text-6xl">🏆</div>
          <h1 className="text-2xl font-black text-white">Séance terminée !</h1>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gray-700 rounded-2xl p-4">
              <div className="text-2xl font-black text-green-400">
                {completedSession.totalReps}
              </div>
              <div className="text-gray-400 text-xs mt-1">Reps</div>
            </div>
            <div className="bg-gray-700 rounded-2xl p-4">
              <div className="text-2xl font-black text-blue-400">
                {completedSession.totalSets}
              </div>
              <div className="text-gray-400 text-xs mt-1">Séries</div>
            </div>
            <div className="bg-gray-700 rounded-2xl p-4">
              <div className="text-2xl font-black text-purple-400">
                {Math.round(completedSession.avgFormScore * 100)}%
              </div>
              <div className="text-gray-400 text-xs mt-1">Forme</div>
            </div>
          </div>

          <div className="text-gray-400 text-sm">
            ⏱ {mins}m {secs}s · {completedSession.exerciseName}
          </div>

          {/* Set breakdown */}
          <div className="text-left space-y-2">
            <h3 className="text-gray-300 font-semibold text-sm">Détail des séries</h3>
            {completedSession.sets.map((set, i) => (
              <div
                key={i}
                className="flex items-center justify-between bg-gray-700/50 rounded-xl px-4 py-2.5"
              >
                <span className="text-gray-400 text-sm">Série {set.setNumber}</span>
                <span className="text-white font-bold">{set.repsCompleted} reps</span>
                <span
                  className={`text-sm font-medium ${
                    set.formScore > 0.85
                      ? "text-green-400"
                      : set.formScore > 0.65
                      ? "text-yellow-400"
                      : "text-red-400"
                  }`}
                >
                  {Math.round(set.formScore * 100)}%
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setCompletedSession(null)}
              className="flex-1 py-3 bg-green-600 hover:bg-green-500 rounded-xl font-bold transition-colors"
            >
              Nouvelle séance 🔄
            </button>
            <Link
              href="/history"
              className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-bold transition-colors text-center"
            >
              Historique 📊
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <nav className="sticky top-0 z-40 bg-gray-950/80 backdrop-blur-sm border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link href="/" className="text-gray-400 hover:text-white transition-colors text-sm">
            ← Accueil
          </Link>
          <span className="text-gray-600">/</span>
          <span className="text-white font-semibold">Entraînement</span>
        </div>
      </nav>
      <WorkoutController onSessionEnd={setCompletedSession} />
    </div>
  );
}
