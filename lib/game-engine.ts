import {
  BETTING_PHASE_MS,
  COOLDOWN_MS,
  MAX_MULTIPLIER,
  HOUSE_EDGE_BPS,
} from "./constants";

// ===== Game Phase Enum =====
export enum GamePhase {
  BETTING = "BETTING",
  RUNNING = "RUNNING",
  CRASHED = "CRASHED",
  COOLDOWN = "COOLDOWN",
}

// ===== Types =====
export interface PlayerBet {
  wallet: string;
  amount: number;
  cashedOut: boolean;
  cashoutMultiplier: number | null;
  payout: number;
}

export interface GameRound {
  roundId: number;
  phase: GamePhase;
  crashPoint: number;
  multiplier: number;
  startTime: number;
  bets: PlayerBet[];
  totalPot: number;
}

// ===== Crash Curve =====
// Exponential growth: multiplier = e^(0.00006 * t)
// At t=0: 1.00x, at t=10000ms: ~1.82x, at t=20000ms: ~3.32x
const GROWTH_RATE = 0.00006;

export function getMultiplierAtTime(elapsedMs: number): number {
  return Math.min(Math.pow(Math.E, GROWTH_RATE * elapsedMs), MAX_MULTIPLIER);
}

/**
 * Get elapsed time from multiplier (inverse of getMultiplierAtTime)
 */
export function getTimeFromMultiplier(multiplier: number): number {
  return Math.log(multiplier) / GROWTH_RATE;
}

// ===== Provably Fair Crash Point Generation =====
// Client-side simulation for demo — in production this runs on-chain

/**
 * Generate a crash point from a random seed.
 * Uses the house edge to ensure the house has an edge over time.
 */
export function generateCrashPoint(seed?: string): number {
  // For demo: use Math.random. In production: use on-chain VRF or hash chain
  const rand = seed ? seedToRandom(seed) : Math.random();

  // House edge calculation
  const houseEdge = HOUSE_EDGE_BPS / 10000;
  const crashPoint = (1 - houseEdge) / (1 - rand);

  // Floor to 2 decimal places, minimum 1.00
  return Math.max(1.0, Math.floor(crashPoint * 100) / 100);
}

function seedToRandom(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash % 10000) / 10000;
}

// ===== Game Engine Class =====

type GameEventCallback = (round: GameRound) => void;

export class CrashGameEngine {
  private currentRound: GameRound;
  private animationFrameId: number | null = null;
  private phaseTimeoutId: NodeJS.Timeout | null = null;
  private roundCounter = 0;
  private listeners: Set<GameEventCallback> = new Set();

  constructor() {
    this.currentRound = this.createNewRound();
  }

  // --- Public API ---

  subscribe(callback: GameEventCallback): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  getRound(): GameRound {
    return { ...this.currentRound };
  }

  start(): void {
    this.startBettingPhase();
  }

  stop(): void {
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
    if (this.phaseTimeoutId) clearTimeout(this.phaseTimeoutId);
    this.animationFrameId = null;
    this.phaseTimeoutId = null;
  }

  placeBet(wallet: string, amount: number): boolean {
    if (this.currentRound.phase !== GamePhase.BETTING) return false;

    // Check if player already bet this round
    if (this.currentRound.bets.some((b) => b.wallet === wallet)) return false;

    this.currentRound.bets.push({
      wallet,
      amount,
      cashedOut: false,
      cashoutMultiplier: null,
      payout: 0,
    });
    this.currentRound.totalPot += amount;
    this.emit();
    return true;
  }

  cashOut(wallet: string): boolean {
    if (this.currentRound.phase !== GamePhase.RUNNING) return false;

    const bet = this.currentRound.bets.find(
      (b) => b.wallet === wallet && !b.cashedOut
    );
    if (!bet) return false;

    bet.cashedOut = true;
    bet.cashoutMultiplier = this.currentRound.multiplier;
    bet.payout = Math.floor(bet.amount * this.currentRound.multiplier);
    this.emit();
    return true;
  }

  // --- Private Methods ---

  private createNewRound(): GameRound {
    this.roundCounter++;
    return {
      roundId: this.roundCounter,
      phase: GamePhase.BETTING,
      crashPoint: generateCrashPoint(),
      multiplier: 1.0,
      startTime: 0,
      bets: [],
      totalPot: 0,
    };
  }

  private startBettingPhase(): void {
    this.currentRound = this.createNewRound();
    this.currentRound.phase = GamePhase.BETTING;
    this.emit();

    this.phaseTimeoutId = setTimeout(() => {
      this.startRunningPhase();
    }, BETTING_PHASE_MS);
  }

  private startRunningPhase(): void {
    this.currentRound.phase = GamePhase.RUNNING;
    this.currentRound.startTime = performance.now();
    this.emit();
    this.tick();
  }

  private tick = (): void => {
    const elapsed = performance.now() - this.currentRound.startTime;
    const multiplier = getMultiplierAtTime(elapsed);

    if (multiplier >= this.currentRound.crashPoint) {
      // CRASH!
      this.currentRound.multiplier = this.currentRound.crashPoint;
      this.currentRound.phase = GamePhase.CRASHED;

      // Mark all non-cashed-out bets as busted
      for (const bet of this.currentRound.bets) {
        if (!bet.cashedOut) {
          bet.cashoutMultiplier = null;
          bet.payout = 0;
        }
      }

      this.emit();
      this.startCooldown();
      return;
    }

    this.currentRound.multiplier =
      Math.floor(multiplier * 100) / 100;
    this.emit();
    this.animationFrameId = requestAnimationFrame(this.tick);
  };

  private startCooldown(): void {
    this.phaseTimeoutId = setTimeout(() => {
      this.currentRound.phase = GamePhase.COOLDOWN;
      this.emit();

      this.phaseTimeoutId = setTimeout(() => {
        this.startBettingPhase();
      }, COOLDOWN_MS);
    }, 1000); // Show crash for 1 second before cooldown
  }

  private emit(): void {
    const snapshot = this.getRound();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }
}
