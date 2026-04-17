"use client";

import { useEffect, useState } from "react";
import type { FormAlert } from "@/types/exercise";

interface FormFeedbackProps {
  alerts: FormAlert[];
  formScore: number;
}

const SEVERITY_STYLES = {
  error: "bg-red-900/80 border-red-500 text-red-100",
  warning: "bg-yellow-900/80 border-yellow-500 text-yellow-100",
  info: "bg-blue-900/80 border-blue-500 text-blue-100",
};

const SEVERITY_ICON = {
  error: "🚨",
  warning: "⚠️",
  info: "💡",
};

export default function FormFeedback({ alerts, formScore }: FormFeedbackProps) {
  const [visible, setVisible] = useState(false);
  const topAlert = alerts[0] ?? null;

  useEffect(() => {
    setVisible(!!topAlert);
  }, [topAlert?.ruleId]); // eslint-disable-line react-hooks/exhaustive-deps

  const scoreColor =
    formScore > 0.85
      ? "text-green-400"
      : formScore > 0.65
      ? "text-yellow-400"
      : "text-red-400";

  const scoreLabel =
    formScore > 0.85 ? "Excellent" : formScore > 0.65 ? "À améliorer" : "Corrige ta forme !";

  return (
    <div className="flex flex-col gap-2">
      {/* Form score bar */}
      <div className="flex items-center gap-3">
        <span className="text-gray-400 text-xs uppercase tracking-widest">Forme</span>
        <div className="flex-1 bg-gray-700 rounded-full h-1.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              formScore > 0.85
                ? "bg-green-500"
                : formScore > 0.65
                ? "bg-yellow-500"
                : "bg-red-500"
            }`}
            style={{ width: `${formScore * 100}%` }}
          />
        </div>
        <span className={`text-xs font-bold ${scoreColor}`}>
          {Math.round(formScore * 100)}%
        </span>
      </div>

      {/* Alert banner */}
      {topAlert && visible && (
        <div
          className={`
            flex items-start gap-3 px-4 py-3 rounded-xl border backdrop-blur-sm
            transition-all duration-300 animate-in slide-in-from-top-2
            ${SEVERITY_STYLES[topAlert.severity]}
          `}
        >
          <span className="text-xl flex-shrink-0">
            {SEVERITY_ICON[topAlert.severity]}
          </span>
          <p className="text-sm font-medium leading-snug">{topAlert.message}</p>
        </div>
      )}

      {!topAlert && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-900/40 border border-green-700/50">
          <span className="text-green-400">✅</span>
          <span className="text-green-300 text-sm font-medium">{scoreLabel}</span>
        </div>
      )}
    </div>
  );
}
