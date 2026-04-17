"use client";

import { useRef, useCallback } from "react";

export function useAudioFeedback() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastSpeechRef = useRef<string>("");
  const lastSpeechTimeRef = useRef<number>(0);

  const getAudioCtx = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const playBeep = useCallback(
    (freq = 880, durationSec = 0.08, volume = 0.3) => {
      try {
        const ctx = getAudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(volume, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          ctx.currentTime + durationSec
        );
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + durationSec);
      } catch {}
    },
    [getAudioCtx]
  );

  /** High beep on rep completion */
  const playRepBeep = useCallback(() => {
    playBeep(1046, 0.07, 0.35); // C6
  }, [playBeep]);

  /** Double beep for set completion */
  const playSetCompleteBeep = useCallback(() => {
    playBeep(880, 0.08, 0.3);
    setTimeout(() => playBeep(1047, 0.12, 0.4), 120);
  }, [playBeep]);

  /** Warning beep (rest ending soon) */
  const playWarningBeep = useCallback(() => {
    playBeep(660, 0.12, 0.25);
  }, [playBeep]);

  /** Rest complete — rising tone */
  const playRestEndBeep = useCallback(() => {
    playBeep(523, 0.1, 0.3);
    setTimeout(() => playBeep(659, 0.1, 0.3), 120);
    setTimeout(() => playBeep(784, 0.15, 0.4), 240);
  }, [playBeep]);

  /** TTS for form correction — debounced per message (min 4s between same message) */
  const speakCorrection = useCallback((message: string) => {
    if (!("speechSynthesis" in window)) return;

    const now = Date.now();
    if (
      message === lastSpeechRef.current &&
      now - lastSpeechTimeRef.current < 4000
    ) {
      return;
    }

    lastSpeechRef.current = message;
    lastSpeechTimeRef.current = now;

    // Cancel any current speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = "fr-FR";
    utterance.rate = 1.1;
    utterance.volume = 0.85;
    window.speechSynthesis.speak(utterance);
  }, []);

  return {
    playRepBeep,
    playSetCompleteBeep,
    playWarningBeep,
    playRestEndBeep,
    speakCorrection,
    playBeep,
  };
}
