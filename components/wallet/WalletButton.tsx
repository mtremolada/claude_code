"use client";

import dynamic from "next/dynamic";

// Must be dynamically imported with SSR disabled — wallet adapters
// depend on browser APIs (window.solana, etc.)
export const WalletButton = dynamic(
  async () =>
    (await import("@solana/wallet-adapter-react-ui")).WalletMultiButton,
  { ssr: false }
);
