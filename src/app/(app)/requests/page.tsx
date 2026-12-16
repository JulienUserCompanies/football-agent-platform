import { createClient } from "@/lib/supabase/server";
import RequestsBoard from "./RequestsBoard";

export type OpenRequestRow = {
  id: string;
  posted_by_label: string;
  position: string;
  country: string | null;
  league: string | null;
  min_age: number | null;
  max_age: number | null;
  transfer_type: string | null;
  budget_note: string | null;
  notes: string | null;
  status: string;
  created_at: string;
};

export type EligibleClient = {
  id: string;
  name: string;
  position: string | null;
  age: number | null;
  availability: string | null;
};

export type MyProposal = { request_id: string; client_id: string };

export type IncomingInterest = {
  request_id: string;
  client_id: string;
  client_name: string;
  position: string;
};

export default async function RequestsPage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user ?? null;

  let accountType: string | null = null;
  let orgName: string | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("account_type, org_name")
      .eq("id", user.id)
      .single();
    accountType = profile?.account_type ?? null;
    orgName = profile?.org_name ?? null;
  }
  const isAgent = accountType === "agent";

  const { data: requestRows } = await supabase
    .from("open_requests")
    .select(
      "id, posted_by_label, position, country, league, min_age, max_age, transfer_type, budget_note, notes, status, created_at"
    )
    .eq("status", "open")
    .order("created_at", { ascending: false });

  let eligibleClients: EligibleClient[] = [];
  let myProposals: MyProposal[] = [];
  let incomingInterest: IncomingInterest[] = [];
  if (isAgent && orgName) {
    const { data: clients } = await supabase
      .from("agency_clients")
      .select("id, name, position, age, availability")
      .ilike("agency", orgName.trim())
      .eq("kind", "player")
      .gte("age", 18)
      .order("name");
    eligibleClients = clients ?? [];

    const { data: mine } = await supabase
      .from("request_proposals")
      .select("request_id, client_id")
      .eq("proposed_by_profile_id", user!.id);
    myProposals = mine ?? [];

    // request_interests RLS already scopes this to clients on the signed-in agent's
    // own roster (see request_interests_select_own_roster) — a player on another
    // agency's books never shows up here.
    const { data: interestRows } = await supabase
      .from("request_interests")
      .select("request_id, client_id, agency_clients:client_id (name, position)")
      .order("created_at", { ascending: false });
    incomingInterest = ((interestRows ?? []) as unknown as {
      request_id: string;
      client_id: string;
      agency_clients: { name: string; position: string | null } | null;
    }[]).map((r) => ({
      request_id: r.request_id,
      client_id: r.client_id,
      client_name: r.agency_clients?.name ?? "A client",
      position: r.agency_clients?.position ?? "",
    }));
  }

  return (
    <div className="mx-auto max-w-5xl px-10 py-9">
      <div className="mb-1 text-[13px] font-semibold text-muted">
        Home / <span className="text-ink">Open requests</span>
      </div>
      <h1 className="font-display text-2xl font-extrabold">Open requests</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Positions posted by agents on the platform. A club&rsquo;s identity is
        never stored or shown — only the position, country/league and the
        criteria. Posting and proposing are agent-to-agent only, and only
        clients aged 18 or over can be proposed. Your 18+ clients can also
        see open positions and flag interest on their own personal link
        (find it on your agency page) — proposing them is always your call.
      </p>
      <p className="mt-2 max-w-2xl text-[13px] font-semibold text-accent-dark">
        No other agent can propose a player on your roster — the platform
        checks every proposal against the agency on record before it goes through.
      </p>

      <RequestsBoard
        requests={(requestRows ?? []) as OpenRequestRow[]}
        isSignedIn={!!user}
        isAgent={isAgent}
        eligibleClients={eligibleClients}
        myProposals={myProposals}
        incomingInterest={incomingInterest}
      />
    </div>
  );
}
