"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

async function safeJson(res: Response): Promise<{ data: Record<string, unknown> }> {
  const text = await res.text();
  try {
    return { data: JSON.parse(text) };
  } catch {
    return { data: { error: text.slice(0, 200) || `Request failed (${res.status})` } };
  }
}

export default function ClaimButton({
  agentId,
  alreadyPending,
}: {
  agentId: string;
  alreadyPending: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(alreadyPending);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (pending) {
    return (
      <span className="inline-block rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-muted">
        Claim pending review
      </span>
    );
  }

  async function handleClaim() {
    setLoading(true);
    setError(null);
    const note = window.prompt("Anything that helps us confirm this is you? (optional)") || null;
    const res = await fetch("/api/agents/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agent_id: agentId, note }),
    });
    const { data } = await safeJson(res);
    setLoading(false);
    if (!res.ok) {
      setError(typeof data.error === "string" ? data.error : "Something went wrong.");
      return;
    }
    setPending(true);
    router.refresh();
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        onClick={handleClaim}
        disabled={loading}
        className="inline-block rounded-full border border-accent px-2.5 py-1 text-xs font-semibold text-accent-dark hover:bg-accent-tint disabled:opacity-50"
      >
        {loading ? "…" : "Claim this profile"}
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </span>
  );
}
