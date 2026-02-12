import { Program, AnchorProvider, Idl } from "@coral-xyz/anchor";
import { Connection, PublicKey } from "@solana/web3.js";
import { GAME_PROGRAM_ID } from "@/lib/constants";
import idl from "./idl.json";

/**
 * Get the Anchor Program instance for the DEGEN CRASH program.
 *
 * Usage:
 *   const provider = new AnchorProvider(connection, wallet, {});
 *   const program = getProgram(provider);
 */
export function getProgram(provider: AnchorProvider) {
  return new Program(idl as Idl, GAME_PROGRAM_ID, provider);
}

/**
 * Derive the GameConfig PDA address.
 */
export function getGameConfigPDA(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("game_config")],
    GAME_PROGRAM_ID
  );
}

/**
 * Derive the Vault PDA address.
 */
export function getVaultPDA(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("vault")],
    GAME_PROGRAM_ID
  );
}

/**
 * Derive the GameRound PDA for a given round number.
 */
export function getGameRoundPDA(roundId: number): [PublicKey, number] {
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64LE(BigInt(roundId));
  return PublicKey.findProgramAddressSync(
    [Buffer.from("round"), buf],
    GAME_PROGRAM_ID
  );
}

/**
 * Derive the PlayerBet PDA for a given round and player.
 */
export function getPlayerBetPDA(
  roundId: number,
  player: PublicKey
): [PublicKey, number] {
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64LE(BigInt(roundId));
  return PublicKey.findProgramAddressSync(
    [Buffer.from("bet"), buf, player.toBuffer()],
    GAME_PROGRAM_ID
  );
}
