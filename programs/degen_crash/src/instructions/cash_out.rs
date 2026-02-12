use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

use crate::errors::GameError;
use crate::state::{GameConfig, GameRound, PlayerBet, ROUND_ACTIVE};

#[derive(Accounts)]
pub struct CashOut<'info> {
    #[account(mut)]
    pub player: Signer<'info>,

    #[account(
        seeds = [b"game_config"],
        bump = game_config.bump,
    )]
    pub game_config: Account<'info, GameConfig>,

    #[account(
        mut,
        seeds = [b"round", game_round.round_id.to_le_bytes().as_ref()],
        bump = game_round.bump,
        constraint = game_round.status == ROUND_ACTIVE @ GameError::RoundNotActive,
    )]
    pub game_round: Account<'info, GameRound>,

    #[account(
        mut,
        seeds = [
            b"bet",
            game_round.round_id.to_le_bytes().as_ref(),
            player.key().as_ref(),
        ],
        bump = player_bet.bump,
        constraint = player_bet.player == player.key() @ GameError::NoBetPlaced,
        constraint = !player_bet.cashed_out @ GameError::AlreadyCashedOut,
    )]
    pub player_bet: Account<'info, PlayerBet>,

    /// Player's token account (destination for payout)
    #[account(
        mut,
        constraint = player_token.owner == player.key(),
        constraint = player_token.mint == game_config.token_mint,
    )]
    pub player_token: Account<'info, TokenAccount>,

    /// Game vault token account (source for payout)
    #[account(
        mut,
        seeds = [b"vault"],
        bump,
    )]
    pub vault: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

pub fn handler(ctx: Context<CashOut>, multiplier_bps: u64) -> Result<()> {
    // Calculate payout: (amount * multiplier_bps) / 100
    // multiplier_bps is in basis points where 100 = 1.00x, 250 = 2.50x
    let bet = &mut ctx.accounts.player_bet;
    let payout = bet
        .amount
        .checked_mul(multiplier_bps)
        .ok_or(GameError::Overflow)?
        .checked_div(100)
        .ok_or(GameError::Overflow)?;

    // Ensure vault has enough tokens
    require!(
        ctx.accounts.vault.amount >= payout,
        GameError::InsufficientVault
    );

    // Transfer payout from vault to player (PDA signer)
    let vault_bump = ctx.bumps.vault;
    let seeds = &[b"vault".as_ref(), &[vault_bump]];
    let signer_seeds = &[&seeds[..]];

    let transfer_ctx = CpiContext::new_with_signer(
        ctx.accounts.token_program.to_account_info(),
        Transfer {
            from: ctx.accounts.vault.to_account_info(),
            to: ctx.accounts.player_token.to_account_info(),
            authority: ctx.accounts.vault.to_account_info(),
        },
        signer_seeds,
    );
    token::transfer(transfer_ctx, payout)?;

    // Update bet record
    bet.cashed_out = true;
    bet.cashout_multiplier_bps = multiplier_bps;
    bet.payout = payout;

    // Update round
    let round = &mut ctx.accounts.game_round;
    round.total_payout = round
        .total_payout
        .checked_add(payout)
        .ok_or(GameError::Overflow)?;

    msg!(
        "Cash out: player={}, multiplier={}bps, payout={}",
        bet.player,
        multiplier_bps,
        payout,
    );

    Ok(())
}
