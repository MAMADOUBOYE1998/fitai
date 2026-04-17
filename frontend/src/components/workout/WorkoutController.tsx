"use client";

import { useRef, useCallback, useState, useEffect } from "react";
import CameraFeed from "@/components/camera/CameraFeed";
import PoseCanvas from "@/components/camera/PoseCanvas";
import RepCounter from "./RepCounter";
import SetTracker from "./SetTracker";
import TempoGuide from "./TempoGuide";
import RestTimer from "./RestTimer";
import FormFeedback from "./FormFeedback";
import ExerciseSelector from "./ExerciseSelector";

import { usePoseDetection } from "@/hooks/usePoseDetection";
import { useRepCounter } from "@/hooks/useRepCounter";
import { useFormAnalysis } from "@/hooks/useFormAnalysis";
import { useAudioFeedback } from "@/hooks/useAudioFeedback";
import { useTempoGuide } from "@/hooks/useTempoGuide";
import { useRestTimer } from "@/hooks/useRestTimer";

import { getExercise } from "@/lib/analysis/exercises";
import { saveSession, saveSets } from "@/lib/db/workoutDb";
import { useWorkoutStore } from "@/stores/workoutStore";
import { useSettingsStore } from "@/stores/settingsStore";

import type { ExerciseConfig } from "@/types/exercise";
import type { Landmarks } from "@/types/pose";
import type { RepData, SetRecord, WorkoutSession } from "@/types/workout";

interface WorkoutControllerProps {
  onSessionEnd?: (session: WorkoutSession) => void;
}

