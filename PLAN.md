# Solana Game dApp - "DEGEN CRASH" Implementation Plan

## Overview

**DEGEN CRASH** is a multiplayer "crash" game built on Solana where players wager a custom SPL token (launched via pump.fun) on a rising multiplier. The multiplier starts at 1.00x and climbs — players must cash out before it "crashes." If they cash out in time, they win their wager multiplied by the cashout value. If the multiplier crashes before they cash out, they lose their wager.

This game concept:
- Creates natural token demand (players need tokens to play)
- Is highly engaging and social (everyone watches the same round)
- Is simple to understand but addictive
- Works perfectly with pump.fun token economics

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, TypeScript |
| Styling | Tailwind CSS 3 |
| Wallet | @solana/wallet-adapter-react + react-ui |
| Solana SDK | @solana/web3.js v1.x, @solana/spl-token |
| Smart Contract | Rust + Anchor Framework v0.32.1 |
| State Mgmt | React Context + Zustand |
| Charts | HTML5 Canvas (crash graph) |
| RPC | Helius (production) / devnet (development) |
| Deployment | Vercel (frontend), Solana Devnet → Mainnet (program) |

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│                   Frontend (Next.js)            │
│                                                 │
│  ┌─────────┐  ┌──────────┐  ┌──────────────┐   │
│  │ Wallet  │  │  Game    │  │ Leaderboard  │   │
│  │ Connect │  │  Canvas  │  │    & Stats   │   │
│  └────┬────┘  └────┬─────┘  └──────┬───────┘   │
│       │            │               │            │
│  ┌────┴────────────┴───────────────┴──────┐     │
│  │         Solana Provider Context        │     │
│  │   (Connection + Wallet + Token State)  │     │
│  └────────────────┬───────────────────────┘     │
└───────────────────┼─────────────────────────────┘
                    │ RPC / Transactions
┌───────────────────┼─────────────────────────────┐
│              Solana Blockchain                   │
│                                                 │
│  ┌────────────────┴────────────────────┐        │
│  │     DEGEN CRASH Program (Anchor)    │        │
│  │                                     │        │
│  │  - Game State PDA                   │        │
│  │  - Player Bet Accounts              │        │
│  │  - Token Vault (escrow)             │        │
│  │  - House Edge Config                │        │
│  │  - Round History                    │        │
│  └────────────────┬────────────────────┘        │
│                   │                             │
│  ┌────────────────┴────────────────────┐        │
│  │      SPL Token Program             │        │
│  │   (pump.fun token - 6 decimals)    │        │
│  └─────────────────────────────────────┘        │
└─────────────────────────────────────────────────┘
```

---

## Directory Structure

```
degen-crash/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout with providers
│   ├── page.tsx                  # Landing/home page
│   ├── game/
│   │   └── page.tsx              # Main game page
│   ├── leaderboard/
│   │   └── page.tsx              # Leaderboard page
│   └── globals.css               # Global styles + Tailwind
│
├── components/
│   ├── providers/
│   │   └── SolanaProvider.tsx    # Wallet + Connection providers
│   ├── wallet/
│   │   └── WalletButton.tsx      # Dynamic wallet connect button
│   ├── game/
│   │   ├── CrashCanvas.tsx       # Animated crash graph (Canvas)
│   │   ├── BetPanel.tsx          # Place bet / cash out controls
│   │   ├── GameStatus.tsx        # Current round status display
│   │   ├── PlayersList.tsx       # Active players in round
│   │   └── GameHistory.tsx       # Recent round results
│   ├── leaderboard/
│   │   └── LeaderboardTable.tsx  # Top players ranking
│   ├── ui/
│   │   ├── TokenBalance.tsx      # Display user token balance
│   │   ├── Header.tsx            # App header with nav + wallet
│   │   └── Footer.tsx            # Footer
│   └── layout/
│       └── Navbar.tsx            # Navigation bar
│
├── hooks/
│   ├── useTokenBalance.ts        # Fetch & track token balance
│   ├── useGameState.ts           # Game round state management
│   └── useGameProgram.ts         # Anchor program interaction
│
├── lib/
│   ├── constants.ts              # Token mint, program ID, config
│   ├── game-engine.ts            # Client-side crash game logic
│   ├── anchor/
│   │   ├── idl.json              # Anchor IDL (generated)
│   │   └── program.ts            # Typed program client
│   └── utils.ts                  # Formatting, helpers
│
├── stores/
│   └── gameStore.ts              # Zustand store for game state
│
├── programs/                     # Anchor workspace
│   └── degen_crash/
│       ├── Cargo.toml
│       └── src/
│           ├── lib.rs            # Program entry point
│           ├── state.rs          # Account structures
│           ├── instructions/
│           │   ├── mod.rs
│           │   ├── initialize.rs # Initialize game config
│           │   ├── place_bet.rs  # Player places a bet
│           │   ├── cash_out.rs   # Player cashes out
│           │   ├── crash.rs      # End round (crash event)
│           │   └── claim.rs      # Claim winnings
│           └── errors.rs         # Custom error codes
│
├── tests/
│   └── degen_crash.ts            # Anchor integration tests
│
├── Anchor.toml                   # Anchor config
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── README.md
```

---

## Implementation Plan

### Phase 1: Project Setup & Scaffolding

1. **Initialize Next.js project** with TypeScript + Tailwind CSS
2. **Install Solana dependencies:**
   - `@solana/wallet-adapter-base`
   - `@solana/wallet-adapter-react`
   - `@solana/wallet-adapter-react-ui`
   - `@solana/wallet-adapter-wallets`
   - `@solana/web3.js`
   - `@solana/spl-token`
   - `@coral-xyz/anchor`
3. **Install UI/state dependencies:**
   - `zustand` (state management)
4. **Configure Solana providers** (ConnectionProvider, WalletProvider, WalletModalProvider)
5. **Create wallet connect button** with dynamic import (SSR disabled)

### Phase 2: Anchor Smart Contract

#### Account Structures (`state.rs`)

```rust
#[account]
pub struct GameConfig {
    pub authority: Pubkey,        // Admin wallet
    pub token_mint: Pubkey,       // pump.fun token mint
    pub vault: Pubkey,            // Token vault PDA
    pub house_edge_bps: u16,     // House edge in basis points (e.g., 300 = 3%)
    pub min_bet: u64,             // Minimum bet amount
    pub max_bet: u64,             // Maximum bet amount
    pub current_round: u64,       // Current round number
    pub bump: u8,
}

