"use client";

interface SetTrackerProps {
  currentSet: number;
  totalSets: number;
}

export default function SetTracker({ currentSet, totalSets }: SetTrackerProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="text-gray-400 text-xs uppercase tracking-widest font-semibold">
        Série
      </div>
      <div className="flex items-center gap-2">
        {Array.from({ length: totalSets }).map((_, i) => (
          <div
            key={i}
            className={`rounded-full transition-all duration-300 ${
              i < currentSet - 1
                ? "w-3 h-3 bg-green-500"
                : i === currentSet - 1
                ? "w-4 h-4 bg-green-400 ring-2 ring-green-300 ring-offset-2 ring-offset-gray-900"
                : "w-3 h-3 bg-gray-600"
            }`}
          />
        ))}
      </div>
      <div className="text-white font-bold text-lg">
        {currentSet} <span className="text-gray-500 font-normal">/ {totalSets}</span>
      </div>
    </div>
  );
}
