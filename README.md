# DEGEN CRASH - Solana Crash Game

A multiplayer crash game built on Solana where players wager SPL tokens (launched via pump.fun) on a rising multiplier. Cash out before it crashes to win.

## Stack

- **Frontend:** Next.js 14, React 18, Tailwind CSS, TypeScript
- **Wallet:** @solana/wallet-adapter-react (Phantom, Solflare, Backpack, etc.)
- **Smart Contract:** Anchor Framework (Rust)
- **Token:** SPL Token (pump.fun compatible, 6 decimals)

## Setup

```bash
npm install
npm run dev
```

## Smart Contract

```bash
anchor build
anchor deploy
anchor test
```

## Configuration

Update `lib/constants.ts` with:
- Your pump.fun token mint address (`GAME_TOKEN_MINT`)
- Your deployed program ID (`GAME_PROGRAM_ID`)
- Your RPC endpoint (`RPC_ENDPOINT`)