#[account]
pub struct GameRound {
    pub round_id: u64,            // Round number
    pub crash_point: u64,         // Crash multiplier * 100 (e.g., 250 = 2.50x)
    pub status: RoundStatus,      // Pending, Active, Crashed
    pub total_pot: u64,           // Total tokens wagered
    pub total_payout: u64,        // Total tokens paid out
    pub start_time: i64,          // Round start timestamp
    pub crash_hash: [u8; 32],     // Provably fair hash
    pub bump: u8,
}

#[account]
pub struct PlayerBet {
    pub player: Pubkey,           // Player wallet
    pub round_id: u64,            // Which round
    pub amount: u64,              // Bet amount
    pub cashed_out: bool,         // Did they cash out?
    pub cashout_multiplier: u64,  // At what multiplier (x100)
    pub payout: u64,              // Calculated payout
    pub bump: u8,
}
```

#### Instructions

| Instruction | Description |
|---|---|
| `initialize` | Set up GameConfig PDA, create token vault |
| `start_round` | Begin a new round, set provably fair crash point |
| `place_bet` | Player deposits tokens into vault, creates PlayerBet PDA |
| `cash_out` | Player cashes out at current multiplier, tokens transferred from vault |
| `end_round` | Authority ends round at crash point, uncashed bets are lost |
| `claim_house` | Authority withdraws house edge profits |

#### Provably Fair System

The crash point is determined using a hash chain:
1. Server generates a secret seed before round starts
2. Crash point = `hash(seed + round_id) mod MAX_MULTIPLIER`
3. After round ends, seed is revealed so players can verify fairness
4. The hash of each round's seed equals the previous round's public hash

### Phase 3: Frontend Game UI

#### Landing Page (`/`)
- Hero section with game branding
- "Connect Wallet to Play" CTA
- How-to-play instructions
- Recent big wins ticker
- Token info section (links to pump.fun, DEX)

#### Game Page (`/game`)
- **Crash Graph Canvas** — animated curve that rises from 1.00x
  - Green line while rising
  - Red explosion animation on crash
  - Smooth 60fps animation using requestAnimationFrame
  - Shows current multiplier in large text overlay

- **Bet Panel**
  - Token amount input with quick-select buttons (10, 50, 100, 500, MAX)
  - "Place Bet" button (active during betting phase)
  - "Cash Out at X.XXx" button (active during round, shows live multiplier)
  - Auto cash-out input (optional: auto-cashout at target multiplier)
  - Displays potential win amount in real-time

- **Active Players List**
  - Shows all players in current round
  - Wallet address (truncated), bet amount, status (playing/cashed out/busted)
  - Green highlight when someone cashes out, red when busted

- **Game History**
  - Last 20 round results showing crash points
  - Color-coded: green (>2x), yellow (1.5-2x), red (<1.5x)

- **User Stats Panel**
  - Token balance
  - Total wagered / Total won
  - Best multiplier hit
  - Win/loss ratio

#### Leaderboard Page (`/leaderboard`)
- Top players by total winnings
- Top players by highest single multiplier
- Top players by total wagered
- Time filters: 24h, 7d, 30d, All time

### Phase 4: Game Engine (Client-Side)

```typescript
// Game round states
enum GamePhase {
  BETTING,      // Players can place bets (5 second window)
  RUNNING,      // Multiplier is climbing
  CRASHED,      // Round ended
  COOLDOWN,     // Brief pause before next round
}

