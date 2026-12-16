import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AdminNav } from "@/components/AdminNav";

const TRANSFER_LABEL: Record<string, string> = {
  free: "Free transfer",
  loan: "Loan",
  permanent: "Permanent",
  free_or_loan: "Free transfer or loan",
};

type ProposalRow = {
  id: string;
  request_id: string;
  note: string | null;
  created_at: string;
  client: { name: string; position: string | null } | null;
  proposer: { org_name: string | null } | null;
};

type InterestRow = {
  id: string;
  request_id: string;
  created_at: string;
  client: { name: string; position: string | null; agency: string | null } | null;
};

export default async function AdminRequestsPage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-10 py-16 text-center">
        <h1 className="font-display text-xl font-extrabold">Sign in required</h1>
        <p className="mt-2 text-sm text-muted">
          This page is for admins only.{" "}
          <Link href="/login" className="font-bold text-accent-dark">
            Sign in
          </Link>{" "}
          with the admin account to continue.
        </p>
      </div>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin) {
    return (
      <div className="mx-auto max-w-md px-10 py-16 text-center">
        <h1 className="font-display text-xl font-extrabold">Not authorized</h1>
        <p className="mt-2 text-sm text-muted">
          {user.email} doesn&rsquo;t have admin access to this tool.
        </p>
      </div>
    );
  }

  const { data: requests } = await supabase
    .from("open_requests")
    .select(
      "id, posted_by_label, position, country, league, min_age, max_age, transfer_type, budget_note, notes, status, created_at"
    )
    .order("created_at", { ascending: false });

  const { data: proposalRows } = await supabase
    .from("request_proposals")
    .select(
      "id, request_id, note, created_at, client:client_id (name, position), proposer:proposed_by_profile_id (org_name)"
    )
    .order("created_at", { ascending: false });

  const { data: interestRows } = await supabase
    .from("request_interests")
    .select("id, request_id, created_at, client:client_id (name, position, agency)")
    .order("created_at", { ascending: false });

  const proposalsByRequest = new Map<string, ProposalRow[]>();
  for (const p of (proposalRows ?? []) as unknown as ProposalRow[]) {
    const arr = proposalsByRequest.get(p.request_id) ?? [];
    arr.push(p);
    proposalsByRequest.set(p.request_id, arr);
  }

  const interestByRequest = new Map<string, InterestRow[]>();
  for (const i of (interestRows ?? []) as unknown as InterestRow[]) {
    const arr = interestByRequest.get(i.request_id) ?? [];
    arr.push(i);
    interestByRequest.set(i.request_id, arr);
  }

  const totalProposals = proposalRows?.length ?? 0;
  const totalInterest = interestRows?.length ?? 0;

  return (
    <div className="mx-auto max-w-5xl px-10 py-9">
      <AdminNav active="/admin/requests" />
      <div className="mb-1 text-[13px] font-semibold text-muted">
        Home / <span className="text-ink">Admin</span> / <span className="text-ink">Requests board</span>
      </div>
      <h1 className="font-display text-2xl font-extrabold">Requests board — admin view</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Every open position, with every proposal and every piece of
        flagged interest against it — visible only to admins. Agents only
        ever see their own side of a proposal; this is the full picture.
      </p>

      <div className="mt-5 flex gap-6 text-[13px] text-muted">
        <span>
          <strong className="text-ink">{requests?.length ?? 0}</strong> positions
        </span>
        <span>
          <strong className="text-ink">{totalProposals}</strong> proposals
        </span>
        <span>
          <strong className="text-ink">{totalInterest}</strong> interest flags
        </span>
      </div>

      <div className="mt-6 flex flex-col gap-4">
        {(requests ?? []).length === 0 && (
          <div className="rounded-2xl border border-line bg-white p-6 text-center text-sm text-muted">
            No positions have been posted yet.
          </div>
        )}

        {(requests ?? []).map((r) => {
          const proposals = proposalsByRequest.get(r.id) ?? [];
          const interest = interestByRequest.get(r.id) ?? [];
          return (
            <div key={r.id} className="rounded-2xl border border-line bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-[15px] font-extrabold text-ink">{r.position}</div>
                  <div className="mt-1 text-[13px] text-muted">
                    {[r.country, r.league].filter(Boolean).join(" · ") || "No location given"}
                    {" · "}
                    Posted by {r.posted_by_label || "an agent"}
                    {" · "}
                    {new Date(r.created_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-[11.5px] font-bold ${
                    r.status === "open"
                      ? "bg-accent-tint text-accent-dark"
                      : "bg-surface text-muted"
                  }`}
                >
                  {r.status}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-[12.5px] text-muted">
                {r.min_age || r.max_age ? (
                  <span className="rounded-full bg-surface px-2.5 py-1">
                    Age {r.min_age ?? "?"}–{r.max_age ?? "?"}
                  </span>
                ) : null}
                {r.transfer_type && (
                  <span className="rounded-full bg-surface px-2.5 py-1">
                    {TRANSFER_LABEL[r.transfer_type] ?? r.transfer_type}
                  </span>
                )}
                {r.budget_note && (
                  <span className="rounded-full bg-surface px-2.5 py-1">{r.budget_note}</span>
                )}
              </div>
              {r.notes && <p className="mt-2 text-[13px] text-muted">{r.notes}</p>}

              <div className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                <div>
                  <div className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.06em] text-muted">
                    Proposals ({proposals.length})
                  </div>
                  {proposals.length === 0 ? (
                    <div className="text-[13px] text-muted">None yet.</div>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {proposals.map((p) => (
                        <li key={p.id} className="rounded-[10px] bg-surface px-3 py-2 text-[13px]">
                          <span className="font-semibold text-ink">
                            {p.client?.name ?? "A client"}
                          </span>
                          {p.client?.position && (
                            <span className="text-muted"> · {p.client.position}</span>
                          )}
                          <span className="text-muted">
                            {" "}
                            — proposed by {p.proposer?.org_name ?? "an agent"}
                          </span>
                          {p.note && <div className="mt-0.5 text-muted">&ldquo;{p.note}&rdquo;</div>}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <div className="mb-2 text-[11.5px] font-bold uppercase tracking-[0.06em] text-muted">
                    Interest flagged by players ({interest.length})
                  </div>
                  {interest.length === 0 ? (
                    <div className="text-[13px] text-muted">None yet.</div>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {interest.map((i) => (
                        <li key={i.id} className="rounded-[10px] bg-surface px-3 py-2 text-[13px]">
                          <span className="font-semibold text-ink">
                            {i.client?.name ?? "A player"}
                          </span>
                          {i.client?.position && (
                            <span className="text-muted"> · {i.client.position}</span>
                          )}
                          {i.client?.agency && (
                            <span className="text-muted"> · {i.client.agency}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
