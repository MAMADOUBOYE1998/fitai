"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SettingsState {
  audioEnabled: boolean;
  ttsEnabled: boolean;
  showSkeleton: boolean;
  showAngles: boolean;
  defaultRestSec: number;
  // Actions
  toggleAudio: () => void;
  toggleTts: () => void;
  toggleSkeleton: () => void;
  setDefaultRestSec: (sec: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      audioEnabled: true,
      ttsEnabled: true,
      showSkeleton: true,
      showAngles: false,
      defaultRestSec: 90,

      toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
      toggleTts: () => set((s) => ({ ttsEnabled: !s.ttsEnabled })),
      toggleSkeleton: () => set((s) => ({ showSkeleton: !s.showSkeleton })),
      setDefaultRestSec: (sec) => set({ defaultRestSec: sec }),
    }),
    { name: "fitai-settings" }
  )
);
