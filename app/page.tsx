"use client";

import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletButton } from "@/components/wallet/WalletButton";
import { TOKEN_SYMBOL } from "@/lib/constants";
import { GameHistory } from "@/components/game/GameHistory";

export default function HomePage() {
  const { publicKey } = useWallet();

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-16">
      {/* Hero */}
      <section className="text-center space-y-6">
        <h1 className="text-5xl md:text-7xl font-black">
          <span className="text-crash-green">DEGEN</span>{" "}
          <span className="text-white">CRASH</span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          The ultimate crash game on Solana. Bet {TOKEN_SYMBOL} tokens, watch
          the multiplier rise, and cash out before it crashes.{" "}
          <span className="text-crash-green">How degen are you?</span>
        </p>

        <div className="flex items-center justify-center gap-4 pt-4">
          {publicKey ? (
            <Link
              href="/game"
              className="bg-crash-green text-black font-bold px-8 py-3 rounded-xl text-lg
                         hover:brightness-110 transition-all"
            >
              PLAY NOW
            </Link>
          ) : (
            <WalletButton />
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-8">
        <h2 className="text-2xl font-bold text-center">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: "1",
              title: "Connect & Load",
              description: `Connect your Solana wallet (Phantom, Solflare, etc.) and load up on ${TOKEN_SYMBOL} tokens.`,
            },
            {
              step: "2",
              title: "Place Your Bet",
              description:
                "Enter your bet amount during the betting phase. You have 5 seconds before each round starts.",
            },
            {
              step: "3",
              title: "Cash Out or Crash",
              description:
                "Watch the multiplier rise. Cash out anytime to lock in your win — but wait too long and you lose it all!",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-crash-card border border-crash-border rounded-xl p-6 space-y-3"
            >
              <div className="w-10 h-10 bg-crash-green/20 text-crash-green font-bold rounded-lg flex items-center justify-center">
                {item.step}
              </div>
              <h3 className="text-lg font-bold">{item.title}</h3>
              <p className="text-sm text-gray-400">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Preview */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "House Edge", value: "3%", color: "text-crash-green" },
          { label: "Min Bet", value: "10", color: "text-white" },
          { label: "Max Bet", value: "10,000", color: "text-white" },
          {
            label: "Max Multiplier",
            value: "100x",
            color: "text-crash-yellow",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-crash-card border border-crash-border rounded-xl p-4 text-center"
          >
            <div className={`text-2xl font-bold font-mono ${stat.color}`}>
              {stat.value}
            </div>
            <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </section>

      {/* Token Section */}
      <section className="bg-crash-card border border-crash-border rounded-xl p-8 text-center space-y-4">
        <h2 className="text-2xl font-bold">Get {TOKEN_SYMBOL} Tokens</h2>
        <p className="text-gray-400 max-w-xl mx-auto">
          {TOKEN_SYMBOL} is the native token of DEGEN CRASH, launched on
          pump.fun. Buy tokens to play the game, and earn more by cashing out at
          high multipliers.
        </p>
        <div className="flex items-center justify-center gap-4 pt-2">
          <a
            href="#"
            className="border border-crash-green text-crash-green font-bold px-6 py-2 rounded-xl
                       hover:bg-crash-green/10 transition-colors"
          >
            Buy on pump.fun
          </a>
          <a
            href="#"
            className="border border-crash-border text-gray-400 font-bold px-6 py-2 rounded-xl
                       hover:bg-crash-border/30 transition-colors"
          >
            View on DEX
          </a>
        </div>
      </section>
    </div>
  );
}
