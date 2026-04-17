"use client";

import { useRef, useEffect, forwardRef } from "react";
import { drawPose } from "@/lib/mediapipe/drawUtils";
import type { Landmarks } from "@/types/pose";
import type { FormAlert } from "@/types/exercise";

interface PoseCanvasProps {
  landmarks: Landmarks | null;
  formAlerts: FormAlert[];
  width: number;
  height: number;
  className?: string;
}

const PoseCanvas = forwardRef<HTMLCanvasElement, PoseCanvasProps>(
  ({ landmarks, formAlerts, width, height, className = "" }, ref) => {
    const internalRef = useRef<HTMLCanvasElement>(null);
    const canvasRef = (ref as React.RefObject<HTMLCanvasElement>) ?? internalRef;

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = width;
      canvas.height = height;
    }, [canvasRef, width, height]);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      if (!landmarks || landmarks.length === 0) {
        const ctx = canvas.getContext("2d");
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }

      drawPose(canvas, landmarks, formAlerts);
    }, [canvasRef, landmarks, formAlerts]);

    return (
      <canvas
        ref={canvasRef}
        className={className}
        style={{ transform: "scaleX(-1)" }} // Mirror to match video
      />
    );
  }
);

PoseCanvas.displayName = "PoseCanvas";

export default PoseCanvas;
