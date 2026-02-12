use anchor_lang::prelude::*;

use crate::errors::GameError;
use crate::state::{GameConfig, GameRound, ROUND_ACTIVE, ROUND_CRASHED};

#[derive(Accounts)]
pub struct EndRound<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(
        seeds = [b"game_config"],
        bump = game_config.bump,
        constraint = game_config.authority == authority.key() @ GameError::Unauthorized,
    )]
    pub game_config: Account<'info, GameConfig>,

    #[account(
        mut,
        seeds = [b"round", game_round.round_id.to_le_bytes().as_ref()],
        bump = game_round.bump,
        constraint = game_round.status == ROUND_ACTIVE @ GameError::RoundNotActive,
    )]
    pub game_round: Account<'info, GameRound>,
}

pub fn handler(ctx: Context<EndRound>, crash_point_bps: u64) -> Result<()> {
    require!(crash_point_bps >= 100, GameError::InvalidCrashPoint); // Min 1.00x

    let round = &mut ctx.accounts.game_round;
    round.crash_point_bps = crash_point_bps;
    round.status = ROUND_CRASHED;

    msg!(
        "Round {} crashed at {}bps. Pot={}, Payouts={}",
        round.round_id,
        crash_point_bps,
        round.total_pot,
        round.total_payout,
    );

    Ok(())
}
