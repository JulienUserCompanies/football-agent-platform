"use client";

import { useMemo, useState } from "react";
import type { PlayerRow } from "./page";

export default function PlayersTable({ players }: { players: PlayerRow[] }) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return players;
    return players.filter((p) =>
      [p.name, p.position ?? "", p.nationality ?? "", p.current_club ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [players, q]);

  return (
    <div>
      <div className="mt-6 flex items-center gap-3">
        <div className="relative max-w-sm flex-1">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, position, nationality, club…"
            className="w-full rounded-[10px] border border-line bg-white py-2.5 pl-10 pr-3 text-[13.5px] outline-none focus:border-accent"
          />
        </div>
        <span className="text-[12.5px] text-muted">
          {filtered.length} of {players.length} players
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white">
        <table className="w-full text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-line bg-surface text-[11.5px] font-bold uppercase tracking-[0.04em] text-muted">
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Position</th>
              <th className="px-5 py-3">Age</th>
              <th className="px-5 py-3">Nationality</th>
              <th className="px-5 py-3">Current club</th>
              <th className="px-5 py-3">Transfermarkt</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-b border-line last:border-0">
                <td className="px-5 py-3 font-semibold text-ink">{p.name}</td>
                <td className="px-5 py-3 text-muted">{p.position ?? "—"}</td>
                <td className="px-5 py-3 text-muted">{p.age}</td>
                <td className="px-5 py-3 text-muted">{p.nationality ?? "—"}</td>
                <td className="px-5 py-3 text-muted">{p.current_club ?? "—"}</td>
                <td className="px-5 py-3">
                  {p.transfermarkt_url ? (
                    <a
                      href={p.transfermarkt_url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-accent-dark hover:underline"
                    >
                      Profile →
                    </a>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="px-6 py-10 text-center text-sm text-muted">
            {q ? <>No players match &ldquo;{q}&rdquo;.</> : "No players have listed themselves yet."}
          </div>
        )}
      </div>
    </div>
  );
}
