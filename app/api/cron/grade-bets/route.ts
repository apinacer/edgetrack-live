// app/api/cron/grade-bets/route.ts
//
// The grading job. Call this on a schedule (Vercel Cron) to:
//   1. find bets with no closing odds whose event has started
//   2. fetch the latest (≈closing) line from The Odds API
//   3. write closing odds + CLV + grade back to the bet
//
// Demo mode note: this endpoint only works in Supabase mode (it runs on the
// server, where localStorage doesn't exist). In demo mode, add closing odds
// by hand from the Bet log page.
//
// Protect it with CRON_SECRET:  GET /api/cron/grade-bets?secret=...
//
// vercel.json example:
// { "crons": [{ "path": "/api/cron/grade-bets", "schedule": "*/15 * * * *" }] }

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const ODDS_API_BASE = "https://api.the-odds-api.com/v4";

// Map our league names to The Odds API sport keys
const LEAGUE_TO_SPORT_KEY: Record<string, string> = {
  "La Liga": "soccer_spain_la_liga",
  EPL: "soccer_epl",
  "Champions League": "soccer_uefa_champs_league",
  "Serie A": "soccer_italy_serie_a",
  Bundesliga: "soccer_germany_bundesliga",
  "Ligue 1": "soccer_france_ligue_one",
  MLS: "soccer_usa_mls",
  NFL: "americanfootball_nfl",
  NBA: "basketball_nba",
  MLB: "baseball_mlb",
  NHL: "icehockey_nhl",
};

function americanToDecimal(american: number): number {
  return american > 0 ? american / 100 + 1 : 100 / Math.abs(american) + 1;
}

function clvPercent(placed: number, closing: number): number {
  return (americanToDecimal(placed) / americanToDecimal(closing) - 1) * 100;
}

function clvGrade(clv: number): string {
  if (clv >= 3) return "A";
  if (clv >= 1) return "B";
  if (clv >= 0) return "C";
  if (clv >= -1) return "D";
  return "F";
}

export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  if (!process.env.CRON_SECRET || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const oddsApiKey = process.env.ODDS_API_KEY;

  if (!supabaseUrl || !serviceKey || !oddsApiKey) {
    return NextResponse.json(
      {
        error:
          "Server not configured. Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and ODDS_API_KEY.",
      },
      { status: 500 }
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey);

  // 1. pending-grade bets
  const { data: bets, error } = await supabase
    .from("bets")
    .select("*")
    .is("odds_closing", null)
    .limit(50);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!bets || bets.length === 0) {
    return NextResponse.json({ graded: 0, message: "Nothing to grade." });
  }

  let graded = 0;
  const skipped: string[] = [];

  // 2. group by league so we fetch each sport's odds once
  const leagues = [...new Set(bets.map((b) => b.league as string))];

  for (const league of leagues) {
    const sportKey = LEAGUE_TO_SPORT_KEY[league];
    if (!sportKey) {
      skipped.push(`${league}: no sport key mapping`);
      continue;
    }

    const url = `${ODDS_API_BASE}/sports/${sportKey}/odds?apiKey=${oddsApiKey}&regions=us&markets=h2h&oddsFormat=american`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      skipped.push(`${league}: odds api ${res.status}`);
      continue;
    }
    const events: Array<{
      home_team: string;
      away_team: string;
      bookmakers: Array<{
        title: string;
        markets: Array<{
          key: string;
          outcomes: Array<{ name: string; price: number }>;
        }>;
      }>;
    }> = await res.json();

    for (const bet of bets.filter((b) => b.league === league)) {
      // naive event match: both team names appear in our stored event string
      const ev = events.find(
        (e) =>
          (bet.event as string).toLowerCase().includes(e.home_team.toLowerCase()) ||
          (bet.event as string).toLowerCase().includes(e.away_team.toLowerCase())
      );
      if (!ev) {
        skipped.push(`${bet.event}: event not found in feed`);
        continue;
      }
      // prefer the same book the bet was placed at; else first book
      const bm =
        ev.bookmakers.find(
          (b) => b.title.toLowerCase() === (bet.book as string).toLowerCase()
        ) ?? ev.bookmakers[0];
      const market = bm?.markets.find((m) => m.key === "h2h");
      const outcome = market?.outcomes.find((o) =>
        (bet.selection as string).toLowerCase().includes(o.name.toLowerCase())
      );
      if (!outcome) {
        skipped.push(`${bet.event}: selection not matched (h2h only for now)`);
        continue;
      }

      const closing = outcome.price;
      const clv = clvPercent(Number(bet.odds_placed), closing);

      await supabase
        .from("bets")
        .update({
          odds_closing: closing,
          clv_percentage: clv,
          clv_grade: clvGrade(clv),
          graded_at: new Date().toISOString(),
        })
        .eq("id", bet.id);
      graded++;
    }
  }

  return NextResponse.json({ graded, skipped });
}
