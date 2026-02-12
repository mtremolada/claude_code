"use client";

import { shortenAddress } from "@/lib/utils";
import { TOKEN_SYMBOL } from "@/lib/constants";

export interface LeaderboardEntry {
  rank: number;
  wallet: string;
  totalWagered: number;
  totalWon: number;
  bestMultiplier: number;
  gamesPlayed: number;
}

// Demo data — in production, this would come from an indexer or on-chain data
const DEMO_LEADERBOARD: LeaderboardEntry[] = [
  {
    rank: 1,
    wallet: "7xKX...aB3d",
    totalWagered: 125000,
    totalWon: 187500,
    bestMultiplier: 42.5,
    gamesPlayed: 312,
  },
  {
    rank: 2,
    wallet: "9pQR...cF7e",
    totalWagered: 98000,
    totalWon: 142300,
    bestMultiplier: 28.7,
    gamesPlayed: 245,
  },
  {
    rank: 3,
    wallet: "3mNP...gH2k",
    totalWagered: 87500,
    totalWon: 115000,
    bestMultiplier: 35.2,
    gamesPlayed: 189,
  },
  {
    rank: 4,
    wallet: "5bRT...jK9m",
    totalWagered: 65000,
    totalWon: 89400,
    bestMultiplier: 19.8,
    gamesPlayed: 167,
  },
  {
    rank: 5,
    wallet: "2dVW...lN4p",
    totalWagered: 54000,
    totalWon: 72100,
    bestMultiplier: 22.3,
    gamesPlayed: 143,
  },
];

interface LeaderboardTableProps {
  filter?: "winnings" | "multiplier" | "wagered";
}

export function LeaderboardTable({
  filter = "winnings",
}: LeaderboardTableProps) {
  const sorted = [...DEMO_LEADERBOARD].sort((a, b) => {
    switch (filter) {
      case "multiplier":
        return b.bestMultiplier - a.bestMultiplier;
      case "wagered":
        return b.totalWagered - a.totalWagered;
      default:
        return b.totalWon - a.totalWon;
    }
  });

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-crash-border text-left">
            <th className="pb-3 text-xs text-gray-500 font-medium w-16">
              Rank
            </th>
            <th className="pb-3 text-xs text-gray-500 font-medium">Player</th>
            <th className="pb-3 text-xs text-gray-500 font-medium text-right">
              Total Won
            </th>
            <th className="pb-3 text-xs text-gray-500 font-medium text-right">
              Best Multi
            </th>
            <th className="pb-3 text-xs text-gray-500 font-medium text-right">
              Wagered
            </th>
            <th className="pb-3 text-xs text-gray-500 font-medium text-right">
              Games
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-crash-border">
          {sorted.map((entry, i) => (
            <tr
              key={entry.wallet}
              className="hover:bg-crash-bg/50 transition-colors"
            >
              <td className="py-3">
                <span
                  className={`font-mono font-bold ${
                    i === 0
                      ? "text-crash-yellow"
                      : i === 1
                        ? "text-gray-300"
                        : i === 2
                          ? "text-orange-400"
                          : "text-gray-500"
                  }`}
                >
                  #{i + 1}
                </span>
              </td>
              <td className="py-3 font-mono text-sm text-gray-300">
                {entry.wallet}
              </td>
              <td className="py-3 text-right font-mono text-sm text-crash-green">
                {entry.totalWon.toLocaleString()} {TOKEN_SYMBOL}
              </td>
              <td className="py-3 text-right font-mono text-sm text-crash-yellow">
                {entry.bestMultiplier.toFixed(1)}x
              </td>
              <td className="py-3 text-right font-mono text-sm text-gray-400">
                {entry.totalWagered.toLocaleString()}
              </td>
              <td className="py-3 text-right font-mono text-sm text-gray-500">
                {entry.gamesPlayed}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
