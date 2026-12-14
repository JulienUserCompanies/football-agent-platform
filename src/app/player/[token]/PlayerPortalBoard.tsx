"use client";

import { useState } from "react";
import type { PlayerPortalRow } from "./page";

async function safeJson(res: Response): Promise<{ data: Record<string, unknown> }> {
  const text = await res.text();
  try {
    return { data: JSON.parse(text) };
  } catch {
    return { data: { error: text.slice(0, 200) || `Request failed (${res.status})` } };
  }
}

const TRANSFER_LABEL: Record<string, string> = {
  free: "Free transfer",
  loan: "Loan",
  permanent: "Permanent",
  free_or_loan: "Free transfer or loan",
};

export default function PlayerPortalBoard({
  token,
  rows,
}: {
  token: string;
  rows: PlayerPortalRow[];
}) {
  const [interested, setInterested] = useState<Set<string>>(
    new Set(rows.filter((r) => r.already_interested).map((r) => r.request_id))
  );

  return (
    <div className="mt-6 flex flex-col gap-3">
      {rows.map((r) => (
        <RequestRow
          key={r.request_id}
          row={r}
          token={token}
          isInterested={interested.has(r.request_id)}
          onNotified={() =>
            setInterested((s) => new Set(s).add(r.request_id))
          }
        />
      ))}
      {rows.length === 0 && (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center text-sm text-muted">
          No open positions right now — check back soon.
        </div>
      )}
      <p className="mt-4 text-[12px] text-muted">
        AgentIndex never shows a club&rsquo;s identity, and this page never asks you for
        personal details. Only your agent can see that you flagged interest.
      </p>
    </div>
  );
}

function RequestRow({
  row,
  token,
  isInterested,
  onNotified,
}: {
  row: PlayerPortalRow;
  token: string;
  isInterested: boolean;
  onNotified: () => void;
}) {
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const [message, setMessage] = useState("");

  const criteria: string[] = [];
  if (row.min_age || row.max_age) {
    criteria.push(
      row.min_age && row.max_age
        ? `Age ${row.min_age}–${row.max_age}`
        : row.min_age
          ? `Age ${row.min_age}+`
          : `Age up to ${row.max_age}`
    );
  }
  if (row.transfer_type) criteria.push(TRANSFER_LABEL[row.transfer_type] ?? row.transfer_type);
  if (row.budget_note) criteria.push(row.budget_note);

  async function handleNotify() {
    setStatus("saving");
    setMessage("");
    try {
      const res = await fetch("/api/requests/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, request_id: row.request_id }),
      });
      const { data: json } = await safeJson(res);
      if (!res.ok) {
        setStatus("error");
        setMessage(typeof json.error === "string" ? json.error : "Couldn't send that.");
        return;
      }
      setStatus("idle");
      onNotified();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Network error.");
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <p className="font-bold">{row.position}</p>
      <p className="mt-0.5 text-[13px] text-muted">
        {[row.country, row.league].filter(Boolean).join(" · ") || "Country/league not specified"}
      </p>
      {criteria.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {criteria.map((c, i) => (
            <span key={i} className="rounded-full bg-accent-tint px-2.5 py-1 text-[11.5px] font-semibold text-accent-dark">
              {c}
            </span>
          ))}
        </div>
      )}
      {row.notes && <p className="mt-2 text-[13px] text-muted">{row.notes}</p>}

      <div className="mt-4 border-t border-line pt-3">
        {isInterested ? (
          <p className="text-[13px] font-semibold text-accent-dark">
            ✓ Your agent has been notified
          </p>
        ) : (
          <button
            onClick={handleNotify}
            disabled={status === "saving"}
            className="rounded-[10px] bg-accent px-5 py-2.5 text-[13.5px] font-bold text-[#06241a] disabled:opacity-40"
          >
            {status === "saving" ? "Sending…" : "Notify my agent"}
          </button>
        )}
        {message && (
          <p className={`mt-2 text-[12.5px] font-semibold ${status === "error" ? "text-red-600" : "text-accent-dark"}`}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
