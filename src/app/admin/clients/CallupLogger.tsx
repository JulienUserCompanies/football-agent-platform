"use client";

import { useState } from "react";

type YouthClient = {
  id: string;
  name: string;
  agency: string;
  age: number | null;
};

async function safeJson(res: Response): Promise<{ data: Record<string, unknown> }> {
  const text = await res.text();
  try {
    return { data: JSON.parse(text) };
  } catch {
    return { data: { error: text.slice(0, 200) || `Request failed (${res.status})` } };
  }
}

export default function CallupLogger({ clients }: { clients: YouthClient[] }) {
  const [clientId, setClientId] = useState("");
  const [ageGroup, setAgeGroup] = useState("");
  const [country, setCountry] = useState("");
  const [callupDate, setCallupDate] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!clientId || !ageGroup.trim() || !callupDate) {
      setStatus("error");
      setMessage("Player, age group and date are required.");
      return;
    }
    setStatus("saving");
    setMessage("");
    try {
      const res = await fetch("/api/admin/callups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: clientId,
          age_group: ageGroup,
          country,
          callup_date: callupDate,
          note,
        }),
      });
      const { data: json } = await safeJson(res);
      if (!res.ok) {
        setStatus("error");
        setMessage(typeof json.error === "string" ? json.error : "Failed to save.");
        return;
      }
      setStatus("done");
      setMessage("Call-up logged.");
      setAgeGroup("");
      setCountry("");
      setCallupDate("");
      setNote("");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Network error.");
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-10 pb-10">
      <div className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="text-[15px] font-bold">Log a youth national-team call-up</h2>
        <p className="mt-1 text-sm text-muted">
          Call-ups are the strongest free signal for a youth player&rsquo;s trajectory —
          federations publish them publicly. Log one here and it shows up on the
          player&rsquo;s trajectory view on their agency page. Only players aged 21
          or under are listed below.
        </p>

        {clients.length === 0 ? (
          <p className="mt-4 text-sm text-muted">
            No players aged 21 or under in the directory yet — import a roster with
            youth players first.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-bold text-muted">Player</span>
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full rounded-[10px] border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
              >
                <option value="">Select a player…</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.agency} {c.age ? `(${c.age})` : ""}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-bold text-muted">Age group</span>
              <input
                value={ageGroup}
                onChange={(e) => setAgeGroup(e.target.value)}
                placeholder="e.g. U19"
                className="w-full rounded-[10px] border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-bold text-muted">Country / federation</span>
              <input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. England"
                className="w-full rounded-[10px] border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-bold text-muted">Date</span>
              <input
                type="date"
                value={callupDate}
                onChange={(e) => setCallupDate(e.target.value)}
                className="w-full rounded-[10px] border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold text-muted">Note (optional)</span>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Friendly vs France, started"
                className="w-full rounded-[10px] border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </label>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={status === "saving"}
                className="rounded-[10px] bg-accent px-6 py-3 text-[14.5px] font-bold text-[#06241a] disabled:opacity-40"
              >
                {status === "saving" ? "Saving…" : "Log call-up"}
              </button>
            </div>
          </form>
        )}

        {message && (
          <p className={`mt-4 text-sm font-semibold ${status === "error" ? "text-red-600" : "text-accent-dark"}`}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
