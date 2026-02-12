"use client";

import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useCallback, useEffect, useState } from "react";
import { GAME_TOKEN_MINT, TOKEN_DECIMALS } from "@/lib/constants";

export function useTokenBalance() {
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const [balance, setBalance] = useState<number>(0);
  const [rawBalance, setRawBalance] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  const fetchBalance = useCallback(async () => {
    if (!publicKey) {
      setBalance(0);
      setRawBalance(0);
      return;
    }

    setLoading(true);
    try {
      const tokenAccounts = await connection.getParsedTokenAccountsByOwner(
        publicKey,
        { mint: GAME_TOKEN_MINT }
      );

      if (tokenAccounts.value.length > 0) {
        const accountData =
          tokenAccounts.value[0].account.data.parsed.info;
        const raw = Number(accountData.tokenAmount.amount);
        setRawBalance(raw);
        setBalance(raw / Math.pow(10, TOKEN_DECIMALS));
      } else {
        setBalance(0);
        setRawBalance(0);
      }
    } catch (err) {
      console.error("Failed to fetch token balance:", err);
    } finally {
      setLoading(false);
    }
  }, [connection, publicKey]);

  useEffect(() => {
    fetchBalance();

    // Poll balance every 10 seconds
    const interval = setInterval(fetchBalance, 10_000);
    return () => clearInterval(interval);
  }, [fetchBalance]);

  return { balance, rawBalance, loading, refresh: fetchBalance };
}
