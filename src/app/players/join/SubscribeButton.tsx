"use client";

import { useState } from "react";

async function safeJson(res: Response): Promise<{ data: Record<string, unknown> }> {
  const text = await res.text();
  try {
    return { data: JSON.parse(text) };
  } catch {
    return { data: { error: text.slice(0, 200) || `Request failed (${res.status})` } };
  }
}

export default function SubscribeButton({ id }: { id: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubscribe() {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/players/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const { data } = await safeJson(res);
    if (!res.ok) {
      setLoading(false);
      setError(typeof data.error === "string" ? data.error : "Something went wrong.");
      return;
    }
    if (typeof data.url === "string") {
      window.location.href = data.url;
      return;
    }
    setLoading(false);
    setError("Something went wrong starting checkout.");
  }

  return (
    <div className="mt-4">
      <button
        onClick={handleSubscribe}
        disabled={loading}
        className="rounded-full bg-accent px-5 py-2.5 text-[13.5px] font-bold text-ink disabled:opacity-50"
      >
        {loading ? "Redirecting to Stripe…" : "Pay with Stripe — $4.90/month"}
      </button>
      <p className="mt-2 text-[12px] text-muted">
        You&rsquo;ll be taken to Stripe to complete a secure subscription.
        Your listing goes live automatically as soon as payment succeeds.
      </p>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
