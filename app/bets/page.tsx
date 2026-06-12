"use client";

import { useEffect, useMemo, useState } from "react";
import {
  getBets,
  addBet,
  updateBet,
  deleteBet,
  compute,
  resetDemo,
  isDemoMode,
} from "@/lib/data";
import { Bet, BetResult, ComputedBet } from "@/lib/types";
import BetTable from "@/components/BetTable";
import AddBetModal from "@/components/AddBetModal";

const FILTERS = ["All", "Soccer", "NFL", "NBA", "Pending"] as const;

export default function BetsPage() {
  const [bets, setBets] = useState<ComputedBet[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [showAdd, setShowAdd] = useState(false);
  const [loaded, setLoaded] = useState(false);

  async function refresh() {
    const raw = await getBets();
    setBets(raw.map(compute));
    setLoaded(true);
  }

  useEffect(() => {
    refresh();
  }, []);

  const visible = useMemo(() => {
    switch (filter) {
      case "Soccer":
        return bets.filter((b) => b.sport === "soccer");
      case "NFL":
        return bets.filter((b) => b.sport === "nfl");
      case "NBA":
        return bets.filter((b) => b.sport === "nba");
      case "Pending":
        return bets.filter((b) => b.result === "pending");
      default:
        return bets;
    }
  }, [bets, filter]);

  async function handleSave(bet: Omit<Bet, "id">) {
    await addBet(bet);
    await refresh();
  }

  async function handleSettle(id: string, result: BetResult) {
    await updateBet(id, { result });
    await refresh();
  }

  async function handleSetClosing(id: string) {
    const raw = window.prompt(
      "Closing odds in American format (e.g. -120 or +135):"
    );
    if (raw === null) return;
    const v = parseFloat(raw);
    if (isNaN(v) || (v > -100 && v < 100)) {
      window.alert("Odds must be +100 or higher, or -100 or lower.");
      return;
    }
    await updateBet(id, { oddsClosing: v });
    await refresh();
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this bet? This can't be undone.")) return;
    await deleteBet(id);
    await refresh();
  }

  if (!loaded) {
    return <p className="py-20 text-center text-sm text-mist">Loading…</p>;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          Bet log
        </h1>
        <div className="flex items-center gap-2">
          {isDemoMode && (
            <button
              className="btn-ghost text-xs"
              onClick={() => {
                resetDemo();
                refresh();
              }}
            >
              Reset demo data
            </button>
          )}
          <button className="btn-primary" onClick={() => setShowAdd(true)}>
            Log a bet
          </button>
        </div>
      </div>

      <div className="mt-4 flex gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1 text-xs transition-colors ${
              filter === f
                ? "bg-mint/15 text-mint"
                : "border border-line text-mist hover:bg-raise"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <BetTable
          bets={visible}
          onSettle={handleSettle}
          onSetClosing={handleSetClosing}
          onDelete={handleDelete}
        />
      </div>

      {showAdd && (
        <AddBetModal onClose={() => setShowAdd(false)} onSave={handleSave} />
      )}
    </div>
  );
}
