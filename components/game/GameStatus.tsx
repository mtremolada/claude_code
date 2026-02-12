"use client";

import { useGameStore } from "@/stores/gameStore";
import { GamePhase } from "@/lib/game-engine";

export function GameStatus() {
  const phase = useGameStore((s) => s.phase);
  const round = useGameStore((s) => s.round);

  const phaseConfig: Record<
    GamePhase,
    { label: string; color: string; dotColor: string }
  > = {
    [GamePhase.BETTING]: {
      label: "Accepting Bets",
      color: "text-crash-green",
      dotColor: "bg-crash-green",
    },
    [GamePhase.RUNNING]: {
      label: "Round In Progress",
      color: "text-crash-yellow",
      dotColor: "bg-crash-yellow",
    },
    [GamePhase.CRASHED]: {
      label: "Crashed!",
      color: "text-crash-red",
      dotColor: "bg-crash-red",
    },
    [GamePhase.COOLDOWN]: {
      label: "Next Round Soon",
      color: "text-gray-400",
      dotColor: "bg-gray-400",
    },
  };

  const config = phaseConfig[phase];

  return (
    <div className="flex items-center justify-between bg-crash-card border border-crash-border rounded-xl px-4 py-3">
      <div className="flex items-center gap-3">
        <div className={`w-2.5 h-2.5 rounded-full ${config.dotColor} animate-pulse`} />
        <span className={`text-sm font-medium ${config.color}`}>
          {config.label}
        </span>
      </div>
      <div className="text-sm text-gray-500 font-mono">
        Round #{round?.roundId || 0}
      </div>
    </div>
  );
}
