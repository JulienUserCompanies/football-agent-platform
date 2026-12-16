"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { AdminClaimRow } from "./page";

async function safeJson(res: Response): Promise<{ data: Record<string, unknown> }> {
  const text = await res.text();
  try {
    return { data: JSON.parse(text) };
  } catch {
    return { data: { error: text.slice(0, 200) || `Request failed (${res.status})` } };
  }
}

export default function ClaimsReview({ claims }: { claims: AdminClaimRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pending = useMemo(() => claims.filter((c) => c.status === "pending"), [claims]);
  const rest = useMemo(() => claims.filter((c) => c.status !== "pending"), [claims]);

  async function review(id: string, approve: boolean) {
    setBusyId(id);
    setError(null);
    const note = window.prompt(
      approve ? "Optional note:" : "Reason for rejecting (optional):"
    ) || null;
    const res = await fetch("/api/admin/agent-claims/review", {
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
          Pending ({pending.length})
        </div>
        {pending.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-5 text-sm text-muted">Nothing waiting.</div>
        ) : (
          <div className="flex flex-col gap-3">
            {pending.map((c) => (
              <div key={c.id} className="rounded-2xl border border-line bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/agents/${c.agent?.slug ?? ""}`}
                      className="text-[14.5px] font-extrabold text-ink hover:text-accent-dark"
                    >
                      {c.agent?.name ?? "Unknown agent"}
                    </Link>
                    <div className="mt-0.5 text-[13px] text-muted">
                      {c.agent?.agency ?? "—"} · claimed by account &ldquo;
                      {c.profile?.org_name ?? "unnamed"}&rdquo;
                    </div>
                    {c.note && <div className="mt-1.5 text-[13px] text-muted">&ldquo;{c.note}&rdquo;</div>}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => review(c.id, true)}
                      disabled={busyId === c.id}
                      className="rounded-full bg-accent px-4 py-2 text-[13px] font-bold text-ink disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => review(c.id, false)}
                      disabled={busyId === c.id}
                      className="rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold text-ink disabled:opacity-50"
                    >
                      Reject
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
          Reviewed ({rest.length})
        </div>
        {rest.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-5 text-sm text-muted">None yet.</div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <table className="w-full text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-line bg-surface text-[11.5px] font-bold uppercase tracking-[0.04em] text-muted">
                  <th className="px-5 py-3">Agent</th>
                  <th className="px-5 py-3">Claimed by</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {rest.map((c) => (
                  <tr key={c.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3 font-semibold text-ink">{c.agent?.name ?? "—"}</td>
                    <td className="px-5 py-3 text-muted">{c.profile?.org_name ?? "—"}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
                          c.status === "approved" ? "bg-accent-tint text-accent-dark" : "bg-red-100 text-red-700"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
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
