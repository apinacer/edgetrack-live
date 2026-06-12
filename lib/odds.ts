// lib/odds.ts
// All the betting math in one place. Pure functions, no dependencies.

/** Convert American odds (+150, -120) to decimal odds (2.50, 1.83). */
export function americanToDecimal(american: number): number {
  if (american > 0) return american / 100 + 1;
  return 100 / Math.abs(american) + 1;
}

/** Convert decimal odds to American. */
export function decimalToAmerican(decimal: number): number {
  if (decimal >= 2) return Math.round((decimal - 1) * 100);
  return Math.round(-100 / (decimal - 1));
}

/** Implied probability from decimal odds (no-vig not applied). */
export function impliedProb(decimal: number): number {
  return 1 / decimal;
}

/**
 * Closing Line Value.
 * Positive = you beat the close (got a better price than the market settled on).
 * clv% = (decimalPlaced / decimalClosing - 1) * 100
 */
export function clvPercent(decimalPlaced: number, decimalClosing: number): number {
  return (decimalPlaced / decimalClosing - 1) * 100;
}

/** Grade a bet by its CLV. A >= 3, B >= 1, C >= 0, D >= -1, F below. */
export function clvGrade(clv: number): "A" | "B" | "C" | "D" | "F" {
  if (clv >= 3) return "A";
  if (clv >= 1) return "B";
  if (clv >= 0) return "C";
  if (clv >= -1) return "D";
  return "F";
}

/**
 * Kelly criterion stake fraction.
 * edge: your estimated probability of winning (0..1)
 * decimalOdds: the price you're getting
 * Returns fraction of bankroll (can be negative = no bet).
 */
export function kellyFraction(winProb: number, decimalOdds: number): number {
  const b = decimalOdds - 1;
  const q = 1 - winProb;
  return (b * winProb - q) / b;
}

/** Profit & loss for a settled bet. */
export function settle(
  result: "win" | "loss" | "push" | "void",
  stake: number,
  decimalOdds: number
): number {
  if (result === "win") return stake * (decimalOdds - 1);
  if (result === "loss") return -stake;
  return 0; // push / void
}

/** Format American odds with sign. */
export function fmtAmerican(american: number): string {
  return american > 0 ? `+${american}` : `${american}`;
}

/** Format a CLV number like +2.34% / -0.90% */
export function fmtClv(clv: number | null | undefined): string {
  if (clv === null || clv === undefined) return "—";
  const sign = clv >= 0 ? "+" : "";
  return `${sign}${clv.toFixed(2)}%`;
}

export function fmtMoney(n: number): string {
  const sign = n > 0 ? "+" : n < 0 ? "-" : "";
  return `${sign}$${Math.abs(n).toFixed(0)}`;
}
