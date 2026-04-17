"use client";

interface RestTimerProps {
  isResting: boolean;
  secondsRemaining: number;
  totalSeconds: number;
  progress: number;
  onSkip: () => void;
}

export default function RestTimer({
  isResting,
  secondsRemaining,
  totalSeconds,
  progress,
  onSkip,
}: RestTimerProps) {
  if (!isResting) return null;

  // SVG ring parameters
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const mins = Math.floor(secondsRemaining / 60);
  const secs = secondsRemaining % 60;
  const timeStr = `${mins}:${secs.toString().padStart(2, "0")}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-6 text-white">
        <h2 className="text-2xl font-bold">Temps de repos</h2>

        {/* SVG Ring */}
        <div className="relative">
          <svg width="140" height="140" viewBox="0 0 140 140">
            {/* Background ring */}
            <circle
              cx="70" cy="70" r={radius}
              fill="none"
              stroke="#374151"
              strokeWidth="8"
            />
            {/* Progress ring */}
            <circle
              cx="70" cy="70" r={radius}
              fill="none"
              stroke={secondsRemaining <= 10 ? "#EF4444" : "#22C55E"}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 70 70)"
              style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }}
            />
          </svg>

          {/* Time display */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className={`text-3xl font-black tabular-nums ${
                secondsRemaining <= 10 ? "text-red-400" : "text-white"
              }`}
            >
              {timeStr}
            </span>
          </div>
        </div>

        <p className="text-gray-400 text-sm">
          Récupère-toi pour la prochaine série
        </p>

        <button
          onClick={onSkip}
          className="px-6 py-2.5 bg-gray-700 hover:bg-gray-600 rounded-xl font-semibold transition-colors"
        >
          Passer ⏩
        </button>
      </div>
    </div>
  );
}
