"use client";

import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useCallback } from "react";
import { Transaction, PublicKey } from "@solana/web3.js";
import {
  getAssociatedTokenAddress,
  createTransferInstruction,
} from "@solana/spl-token";
import { GAME_TOKEN_MINT, TOKEN_DECIMALS } from "@/lib/constants";
import { toRawAmount } from "@/lib/utils";

/**
 * Hook for interacting with the on-chain game program.
 *
 * In the demo version, the game runs client-side only.
 * This hook provides the token transfer primitives for when
 * you deploy the Anchor program and integrate real on-chain logic.
 */
export function useGameProgram() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();

  /**
   * Transfer tokens from the player to a destination (e.g., game vault).
   */
  const transferTokens = useCallback(
    async (destination: PublicKey, uiAmount: number) => {
      if (!publicKey) throw new Error("Wallet not connected");

      const sourceAta = await getAssociatedTokenAddress(
        GAME_TOKEN_MINT,
        publicKey
      );
      const destAta = await getAssociatedTokenAddress(
        GAME_TOKEN_MINT,
        destination,
        true // allowOwnerOffCurve for PDAs
      );

      const rawAmount = toRawAmount(uiAmount);

      const ix = createTransferInstruction(
        sourceAta,
        destAta,
        publicKey,
        rawAmount
      );

      const tx = new Transaction().add(ix);
      const { blockhash } = await connection.getLatestBlockhash();
      tx.recentBlockhash = blockhash;
      tx.feePayer = publicKey;

      const signature = await sendTransaction(tx, connection);
      await connection.confirmTransaction(signature, "confirmed");

      return signature;
    },
    [connection, publicKey, sendTransaction]
  );

  return { transferTokens };
}
