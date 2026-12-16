"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export const AVAILABILITY_LABEL: Record<string, string> = {
  available_now: "Available now",
  loan_only: "Loan only",
  free_in: "Free soon",
  wants_move: "Wants a move",
};

const AVAILABILITY_DOT: Record<string, string> = {
  available_now: "bg-accent",
  loan_only: "bg-[#7FB2FF]",
  free_in: "bg-[#FFC24B]",
  wants_move: "bg-[#B9BBC1]",
};

export function AvailabilityPill({ value }: { value: string | null }) {
  if (!value) return <span className="text-[12px] text-muted">—</span>;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-tint px-2.5 py-1 text-[11px] font-semibold text-accent-dark">
      <span className={`h-1.5 w-1.5 rounded-full ${AVAILABILITY_DOT[value] ?? "bg-muted"}`} />
      {AVAILABILITY_LABEL[value] ?? value}
    </span>
  );
}

export default function AvailabilityPicker({
  clientId,
  initialValue,
}: {
  clientId: string;
  initialValue: string | null;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialValue ?? "");
  const [saving, setSaving] = useState(false);

  async function update(next: string) {
    setValue(next);
    setSaving(true);
    try {
      await fetch("/api/clients/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client_id: clientId, availability: next || null }),
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <select
      value={value}
      disabled={saving}
      onChange={(e) => update(e.target.value)}
      className="rounded-[8px] border border-line bg-white px-2 py-1 text-[11.5px] font-semibold text-accent-dark outline-none focus:border-accent disabled:opacity-50"
    >
      <option value="">Not stated</option>
      {Object.entries(AVAILABILITY_LABEL).map(([k, label]) => (
        <option key={k} value={k}>
          {label}
        </option>
      ))}
    </select>
  );
}
