# EdgeTrack

**Know your real edge.** Log bets, auto-grade closing line value, and find out whether you actually beat the market — or just got lucky.

Win rate tells you what happened. **CLV tells you if it should keep happening.** If you consistently get better prices than where the market closes, you have an edge. If you don't, no staking plan can save you. EdgeTrack makes that impossible to hide from.

## Features

- **Bet log** — log bets in American odds across any league, book, and market
- **Automatic CLV grading** — a cron job fetches closing lines from The Odds API and grades every bet A–F
- **Dashboard** — running average CLV chart, ROI vs break-even win rate, CLV broken down by league
- **Kelly calculator** — edge-based stake sizing with full / half / quarter Kelly presets
- **Demo mode** — runs instantly with zero setup; data lives in your browser until you connect Supabase

## Quick start (demo mode — zero config)

```bash
npm install
npm run dev
```

Open http://localhost:3000. The app seeds itself with sample bets stored in your browser's localStorage. Add, settle, and delete bets — everything works, no accounts or keys needed.

## Going live (Supabase + The Odds API)

### 1. Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Open **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, and run it
3. Copy your **Project URL** and **anon key** from Project Settings → API

### 2. The Odds API

1. Get a key at [the-odds-api.com](https://the-odds-api.com) (free tier: 500 requests/month)

### 3. Environment

Copy `.env.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
ODDS_API_KEY=your-odds-api-key
CRON_SECRET=any-random-string
SUPABASE_SERVICE_ROLE_KEY=eyJ...   # Settings → API → service_role (server only, never expose)
```

Restart `npm run dev` — the demo banner disappears and bets now save to Postgres.

### 4. Automatic grading

The endpoint `GET /api/cron/grade-bets?secret=YOUR_CRON_SECRET` finds ungraded bets, fetches the latest line from The Odds API, and writes back closing odds + CLV + grade.

On Vercel, add a `vercel.json`:

```json
{ "crons": [{ "path": "/api/cron/grade-bets", "schedule": "*/15 * * * *" }] }
```

> Current limitation: auto-grading matches **moneyline (h2h)** markets only. Spreads, totals, and props can be graded by hand from the Bet log ("add close"). Expanding market matching is the top item on the roadmap.

## Deploy

Push to GitHub, then import the repo at [vercel.com](https://vercel.com). Add the same environment variables in the Vercel project settings. Done — you have a live URL.

## Project structure

```
app/
  dashboard/         metrics, CLV trend, league breakdown
  bets/              bet log with filters, add/settle/delete
  kelly/             Kelly stake calculator
  api/cron/grade-bets/   the closing-line grading job
components/          Nav, BetTable, AddBetModal, ClvChart
lib/
  odds.ts            all betting math (conversions, CLV, Kelly, settle)
  data.ts            data layer — localStorage in demo mode, Supabase when configured
  demo-data.ts       seed bets
supabase/schema.sql  database schema with row-level security
```

## The math

- **CLV** = `(decimal_placed / decimal_closing − 1) × 100`. Positive means you beat the close.
- **Grades**: A ≥ 3% · B ≥ 1% · C ≥ 0% · D ≥ −1% · F below
- **Kelly fraction** = `(b·p − q) / b` where `b` = decimal odds − 1, `p` = your win probability, `q = 1 − p`

## Roadmap

- [ ] Spread / total / prop matching in the grading job
- [ ] Closing line snapshots table (capture all markets, not just bet ones)
- [ ] Supabase Auth (magic link sign-in)
- [ ] CSV export for tax season
- [ ] Stripe subscriptions + 14-day trial
- [ ] Public verified-CLV profile pages

## Responsible gambling

This is an analytics tool, not a picks service. If gambling stops being entertainment, call or text **1-800-GAMBLER**.

## License

MIT
