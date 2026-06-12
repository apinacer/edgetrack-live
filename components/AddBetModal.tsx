"use client";

import { useState } from "react";
import { Bet } from "@/lib/types";

const LEAGUES = [
  "La Liga", "EPL", "Champions League", "Serie A", "Bundesliga", "Ligue 1",
  "MLS", "NFL", "NBA", "MLB", "NHL", "NCAAF", "NCAAB", "Other",
];
const BOOKS = [
  "Pinnacle", "DraftKings", "FanDuel", "BetMGM", "Caesars", "ESPN Bet",
  "Hard Rock", "Bet365", "Other",
];
const MARKETS = ["moneyline", "spread", "total", "prop", "future"];

const leagueToSport = (league: string): string => {
  if (["NFL", "NCAAF"].includes(league)) return "nfl";
  if (["NBA", "NCAAB"].includes(league)) return "nba";
  if (league === "MLB") return "mlb";
  if (league === "NHL") return "nhl";
  return "soccer";
};

export default function AddBetModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (bet: Omit<Bet, "id">) => Promise<void>;
}) {
  const [form, setForm] = useState({
    event: "",
    league: "La Liga",
    selection: "",
    market: "moneyline",
    book: "Pinnacle",
    oddsPlaced: "",
    stake: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit() {
    const odds = parseFloat(form.oddsPlaced);
    const stake = parseFloat(form.stake);
    if (!form.event.trim()) return setError("Enter the event, e.g. Real Madrid vs Barcelona.");
    if (!form.selection.trim()) return setError("Enter your selection, e.g. Real Madrid ML.");
    if (isNaN(odds) || odds === 0 || (odds > -100 && odds < 100))
      return setError("American odds are +100 or higher, or -100 or lower.");
    if (isNaN(stake) || stake <= 0) return setError("Stake must be a positive number.");

    setSaving(true);
    setError("");
    try {
      await onSave({
        event: form.event.trim(),
        league: form.league,
        sport: leagueToSport(form.league),
        selection: form.selection.trim(),
        market: form.market,
        book: form.book,
        oddsPlaced: odds,
        oddsClosing: null,
        stake,
        result: "pending",
        placedAt: new Date().toISOString().slice(0, 10),
      });
      onClose();
    } catch (e) {
      setError("Could not save the bet. Try again.");
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Log a bet"
    >
      <div
        className="card w-full max-w-md p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-lg font-semibold">Log a bet</h2>
        <p className="mt-1 text-sm text-mist">
          Closing odds get filled in automatically once the grading job runs —
          or edit the bet later to add them by hand.
        </p>

        <div className="mt-4 space-y-3">
          <div>
            <label className="label">Event</label>
            <input
              className="input mt-1"
              placeholder="Real Madrid vs Barcelona"
              value={form.event}
              onChange={(e) => set("event", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">League</label>
              <select
                className="input mt-1"
                value={form.league}
                onChange={(e) => set("league", e.target.value)}
              >
                {LEAGUES.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Market</label>
              <select
                className="input mt-1"
                value={form.market}
                onChange={(e) => set("market", e.target.value)}
              >
                {MARKETS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label">Selection</label>
            <input
              className="input mt-1"
              placeholder="Real Madrid ML"
              value={form.selection}
              onChange={(e) => set("selection", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Book</label>
              <select
                className="input mt-1"
                value={form.book}
                onChange={(e) => set("book", e.target.value)}
              >
                {BOOKS.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Odds (US)</label>
              <input
                className="input mt-1 num"
                placeholder="+145"
                inputMode="numeric"
                value={form.oddsPlaced}
                onChange={(e) => set("oddsPlaced", e.target.value)}
              />
            </div>
            <div>
              <label className="label">Stake ($)</label>
              <input
                className="input mt-1 num"
                placeholder="100"
                inputMode="decimal"
                value={form.stake}
                onChange={(e) => set("stake", e.target.value)}
              />
            </div>
          </div>

          {error && <p className="text-sm text-blood">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button className="btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button className="btn-primary" onClick={submit} disabled={saving}>
              {saving ? "Saving…" : "Save bet"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
