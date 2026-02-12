use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

use crate::errors::GameError;
use crate::state::{GameConfig, GameRound, PlayerBet, ROUND_ACTIVE};

#[derive(Accounts)]
pub struct PlaceBet<'info> {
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
        constraint = game_round.status == ROUND_ACTIVE @ GameError::RoundNotBetting,
    )]
    pub game_round: Account<'info, GameRound>,

    #[account(
        init,
        payer = player,
        space = 8 + PlayerBet::INIT_SPACE,
        seeds = [
            b"bet",
            game_round.round_id.to_le_bytes().as_ref(),
            player.key().as_ref(),
        ],
        bump,
    )]
    pub player_bet: Account<'info, PlayerBet>,

    /// Player's token account (source of bet)
    #[account(
        mut,
        constraint = player_token.owner == player.key(),
        constraint = player_token.mint == game_config.token_mint,
    )]
    pub player_token: Account<'info, TokenAccount>,

    /// Game vault token account (destination for bet)
    #[account(
        mut,
        seeds = [b"vault"],
        bump,
    )]
    pub vault: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

pub fn handler(ctx: Context<PlaceBet>, amount: u64) -> Result<()> {
    let config = &ctx.accounts.game_config;

    // Validate bet amount
    require!(amount >= config.min_bet, GameError::BetTooSmall);
    require!(amount <= config.max_bet, GameError::BetTooLarge);

    // Transfer tokens from player to vault
    let transfer_ctx = CpiContext::new(
        ctx.accounts.token_program.to_account_info(),
        Transfer {
            from: ctx.accounts.player_token.to_account_info(),
            to: ctx.accounts.vault.to_account_info(),
            authority: ctx.accounts.player.to_account_info(),
        },
    );
    token::transfer(transfer_ctx, amount)?;

    // Record the bet
    let bet = &mut ctx.accounts.player_bet;
    bet.player = ctx.accounts.player.key();
    bet.round_id = ctx.accounts.game_round.round_id;
    bet.amount = amount;
    bet.cashed_out = false;
    bet.cashout_multiplier_bps = 0;
    bet.payout = 0;
    bet.bump = ctx.bumps.player_bet;

    // Update round pot
    let round = &mut ctx.accounts.game_round;
    round.total_pot = round
        .total_pot
        .checked_add(amount)
        .ok_or(GameError::Overflow)?;

    msg!(
        "Bet placed: player={}, amount={}, round={}",
        bet.player,
        amount,
        round.round_id,
    );

    Ok(())
}