export default function WorkoutController({ onSessionEnd }: WorkoutControllerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoDimensions, setVideoDimensions] = useState({ w: 640, h: 480 });
  const [selectedExercise, setSelectedExercise] = useState<ExerciseConfig | null>(null);
  const [landmarksSnapshot, setLandmarksSnapshot] = useState<Landmarks | null>(null);

  const state = useWorkoutStore();
  const settings = useSettingsStore();

  const { playRepBeep, playSetCompleteBeep, speakCorrection } = useAudioFeedback();
  const tempo = useTempoGuide();
  const rest = useRestTimer(settings.defaultRestSec);

  // ── Rep Counter ──────────────────────────────────────────────────────────────
  const onRepCompleted = useCallback(
    (repData: RepData) => {
      state.addRepData(repData);
      if (settings.audioEnabled) playRepBeep();
    },
    [state, settings.audioEnabled, playRepBeep]
  );

  const repCounter = useRepCounter({
    config: selectedExercise?.stateMachine ?? {
      primaryAngleGetter: () => 0,
      topThreshold: 160,
      bottomThreshold: 90,
      hysteresis: 15,
      minRepDurationMs: 400,
    },
    onRepCompleted,
  });

  // ── Form Analysis ────────────────────────────────────────────────────────────
  const formAnalysis = useFormAnalysis({
    rules: selectedExercise?.formRules ?? [],
  });

  // ── Pose frame callback ──────────────────────────────────────────────────────
  const onPoseResults = useCallback(
    (landmarks: Landmarks, timestampMs: number) => {
      if (!state.isActive || state.isResting || !selectedExercise) return;

      setLandmarksSnapshot(landmarks);

      // Form analysis
      const { alerts, formScore } = formAnalysis.analyze(landmarks);

      // Rep counting (only for non-time-based exercises)
      let repCount = state.repCount;
      let phase = state.phase;
      let angle = state.currentAngle;

      if (!selectedExercise.isTimeBased && selectedExercise.stateMachine) {
        const result = repCounter.process(landmarks, timestampMs);
        repCount = result.repCount;
        phase = result.phase;
        angle = result.currentAngle;
      }

      state.updateFrame({ repCount, phase, currentAngle: angle, formAlerts: alerts, formScore });

      // TTS correction (first error-level alert only)
      if (settings.ttsEnabled && alerts.length > 0) {
        const errorAlert = alerts.find((a) => a.severity === "error");
        if (errorAlert) speakCorrection(errorAlert.message);
      }

      // Check if set is complete
      if (!selectedExercise.isTimeBased && repCount >= state.targetReps) {
        completeCurrentSet(formScore, alerts);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.isActive, state.isResting, state.repCount, state.targetReps, selectedExercise]
  );

  const completeCurrentSet = useCallback(
    (formScore: number, alerts: typeof state.formAlerts) => {
      if (!selectedExercise) return;

      const setData: Omit<SetRecord, "id" | "sessionId" | "setNumber" | "completedAt"> = {
        exerciseId: selectedExercise.id,
        repsCompleted: state.repCount,
        targetReps: state.targetReps,
        formScore,
        restDurationSec: 0,
        repsData: state.repsData,
      };

      state.completeSet(setData);
      repCounter.reset();
      formAnalysis.reset();

      if (settings.audioEnabled) playSetCompleteBeep();

      // Check if workout is done
      if (state.currentSet >= state.targetSets) {
        finishWorkout();
      } else {
        rest.startRest(selectedExercise.defaultRestSec);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedExercise, state.repCount, state.targetReps, state.repsData, state.currentSet, state.targetSets]
  );

  const finishWorkout = useCallback(async () => {
    if (!selectedExercise || !state.startedAt) return;
    state.endSession();
    tempo.stop();

    const totalReps = state.setsData.reduce((s, set) => s + set.repsCompleted, 0);
    const avgFormScore =
      state.setsData.length > 0
        ? state.setsData.reduce((s, set) => s + set.formScore, 0) / state.setsData.length
        : 0;

    const session: Omit<WorkoutSession, "id"> = {
      exerciseId: selectedExercise.id,
      exerciseName: selectedExercise.name,
      startedAt: state.startedAt,
      endedAt: new Date(),
      totalDurationSec: Math.floor(
        (Date.now() - state.startedAt.getTime()) / 1000
      ),
      totalReps,
      totalSets: state.setsData.length,
      avgFormScore,
      sets: state.setsData,
    };

    const sessionId = await saveSession(session);
    const setsWithSession = state.setsData.map((s) => ({ ...s, sessionId }));
    await saveSets(setsWithSession);

    onSessionEnd?.({ ...session, id: sessionId });
  }, [selectedExercise, state, tempo, onSessionEnd]);

  // ── Pose detection ───────────────────────────────────────────────────────────
  const { isReady, fps, error } = usePoseDetection({
    videoRef,
    onResults: onPoseResults,
    enabled: state.isActive && !state.isResting,
  });

  // ── Video dimensions ─────────────────────────────────────────────────────────
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const handler = () =>
      setVideoDimensions({ w: video.videoWidth || 640, h: video.videoHeight || 480 });
    video.addEventListener("loadedmetadata", handler);
    return () => video.removeEventListener("loadedmetadata", handler);
  }, []);

  const handleExerciseSelect = (exercise: ExerciseConfig) => {
    setSelectedExercise(exercise);
    repCounter.reset();
    formAnalysis.reset();
  };

  const handleStart = () => {
    if (!selectedExercise) return;
    state.startSession(selectedExercise.id, selectedExercise.defaultSets, selectedExercise.defaultTargetReps ?? 60);
  };

  const handleStop = () => finishWorkout();

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Rest timer overlay */}
      <RestTimer
        isResting={rest.isResting}
        secondsRemaining={rest.secondsRemaining}
        totalSeconds={rest.totalSeconds}
        progress={rest.progress}
        onSkip={rest.skipRest}
      />

      <div className="max-w-7xl mx-auto px-4 py-6">
        {!state.isActive ? (
          /* Exercise selection screen */
          <div className="space-y-8">
            <div className="text-center">
              <h1 className="text-3xl font-black bg-gradient-to-r from-green-400 to-emerald-300 bg-clip-text text-transparent">
                FitAi 🤸
              </h1>
              <p className="text-gray-400 mt-2">
                Sélectionne un exercice et commence ton entraînement
              </p>
            </div>

            <ExerciseSelector
              onSelect={handleExerciseSelect}
              selectedId={selectedExercise?.id}
            />

            {selectedExercise && (
              <div className="bg-gray-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-lg font-bold text-green-400">
                  {selectedExercise.emoji} {selectedExercise.name}
                </h3>
                <ul className="space-y-2">
                  {selectedExercise.cues.map((cue, i) => (
                    <li key={i} className="flex items-start gap-2 text-gray-300 text-sm">
                      <span className="text-green-400 mt-0.5">→</span>
                      {cue}
                    </li>
                  ))}
                </ul>
                <div className="flex gap-4 text-sm text-gray-400">
                  <span>🔄 {selectedExercise.defaultSets} séries</span>
                  {selectedExercise.isTimeBased ? (
                    <span>⏱ {selectedExercise.defaultTargetDurationSec}s</span>
                  ) : (
                    <span>✕ {selectedExercise.defaultTargetReps} reps</span>
                  )}
                  <span>💤 {selectedExercise.defaultRestSec}s repos</span>
                </div>
                <button
                  onClick={handleStart}
                  className="w-full py-3 bg-green-600 hover:bg-green-500 rounded-xl font-bold text-lg transition-colors"
                >
                  Commencer 🚀
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Active workout screen */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Camera column */}
            <div className="relative rounded-2xl overflow-hidden bg-black aspect-video">
              <CameraFeed
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover"
              />
              {settings.showSkeleton && (
                <PoseCanvas
                  landmarks={landmarksSnapshot}
                  formAlerts={state.formAlerts}
                  width={videoDimensions.w}
                  height={videoDimensions.h}
                  className="absolute inset-0 w-full h-full"
                />
              )}
              {/* FPS badge */}
              <div className="absolute top-3 right-3 bg-black/60 px-2 py-1 rounded-lg text-xs text-gray-300">
                {fps} FPS
              </div>
              {!isReady && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <div className="text-white text-center">
                    <div className="text-4xl animate-spin mb-2">⚙️</div>
                    <p>Chargement du modèle IA...</p>
                  </div>
                </div>
              )}
              {error && (
                <div className="absolute inset-0 flex items-center justify-center bg-red-900/50">
                  <p className="text-white text-center p-4">{error}</p>
                </div>
              )}
            </div>

            {/* Controls column */}
            <div className="flex flex-col gap-5">
              {/* Header */}
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">
                  {selectedExercise?.emoji} {selectedExercise?.name}
                </h2>
                <button
                  onClick={handleStop}
                  className="px-4 py-2 bg-red-700 hover:bg-red-600 rounded-xl text-sm font-semibold transition-colors"
                >
                  Terminer
                </button>
              </div>

              {/* Set tracker */}
              <div className="bg-gray-800 rounded-2xl p-4">
                <SetTracker
                  currentSet={state.currentSet}
                  totalSets={state.targetSets}
                />
              </div>

              {/* Rep counter */}
              {!selectedExercise?.isTimeBased && (
                <div className="bg-gray-800 rounded-2xl p-6 flex-1 flex items-center justify-center">
                  <RepCounter
                    count={state.repCount}
                    targetReps={state.targetReps}
                    phase={state.phase}
                    currentAngle={state.currentAngle}
                  />
                </div>
              )}

              {/* Form feedback */}
              <div className="bg-gray-800 rounded-2xl p-4">
                <FormFeedback
                  alerts={state.formAlerts}
                  formScore={state.formScore}
                />
              </div>

              {/* Tempo guide */}
              {selectedExercise && (
                <div className="bg-gray-800 rounded-2xl p-4">
                  <TempoGuide
                    isRunning={tempo.isRunning}
                    currentBeat={tempo.currentBeat}
                    beatIndex={tempo.beatIndex}
                    pattern={selectedExercise.tempoPattern}
                    onToggle={() => tempo.toggle(selectedExercise.tempoPattern)}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
