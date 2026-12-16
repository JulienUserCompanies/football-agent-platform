"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { OpenRequestRow, EligibleClient, MyProposal, IncomingInterest } from "./page";
import { AVAILABILITY_LABEL } from "@/components/AvailabilityBadge";

async function safeJson(res: Response): Promise<{ data: Record<string, unknown> }> {
  const text = await res.text();
  try {
    return { data: JSON.parse(text) };
  } catch {
    return { data: { error: text.slice(0, 200) || `Request failed (${res.status})` } };
  }
}

const TRANSFER_LABEL: Record<string, string> = {
  free: "Free transfer",
  loan: "Loan",
  permanent: "Permanent",
  free_or_loan: "Free transfer or loan",
};

export default function RequestsBoard({
  requests,
  isSignedIn,
  isAgent,
  eligibleClients,
  myProposals,
  incomingInterest,
}: {
  requests: OpenRequestRow[];
  isSignedIn: boolean;
  isAgent: boolean;
  eligibleClients: EligibleClient[];
  myProposals: MyProposal[];
  incomingInterest: IncomingInterest[];
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("");
  const [showPostForm, setShowPostForm] = useState(false);

  const countries = useMemo(
    () => [...new Set(requests.map((r) => r.country).filter(Boolean) as string[])].sort(),
    [requests]
  );

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return requests.filter((r) => {
      if (country && r.country !== country) return false;
      if (!term) return true;
      return [r.position, r.country ?? "", r.league ?? "", r.notes ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [requests, q, country]);

  const proposedKeySet = useMemo(
    () => new Set(myProposals.map((p) => `${p.request_id}:${p.client_id}`)),
    [myProposals]
  );
  const proposedRequestIds = useMemo(
    () => new Set(myProposals.map((p) => p.request_id)),
    [myProposals]
  );
  const interestByRequestId = useMemo(() => {
    const m = new Map<string, IncomingInterest[]>();
    for (const i of incomingInterest) {
      const arr = m.get(i.request_id) ?? [];
      arr.push(i);
      m.set(i.request_id, arr);
    }
    return m;
  }, [incomingInterest]);

  return (
    <div>
      {/* ===== Sign-in / role prompts ===== */}
      {!isSignedIn && (
        <div className="mt-6 rounded-2xl border border-line bg-white p-5 text-sm">
          <Link href="/login" className="font-bold text-accent-dark">
            Sign in or create an agent account
          </Link>{" "}
          to post an open position or propose one of your clients.
        </div>
      )}
      {isSignedIn && !isAgent && (
        <div className="mt-6 rounded-2xl border border-line bg-white p-5 text-sm text-muted">
          Posting and proposing are available to agent accounts only. Your
          account isn&rsquo;t set up as an agent.
        </div>
      )}

      {/* ===== Post a position ===== */}
      {isAgent && (
        <div className="mt-6 rounded-2xl border border-line bg-white p-5">
          <button
            onClick={() => setShowPostForm((s) => !s)}
            className="text-sm font-bold text-accent-dark"
          >
            {showPostForm ? "Cancel" : "+ Post an open position"}
          </button>
          {showPostForm && <PostForm onPosted={() => router.refresh()} onClose={() => setShowPostForm(false)} />}
        </div>
      )}

      {/* ===== Clients who want in ===== */}
      {isAgent && incomingInterest.length > 0 && (
        <div className="mt-6 rounded-2xl border border-line bg-accent-tint p-5">
          <p className="text-[13px] font-bold text-accent-dark">
            {incomingInterest.length} of your client{incomingInterest.length === 1 ? "" : "s"} flagged interest
          </p>
          <p className="mt-1 text-[12.5px] text-muted">
            They saw this on their player link and asked you to put them forward —
            doesn&rsquo;t propose them automatically.
          </p>
          <ul className="mt-2.5 space-y-1 text-[13px]">
            {incomingInterest.map((i, idx) => {
              const req = requests.find((r) => r.id === i.request_id);
              return (
                <li key={idx}>
                  <span className="font-semibold">{i.client_name}</span>
                  {i.position ? ` (${i.position})` : ""} wants in on{" "}
                  <span className="font-semibold">{req?.position ?? "a position"}</span>
                  {req?.country ? ` · ${req.country}` : ""}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* ===== Filters ===== */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search position, country, league…"
          className="min-w-[220px] flex-1 rounded-[10px] border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-accent"
        />
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="rounded-[10px] border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-accent"
        >
          <option value="">All countries</option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <span className="text-[13px] text-muted">
          {filtered.length} of {requests.length} open
        </span>
      </div>

      {/* ===== List ===== */}
      <div className="mt-4 flex flex-col gap-3">
        {filtered.map((r) => (
          <RequestCard
            key={r.id}
            request={r}
            isAgent={isAgent}
            eligibleClients={eligibleClients}
            alreadyProposed={proposedRequestIds.has(r.id)}
            proposedKeySet={proposedKeySet}
            interested={interestByRequestId.get(r.id) ?? []}
            onProposed={() => router.refresh()}
          />
        ))}
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-line bg-white p-8 text-center text-sm text-muted">
            No open positions match that filter.
          </div>
        )}
      </div>
    </div>
  );
}

function RequestCard({
  request,
  isAgent,
  eligibleClients,
  alreadyProposed,
  proposedKeySet,
  interested,
  onProposed,
}: {
  request: OpenRequestRow;
  isAgent: boolean;
  eligibleClients: EligibleClient[];
  alreadyProposed: boolean;
  proposedKeySet: Set<string>;
  interested: IncomingInterest[];
  onProposed: () => void;
}) {
  const [open, setOpen] = useState(false);

  const criteria: string[] = [];
  if (request.min_age || request.max_age) {
    criteria.push(
      request.min_age && request.max_age
        ? `Age ${request.min_age}–${request.max_age}`
        : request.min_age
          ? `Age ${request.min_age}+`
          : `Age up to ${request.max_age}`
    );
  }
  if (request.transfer_type) criteria.push(TRANSFER_LABEL[request.transfer_type] ?? request.transfer_type);
  if (request.budget_note) criteria.push(request.budget_note);

  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-bold">{request.position}</p>
          <p className="mt-0.5 text-[13px] text-muted">
            {[request.country, request.league].filter(Boolean).join(" · ") || "Country/league not specified"}
          </p>
          {criteria.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {criteria.map((c, i) => (
                <span key={i} className="rounded-full bg-accent-tint px-2.5 py-1 text-[11.5px] font-semibold text-accent-dark">
                  {c}
                </span>
              ))}
            </div>
          )}
          {request.notes && <p className="mt-2 text-[13px] text-muted">{request.notes}</p>}
        </div>
        <div className="text-right">
          <p className="text-[12px] text-muted">Posted by</p>
          <p className="text-[13px] font-semibold">{request.posted_by_label}</p>
          <p className="mt-1 text-[11.5px] text-muted">{new Date(request.created_at).toLocaleDateString()}</p>
        </div>
      </div>

      {isAgent && (
        <div className="mt-4 border-t border-line pt-3">
          {interested.length > 0 && (
            <p className="mb-2 text-[12.5px] font-semibold text-accent-dark">
              ★ {interested.map((i) => i.client_name).join(", ")} {interested.length === 1 ? "wants" : "want"} in
            </p>
          )}
          {eligibleClients.length === 0 ? (
            <p className="text-[12.5px] text-muted">
              No 18+ players on your roster yet to propose.
            </p>
          ) : (
            <>
              <button onClick={() => setOpen((o) => !o)} className="text-[13px] font-bold text-accent-dark">
                {open ? "Close" : alreadyProposed ? "Propose another client →" : "Propose a client →"}
              </button>
              {open && (
                <ProposeForm
                  requestId={request.id}
                  eligibleClients={eligibleClients}
                  proposedKeySet={proposedKeySet}
                  onDone={() => {
                    setOpen(false);
                    onProposed();
                  }}
                />
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function ProposeForm({
  requestId,
  eligibleClients,
  proposedKeySet,
  onDone,
}: {
  requestId: string;
  eligibleClients: EligibleClient[];
  proposedKeySet: Set<string>;
  onDone: () => void;
}) {
  const [clientId, setClientId] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!clientId) {
      setStatus("error");
      setMessage("Pick a client first.");
      return;
    }
    setStatus("saving");
    setMessage("");
    try {
      const res = await fetch("/api/requests/propose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request_id: requestId, client_id: clientId, note }),
      });
      const { data: json } = await safeJson(res);
      if (!res.ok) {
        setStatus("error");
        setMessage(typeof json.error === "string" ? json.error : "Failed to propose.");
        return;
      }
      onDone();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Network error.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2.5">
      <select
        value={clientId}
        onChange={(e) => setClientId(e.target.value)}
        className="rounded-[10px] border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
      >
        <option value="">Select a client…</option>
        {eligibleClients.map((c) => {
          const already = proposedKeySet.has(`${requestId}:${c.id}`);
          return (
            <option key={c.id} value={c.id} disabled={already}>
              {c.name} {c.position ? `— ${c.position}` : ""} {c.age ? `(${c.age})` : ""}
              {c.availability ? ` · ${AVAILABILITY_LABEL[c.availability] ?? c.availability}` : ""}
              {already ? " — already proposed" : ""}
            </option>
          );
        })}
      </select>
      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Note (optional)"
        className="rounded-[10px] border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
      />
      <div>
        <button
          type="submit"
          disabled={status === "saving"}
          className="rounded-[10px] bg-accent px-5 py-2.5 text-[13.5px] font-bold text-ink disabled:opacity-40"
        >
          {status === "saving" ? "Sending…" : "Send proposal"}
        </button>
      </div>
      {message && <p className={`text-[12.5px] font-semibold ${status === "error" ? "text-red-600" : "text-accent-dark"}`}>{message}</p>}
    </form>
  );
}

function PostForm({ onPosted, onClose }: { onPosted: () => void; onClose: () => void }) {
  const [position, setPosition] = useState("");
  const [country, setCountry] = useState("");
  const [league, setLeague] = useState("");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [transferType, setTransferType] = useState("");
  const [budgetNote, setBudgetNote] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!position.trim()) {
      setStatus("error");
      setMessage("Position is required.");
      return;
    }
    setStatus("saving");
    setMessage("");
    try {
      const res = await fetch("/api/requests/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          position,
          country,
          league,
          min_age: minAge ? Number(minAge) : null,
          max_age: maxAge ? Number(maxAge) : null,
          transfer_type: transferType,
          budget_note: budgetNote,
          notes,
        }),
      });
      const { data: json } = await safeJson(res);
      if (!res.ok) {
        setStatus("error");
        setMessage(typeof json.error === "string" ? json.error : "Failed to post.");
        return;
      }
      onPosted();
      onClose();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Network error.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Field label="Position" value={position} onChange={setPosition} placeholder="e.g. Left Back" required />
      <Field label="Country" value={country} onChange={setCountry} placeholder="e.g. England" />
      <Field label="League" value={league} onChange={setLeague} placeholder="e.g. League Two" />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Min age" value={minAge} onChange={setMinAge} type="number" />
        <Field label="Max age" value={maxAge} onChange={setMaxAge} type="number" />
      </div>
      <label className="block">
        <span className="mb-1 block text-xs font-bold text-muted">Transfer type</span>
        <select
          value={transferType}
          onChange={(e) => setTransferType(e.target.value)}
          className="w-full rounded-[10px] border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
        >
          <option value="">Not specified</option>
          <option value="free">Free transfer</option>
          <option value="loan">Loan</option>
          <option value="permanent">Permanent</option>
          <option value="free_or_loan">Free transfer or loan</option>
        </select>
      </label>
      <Field label="Budget note (optional)" value={budgetNote} onChange={setBudgetNote} placeholder="e.g. Salary up to €3,000/month" />
      <label className="block sm:col-span-2">
        <span className="mb-1 block text-xs font-bold text-muted">Notes (optional)</span>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything else that helps other agents judge fit"
          className="w-full rounded-[10px] border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </label>
      <p className="text-[12px] text-muted sm:col-span-2">
        The club&rsquo;s identity is never asked for and never stored — only the
        position and criteria above.
      </p>
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === "saving"}
          className="rounded-[10px] bg-accent px-6 py-3 text-[14.5px] font-bold text-ink disabled:opacity-40"
        >
          {status === "saving" ? "Posting…" : "Post position"}
        </button>
      </div>
      {message && <p className={`text-[12.5px] font-semibold sm:col-span-2 ${status === "error" ? "text-red-600" : "text-accent-dark"}`}>{message}</p>}
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold text-muted">{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-[10px] border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
      />
    </label>
  );
}
