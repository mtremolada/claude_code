"use client";

import { useGameStore } from "@/stores/gameStore";
import { getMultiplierColor } from "@/lib/utils";

export function GameHistory() {
  const roundHistory = useGameStore((s) => s.roundHistory);

  return (
    <div className="bg-crash-card border border-crash-border rounded-xl p-4">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
        Recent Rounds
      </h3>

      {roundHistory.length === 0 ? (
        <p className="text-xs text-gray-600 text-center py-4">
          No rounds played yet
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {roundHistory.map((r) => (
            <div
              key={r.roundId}
              className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold border
                ${
                  r.crashPoint >= 2
                    ? "bg-crash-green/10 border-crash-green/30 text-crash-green"
                    : r.crashPoint >= 1.5
                      ? "bg-crash-yellow/10 border-crash-yellow/30 text-crash-yellow"
                      : "bg-crash-red/10 border-crash-red/30 text-crash-red"
                }`}
            >
              {r.crashPoint.toFixed(2)}x
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
