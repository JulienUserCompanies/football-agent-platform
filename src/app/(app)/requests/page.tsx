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
};

export type MyProposal = { request_id: string; client_id: string };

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
  if (isAgent && orgName) {
    const { data: clients } = await supabase
      .from("agency_clients")
      .select("id, name, position, age")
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
        clients aged 18 or over can be proposed.
      </p>

      <RequestsBoard
        requests={(requestRows ?? []) as OpenRequestRow[]}
        isSignedIn={!!user}
        isAgent={isAgent}
        eligibleClients={eligibleClients}
        myProposals={myProposals}
      />
    </div>
  );
}
