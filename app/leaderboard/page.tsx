"use client";

import { useState } from "react";
import { LeaderboardTable } from "@/components/leaderboard/LeaderboardTable";

type Filter = "winnings" | "multiplier" | "wagered";

export default function LeaderboardPage() {
  const [filter, setFilter] = useState<Filter>("winnings");

  const tabs: { key: Filter; label: string }[] = [
    { key: "winnings", label: "Top Winnings" },
    { key: "multiplier", label: "Best Multiplier" },
    { key: "wagered", label: "Most Wagered" },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black">Leaderboard</h1>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === tab.key
                ? "bg-crash-green/20 text-crash-green border border-crash-green/30"
                : "bg-crash-card border border-crash-border text-gray-400 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-crash-card border border-crash-border rounded-xl p-6">
        <LeaderboardTable filter={filter} />
      </div>

      <p className="text-xs text-gray-600 text-center">
        Leaderboard updates after each round. Stats are tracked on-chain.
      </p>
    </div>
  );
}
