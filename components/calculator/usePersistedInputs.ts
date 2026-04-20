"use client";

import { useEffect, useRef, useState } from "react";
import { defaultInputs, type CalculatorInputs } from "@/lib/calculator";

const STORAGE_KEY = "coworking-calculator:inputs:v1";

// Deep-merge stored values onto defaults so any new fields we add later
// don't silently read as `undefined` for existing users.
function mergeWithDefaults(stored: unknown): CalculatorInputs {
  if (!stored || typeof stored !== "object") return defaultInputs;
  const s = stored as Partial<CalculatorInputs>;
  return {
    space: { ...defaultInputs.space, ...(s.space ?? {}) },
    desks: { ...defaultInputs.desks, ...(s.desks ?? {}) },
    meetingRoom: {
      ...defaultInputs.meetingRoom,
      ...(s.meetingRoom ?? {}),
    },
    ancillary: { ...defaultInputs.ancillary, ...(s.ancillary ?? {}) },
    costs: { ...defaultInputs.costs, ...(s.costs ?? {}) },
    occupancy: { ...defaultInputs.occupancy, ...(s.occupancy ?? {}) },
  };
}

function loadInputs(): CalculatorInputs {
  if (typeof window === "undefined") return defaultInputs;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultInputs;
    return mergeWithDefaults(JSON.parse(raw));
  } catch {
    return defaultInputs;
  }
}

export function usePersistedInputs() {
  // The calculator is dynamically imported with `ssr: false`, so reading
  // localStorage in a lazy initializer is safe and avoids the SSR → client
  // flash of default values.
  const [inputs, setInputs] = useState<CalculatorInputs>(() => loadInputs());
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(inputs));
      } catch {
        // Quota exceeded or storage unavailable — fail silently.
      }
    }, 150);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [inputs]);

  const resetInputs = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage unavailable — not critical.
    }
    setInputs(defaultInputs);
  };

  return { inputs, setInputs, resetInputs };
}
