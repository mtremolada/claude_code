use anchor_lang::prelude::*;

use crate::errors::GameError;
use crate::state::{GameConfig, GameRound, ROUND_ACTIVE};

#[derive(Accounts)]
pub struct StartRound<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(
        mut,
        seeds = [b"game_config"],
        bump = game_config.bump,
        constraint = game_config.authority == authority.key() @ GameError::Unauthorized,
    )]
    pub game_config: Account<'info, GameConfig>,

    #[account(
        init,
        payer = authority,
        space = 8 + GameRound::INIT_SPACE,
        seeds = [b"round", (game_config.current_round + 1).to_le_bytes().as_ref()],
        bump,
    )]
    pub game_round: Account<'info, GameRound>,

    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<StartRound>, crash_hash: [u8; 32]) -> Result<()> {
    let config = &mut ctx.accounts.game_config;
    config.current_round = config
        .current_round
        .checked_add(1)
        .ok_or(GameError::Overflow)?;

    let round = &mut ctx.accounts.game_round;
    round.round_id = config.current_round;
    round.crash_point_bps = 0; // Set on end_round (secret until crash)
    round.status = ROUND_ACTIVE;
    round.total_pot = 0;
    round.total_payout = 0;
    round.start_time = Clock::get()?.unix_timestamp;
    round.crash_hash = crash_hash.to_vec();
    round.bump = ctx.bumps.game_round;

    msg!("Round {} started", round.round_id);

    Ok(())
}
