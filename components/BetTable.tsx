"use client";

import { ComputedBet, BetResult } from "@/lib/types";
import { fmtAmerican, fmtClv, fmtMoney } from "@/lib/odds";

const gradeStyles: Record<string, string> = {
  A: "bg-mint/15 text-mint",
  B: "bg-sky/15 text-sky",
  C: "bg-gold/15 text-gold",
  D: "bg-blood/10 text-blood/80",
  F: "bg-blood/20 text-blood",
};

const resultStyles: Record<BetResult, string> = {
  win: "text-mint",
  loss: "text-blood",
  push: "text-mist",
  void: "text-mist",
  pending: "text-gold",
};

export default function BetTable({
  bets,
  onSettle,
  onSetClosing,
  onDelete,
}: {
  bets: ComputedBet[];
  onSettle: (id: string, result: BetResult) => void;
  onSetClosing: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  if (bets.length === 0) {
    return (
      <div className="card flex h-40 items-center justify-center text-sm text-mist">
        No bets yet — log your first one to start tracking your edge.
      </div>
    );
  }

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-left">
            {["Event", "Selection", "Book", "Placed", "Close", "CLV", "Grade", "Result", "P&L", ""].map(
              (h) => (
                <th key={h} className="label whitespace-nowrap px-3 py-2.5 font-medium">
                  {h}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {bets.map((b) => (
            <tr
              key={b.id}
              className="border-b border-line/60 last:border-0 hover:bg-raise/40"
            >
              <td className="px-3 py-2.5">
                <div className="font-medium text-snow">{b.event}</div>
                <div className="text-[11px] text-mist">{b.league}</div>
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-snow">
                {b.selection}
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-mist">{b.book}</td>
              <td className="num whitespace-nowrap px-3 py-2.5">
                {fmtAmerican(b.oddsPlaced)}
              </td>
              <td className="num whitespace-nowrap px-3 py-2.5 text-mist">
                {b.oddsClosing !== null ? (
                  fmtAmerican(b.oddsClosing)
                ) : (
                  <button
                    className="text-sky underline-offset-2 hover:underline"
                    onClick={() => onSetClosing(b.id)}
                  >
                    add close
                  </button>
                )}
              </td>
              <td
                className={`num whitespace-nowrap px-3 py-2.5 font-medium ${
                  b.clv === null
                    ? "text-mist"
                    : b.clv >= 0
                    ? "text-mint"
                    : "text-blood"
                }`}
              >
                {fmtClv(b.clv)}
              </td>
              <td className="px-3 py-2.5">
                {b.grade ? (
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-semibold ${gradeStyles[b.grade]}`}
                  >
                    {b.grade}
                  </span>
                ) : (
                  <span className="text-mist">—</span>
                )}
              </td>
              <td className="px-3 py-2.5">
                {b.result === "pending" ? (
                  <div className="flex gap-1">
                    {(["win", "loss", "push"] as BetResult[]).map((r) => (
                      <button
                        key={r}
                        onClick={() => onSettle(b.id, r)}
                        className="rounded border border-line px-1.5 py-0.5 text-[11px] text-mist hover:bg-raise hover:text-snow"
                      >
                        {r === "win" ? "W" : r === "loss" ? "L" : "P"}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span className={`font-medium capitalize ${resultStyles[b.result]}`}>
                    {b.result}
                  </span>
                )}
              </td>
              <td
                className={`num whitespace-nowrap px-3 py-2.5 font-medium ${
                  b.pnl > 0 ? "text-mint" : b.pnl < 0 ? "text-blood" : "text-mist"
                }`}
              >
                {b.result === "pending" ? "—" : fmtMoney(b.pnl)}
              </td>
              <td className="px-3 py-2.5">
                <button
                  aria-label={`Delete bet on ${b.event}`}
                  className="text-mist transition-colors hover:text-blood"
                  onClick={() => onDelete(b.id)}
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
