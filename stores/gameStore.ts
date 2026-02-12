import { create } from "zustand";
import {
  CrashGameEngine,
  GamePhase,
  GameRound,
  PlayerBet,
} from "@/lib/game-engine";

interface RoundHistory {
  roundId: number;
  crashPoint: number;
}

interface GameStore {
  // Current round state
  round: GameRound | null;
  phase: GamePhase;
  multiplier: number;
  bets: PlayerBet[];

  // Player state
  playerBet: PlayerBet | null;
  betAmount: number;
  autoCashout: number | null;

  // History
  roundHistory: RoundHistory[];

  // Engine reference
  engine: CrashGameEngine | null;

  // Actions
  initEngine: () => void;
  destroyEngine: () => void;
  setBetAmount: (amount: number) => void;
  setAutoCashout: (multiplier: number | null) => void;
  placeBet: (wallet: string) => boolean;
  cashOut: (wallet: string) => boolean;
}

export const useGameStore = create<GameStore>((set, get) => ({
  round: null,
  phase: GamePhase.BETTING,
  multiplier: 1.0,
  bets: [],
  playerBet: null,
  betAmount: 100,
  autoCashout: null,
  roundHistory: [],
  engine: null,

  initEngine: () => {
    const existing = get().engine;
    if (existing) return;

    const engine = new CrashGameEngine();

    const unsubscribe = engine.subscribe((round) => {
      const state = get();
      const playerBet =
        round.bets.find(
          (b) => b.wallet === state.playerBet?.wallet
        ) || null;

      // Auto-cashout logic
      if (
        round.phase === GamePhase.RUNNING &&
        playerBet &&
        !playerBet.cashedOut &&
        state.autoCashout &&
        round.multiplier >= state.autoCashout
      ) {
        engine.cashOut(playerBet.wallet);
      }

      // Track history on crash
      if (
        round.phase === GamePhase.CRASHED &&
        state.phase !== GamePhase.CRASHED
      ) {
        set((s) => ({
          roundHistory: [
            { roundId: round.roundId, crashPoint: round.crashPoint },
            ...s.roundHistory,
          ].slice(0, 50), // Keep last 50 rounds
        }));
      }

      // Reset player bet on new betting phase
      if (
        round.phase === GamePhase.BETTING &&
        state.phase !== GamePhase.BETTING
      ) {
        set({ playerBet: null });
      }

      set({
        round,
        phase: round.phase,
        multiplier: round.multiplier,
        bets: round.bets,
        playerBet,
      });
    });

    engine.start();
    set({ engine });

    // Store unsubscribe for cleanup
    (engine as any)._unsubscribe = unsubscribe;
  },

  destroyEngine: () => {
    const engine = get().engine;
    if (engine) {
      engine.stop();
      if ((engine as any)._unsubscribe) (engine as any)._unsubscribe();
      set({ engine: null });
    }
  },

  setBetAmount: (amount) => set({ betAmount: amount }),

  setAutoCashout: (multiplier) => set({ autoCashout: multiplier }),

  placeBet: (wallet) => {
    const { engine, betAmount } = get();
    if (!engine) return false;

    const success = engine.placeBet(wallet, betAmount);
    if (success) {
      set({
        playerBet: {
          wallet,
          amount: betAmount,
          cashedOut: false,
          cashoutMultiplier: null,
          payout: 0,
        },
      });
    }
    return success;
  },

  cashOut: (wallet) => {
    const { engine } = get();
    if (!engine) return false;
    return engine.cashOut(wallet);
  },
}));
