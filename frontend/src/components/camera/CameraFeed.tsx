"use client";

import { useEffect, useRef, useState, forwardRef } from "react";

interface CameraFeedProps {
  onStreamReady?: (stream: MediaStream) => void;
  onError?: (error: string) => void;
  className?: string;
}

export interface CameraFeedHandle {
  videoElement: HTMLVideoElement | null;
}

const CameraFeed = forwardRef<HTMLVideoElement, CameraFeedProps>(
  ({ onStreamReady, onError, className = "" }, ref) => {
    const internalRef = useRef<HTMLVideoElement>(null);
    const videoRef = (ref as React.RefObject<HTMLVideoElement>) ?? internalRef;
    const [permissionState, setPermissionState] = useState<
      "idle" | "requesting" | "granted" | "denied"
    >("idle");

    useEffect(() => {
      let stream: MediaStream | null = null;
      setPermissionState("requesting");

      navigator.mediaDevices
        .getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: "user",
            frameRate: { ideal: 30 },
          },
          audio: false,
        })
        .then((s) => {
          stream = s;
          setPermissionState("granted");
          if (videoRef.current) {
            videoRef.current.srcObject = s;
            videoRef.current.play().catch(() => {});
          }
          onStreamReady?.(s);
        })
        .catch((err) => {
          setPermissionState("denied");
          onError?.(err.message ?? "Accès caméra refusé");
        });

      return () => {
        stream?.getTracks().forEach((t) => t.stop());
      };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    if (permissionState === "requesting") {
      return (
        <div className={`flex items-center justify-center bg-gray-900 rounded-xl ${className}`}>
          <div className="text-center text-white p-8">
            <div className="text-4xl mb-4 animate-pulse">📷</div>
            <p className="text-lg font-medium">Accès à la caméra en cours...</p>
            <p className="text-sm text-gray-400 mt-2">
              Autorise l&apos;accès à ta caméra dans le navigateur
            </p>
          </div>
        </div>
      );
    }

    if (permissionState === "denied") {
      return (
        <div className={`flex items-center justify-center bg-gray-900 rounded-xl ${className}`}>
          <div className="text-center text-white p-8">
            <div className="text-4xl mb-4">🚫</div>
            <p className="text-lg font-medium">Caméra inaccessible</p>
            <p className="text-sm text-gray-400 mt-2">
              Autorise l&apos;accès à la caméra dans les paramètres du navigateur,
              puis recharge la page.
            </p>
          </div>
        </div>
      );
    }

    return (
      <video
        ref={videoRef}
        className={className}
        autoPlay
        playsInline
        muted
        style={{ transform: "scaleX(-1)" }} // Mirror for natural feel
      />
    );
  }
);

CameraFeed.displayName = "CameraFeed";

export default CameraFeed;
