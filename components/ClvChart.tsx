"use client";

import { ComputedBet } from "@/lib/types";

/**
 * Cumulative CLV line chart drawn as plain SVG.
 * X axis: bet number (chronological). Y axis: running average CLV %.
 */
export default function ClvChart({ bets }: { bets: ComputedBet[] }) {
  const graded = [...bets]
    .filter((b) => b.clv !== null)
    .sort((a, b) => a.placedAt.localeCompare(b.placedAt));

  if (graded.length < 2) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-mist">
        Log a few graded bets to see your CLV trend.
      </div>
    );
  }

  // running average CLV after each bet
  let sum = 0;
  const points = graded.map((b, i) => {
    sum += b.clv as number;
    return sum / (i + 1);
  });

  const W = 600;
  const H = 160;
  const PAD = 8;
  const min = Math.min(0, ...points);
  const max = Math.max(0, ...points);
  const range = max - min || 1;

  const x = (i: number) =>
    PAD + (i / (points.length - 1)) * (W - PAD * 2);
  const y = (v: number) =>
    H - PAD - ((v - min) / range) * (H - PAD * 2);

  const path = points
    .map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`)
    .join(" ");

  const zeroY = y(0);
  const last = points[points.length - 1];
  const positive = last >= 0;

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={`Running average CLV, currently ${last.toFixed(2)} percent`}
      >
        {/* zero line */}
        <line
          x1={PAD}
          x2={W - PAD}
          y1={zeroY}
          y2={zeroY}
          stroke="#1E2733"
          strokeDasharray="4 4"
        />
        {/* area fill */}
        <path
          d={`${path} L${x(points.length - 1)},${zeroY} L${x(0)},${zeroY} Z`}
          fill={positive ? "rgba(46,230,168,0.10)" : "rgba(255,92,92,0.10)"}
        />
        {/* line */}
        <path
          d={path}
          fill="none"
          stroke={positive ? "#2EE6A8" : "#FF5C5C"}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {/* last point */}
        <circle
          cx={x(points.length - 1)}
          cy={y(last)}
          r="3.5"
          fill={positive ? "#2EE6A8" : "#FF5C5C"}
        />
      </svg>
      <div className="mt-1 flex justify-between text-[11px] text-mist">
        <span>First graded bet</span>
        <span className="num">
          Running avg:{" "}
          <span className={positive ? "text-mint" : "text-blood"}>
            {last >= 0 ? "+" : ""}
            {last.toFixed(2)}%
          </span>
        </span>
      </div>
    </div>
  );
}
