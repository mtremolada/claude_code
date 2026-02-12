use anchor_lang::prelude::*;

/// Global game configuration — one per deployment.
#[account]
#[derive(InitSpace)]
pub struct GameConfig {
    /// Admin authority who can start/end rounds
    pub authority: Pubkey,
    /// The SPL token mint used for betting (pump.fun token)
    pub token_mint: Pubkey,
    /// PDA token vault that holds escrowed bets
    pub vault: Pubkey,
    /// House edge in basis points (e.g., 300 = 3%)
    pub house_edge_bps: u16,
    /// Minimum bet in raw token amount
    pub min_bet: u64,
    /// Maximum bet in raw token amount
    pub max_bet: u64,
    /// Current round number (increments each round)
    pub current_round: u64,
    /// Bump seed for the GameConfig PDA
    pub bump: u8,
}

/// Represents a single game round.
#[account]
#[derive(InitSpace)]
pub struct GameRound {
    /// Sequential round ID
    pub round_id: u64,
    /// Crash point in basis points (e.g., 250 = 2.50x)
    pub crash_point_bps: u64,
    /// Round status: 0=Pending, 1=Active, 2=Crashed
    pub status: u8,
    /// Total tokens wagered this round
    pub total_pot: u64,
    /// Total tokens paid out this round
    pub total_payout: u64,
    /// Timestamp when round started
    pub start_time: i64,
    /// Hash for provably fair verification
    #[max_len(32)]
    pub crash_hash: Vec<u8>,
    /// PDA bump
    pub bump: u8,
}

/// A player's bet within a specific round.
#[account]
#[derive(InitSpace)]
pub struct PlayerBet {
    /// Player's wallet pubkey
    pub player: Pubkey,
    /// Which round this bet belongs to
    pub round_id: u64,
    /// Bet amount in raw tokens
    pub amount: u64,
    /// Whether the player has cashed out
    pub cashed_out: bool,
    /// Cashout multiplier in basis points (0 if not cashed out)
    pub cashout_multiplier_bps: u64,
    /// Calculated payout amount
    pub payout: u64,
    /// PDA bump
    pub bump: u8,
}

/// Round status constants
pub const ROUND_PENDING: u8 = 0;
pub const ROUND_ACTIVE: u8 = 1;
pub const ROUND_CRASHED: u8 = 2;
