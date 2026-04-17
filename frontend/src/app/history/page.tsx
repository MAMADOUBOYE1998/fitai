"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSessions, deleteSession } from "@/lib/db/workoutDb";
import type { WorkoutSession } from "@/types/workout";

export default function HistoryPage() {
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const data = await getSessions(100);
    setSessions(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer cette séance ?")) return;
    await deleteSession(id);
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const totalReps = sessions.reduce((s, sess) => s + sess.totalReps, 0);
  const avgForm =
    sessions.length > 0
      ? Math.round(
          (sessions.reduce((s, sess) => s + sess.avgFormScore, 0) /
            sessions.length) *
            100
        )
      : 0;

  return (
    <div className="min-h-screen bg-gray-950">
      <nav className="sticky top-0 z-40 bg-gray-950/80 backdrop-blur-sm border-b border-gray-800">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link href="/" className="text-gray-400 hover:text-white transition-colors text-sm">
            ← Accueil
          </Link>
          <span className="text-gray-600">/</span>
          <span className="text-white font-semibold">Historique</span>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <h1 className="text-2xl font-black text-white">Mes entraînements</h1>

        {/* Summary stats */}
        {sessions.length > 0 && (
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gray-800 rounded-2xl p-5 text-center">
              <div className="text-3xl font-black text-green-400">{sessions.length}</div>
              <div className="text-gray-400 text-sm mt-1">Séances</div>
            </div>
            <div className="bg-gray-800 rounded-2xl p-5 text-center">
              <div className="text-3xl font-black text-blue-400">{totalReps}</div>
              <div className="text-gray-400 text-sm mt-1">Reps totaux</div>
            </div>
            <div className="bg-gray-800 rounded-2xl p-5 text-center">
              <div className="text-3xl font-black text-purple-400">{avgForm}%</div>
              <div className="text-gray-400 text-sm mt-1">Forme moy.</div>
            </div>
          </div>
        )}

        {/* Sessions list */}
        {loading ? (
          <div className="text-center py-20 text-gray-500">
            <div className="text-4xl animate-spin mb-4">⚙️</div>
            <p>Chargement...</p>
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-6">📭</div>
            <h2 className="text-xl font-bold text-gray-300 mb-3">
              Aucune séance pour l&apos;instant
            </h2>
            <p className="text-gray-500 mb-8">
              Lance ton premier entraînement pour voir ton historique ici.
            </p>
            <Link
              href="/workout"
              className="px-6 py-3 bg-green-600 hover:bg-green-500 rounded-xl font-bold transition-colors"
            >
              Commencer 🚀
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => {
              const date = new Date(session.startedAt);
              const mins = Math.floor(session.totalDurationSec / 60);
              const secs = session.totalDurationSec % 60;
              const formScore = Math.round(session.avgFormScore * 100);

              return (
                <div
                  key={session.id}
                  className="bg-gray-800 rounded-2xl p-5 flex items-center gap-4 hover:bg-gray-750 transition-colors"
                >
                  <div className="text-3xl">
                    {session.exerciseId === "push_up"
                      ? "💪"
                      : session.exerciseId === "squat"
                      ? "🦵"
                      : session.exerciseId === "pull_up"
                      ? "🏋️"
                      : session.exerciseId === "plank"
                      ? "🏄"
                      : session.exerciseId === "burpee"
                      ? "⚡"
                      : "🤸"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-white">{session.exerciseName}</div>
                    <div className="text-gray-400 text-sm mt-0.5">
                      {date.toLocaleDateString("fr-FR", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}
                      {" · "}
                      {date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                  <div className="flex items-center gap-6 text-sm">
                    <div className="text-center">
                      <div className="font-bold text-green-400">{session.totalReps}</div>
                      <div className="text-gray-500 text-xs">reps</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-blue-400">{session.totalSets}</div>
                      <div className="text-gray-500 text-xs">séries</div>
                    </div>
                    <div className="text-center">
                      <div
                        className={`font-bold ${
                          formScore > 85
                            ? "text-green-400"
                            : formScore > 65
                            ? "text-yellow-400"
                            : "text-red-400"
                        }`}
                      >
                        {formScore}%
                      </div>
                      <div className="text-gray-500 text-xs">forme</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-gray-300">
                        {mins}:{secs.toString().padStart(2, "0")}
                      </div>
                      <div className="text-gray-500 text-xs">durée</div>
                    </div>
                    <button
                      onClick={() => session.id && handleDelete(session.id)}
                      className="text-gray-600 hover:text-red-400 transition-colors text-lg"
                      title="Supprimer"
                    >
                      🗑
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
