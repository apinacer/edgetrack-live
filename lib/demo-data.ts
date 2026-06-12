// lib/demo-data.ts
// Seed bets shown in demo mode (no Supabase configured).

import { Bet } from "./types";

export const DEMO_BETS: Bet[] = [
  { id: "1",  event: "Real Madrid vs Atlético",  league: "La Liga",          sport: "soccer", selection: "Real Madrid ML",  market: "moneyline", book: "Pinnacle",   oddsPlaced: 145,  oddsClosing: 128,  stake: 100, result: "win",     placedAt: "2026-05-02" },
  { id: "2",  event: "Barcelona vs Sevilla",      league: "La Liga",          sport: "soccer", selection: "Over 2.5 goals",  market: "total",     book: "DraftKings", oddsPlaced: -108, oddsClosing: -118, stake: 100, result: "win",     placedAt: "2026-05-04" },
  { id: "3",  event: "Chiefs vs Bills",           league: "NFL",              sport: "nfl",    selection: "Chiefs -3",       market: "spread",    book: "FanDuel",    oddsPlaced: -110, oddsClosing: -115, stake: 110, result: "loss",    placedAt: "2026-05-05" },
  { id: "4",  event: "Celtics vs Bucks",          league: "NBA",              sport: "nba",    selection: "Celtics ML",      market: "moneyline", book: "BetMGM",     oddsPlaced: -130, oddsClosing: -142, stake: 130, result: "win",     placedAt: "2026-05-07" },
  { id: "5",  event: "PSG vs Lyon",               league: "Ligue 1",          sport: "soccer", selection: "PSG -1 AH",       market: "spread",    book: "Pinnacle",   oddsPlaced: -105, oddsClosing: -112, stake: 105, result: "push",    placedAt: "2026-05-09" },
  { id: "6",  event: "Eagles vs Cowboys",         league: "NFL",              sport: "nfl",    selection: "Under 47.5",      market: "total",     book: "Caesars",    oddsPlaced: 102,  oddsClosing: 95,   stake: 100, result: "win",     placedAt: "2026-05-11" },
  { id: "7",  event: "Lakers vs Suns",            league: "NBA",              sport: "nba",    selection: "Suns +5.5",       market: "spread",    book: "DraftKings", oddsPlaced: -112, oddsClosing: -108, stake: 112, result: "loss",    placedAt: "2026-05-12" },
  { id: "8",  event: "Man City vs Arsenal",       league: "EPL",              sport: "soccer", selection: "BTTS Yes",        market: "prop",      book: "FanDuel",    oddsPlaced: 115,  oddsClosing: 108,  stake: 100, result: "win",     placedAt: "2026-05-14" },
  { id: "9",  event: "Inter vs Milan",            league: "Serie A",          sport: "soccer", selection: "Inter ML",        market: "moneyline", book: "Pinnacle",   oddsPlaced: 132,  oddsClosing: 120,  stake: 100, result: "loss",    placedAt: "2026-05-16" },
  { id: "10", event: "Bayern vs Dortmund",        league: "Bundesliga",       sport: "soccer", selection: "Over 3.5 goals",  market: "total",     book: "BetMGM",     oddsPlaced: 124,  oddsClosing: 110,  stake: 100, result: "win",     placedAt: "2026-05-18" },
  { id: "11", event: "Real Madrid vs Bayern",     league: "Champions League", sport: "soccer", selection: "Real Madrid +0.5",market: "spread",    book: "Pinnacle",   oddsPlaced: -118, oddsClosing: -135, stake: 118, result: "win",     placedAt: "2026-05-20" },
  { id: "12", event: "Yankees vs Red Sox",        league: "MLB",              sport: "mlb",    selection: "Yankees ML",      market: "moneyline", book: "Caesars",    oddsPlaced: -125, oddsClosing: -120, stake: 125, result: "loss",    placedAt: "2026-05-22" },
  { id: "13", event: "Girona vs Valencia",        league: "La Liga",          sport: "soccer", selection: "Girona ML",       market: "moneyline", book: "DraftKings", oddsPlaced: 165,  oddsClosing: 148,  stake: 80,  result: "win",     placedAt: "2026-05-25" },
  { id: "14", event: "Arsenal vs Chelsea",        league: "EPL",              sport: "soccer", selection: "Draw",            market: "moneyline", book: "FanDuel",    oddsPlaced: 230,  oddsClosing: 240,  stake: 50,  result: "loss",    placedAt: "2026-05-27" },
  { id: "15", event: "Mavericks vs Nuggets",      league: "NBA",              sport: "nba",    selection: "Mavs +7.5",       market: "spread",    book: "BetMGM",     oddsPlaced: -108, oddsClosing: -118, stake: 108, result: "win",     placedAt: "2026-05-29" },
  { id: "16", event: "Atlético vs Betis",         league: "La Liga",          sport: "soccer", selection: "Under 2.5 goals", market: "total",     book: "Pinnacle",   oddsPlaced: -102, oddsClosing: -115, stake: 102, result: "win",     placedAt: "2026-06-01" },
  { id: "17", event: "Liverpool vs Spurs",        league: "EPL",              sport: "soccer", selection: "Liverpool -1.5",  market: "spread",    book: "DraftKings", oddsPlaced: 118,  oddsClosing: 122,  stake: 100, result: "pending", placedAt: "2026-06-08" },
  { id: "18", event: "Mallorca vs Osasuna",       league: "La Liga",          sport: "soccer", selection: "Over 1.5 goals",  market: "total",     book: "FanDuel",    oddsPlaced: -140, oddsClosing: null, stake: 140, result: "pending", placedAt: "2026-06-10" },
];
