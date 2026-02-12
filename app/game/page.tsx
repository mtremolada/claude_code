"use client";

import { useEffect } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useGameStore } from "@/stores/gameStore";
import { CrashCanvas } from "@/components/game/CrashCanvas";
import { BetPanel } from "@/components/game/BetPanel";
import { GameStatus } from "@/components/game/GameStatus";
import { PlayersList } from "@/components/game/PlayersList";
import { GameHistory } from "@/components/game/GameHistory";
import { WalletButton } from "@/components/wallet/WalletButton";

export default function GamePage() {
  const { publicKey } = useWallet();
  const initEngine = useGameStore((s) => s.initEngine);
  const destroyEngine = useGameStore((s) => s.destroyEngine);

  useEffect(() => {
    initEngine();
    return () => destroyEngine();
  }, [initEngine, destroyEngine]);

  if (!publicKey) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center space-y-6">
        <h1 className="text-4xl font-black">
          <span className="text-crash-green">Connect</span> Your Wallet
        </h1>
        <p className="text-gray-400">
          You need a Solana wallet to play DEGEN CRASH.
        </p>
        <div className="flex justify-center">
          <WalletButton />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-4">
      {/* Status Bar */}
      <GameStatus />

      {/* Main Layout: Canvas + Bet Panel */}
      <div className="grid lg:grid-cols-[1fr_320px] gap-4">
        {/* Left: Crash Graph */}
        <div className="space-y-4">
          <CrashCanvas />
          <GameHistory />
        </div>

        {/* Right: Bet Panel + Players */}
        <div className="space-y-4">
          <BetPanel />
          <PlayersList />
        </div>
      </div>
    </div>
  );
}
