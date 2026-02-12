"use client";

import { useEffect } from "react";
import { useGameStore } from "@/stores/gameStore";

/**
 * Hook to initialize and manage the game engine lifecycle.
 * Call this once in a top-level game component.
 */
export function useGameState() {
  const initEngine = useGameStore((s) => s.initEngine);
  const destroyEngine = useGameStore((s) => s.destroyEngine);

  useEffect(() => {
    initEngine();
    return () => destroyEngine();
  }, [initEngine, destroyEngine]);

  return useGameStore();
}
