"use client";

import type { NormalizedLandmark, Landmarks } from "@/types/pose";
import type { FormAlert } from "@/types/exercise";
import { POSE_CONNECTIONS, VISIBILITY_THRESHOLD } from "./landmarks";

export function drawPose(
  canvas: HTMLCanvasElement,
  landmarks: Landmarks,
  formAlerts: FormAlert[]
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const W = canvas.width;
  const H = canvas.height;

  const errorLandmarks = new Set<number>();
  const warningLandmarks = new Set<number>();

  formAlerts.forEach((alert) => {
    alert.affectedLandmarks?.forEach((idx) => {
      if (alert.severity === "error") errorLandmarks.add(idx);
      else if (alert.severity === "warning") warningLandmarks.add(idx);
    });
  });

  // Draw skeleton connections
  POSE_CONNECTIONS.forEach(([a, b]) => {
    const lmA = landmarks[a];
    const lmB = landmarks[b];
    if (!lmA || !lmB) return;
    if ((lmA.visibility ?? 1) < VISIBILITY_THRESHOLD) return;
    if ((lmB.visibility ?? 1) < VISIBILITY_THRESHOLD) return;

    const hasError =
      errorLandmarks.has(a) || errorLandmarks.has(b);
    const hasWarning =
      warningLandmarks.has(a) || warningLandmarks.has(b);

    ctx.strokeStyle = hasError
      ? "#EF4444"
      : hasWarning
      ? "#F59E0B"
      : "rgba(34, 197, 94, 0.9)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(lmA.x * W, lmA.y * H);
    ctx.lineTo(lmB.x * W, lmB.y * H);
    ctx.stroke();
  });

  // Draw landmark circles
  landmarks.forEach((lm, i) => {
    if ((lm.visibility ?? 1) < VISIBILITY_THRESHOLD) return;

    const hasError = errorLandmarks.has(i);
    const hasWarning = warningLandmarks.has(i);

    ctx.beginPath();
    ctx.arc(lm.x * W, lm.y * H, hasError ? 7 : 5, 0, 2 * Math.PI);
    ctx.fillStyle = hasError
      ? "#EF4444"
      : hasWarning
      ? "#F59E0B"
      : "#3B82F6";
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // Draw correction arrows
  formAlerts.forEach((alert) => {
    if (alert.arrowFrom === undefined || !alert.arrowTo) return;
    const from = landmarks[alert.arrowFrom];
    if (!from || (from.visibility ?? 1) < VISIBILITY_THRESHOLD) return;
    drawArrow(
      ctx,
      from.x * W,
      from.y * H,
      alert.arrowTo.x * W,
      alert.arrowTo.y * H,
      "#F97316"
    );
  });
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  color: string
) {
  const headLen = 16;
  const angle = Math.atan2(toY - fromY, toX - fromX);

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(toX, toY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(
    toX - headLen * Math.cos(angle - Math.PI / 6),
    toY - headLen * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    toX - headLen * Math.cos(angle + Math.PI / 6),
    toY - headLen * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();
}

export function clearCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  ctx?.clearRect(0, 0, canvas.width, canvas.height);
}
