"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useTokenBalance } from "@/hooks/useTokenBalance";
import { TOKEN_SYMBOL } from "@/lib/constants";

export function TokenBalance() {
  const { publicKey } = useWallet();
  const { balance, loading } = useTokenBalance();

  if (!publicKey) return null;

  return (
    <div className="hidden sm:flex items-center gap-2 bg-crash-bg border border-crash-border rounded-lg px-3 py-1.5">
      <div className="w-2 h-2 rounded-full bg-crash-green animate-pulse" />
      <span className="text-sm font-mono text-white">
        {loading ? "..." : balance.toLocaleString(undefined, { maximumFractionDigits: 2 })}
      </span>
      <span className="text-sm text-gray-500">{TOKEN_SYMBOL}</span>
    </div>
  );
}
