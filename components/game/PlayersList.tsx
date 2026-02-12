"use client";

import { useGameStore } from "@/stores/gameStore";
import { TOKEN_SYMBOL } from "@/lib/constants";
import { shortenAddress } from "@/lib/utils";

export function PlayersList() {
  const bets = useGameStore((s) => s.bets);

  return (
    <div className="bg-crash-card border border-crash-border rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
          Players
        </h3>
        <span className="text-xs text-gray-500">{bets.length} playing</span>
      </div>

      <div className="space-y-1.5 max-h-64 overflow-y-auto">
        {bets.length === 0 ? (
          <p className="text-xs text-gray-600 text-center py-4">
            No bets this round yet
          </p>
        ) : (
          bets.map((bet) => (
            <div
              key={bet.wallet}
              className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono
                ${
                  bet.cashedOut
                    ? "bg-crash-green/10 border border-crash-green/20"
                    : bet.cashoutMultiplier === null && bet.payout === 0 && bet.cashedOut === false
                      ? "bg-crash-bg border border-crash-border"
                      : "bg-crash-red/10 border border-crash-red/20"
                }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-gray-400">
                  {shortenAddress(bet.wallet)}
                </span>
                <span className="text-gray-500">
                  {bet.amount} {TOKEN_SYMBOL}
                </span>
              </div>
              <div>
                {bet.cashedOut ? (
                  <span className="text-crash-green font-bold">
                    {bet.cashoutMultiplier?.toFixed(2)}x — +
                    {bet.payout.toFixed(0)}
                  </span>
                ) : (
                  <span className="text-gray-500">Playing...</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
