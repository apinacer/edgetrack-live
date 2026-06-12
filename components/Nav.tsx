"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isDemoMode } from "@/lib/data";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/bets", label: "Bet log" },
  { href: "/kelly", label: "Kelly" },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link href="/dashboard" className="flex items-baseline gap-0.5">
          <span className="font-display text-lg font-semibold tracking-tight">
            edge
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-mint">
            track
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          {links.map((l) => {
            const active = pathname?.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-raise text-snow"
                    : "text-mist hover:bg-raise/60 hover:text-snow"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto">
          {isDemoMode && (
            <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-1 text-[11px] font-medium text-gold">
              Demo mode — data stays in your browser
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
