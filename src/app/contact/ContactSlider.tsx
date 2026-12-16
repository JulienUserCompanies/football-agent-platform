"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";

const CATEGORIES: { value: string; label: string; blurb: string }[] = [
  { value: "general", label: "General enquiry", blurb: "Product, partnerships, or anything else" },
  { value: "data", label: "Data correction", blurb: "An agent listing or licence status looks wrong" },
  { value: "safeguarding", label: "Safeguarding concern", blurb: "Something involving a minor" },
  { value: "partnership", label: "Partnership", blurb: "Federation, club, or media partnership" },
  { value: "other", label: "Something else", blurb: "" },
];

type Step = 0 | 1 | 2 | 3 | 4;

export default function ContactSlider() {
  const [step, setStep] = useState<Step>(0);
  const [category, setCategory] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function next() {
    setError(null);
    setStep((s) => (Math.min(s + 1, 4) as Step));
  }
  function back() {
    setError(null);
    setStep((s) => (Math.max(s - 1, 0) as Step));
  }

  function onEnter(e: KeyboardEvent, canAdvance: boolean) {
    if (e.key === "Enter" && !e.shiftKey && canAdvance) {
      e.preventDefault();
      next();
    }
  }

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/contact/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, name, email, message }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Something went wrong.");
        setSending(false);
        return;
      }
      setDone(true);
    } catch {
      setError("Something went wrong.");
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-line bg-white px-7 py-10 text-center">
        <div className="mb-2 text-[15px] font-extrabold text-ink">Message sent</div>
        <p className="text-[13.5px] text-muted">
          Thanks, {name.split(" ")[0] || "there"} — we&rsquo;ll get back to you at {email}.
        </p>
        <Link href="/" className="mt-5 inline-block text-[13px] font-bold text-accent-dark">
          Back to home
        </Link>
      </div>
    );
  }

  const selectedCategory = CATEGORIES.find((c) => c.value === category);

  return (
    <div className="rounded-2xl border border-line bg-white px-7 py-8">
      {/* progress */}
      <div className="mb-7 flex gap-1.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full ${i <= step ? "bg-accent" : "bg-surface"}`}
          />
        ))}
      </div>

      {step === 0 && (
        <div>
          <div className="mb-4 text-[16px] font-extrabold text-ink">What&rsquo;s this about?</div>
          <div className="flex flex-col gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => {
                  setCategory(c.value);
                  next();
                }}
                className="rounded-xl border border-line px-4 py-3 text-left hover:border-accent hover:bg-accent-tint/40"
              >
                <div className="text-[13.5px] font-bold text-ink">{c.label}</div>
                {c.blurb && <div className="text-[12.5px] text-muted">{c.blurb}</div>}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 1 && (
        <div>
          <div className="mb-4 text-[16px] font-extrabold text-ink">What&rsquo;s your name?</div>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => onEnter(e, name.trim().length > 0)}
            placeholder="Jane Smith"
            className="w-full rounded-xl border border-line px-4 py-3 text-[14px] outline-none focus:border-accent"
          />
          <StepNav onBack={back} onNext={next} nextDisabled={name.trim().length === 0} />
        </div>
      )}

      {step === 2 && (
        <div>
          <div className="mb-4 text-[16px] font-extrabold text-ink">And your email?</div>
          <input
            autoFocus
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => onEnter(e, /\S+@\S+\.\S+/.test(email))}
            placeholder="jane@club.com"
            className="w-full rounded-xl border border-line px-4 py-3 text-[14px] outline-none focus:border-accent"
          />
          <StepNav onBack={back} onNext={next} nextDisabled={!/\S+@\S+\.\S+/.test(email)} />
        </div>
      )}

      {step === 3 && (
        <div>
          <div className="mb-4 text-[16px] font-extrabold text-ink">What&rsquo;s the message?</div>
          <textarea
            autoFocus
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => onEnter(e, message.trim().length > 0)}
            rows={5}
            placeholder={
              selectedCategory?.value === "data"
                ? "Which record, and what looks wrong or out of date?"
                : "Tell us what's going on…"
            }
            className="w-full resize-none rounded-xl border border-line px-4 py-3 text-[14px] outline-none focus:border-accent"
          />
          <StepNav onBack={back} onNext={next} nextDisabled={message.trim().length === 0} nextLabel="Review" />
        </div>
      )}

      {step === 4 && (
        <form onSubmit={handleSend}>
          <div className="mb-4 text-[16px] font-extrabold text-ink">Review and send</div>
          <div className="flex flex-col gap-2.5 rounded-xl bg-surface px-4 py-3.5 text-[13.5px]">
            <Row label="Topic" value={selectedCategory?.label ?? category} />
            <Row label="Name" value={name} />
            <Row label="Email" value={email} />
            <Row label="Message" value={message} multiline />
          </div>
          {error && <p className="mt-3 text-[13px] text-red-600">{error}</p>}
          <div className="mt-5 flex items-center justify-between">
            <button type="button" onClick={back} className="text-[13px] font-semibold text-muted hover:text-ink">
              ← Back
            </button>
            <button
              type="submit"
              disabled={sending}
              className="rounded-full bg-accent px-5 py-2.5 text-[13.5px] font-bold text-ink disabled:opacity-50"
            >
              {sending ? "Sending…" : "Send message"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function StepNav({
  onBack,
  onNext,
  nextDisabled,
  nextLabel = "Continue",
}: {
  onBack: () => void;
  onNext: () => void;
  nextDisabled: boolean;
  nextLabel?: string;
}) {
  return (
    <div className="mt-5 flex items-center justify-between">
      <button type="button" onClick={onBack} className="text-[13px] font-semibold text-muted hover:text-ink">
        ← Back
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        className="rounded-full bg-accent px-5 py-2.5 text-[13.5px] font-bold text-ink disabled:opacity-40"
      >
        {nextLabel} →
      </button>
    </div>
  );
}

function Row({ label, value, multiline }: { label: string; value: string; multiline?: boolean }) {
  return (
    <div>
      <div className="text-[11px] font-bold uppercase tracking-wide text-muted">{label}</div>
      <div className={`text-ink ${multiline ? "whitespace-pre-wrap" : ""}`}>{value}</div>
    </div>
  );
}
