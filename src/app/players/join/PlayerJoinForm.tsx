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

export default function PlayerJoinForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [age, setAge] = useState("");
  const [nationality, setNationality] = useState("");
  const [currentClub, setCurrentClub] = useState("");
  const [transfermarktUrl, setTransfermarktUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const ageNum = Number(age);
    if (!name.trim()) {
      setLoading(false);
      return setError("Name is required.");
    }
    if (!ageNum || ageNum < 18) {
      setLoading(false);
      return setError("You must be 18 or older to list yourself.");
    }

    const res = await fetch("/api/players/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        position: position || null,
        age: ageNum,
        nationality: nationality || null,
        current_club: currentClub || null,
        transfermarkt_url: transfermarktUrl || null,
      }),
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
    <form onSubmit={handleSubmit} className="mt-6 rounded-2xl border border-line bg-white p-6">
      <div className="flex flex-col gap-4">
        <Field label="Full name" value={name} onChange={setName} placeholder="Your full name" />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Position" value={position} onChange={setPosition} placeholder="e.g. Centre-back" />
          <Field label="Age" type="number" value={age} onChange={setAge} placeholder="18+" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Nationality" value={nationality} onChange={setNationality} placeholder="e.g. Ireland" />
          <Field label="Current club" value={currentClub} onChange={setCurrentClub} placeholder="e.g. Free agent" />
        </div>
        <Field
          label="Transfermarkt profile (optional)"
          value={transfermarktUrl}
          onChange={setTransfermarktUrl}
          placeholder="https://www.transfermarkt.com/…"
        />
        <p className="-mt-1 text-[12.5px] text-muted">
          Have a Transfermarkt profile? Paste the link and we&rsquo;ll check
          it against your details within 24–48 hours — approved, your
          listing is free. No Transfermarkt profile, or it doesn&rsquo;t
          check out? You can subscribe for $4.9/month instead.
        </p>
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="mt-5.5 w-full rounded-full bg-accent py-3.5 text-[15px] font-bold text-ink disabled:opacity-50"
      >
        {loading ? "…" : "Submit my profile"}
      </button>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-[10px] border border-line bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-accent"
      />
    </label>
  );
}
