// Pure fee computation helpers to keep finance math deterministic and testable.
export type FeesInput = {
  S: number; // gross amount (cents)
  A: number; // fixed fee A (cents)
  B_bps: number; // gateway fee B in basis points (1% = 100 bps)
  C_bps: number; // aggregator fee C in basis points (per-merchant)
  D_bps: number; // temporary hold D in basis points
};

export function computeFees({ S, A, B_bps, C_bps, D_bps }: FeesInput) {
  const feeB = Math.floor((S * B_bps) / 10000);
  const feeC = Math.floor((S * C_bps) / 10000);
  const feeD = Math.floor((S * D_bps) / 10000);

  // Payment system fees (A + B) - deducted from all available amounts
  const paymentSystemFees = A + feeB;

  // Amount to be paid to merchant on payout (deduct all fees: A, B, C)
  const payoutAmount = Math.max(0, S - paymentSystemFees - feeC);

  // Available in PROCESSED status (payout amount minus temporary hold D)
  const availableProcessed = Math.max(0, payoutAmount - feeD);

  // Available in COMPLETED status (full payout amount, D released)
  const availableCompleted = payoutAmount;

  return {
    feeB,
    feeC,
    feeD,
    payoutAmount,
    availableProcessed,
    availableCompleted,
  };
}
