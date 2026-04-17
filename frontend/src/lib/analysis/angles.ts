import type { NormalizedLandmark } from "@/types/pose";

type Point2D = { x: number; y: number };
type Point3D = { x: number; y: number; z: number };

/**
 * Returns the angle in degrees at point B (the vertex) formed by A-B-C.
 * Uses 2D coordinates only.
 */
export function calculateAngle(A: Point2D, B: Point2D, C: Point2D): number {
  const radians =
    Math.atan2(C.y - B.y, C.x - B.x) - Math.atan2(A.y - B.y, A.x - B.x);
  let angle = Math.abs(radians * (180 / Math.PI));
  if (angle > 180) angle = 360 - angle;
  return angle;
}

/**
 * Returns the angle in degrees at point B using 3D coordinates.
 * Useful for detecting knee valgus (z-depth differences).
 */
export function calculateAngle3D(A: Point3D, B: Point3D, C: Point3D): number {
  const v1 = { x: A.x - B.x, y: A.y - B.y, z: A.z - B.z };
  const v2 = { x: C.x - B.x, y: C.y - B.y, z: C.z - B.z };
  const dot = v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
  const mag1 = Math.sqrt(v1.x ** 2 + v1.y ** 2 + v1.z ** 2);
  const mag2 = Math.sqrt(v2.x ** 2 + v2.y ** 2 + v2.z ** 2);
  if (mag1 === 0 || mag2 === 0) return 0;
  return (Math.acos(Math.max(-1, Math.min(1, dot / (mag1 * mag2)))) * 180) / Math.PI;
}

/**
 * Returns the angle of a body segment relative to the vertical axis (in degrees).
 * 0° = perfectly vertical, positive = leaning forward/right.
 */
export function calculateSegmentAngle(top: Point2D, bottom: Point2D): number {
  return (
    Math.atan2(top.x - bottom.x, bottom.y - top.y) * (180 / Math.PI)
  );
}

/**
 * Average of left and right joint angles — more robust when one side is occluded.
 */
export function avgAngle(a: number, b: number): number {
  return (a + b) / 2;
}

/**
 * Midpoint of two landmarks.
 */
export function midpoint(
  a: NormalizedLandmark,
  b: NormalizedLandmark
): NormalizedLandmark {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    z: (a.z + b.z) / 2,
    visibility: Math.min(a.visibility ?? 1, b.visibility ?? 1),
  };
}
