// lib/types.ts

export type BetResult = "pending" | "win" | "loss" | "push" | "void";

export interface Bet {
  id: string;
  event: string;          // "Real Madrid vs Atlético"
  league: string;         // "La Liga"
  sport: string;          // "soccer" | "nfl" | "nba" ...
  selection: string;      // "Real Madrid ML"
  market: string;         // "moneyline" | "spread" | "total" | "prop"
  book: string;           // "Pinnacle"
  oddsPlaced: number;     // American
  oddsClosing: number | null;
  stake: number;
  result: BetResult;
  placedAt: string;       // ISO date
}

export interface ComputedBet extends Bet {
  clv: number | null;
  grade: "A" | "B" | "C" | "D" | "F" | null;
  pnl: number;
}
