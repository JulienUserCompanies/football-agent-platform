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

export default function SubscribeButton({ id }: { id: string }) {
  const router = useRouter();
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
    setLoading(false);
    if (!res.ok) {
      setError(typeof data.error === "string" ? data.error : "Something went wrong.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="mt-4">
      <button
        onClick={handleSubscribe}
        disabled={loading}
        className="rounded-full bg-accent px-5 py-2.5 text-[13.5px] font-bold text-ink disabled:opacity-50"
      >
        {loading ? "…" : "Subscribe — $4.9/month"}
      </button>
      <p className="mt-2 text-[12px] text-muted">
        Billing isn&rsquo;t wired up yet — this activates your listing
        without taking a real payment, for now.
      </p>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
