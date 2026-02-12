"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useGameStore } from "@/stores/gameStore";
import { useTokenBalance } from "@/hooks/useTokenBalance";
import { GamePhase } from "@/lib/game-engine";
import { BET_PRESETS, MIN_BET, MAX_BET, TOKEN_SYMBOL } from "@/lib/constants";

export function BetPanel() {
  const { publicKey } = useWallet();
  const { balance } = useTokenBalance();

  const phase = useGameStore((s) => s.phase);
  const multiplier = useGameStore((s) => s.multiplier);
  const betAmount = useGameStore((s) => s.betAmount);
  const autoCashout = useGameStore((s) => s.autoCashout);
  const playerBet = useGameStore((s) => s.playerBet);
  const setBetAmount = useGameStore((s) => s.setBetAmount);
  const setAutoCashout = useGameStore((s) => s.setAutoCashout);
  const placeBet = useGameStore((s) => s.placeBet);
  const cashOut = useGameStore((s) => s.cashOut);

  const walletKey = publicKey?.toBase58() || "";
  const hasBet = !!playerBet;
  const canBet = phase === GamePhase.BETTING && !hasBet && !!publicKey;
  const canCashOut =
    phase === GamePhase.RUNNING && hasBet && !playerBet?.cashedOut;

  const potentialWin = hasBet
    ? (playerBet!.amount * multiplier).toFixed(2)
    : (betAmount * 1).toFixed(2);

  const handlePlaceBet = () => {
    if (!walletKey) return;
    placeBet(walletKey);
  };

  const handleCashOut = () => {
    if (!walletKey) return;
    cashOut(walletKey);
  };

  return (
    <div className="bg-crash-card border border-crash-border rounded-xl p-4 space-y-4">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
        Place Bet
      </h3>

      {/* Bet Amount Input */}
      <div>
        <label className="text-xs text-gray-500 mb-1 block">
          Bet Amount ({TOKEN_SYMBOL})
        </label>
        <input
          type="number"
          value={betAmount}
          onChange={(e) => {
            const val = Number(e.target.value);
            if (val >= 0) setBetAmount(val);
          }}
          min={MIN_BET}
          max={MAX_BET}
          disabled={!canBet}
          className="w-full bg-crash-bg border border-crash-border rounded-lg px-3 py-2
                     text-white font-mono text-lg focus:outline-none focus:border-crash-green
                     disabled:opacity-50 disabled:cursor-not-allowed"
        />
      </div>

      {/* Preset Buttons */}
      <div className="grid grid-cols-5 gap-2">
        {BET_PRESETS.map((preset) => (
          <button
            key={preset}
            onClick={() => setBetAmount(preset)}
            disabled={!canBet}
            className="bg-crash-bg border border-crash-border rounded-lg py-1.5 text-xs
                       font-mono text-gray-400 hover:text-white hover:border-crash-green
                       transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {preset}
          </button>
        ))}
      </div>

      {/* Max Button */}
      <button
        onClick={() => setBetAmount(Math.min(balance, MAX_BET))}
        disabled={!canBet}
        className="w-full bg-crash-bg border border-crash-border rounded-lg py-1.5
                   text-xs font-mono text-gray-400 hover:text-crash-yellow
                   hover:border-crash-yellow transition-colors
                   disabled:opacity-50 disabled:cursor-not-allowed"
      >
        MAX ({Math.min(balance, MAX_BET).toLocaleString()})
      </button>

      {/* Auto Cash Out */}
      <div>
        <label className="text-xs text-gray-500 mb-1 block">
          Auto Cash Out (optional)
        </label>
        <input
          type="number"
          value={autoCashout || ""}
          onChange={(e) => {
            const val = Number(e.target.value);
            setAutoCashout(val > 1 ? val : null);
          }}
          placeholder="e.g. 2.00"
          step="0.1"
          min="1.01"
          disabled={!canBet}
          className="w-full bg-crash-bg border border-crash-border rounded-lg px-3 py-2
                     text-white font-mono focus:outline-none focus:border-crash-green
                     disabled:opacity-50 disabled:cursor-not-allowed placeholder-gray-600"
        />
      </div>

      {/* Action Button */}
      {!publicKey ? (
        <div className="text-center py-3 text-sm text-gray-500">
          Connect wallet to play
        </div>
      ) : canCashOut ? (
        <button
          onClick={handleCashOut}
          className="w-full bg-crash-green text-black font-bold py-3 rounded-xl text-lg
                     hover:brightness-110 transition-all animate-pulse_fast"
        >
          CASH OUT @ {multiplier.toFixed(2)}x
        </button>
      ) : canBet ? (
        <button
          onClick={handlePlaceBet}
          disabled={betAmount < MIN_BET || betAmount > balance}
          className="w-full bg-crash-green text-black font-bold py-3 rounded-xl text-lg
                     hover:brightness-110 transition-all
                     disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed"
        >
          PLACE BET
        </button>
      ) : (
        <button
          disabled
          className="w-full bg-gray-800 text-gray-500 font-bold py-3 rounded-xl text-lg
                     cursor-not-allowed"
        >
          {hasBet && playerBet?.cashedOut
            ? `WON ${playerBet.payout.toFixed(2)} ${TOKEN_SYMBOL}`
            : hasBet
              ? "WAITING..."
              : "WAIT FOR NEXT ROUND"}
        </button>
      )}

      {/* Potential Win */}
      <div className="flex justify-between text-xs text-gray-500">
        <span>Potential win:</span>
        <span className="text-crash-green font-mono">
          {potentialWin} {TOKEN_SYMBOL}
        </span>
      </div>
    </div>
  );
}
