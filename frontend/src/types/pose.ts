export interface NormalizedLandmark {
  x: number;        // 0-1 normalized to frame width
  y: number;        // 0-1 normalized to frame height
  z: number;        // depth relative to hip midpoint (negative = closer to camera)
  visibility?: number; // 0-1 confidence score
}

export interface PoseResult {
  landmarks: NormalizedLandmark[][];
  worldLandmarks?: NormalizedLandmark[][];
  timestampMs: number;
}

export type Landmarks = NormalizedLandmark[];
