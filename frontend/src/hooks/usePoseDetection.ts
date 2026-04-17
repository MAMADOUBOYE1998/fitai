"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { getPoseLandmarker } from "@/lib/mediapipe/PoseLandmarker";
import type { Landmarks } from "@/types/pose";

interface UsePoseDetectionOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onResults: (landmarks: Landmarks, timestampMs: number) => void;
  enabled?: boolean;
}

interface PoseDetectionState {
  isReady: boolean;
  fps: number;
  error: string | null;
}

export function usePoseDetection({
  videoRef,
  onResults,
  enabled = true,
}: UsePoseDetectionOptions): PoseDetectionState {
  const [state, setState] = useState<PoseDetectionState>({
    isReady: false,
    fps: 0,
    error: null,
  });

  const animFrameRef = useRef<number | null>(null);
  const lastTimestamp = useRef(-1);
  const fpsCounter = useRef({ frames: 0, lastTime: 0 });
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const loop = useCallback(
    async (landmarker: Awaited<ReturnType<typeof getPoseLandmarker>>) => {
      const video = videoRef.current;
      if (!video || !enabledRef.current) {
        animFrameRef.current = requestAnimationFrame(() => loop(landmarker));
        return;
      }

      if (video.readyState < 2) {
        animFrameRef.current = requestAnimationFrame(() => loop(landmarker));
        return;
      }

      const now = performance.now();
      if (now === lastTimestamp.current) {
        animFrameRef.current = requestAnimationFrame(() => loop(landmarker));
        return;
      }
      lastTimestamp.current = now;

      try {
        const result = landmarker.detectForVideo(video, now);

        if (result.landmarks && result.landmarks.length > 0) {
          onResults(result.landmarks[0], now);
        }

        // FPS calculation
        fpsCounter.current.frames++;
        if (now - fpsCounter.current.lastTime >= 1000) {
          setState((prev) => ({
            ...prev,
            fps: fpsCounter.current.frames,
          }));
          fpsCounter.current.frames = 0;
          fpsCounter.current.lastTime = now;
        }
      } catch {
        // Silently skip frames with errors (video not ready, etc.)
      }

      animFrameRef.current = requestAnimationFrame(() => loop(landmarker));
    },
    [videoRef, onResults]
  );

  useEffect(() => {
    let cancelled = false;

    getPoseLandmarker()
      .then((landmarker) => {
        if (cancelled) return;
        setState((prev) => ({ ...prev, isReady: true, error: null }));
        fpsCounter.current.lastTime = performance.now();
        animFrameRef.current = requestAnimationFrame(() => loop(landmarker));
      })
      .catch((err) => {
        if (cancelled) return;
        setState((prev) => ({
          ...prev,
          error: `Erreur MediaPipe : ${err.message}`,
        }));
      });

    return () => {
      cancelled = true;
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [loop]);

  return state;
}
