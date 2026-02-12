use anchor_lang::prelude::*;

pub mod errors;
pub mod instructions;
pub mod state;

use instructions::*;

declare_id!("11111111111111111111111111111111"); // Replace after `anchor deploy`

#[program]
pub mod degen_crash {
    use super::*;

    /// Initialize the game configuration and token vault.
    pub fn initialize(
        ctx: Context<Initialize>,
        house_edge_bps: u16,
        min_bet: u64,
        max_bet: u64,
    ) -> Result<()> {
        instructions::initialize::handler(ctx, house_edge_bps, min_bet, max_bet)
    }

    /// Start a new game round with a provably fair crash point.
    pub fn start_round(ctx: Context<StartRound>, crash_hash: [u8; 32]) -> Result<()> {
        instructions::start_round::handler(ctx, crash_hash)
    }

    /// Player places a bet for the current round.
    pub fn place_bet(ctx: Context<PlaceBet>, amount: u64) -> Result<()> {
        instructions::place_bet::handler(ctx, amount)
    }

    /// Player cashes out at the current multiplier.
    pub fn cash_out(ctx: Context<CashOut>, multiplier_bps: u64) -> Result<()> {
        instructions::cash_out::handler(ctx, multiplier_bps)
    }

    /// End the round (crash event) — called by authority.
    pub fn end_round(ctx: Context<EndRound>, crash_point_bps: u64) -> Result<()> {
        instructions::end_round::handler(ctx, crash_point_bps)
    }
}
