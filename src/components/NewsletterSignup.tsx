"use client";

import { useState, type FormEvent } from "react";

export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setState("loading");
    setError(null);
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Something went wrong.");
        setState("error");
        return;
      }
      setState("done");
    } catch {
      setError("Something went wrong.");
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p className="text-[13px] font-semibold text-accent-dark">
        You&rsquo;re on the list — thanks.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@club.com"
          className="w-full min-w-0 rounded-full border border-line bg-white px-3.5 py-2 text-[13px] outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className="shrink-0 rounded-full bg-ink px-4 py-2 text-[12.5px] font-bold text-white disabled:opacity-50"
        >
          {state === "loading" ? "…" : "Subscribe"}
        </button>
      </div>
      {error && <p className="text-[12px] text-red-600">{error}</p>}
    </form>
  );
}
