import { TOKEN_DECIMALS } from "./constants";

/**
 * Convert a UI token amount (e.g. 100.5) to raw amount (100500000 for 6 decimals)
 */
export function toRawAmount(uiAmount: number): number {
  return Math.floor(uiAmount * Math.pow(10, TOKEN_DECIMALS));
}

/**
 * Convert a raw token amount to UI display amount
 */
export function toUiAmount(rawAmount: number): number {
  return rawAmount / Math.pow(10, TOKEN_DECIMALS);
}

/**
 * Format a wallet address for display (4...4)
 */
export function shortenAddress(address: string, chars = 4): string {
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

/**
 * Format a multiplier value (e.g. 2.5 -> "2.50x")
 */
export function formatMultiplier(value: number): string {
  return `${value.toFixed(2)}x`;
}

/**
 * Get color class for a crash multiplier
 */
export function getMultiplierColor(value: number): string {
  if (value >= 10) return "text-purple-400";
  if (value >= 2) return "text-crash-green";
  if (value >= 1.5) return "text-crash-yellow";
  return "text-crash-red";
}

/**
 * Generate a deterministic crash point from a hash (for provably fair display)
 */
export function hashToCrashPoint(hash: string): number {
  const h = parseInt(hash.slice(0, 13), 16);
  const e = Math.pow(2, 52);
  return Math.max(1, (100 * e - h) / (e - h)) / 100;
}

/**
 * Sleep for a given number of milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Clamp a number between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
