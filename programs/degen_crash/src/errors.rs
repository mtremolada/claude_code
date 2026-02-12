use anchor_lang::prelude::*;

#[error_code]
pub enum GameError {
    #[msg("Bet amount is below the minimum")]
    BetTooSmall,

    #[msg("Bet amount exceeds the maximum")]
    BetTooLarge,

    #[msg("Round is not in betting phase")]
    RoundNotBetting,

    #[msg("Round is not active")]
    RoundNotActive,

    #[msg("Player has already bet this round")]
    AlreadyBet,

    #[msg("Player has already cashed out")]
    AlreadyCashedOut,

    #[msg("Player has not placed a bet")]
    NoBetPlaced,

    #[msg("Invalid crash point")]
    InvalidCrashPoint,

    #[msg("Multiplier exceeds crash point")]
    MultiplierExceedsCrashPoint,

    #[msg("Unauthorized: only the authority can perform this action")]
    Unauthorized,

    #[msg("Arithmetic overflow")]
    Overflow,

    #[msg("Insufficient vault balance for payout")]
    InsufficientVault,
}
