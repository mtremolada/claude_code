import { PublicKey } from "@solana/web3.js";

// ===== TOKEN CONFIGURATION =====
// Replace with your pump.fun token mint address after launch
export const GAME_TOKEN_MINT = new PublicKey(
  "11111111111111111111111111111111" // PLACEHOLDER — replace with your token mint
);
export const TOKEN_DECIMALS = 6; // pump.fun tokens use 6 decimals
export const TOKEN_SYMBOL = "$DEGEN";

// ===== GAME PROGRAM =====
// Replace with your deployed Anchor program ID
export const GAME_PROGRAM_ID = new PublicKey(
  "11111111111111111111111111111111" // PLACEHOLDER — replace after anchor deploy
);

// ===== GAME CONFIGURATION =====
export const HOUSE_EDGE_BPS = 300; // 3% house edge
export const MIN_BET = 10; // 10 tokens minimum
export const MAX_BET = 10_000; // 10,000 tokens maximum
export const BETTING_PHASE_MS = 5_000; // 5-second betting window
export const COOLDOWN_MS = 3_000; // 3-second cooldown between rounds
export const MAX_MULTIPLIER = 100; // 100x max multiplier cap

// ===== NETWORK =====
// Switch to mainnet-beta RPC for production
export const RPC_ENDPOINT =
  process.env.NEXT_PUBLIC_RPC_ENDPOINT || "https://api.devnet.solana.com";
export const NETWORK = (process.env.NEXT_PUBLIC_NETWORK || "devnet") as
  | "devnet"
  | "mainnet-beta";

// ===== BET PRESETS =====
export const BET_PRESETS = [10, 50, 100, 500, 1000];

// ===== DISPLAY =====
export const TRUNCATE_ADDRESS = (addr: string) =>
  `${addr.slice(0, 4)}...${addr.slice(-4)}`;

export const FORMAT_TOKEN = (raw: number) =>
  (raw / Math.pow(10, TOKEN_DECIMALS)).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const FORMAT_MULTIPLIER = (multiplier: number) =>
  `${multiplier.toFixed(2)}x`;
