"use client";

/**
 * Detects low-power / constrained devices so heavy effects (extra canvas
 * layers, particle counts, pointer reactivity) can be scaled down or skipped.
 * Cached after first call.
 */
let cached: boolean | null = null;

export function isLitePerf(): boolean {
  if (cached !== null) return cached;
  if (typeof window === "undefined") return false;

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    hardwareConcurrency?: number;
  };

  const lowMemory = typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4;
  const fewCores =
    typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 4;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const smallScreen = window.innerWidth < 768;

  cached = lowMemory || fewCores || (coarse && smallScreen);
  return cached;
}

/** A 0..1 quality multiplier for particle counts etc. */
export function qualityScale(): number {
  return isLitePerf() ? 0.5 : 1;
}
