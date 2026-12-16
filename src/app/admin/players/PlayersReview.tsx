"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminPlayerRow } from "./page";

const STATUS_LABEL: Record<string, string> = {
  pending_review: "Pending review",
  verified_free: "Verified · free",
  pending_payment: "Pending payment",
  paid_active: "Paid · active",
  rejected: "Rejected",
};

const STATUS_COLOR: Record<string, string> = {
  pending_review: "bg-amber-100 text-amber-800",
  verified_free: "bg-accent-tint text-accent-dark",
  pending_payment: "bg-surface text-muted",
  paid_active: "bg-accent-tint text-accent-dark",
  rejected: "bg-red-100 text-red-700",
};

async function safeJson(res: Response): Promise<{ data: Record<string, unknown> }> {
  const text = await res.text();
  try {
    return { data: JSON.parse(text) };
  } catch {
    return { data: { error: text.slice(0, 200) || `Request failed (${res.status})` } };
  }
}

export default function PlayersReview({ players }: { players: AdminPlayerRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pending = useMemo(() => players.filter((p) => p.status === "pending_review"), [players]);
  const rest = useMemo(() => players.filter((p) => p.status !== "pending_review"), [players]);

  async function review(id: string, approve: boolean) {
    setBusyId(id);
    setError(null);
    const note = approve
      ? null
      : window.prompt("Optional note for the player on why this wasn't approved:") || null;
    const res = await fetch("/api/admin/players/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, approve, note }),
    });
    const { data } = await safeJson(res);
    setBusyId(null);
    if (!res.ok) {
      setError(typeof data.error === "string" ? data.error : "Something went wrong.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="mt-6 flex flex-col gap-8">
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div>
        <div className="mb-2.5 text-[11.5px] font-bold uppercase tracking-[0.06em] text-muted">
          Awaiting Transfermarkt review ({pending.length})
        </div>
        {pending.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-5 text-sm text-muted">Nothing waiting.</div>
        ) : (
          <div className="flex flex-col gap-3">
            {pending.map((p) => (
              <div key={p.id} className="rounded-2xl border border-line bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-[14.5px] font-extrabold text-ink">{p.name}</div>
                    <div className="mt-0.5 text-[13px] text-muted">
                      {[p.position, `Age ${p.age}`, p.nationality, p.current_club].filter(Boolean).join(" · ")}
                    </div>
                    {p.transfermarkt_url && (
                      <a
                        href={p.transfermarkt_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-block text-[13px] font-semibold text-accent-dark hover:underline"
                      >
                        {p.transfermarkt_url} →
                      </a>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => review(p.id, true)}
                      disabled={busyId === p.id}
                      className="rounded-full bg-accent px-4 py-2 text-[13px] font-bold text-ink disabled:opacity-50"
                    >
                      Approve · free
                    </button>
                    <button
                      onClick={() => review(p.id, false)}
                      disabled={busyId === p.id}
                      className="rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold text-ink disabled:opacity-50"
                    >
                      Reject → subscribe
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="mb-2.5 text-[11.5px] font-bold uppercase tracking-[0.06em] text-muted">
          All other listings ({rest.length})
        </div>
        {rest.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-5 text-sm text-muted">None yet.</div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <table className="w-full text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-line bg-surface text-[11.5px] font-bold uppercase tracking-[0.04em] text-muted">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Note</th>
                </tr>
              </thead>
              <tbody>
                {rest.map((p) => (
                  <tr key={p.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3 font-semibold text-ink">{p.name}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold ${STATUS_COLOR[p.status] ?? ""}`}>
                        {STATUS_LABEL[p.status] ?? p.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-muted">{p.admin_note ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
