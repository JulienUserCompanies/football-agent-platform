import { createClient } from "@/lib/supabase/server";
import PlayerPortalBoard from "./PlayerPortalBoard";

export type PlayerPortalRow = {
  request_id: string;
  position: string;
  country: string | null;
  league: string | null;
  min_age: number | null;
  max_age: number | null;
  transfer_type: string | null;
  budget_note: string | null;
  notes: string | null;
  created_at: string;
  already_interested: boolean;
};

export default async function PlayerPortalPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_player_portal", { p_token: token });

  if (error || !data || data.length === 0) {
    // get_player_portal raises when the token is invalid, wrong kind, or under 18 —
    // it always returns a (possibly request-less) row for a valid 18+ player, so
    // landing here means the link itself is the problem.
    return (
      <div className="mx-auto max-w-lg px-6 py-16 text-center">
        <h1 className="font-display text-xl font-extrabold">Link not available</h1>
        <p className="mt-3 text-sm text-muted">
          {error?.message?.includes("18")
            ? "This player portal is only available for players aged 18 or over."
            : "This link isn't valid. Check with your agent for a current one."}
        </p>
      </div>
    );
  }

  const first = data[0] as Record<string, unknown>;
  const clientName = first.client_name as string;
  const clientPosition = first.client_position as string | null;
  const openRows = (data as Record<string, unknown>[]).filter((r) => r.request_id != null);

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-1 text-[13px] font-semibold text-muted">TransferFloor · Player view</div>
      <h1 className="font-display text-2xl font-extrabold">Hi {clientName.split(" ")[0]} 👋</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        These are open positions currently posted by agents on TransferFloor
        {clientPosition ? ` that could fit a ${clientPosition.toLowerCase()}` : ""}. You
        can&rsquo;t apply directly — if one looks right, tap &ldquo;Notify my agent&rdquo;
        and your agent will see it next time they sign in, so they can decide whether to
        put you forward.
      </p>
      <PlayerPortalBoard
        token={token}
        rows={openRows as unknown as PlayerPortalRow[]}
      />
    </div>
  );
}
