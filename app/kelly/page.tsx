"use client";

import { useState } from "react";
import { americanToDecimal, kellyFraction, impliedProb } from "@/lib/odds";

export default function KellyPage() {
  const [odds, setOdds] = useState("145");
  const [winProb, setWinProb] = useState("44");
  const [bankroll, setBankroll] = useState("5000");
  const [fraction, setFraction] = useState("0.5"); // half-Kelly default

  const oddsNum = parseFloat(odds);
  const probNum = parseFloat(winProb) / 100;
  const bankNum = parseFloat(bankroll);
  const fracNum = parseFloat(fraction);

  const valid =
    !isNaN(oddsNum) &&
    (oddsNum <= -100 || oddsNum >= 100) &&
    !isNaN(probNum) &&
    probNum > 0 &&
    probNum < 1 &&
    !isNaN(bankNum) &&
    bankNum > 0;

  let dec = 0,
    breakeven = 0,
    edge = 0,
    fullKelly = 0,
    stake = 0;

  if (valid) {
    dec = americanToDecimal(oddsNum);
    breakeven = impliedProb(dec);
    edge = probNum - breakeven;
    fullKelly = kellyFraction(probNum, dec);
    stake = Math.max(0, fullKelly * fracNum * bankNum);
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        Kelly stake calculator
      </h1>
      <p className="mt-1 text-sm text-mist">
        Kelly sizes your bet to your edge. Most sharps bet half-Kelly or less —
        full Kelly assumes your probability estimate is perfect, and it never is.
      </p>

      <div className="card mt-5 space-y-4 p-5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Odds (American)</label>
            <input
              className="input num mt-1"
              value={odds}
              inputMode="numeric"
              onChange={(e) => setOdds(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Your win probability (%)</label>
            <input
              className="input num mt-1"
              value={winProb}
              inputMode="decimal"
              onChange={(e) => setWinProb(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Bankroll ($)</label>
            <input
              className="input num mt-1"
              value={bankroll}
              inputMode="decimal"
              onChange={(e) => setBankroll(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Kelly multiplier</label>
            <select
              className="input mt-1"
              value={fraction}
              onChange={(e) => setFraction(e.target.value)}
            >
              <option value="1">Full Kelly (aggressive)</option>
              <option value="0.5">Half Kelly (standard)</option>
              <option value="0.25">Quarter Kelly (conservative)</option>
            </select>
          </div>
        </div>

        {valid ? (
          edge <= 0 ? (
            <div className="rounded-lg border border-blood/30 bg-blood/10 p-4 text-sm">
              <span className="font-medium text-blood">No bet.</span>{" "}
              <span className="text-mist">
                The book&apos;s break-even probability is{" "}
                {(breakeven * 100).toFixed(1)}% and your estimate is{" "}
                {(probNum * 100).toFixed(1)}% — you have no edge at this price.
              </span>
            </div>
          ) : (
            <div className="rounded-lg border border-mint/30 bg-mint/10 p-4">
              <div className="label">Recommended stake</div>
              <div className="num mt-1 font-display text-3xl font-semibold text-mint">
                ${stake.toFixed(0)}
              </div>
              <div className="num mt-2 grid grid-cols-3 gap-2 text-xs text-mist">
                <span>Edge: +{(edge * 100).toFixed(1)}%</span>
                <span>Full Kelly: {(fullKelly * 100).toFixed(1)}% of roll</span>
                <span>
                  Sized at: {(fullKelly * fracNum * 100).toFixed(1)}% of roll
                </span>
              </div>
            </div>
          )
        ) : (
          <p className="text-sm text-mist">
            Enter valid odds (±100 or beyond), a probability between 0 and 100,
            and a positive bankroll.
          </p>
        )}
      </div>

      <p className="mt-4 text-xs text-mist">
        Reminder: Kelly is only as good as your probability estimate. If your
        long-run CLV is negative, your estimates are worse than the closing
        market and no staking plan can save them.
      </p>
    </div>
  );
}
