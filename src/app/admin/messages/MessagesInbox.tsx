"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminMessageRow } from "./page";

const CATEGORY_LABELS: Record<string, string> = {
  general: "General",
  data: "Data correction",
  safeguarding: "Safeguarding",
  partnership: "Partnership",
  other: "Other",
};

async function safeJson(res: Response): Promise<{ data: Record<string, unknown> }> {
  const text = await res.text();
  try {
    return { data: JSON.parse(text) };
  } catch {
    return { data: { error: text.slice(0, 200) || `Request failed (${res.status})` } };
  }
}

export default function MessagesInbox({ messages }: { messages: AdminMessageRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const filtered = useMemo(
    () => (filter === "all" ? messages : messages.filter((m) => m.status === filter)),
    [messages, filter]
  );

  async function setStatus(id: string, status: string) {
    setBusyId(id);
    setError(null);
    const res = await fetch("/api/admin/messages/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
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
    <div className="mt-6">
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      <div className="mb-4 flex gap-1.5">
        {["all", "new", "read", "resolved"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold capitalize ${
              filter === f ? "bg-ink text-white" : "bg-surface text-muted hover:text-ink"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-5 text-sm text-muted">Nothing here.</div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((m) => (
            <div key={m.id} className="rounded-2xl border border-line bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[14.5px] font-extrabold text-ink">{m.name}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        m.category === "safeguarding"
                          ? "bg-red-100 text-red-700"
                          : "bg-accent-tint text-accent-dark"
                      }`}
                    >
                      {CATEGORY_LABELS[m.category] ?? m.category}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[13px] text-muted">
                    {m.email} · {new Date(m.created_at).toLocaleString()}
                  </div>
                  <p className="mt-2.5 max-w-xl whitespace-pre-wrap text-[13.5px] text-ink">{m.message}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {m.status !== "read" && (
                    <button
                      onClick={() => setStatus(m.id, "read")}
                      disabled={busyId === m.id}
                      className="rounded-full border border-line bg-white px-3.5 py-1.5 text-[12.5px] font-bold text-ink disabled:opacity-50"
                    >
                      Mark read
                    </button>
                  )}
                  {m.status !== "resolved" && (
                    <button
                      onClick={() => setStatus(m.id, "resolved")}
                      disabled={busyId === m.id}
                      className="rounded-full bg-accent px-3.5 py-1.5 text-[12.5px] font-bold text-ink disabled:opacity-50"
                    >
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
