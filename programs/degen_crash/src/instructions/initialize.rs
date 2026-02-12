use anchor_lang::prelude::*;
use anchor_spl::token::{Mint, Token, TokenAccount};

use crate::state::GameConfig;

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(
        init,
        payer = authority,
        space = 8 + GameConfig::INIT_SPACE,
        seeds = [b"game_config"],
        bump,
    )]
    pub game_config: Account<'info, GameConfig>,

    /// The SPL token mint (your pump.fun token)
    pub token_mint: Account<'info, Mint>,

    /// Token vault PDA to hold escrowed bets
    #[account(
        init,
        payer = authority,
        token::mint = token_mint,
        token::authority = vault,
        seeds = [b"vault"],
        bump,
    )]
    pub vault: Account<'info, TokenAccount>,

    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
    pub rent: Sysvar<'info, Rent>,
}

pub fn handler(
    ctx: Context<Initialize>,
    house_edge_bps: u16,
    min_bet: u64,
    max_bet: u64,
) -> Result<()> {
    let config = &mut ctx.accounts.game_config;
    config.authority = ctx.accounts.authority.key();
    config.token_mint = ctx.accounts.token_mint.key();
    config.vault = ctx.accounts.vault.key();
    config.house_edge_bps = house_edge_bps;
    config.min_bet = min_bet;
    config.max_bet = max_bet;
    config.current_round = 0;
    config.bump = ctx.bumps.game_config;

    msg!(
        "Game initialized: mint={}, house_edge={}bps, min={}, max={}",
        config.token_mint,
        house_edge_bps,
        min_bet,
        max_bet,
    );

    Ok(())
}
