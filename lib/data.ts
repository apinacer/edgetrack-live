// lib/data.ts
// One data layer, two backends:
//  - Demo mode (default): bets live in your browser's localStorage, seeded from demo-data.
//  - Supabase mode: set NEXT_PUBLIC_SUPABASE_URL + ANON_KEY in .env.local and it switches over.

"use client";

import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { Bet, ComputedBet } from "./types";
import { DEMO_BETS } from "./demo-data";
import { americanToDecimal, clvPercent, clvGrade, settle } from "./odds";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const LS_KEY = "edgetrack.bets.v1";

export const isDemoMode = !SUPABASE_URL || !SUPABASE_KEY;

let _supabase: SupabaseClient | null = null;
function supabase(): SupabaseClient {
  if (!_supabase) _supabase = createClient(SUPABASE_URL!, SUPABASE_KEY!);
  return _supabase;
}

// ---------- demo (localStorage) backend ----------

function lsRead(): Bet[] {
  if (typeof window === "undefined") return DEMO_BETS;
  const raw = window.localStorage.getItem(LS_KEY);
  if (!raw) {
    window.localStorage.setItem(LS_KEY, JSON.stringify(DEMO_BETS));
    return DEMO_BETS;
  }
  try {
    return JSON.parse(raw) as Bet[];
  } catch {
    return DEMO_BETS;
  }
}

function lsWrite(bets: Bet[]) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(LS_KEY, JSON.stringify(bets));
  }
}

// ---------- public API ----------

export async function getBets(): Promise<Bet[]> {
  if (isDemoMode) return lsRead();
  const { data, error } = await supabase()
    .from("bets")
    .select("*")
    .order("placed_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(rowToBet);
}

export async function addBet(bet: Omit<Bet, "id">): Promise<Bet> {
  if (isDemoMode) {
    const bets = lsRead();
    const newBet: Bet = { ...bet, id: crypto.randomUUID() };
    lsWrite([newBet, ...bets]);
    return newBet;
  }
  const { data, error } = await supabase()
    .from("bets")
    .insert(betToRow(bet))
    .select()
    .single();
  if (error) throw error;
  return rowToBet(data);
}

export async function updateBet(id: string, patch: Partial<Bet>): Promise<void> {
  if (isDemoMode) {
    const bets = lsRead().map((b) => (b.id === id ? { ...b, ...patch } : b));
    lsWrite(bets);
    return;
  }
  const { error } = await supabase().from("bets").update(betToRow(patch)).eq("id", id);
  if (error) throw error;
}

export async function deleteBet(id: string): Promise<void> {
  if (isDemoMode) {
    lsWrite(lsRead().filter((b) => b.id !== id));
    return;
  }
  const { error } = await supabase().from("bets").delete().eq("id", id);
  if (error) throw error;
}

export function resetDemo(): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(LS_KEY, JSON.stringify(DEMO_BETS));
  }
}

// ---------- computation ----------

export function compute(bet: Bet): ComputedBet {
  const decPlaced = americanToDecimal(bet.oddsPlaced);
  const clv =
    bet.oddsClosing !== null
      ? clvPercent(decPlaced, americanToDecimal(bet.oddsClosing))
      : null;
  const pnl =
    bet.result === "pending" ? 0 : settle(bet.result, bet.stake, decPlaced);
  return {
    ...bet,
    clv,
    grade: clv === null ? null : clvGrade(clv),
    pnl,
  };
}

export interface Summary {
  avgClv: number;
  roi: number;
  winRate: number;
  expectedWinRate: number;
  netPnl: number;
  totalStaked: number;
  settledCount: number;
  gradedCount: number;
}

export function summarize(bets: ComputedBet[]): Summary {
  const graded = bets.filter((b) => b.clv !== null);
  const settled = bets.filter((b) => b.result === "win" || b.result === "loss");
  const wins = settled.filter((b) => b.result === "win").length;
  const totalStaked = bets
    .filter((b) => b.result !== "pending")
    .reduce((s, b) => s + b.stake, 0);
  const netPnl = bets.reduce((s, b) => s + b.pnl, 0);
  const avgClv = graded.length
    ? graded.reduce((s, b) => s + (b.clv as number), 0) / graded.length
    : 0;
  // Expected win rate at the average implied probability of placed odds
  const avgImplied = settled.length
    ? settled.reduce((s, b) => s + 1 / americanToDecimal(b.oddsPlaced), 0) /
      settled.length
    : 0;
  return {
    avgClv,
    roi: totalStaked ? (netPnl / totalStaked) * 100 : 0,
    winRate: settled.length ? (wins / settled.length) * 100 : 0,
    expectedWinRate: avgImplied * 100,
    netPnl,
    totalStaked,
    settledCount: settled.length,
    gradedCount: graded.length,
  };
}

// ---------- row mapping (snake_case db <-> camelCase app) ----------

function rowToBet(r: Record<string, unknown>): Bet {
  return {
    id: String(r.id),
    event: String(r.event ?? ""),
    league: String(r.league ?? ""),
    sport: String(r.sport ?? ""),
    selection: String(r.selection ?? ""),
    market: String(r.market_type ?? r.market ?? ""),
    book: String(r.book ?? ""),
    oddsPlaced: Number(r.odds_placed),
    oddsClosing: r.odds_closing === null ? null : Number(r.odds_closing),
    stake: Number(r.stake),
    result: (r.result as Bet["result"]) ?? "pending",
    placedAt: String(r.placed_at ?? ""),
  };
}

function betToRow(b: Partial<Bet>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if (b.event !== undefined) row.event = b.event;
  if (b.league !== undefined) row.league = b.league;
  if (b.sport !== undefined) row.sport = b.sport;
  if (b.selection !== undefined) row.selection = b.selection;
  if (b.market !== undefined) row.market_type = b.market;
  if (b.book !== undefined) row.book = b.book;
  if (b.oddsPlaced !== undefined) row.odds_placed = b.oddsPlaced;
  if (b.oddsClosing !== undefined) row.odds_closing = b.oddsClosing;
  if (b.stake !== undefined) row.stake = b.stake;
  if (b.result !== undefined) row.result = b.result;
  if (b.placedAt !== undefined) row.placed_at = b.placedAt;
  return row;
}
