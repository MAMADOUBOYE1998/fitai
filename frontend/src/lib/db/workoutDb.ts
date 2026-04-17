"use client";

import Dexie, { type Table } from "dexie";
import type { WorkoutSession, SetRecord } from "@/types/workout";

class WorkoutDatabase extends Dexie {
  sessions!: Table<WorkoutSession, number>;
  sets!: Table<SetRecord, number>;

  constructor() {
    super("FitAiDB");

    this.version(1).stores({
      sessions:
        "++id, exerciseId, exerciseName, startedAt, totalReps, totalSets, avgFormScore",
      sets: "++id, sessionId, exerciseId, setNumber, completedAt",
    });
  }
}

const db = new WorkoutDatabase();

// ── Sessions ────────────────────────────────────────────────────────────────

export async function saveSession(session: Omit<WorkoutSession, "id">): Promise<number> {
  return db.sessions.add(session as WorkoutSession);
}

export async function getSessions(limit = 50): Promise<WorkoutSession[]> {
  return db.sessions
    .orderBy("startedAt")
    .reverse()
    .limit(limit)
    .toArray();
}

export async function getSession(id: number): Promise<WorkoutSession | undefined> {
  return db.sessions.get(id);
}

export async function deleteSession(id: number): Promise<void> {
  await db.sets.where("sessionId").equals(id).delete();
  await db.sessions.delete(id);
}

// ── Sets ─────────────────────────────────────────────────────────────────────

export async function saveSets(sets: Omit<SetRecord, "id">[]): Promise<void> {
  await db.sets.bulkAdd(sets as SetRecord[]);
}

export async function getSetsBySession(sessionId: number): Promise<SetRecord[]> {
  return db.sets.where("sessionId").equals(sessionId).sortBy("setNumber");
}

// ── Stats ─────────────────────────────────────────────────────────────────────

export async function getStatsForExercise(exerciseId: string, days = 30) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const sessions = await db.sessions
    .where("exerciseId")
    .equals(exerciseId)
    .and((s) => new Date(s.startedAt) >= since)
    .toArray();

  const totalReps = sessions.reduce((s, sess) => s + sess.totalReps, 0);
  const avgFormScore =
    sessions.length > 0
      ? sessions.reduce((s, sess) => s + sess.avgFormScore, 0) / sessions.length
      : 0;
  const personalBest = Math.max(...sessions.map((s) => s.totalReps), 0);

  return { sessions, totalReps, avgFormScore, personalBest };
}

export default db;
