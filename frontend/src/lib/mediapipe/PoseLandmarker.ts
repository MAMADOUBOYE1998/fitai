"use client";

import {
  PoseLandmarker as MediaPipePoseLandmarker,
  FilesetResolver,
} from "@mediapipe/tasks-vision";

let instance: MediaPipePoseLandmarker | null = null;
let initPromise: Promise<MediaPipePoseLandmarker> | null = null;

/**
 * Lazy singleton — initializes MediaPipe PoseLandmarker once, reuses thereafter.
 * Uses the CDN-hosted WASM bundle to avoid bundling issues with Next.js.
 */
export async function getPoseLandmarker(): Promise<MediaPipePoseLandmarker> {
  if (instance) return instance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );

    instance = await MediaPipePoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task",
        delegate: "GPU",
      },
      runningMode: "VIDEO",
      numPoses: 1,
      minPoseDetectionConfidence: 0.5,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
      outputSegmentationMasks: false,
    });

    return instance;
  })();

  return initPromise;
}

export function disposePoseLandmarker() {
  if (instance) {
    instance.close();
    instance = null;
    initPromise = null;
  }
}
