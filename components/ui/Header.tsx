"use client";

import Link from "next/link";
import { WalletButton } from "@/components/wallet/WalletButton";
import { TokenBalance } from "@/components/ui/TokenBalance";

export function Header() {
  return (
    <header className="border-b border-crash-border bg-crash-card/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl font-black text-crash-green tracking-tight">
            DEGEN
          </span>
          <span className="text-2xl font-black text-white tracking-tight">
            CRASH
          </span>
        </Link>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            href="/game"
            className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
          >
            Play
          </Link>
          <Link
            href="/leaderboard"
            className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
          >
            Leaderboard
          </Link>
        </nav>

        {/* Wallet */}
        <div className="flex items-center gap-4">
          <TokenBalance />
          <WalletButton />
        </div>
      </div>
    </header>
  );
}
