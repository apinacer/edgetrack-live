"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getBets, compute, summarize, Summary } from "@/lib/data";
import { ComputedBet } from "@/lib/types";
import ClvChart from "@/components/ClvChart";
import { fmtClv } from "@/lib/odds";

export default function Dashboard() {
  const [bets, setBets] = useState<ComputedBet[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getBets().then((raw) => {
      setBets(raw.map(compute));
      setLoaded(true);
    });
  }, []);

  if (!loaded) {
    return <p className="py-20 text-center text-sm text-mist">Loading…</p>;
  }

  const s = summarize(bets);

  // CLV by league
  const byLeague = new Map<string, { sum: number; n: number }>();
  for (const b of bets) {
    if (b.clv === null) continue;
    const cur = byLeague.get(b.league) ?? { sum: 0, n: 0 };
    cur.sum += b.clv;
    cur.n += 1;
    byLeague.set(b.league, cur);
  }
  const leagues = [...byLeague.entries()]
    .map(([league, { sum, n }]) => ({ league, clv: sum / n, n }))
    .sort((a, b) => b.clv - a.clv);
  const maxAbs = Math.max(0.1, ...leagues.map((l) => Math.abs(l.clv)));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Your edge, measured
          </h1>
          <p className="mt-1 text-sm text-mist">
            {s.gradedCount} graded bets · win rate only tells you what happened
            — CLV tells you if it should keep happening.
          </p>
        </div>
        <Link href="/bets" className="btn-primary">
          Log a bet
        </Link>
      </div>

      {/* metric cards */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric
          label="Avg CLV"
          value={fmtClv(s.avgClv)}
          tone={s.avgClv >= 0 ? "pos" : "neg"}
          sub={`across ${s.gradedCount} graded bets`}
          big
        />
        <Metric
          label="ROI"
          value={`${s.roi >= 0 ? "+" : ""}${s.roi.toFixed(1)}%`}
          tone={s.roi >= 0 ? "pos" : "neg"}
          sub={`on $${s.totalStaked.toFixed(0)} wagered`}
        />
        <Metric
          label="Win rate"
          value={`${s.winRate.toFixed(1)}%`}
          tone="flat"
          sub={`break-even needs ${s.expectedWinRate.toFixed(1)}%`}
        />
        <Metric
          label="Net P&L"
          value={`${s.netPnl >= 0 ? "+" : "-"}$${Math.abs(s.netPnl).toFixed(0)}`}
          tone={s.netPnl >= 0 ? "pos" : "neg"}
          sub={`${s.settledCount} settled bets`}
        />
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[2fr,1fr]">
        {/* CLV trend */}
        <section className="card p-4">
          <h2 className="label">Running average CLV</h2>
          <div className="mt-3">
            <ClvChart bets={bets} />
          </div>
        </section>

        {/* league breakdown */}
        <section className="card p-4">
          <h2 className="label">CLV by league</h2>
          <div className="mt-3 space-y-2.5">
            {leagues.length === 0 && (
              <p className="text-sm text-mist">No graded bets yet.</p>
            )}
            {leagues.map((l) => (
              <div key={l.league} className="flex items-center gap-2 text-sm">
                <span className="w-28 truncate text-snow">{l.league}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded bg-raise">
                  <div
                    className={`h-full rounded ${
                      l.clv >= 0 ? "bg-mint" : "bg-blood"
                    }`}
                    style={{
                      width: `${(Math.abs(l.clv) / maxAbs) * 100}%`,
                    }}
                  />
                </div>
                <span
                  className={`num w-14 text-right text-xs font-medium ${
                    l.clv >= 0 ? "text-mint" : "text-blood"
                  }`}
                >
                  {fmtClv(l.clv)}
                </span>
              </div>
            ))}
          </div>
          {leagues.length > 0 && (
            <p className="mt-4 border-t border-line pt-3 text-xs text-mist">
              Lean into where your CLV is highest — that&apos;s where your read
              on the market is genuinely better than the books&apos;.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  sub,
  tone,
  big,
}: {
  label: string;
  value: string;
  sub: string;
  tone: "pos" | "neg" | "flat";
  big?: boolean;
}) {
  const color =
    tone === "pos" ? "text-mint" : tone === "neg" ? "text-blood" : "text-snow";
  return (
    <div className={`card p-4 ${big ? "shadow-glow" : ""}`}>
      <div className="label">{label}</div>
      <div className={`num mt-1 font-display text-2xl font-semibold ${color}`}>
        {value}
      </div>
      <div className="mt-0.5 text-[11px] text-mist">{sub}</div>
    </div>
  );
}