// Crash curve formula
// multiplier(t) = e^(0.00006t) where t is ms elapsed
// This gives a natural-looking exponential growth curve
function getMultiplier(elapsedMs: number): number {
  return Math.pow(Math.E, 0.00006 * elapsedMs);
}
```

### Phase 5: Token Integration

- **Balance Display:** Query SPL token balance using `getTokenAccountsByOwner`
- **Bet Placement:** Transfer tokens to game vault PDA via Anchor instruction
- **Cash Out:** Receive tokens from vault at multiplied amount
- **pump.fun specifics:** Handle 6-decimal precision, display token ticker/logo

### Phase 6: Polish & Launch Prep

- Responsive design (mobile-friendly)
- Sound effects (optional toggle)
- Chat/emoji reactions sidebar
- Loading states & error handling
- SEO metadata
- Analytics integration

---

## Game Flow

```
1. Player connects wallet (Phantom, Solflare, etc.)
       ↓
2. Player sees token balance, buys tokens if needed (link to pump.fun/DEX)
       ↓
3. BETTING PHASE (5 seconds)
   - Player enters bet amount
   - Clicks "Place Bet"
   - Tokens transferred to game vault
       ↓
4. RUNNING PHASE
   - Multiplier starts climbing from 1.00x
   - Graph animates upward
   - Player watches and decides when to cash out
   - Other players' cashouts visible in real-time
       ↓
5a. PLAYER CASHES OUT
    - Clicks "Cash Out" button
    - Receives wager × multiplier tokens
    - Shown in green on players list
       ↓
5b. CRASH HAPPENS
    - Multiplier stops, explosion animation
    - All remaining players lose their bets
    - Shown in red on players list
       ↓
6. COOLDOWN (3 seconds)
   - Show round results
   - Update leaderboard
   - Prepare next round
       ↓
7. Return to step 3
```

---

## Smart Contract Security Considerations

- **PDA-based vault**: Tokens held in program-derived address, not admin wallet
- **Overflow protection**: Use checked math for all token calculations
- **Provably fair**: Hash chain system prevents manipulation
- **Bet limits**: Min/max enforced on-chain
- **Round state machine**: Bets only accepted during BETTING phase, cashouts only during RUNNING
- **Signer validation**: All instructions validate expected signers
- **Reentrancy protection**: Anchor's account validation prevents double-spend

---

## Configuration Constants

```typescript
// Token configuration (update with your pump.fun token)
export const GAME_TOKEN_MINT = new PublicKey('YOUR_PUMP_FUN_TOKEN_MINT');
export const TOKEN_DECIMALS = 6;

// Game configuration
export const HOUSE_EDGE_BPS = 300;       // 3% house edge
export const MIN_BET = 10;               // 10 tokens minimum
export const MAX_BET = 10_000;           // 10,000 tokens maximum
export const BETTING_PHASE_MS = 5_000;   // 5 second betting window
export const COOLDOWN_MS = 3_000;        // 3 second cooldown
export const MAX_MULTIPLIER = 10_000;    // 100.00x max (prevents infinite growth)

// Network
export const RPC_ENDPOINT = 'https://devnet.helius-rpc.com/?api-key=YOUR_KEY';
export const NETWORK = 'devnet'; // Switch to 'mainnet-beta' for production
```

---

## Supported Wallets

All wallets implementing the **Solana Wallet Standard** are auto-detected:
- Phantom
- Solflare
- Backpack
- Glow
- Brave Wallet
- Coinbase Wallet
- Trust Wallet
- Exodus
- And any future Wallet Standard compliant wallet

No manual wallet adapter imports needed — pass `wallets={[]}` to WalletProvider.

---

## Development Workflow

```bash
# 1. Install dependencies
npm install

# 2. Start local validator (in separate terminal)
solana-test-validator

# 3. Build & deploy Anchor program
anchor build
anchor deploy

# 4. Run frontend dev server
npm run dev

# 5. Run tests
anchor test
```
