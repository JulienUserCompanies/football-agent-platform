import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ClubsMapLoader from "@/components/ClubsMapLoader";
import type { ClubMarker } from "@/components/ClubsMap";
import CopyPortalLinkButton from "./CopyPortalLinkButton";
import AvailabilityPicker, { AvailabilityPill } from "@/components/AvailabilityBadge";
import { getContractStatus, CONTRACT_TONE_CLASSES } from "@/lib/contractStatus";

type ClientRow = {
  id: string;
  kind: "player" | "coach";
  name: string;
  position: string | null;
  nationalities: string[];
  age: number | null;
  contract_until: string | null;
  market_value_eur: number | null;
  photo_url: string | null;
  profile_url: string | null;
  availability: string | null;
  clubs: { id: string; name: string; badge_url: string | null; latitude: number | null; longitude: number | null } | null;
};

function formatValue(v: number | null) {
  if (!v) return "—";
  if (v >= 1_000_000) return `€${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `€${(v / 1_000).toFixed(0)}k`;
  return `€${v}`;
}

type SnapshotRow = { client_id: string; snapshot_date: string; market_value_eur: number | null };
type CallupRow = { client_id: string; age_group: string; country: string | null; callup_date: string; note: string | null };

export default async function AgencyPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const agency = decodeURIComponent(name);

  const supabase = await createClient();

  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user ?? null;
  let isOwnerAgent = false;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("account_type, org_name")
      .eq("id", user.id)
      .single();
    isOwnerAgent =
      profile?.account_type === "agent" &&
      !!profile.org_name &&
      profile.org_name.trim().toLowerCase() === agency.trim().toLowerCase();
  }

  // Aggregate counts bypass RLS (SECURITY DEFINER) so the teaser numbers stay
  // public even though row-level roster data below is gated to institutional
  // subscribers and the agency's own agent. A zero total here means the agency
  // genuinely has no clients — that's a real 404, not an access question.
  const { data: summaryRows } = await supabase.rpc("agency_roster_summary", { p_agency: agency });
  const summary = summaryRows?.[0] as
    | { player_count: number; coach_count: number; club_count: number; combined_value_eur: number }
    | undefined;
  const totalClients = (summary?.player_count ?? 0) + (summary?.coach_count ?? 0);
  if (totalClients === 0) notFound();

  const { data: rows } = await supabase
    .from("agency_clients")
    .select(
      "id, kind, name, position, nationalities, age, contract_until, market_value_eur, photo_url, profile_url, availability, clubs:club_id (id, name, badge_url, latitude, longitude)"
    )
    .eq("agency", agency)
    .order("market_value_eur", { ascending: false, nullsFirst: false });

  const clients = (rows ?? []) as unknown as ClientRow[];
  // RLS returns zero rows for a visitor without institutional access, even
  // though the agency genuinely has clients (totalClients > 0 above) — that's
  // a locked view, not a 404.
  const hasAccess = clients.length > 0;

  // Portal links are only ever fetched for the owning agent's own roster, via a
  // security-definer RPC scoped to auth.uid() — share_token isn't a selectable
  // column for anyone (see restrict_share_token_column_access migration).
  let portalLinkByClientId = new Map<string, string>();
  if (isOwnerAgent) {
    const { data: links } = await supabase.rpc("get_my_client_links");
    portalLinkByClientId = new Map(
      ((links ?? []) as { client_id: string; share_token: string }[]).map((l) => [
        l.client_id,
        l.share_token,
      ])
    );
  }

  const players = clients.filter((c) => c.kind === "player");
  const coaches = clients.filter((c) => c.kind === "coach");
  const youthPlayers = players.filter((c) => c.age != null && c.age <= 21);
  const youthIds = youthPlayers.map((c) => c.id);

  const [{ data: snapshotRows }, { data: callupRows }] = youthIds.length
    ? await Promise.all([
        supabase
          .from("player_snapshots")
          .select("client_id, snapshot_date, market_value_eur")
          .in("client_id", youthIds)
          .order("snapshot_date", { ascending: true }),
        supabase
          .from("player_callups")
          .select("client_id, age_group, country, callup_date, note")
          .in("client_id", youthIds)
          .order("callup_date", { ascending: false }),
      ])
    : [{ data: [] }, { data: [] }];

  const snapshotsByClient = new Map<string, SnapshotRow[]>();
  for (const s of (snapshotRows ?? []) as SnapshotRow[]) {
    const arr = snapshotsByClient.get(s.client_id) ?? [];
    arr.push(s);
    snapshotsByClient.set(s.client_id, arr);
  }
  const callupsByClient = new Map<string, CallupRow[]>();
  for (const c of (callupRows ?? []) as CallupRow[]) {
    const arr = callupsByClient.get(c.client_id) ?? [];
    arr.push(c);
    callupsByClient.set(c.client_id, arr);
  }

  const clubMap = new Map<string, ClubMarker & { clientCount: number }>();
  const countries = new Set<string>();

  for (const c of clients) {
    if (!c.clubs) continue;
    countries.add(c.clubs.name);
    if (c.clubs.latitude != null && c.clubs.longitude != null) {
      const existing = clubMap.get(c.clubs.id);
      if (existing) {
        existing.clientCount++;
      } else {
        clubMap.set(c.clubs.id, {
          id: c.clubs.id,
          name: c.clubs.name,
          badge_url: c.clubs.badge_url,
          latitude: c.clubs.latitude,
          longitude: c.clubs.longitude,
          clientCount: 1,
        });
      }
    }
  }

  const markers = [...clubMap.values()];

  return (
    <div className="mx-auto max-w-5xl px-10 py-12">
      <Link href="/agents" className="text-sm font-semibold text-accent-dark">
        ← Back to agents
      </Link>
      <h1 className="mt-3 font-display text-3xl font-extrabold">{agency}</h1>
      <p className="mt-1 text-sm text-muted">Represented players & coaching staff</p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatTile label="Players" value={String(summary?.player_count ?? 0)} />
        <StatTile label="Coaches" value={String(summary?.coach_count ?? 0)} />
        <StatTile label="Clubs" value={String(summary?.club_count ?? 0)} />
        <StatTile label="Combined value" value={formatValue(summary?.combined_value_eur ?? 0)} />
      </div>

      {!hasAccess && <LockedRosterPanel />}

      {hasAccess && (
        <>
          <h2 className="mt-10 text-[15px] font-bold">Club map</h2>
          <div className="mt-3">
            <ClubsMapLoader markers={markers} />
          </div>

          {youthPlayers.length > 0 && (
            <>
              <div className="mt-10 flex items-center gap-2">
                <h2 className="text-[15px] font-bold">Youth watch</h2>
                <span className="rounded-full bg-accent-tint px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-accent-dark">
                  Institutional+
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">
                Market-value trend and youth national-team call-ups for players aged 21 or under.
              </p>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {youthPlayers.map((p) => (
                  <YouthCard
                    key={p.id}
                    player={p}
                    snapshots={snapshotsByClient.get(p.id) ?? []}
                    callups={callupsByClient.get(p.id) ?? []}
                  />
                ))}
              </div>
            </>
          )}

          {(() => {
            const urgent = players
              .map((p) => ({ player: p, status: getContractStatus(p.contract_until) }))
              .filter((x) => x.status.tone === "expired" || x.status.tone === "soon")
              .sort((a, b) => (a.status.tone === b.status.tone ? 0 : a.status.tone === "expired" ? -1 : 1));
            if (urgent.length === 0) return null;
            return (
              <>
                <h2 className="mt-10 text-[15px] font-bold">Contract watch</h2>
                <p className="mt-1 text-sm text-muted">
                  Players whose contract (as last imported) expires this year or next.
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  {urgent.map(({ player, status }) => (
                    <div
                      key={player.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-2.5"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold">{player.name}</span>
                        <span className="text-muted"> · {player.position ?? "—"} · {player.clubs?.name ?? "No club"}</span>
                      </div>
                      <ContractBadge contractUntil={player.contract_until} />
                    </div>
                  ))}
                </div>
              </>
            );
          })()}

          <h2 className="mt-10 text-[15px] font-bold">Players</h2>
          {isOwnerAgent && portalLinkByClientId.size > 0 && (
            <p className="mt-1 text-[12.5px] text-muted">
              Players aged 18+ on your roster have a personal link below — share it with
              them directly so they can see open positions and flag interest to you.
            </p>
          )}
          <RosterTable
            rows={players}
            showValue
            showAvailability
            editableAvailability={isOwnerAgent}
            portalLinkByClientId={isOwnerAgent ? portalLinkByClientId : undefined}
          />

          {coaches.length > 0 && (
            <>
              <h2 className="mt-10 text-[15px] font-bold">Coaching staff</h2>
              <RosterTable rows={coaches} showValue={false} />
            </>
          )}
        </>
      )}
    </div>
  );
}

function LockedRosterPanel() {
  return (
    <div className="mt-10 flex flex-col items-center rounded-3xl bg-surface p-12 text-center">
      <div className="mb-5 flex h-13 w-13 items-center justify-center rounded-2xl border border-line bg-white">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8">
          <rect x="5" y="10" width="14" height="10" rx="2.5" />
          <path d="M8 10V7a4 4 0 018 0v3" />
        </svg>
      </div>
      <h2 className="mb-2 font-display text-[21px] font-extrabold tracking-[-0.012em]">
        The full roster is for institutional accounts.
      </h2>
      <p className="mb-7 max-w-md text-[14.5px] leading-[1.55] text-muted">
        TransferFloor doesn&rsquo;t list player profiles for public browsing. A
        free institutional account — for clubs and academies — unlocks every
        player&rsquo;s position, age, club, contract and value here — agents
        always see their own roster.
      </p>
      <div className="flex gap-2.5">
        <Link href="/login" className="rounded-full bg-accent px-6 py-3 text-[14.5px] font-bold text-ink">
          Create a free institutional account
        </Link>
        <Link href="/login" className="rounded-full border border-line bg-white px-6 py-3 text-[14.5px] font-bold text-ink">
          Sign in
        </Link>
      </div>
    </div>
  );
}

function ContractBadge({ contractUntil }: { contractUntil: string | null }) {
  const status = getContractStatus(contractUntil);
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${CONTRACT_TONE_CLASSES[status.tone]}`}>
      {status.label}
    </span>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <p className="text-[11px] uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-xl font-extrabold">{value}</p>
    </div>
  );
}

function RosterTable({
  rows,
  showValue,
  showAvailability,
  editableAvailability,
  portalLinkByClientId,
}: {
  rows: ClientRow[];
  showValue: boolean;
  showAvailability?: boolean;
  editableAvailability?: boolean;
  portalLinkByClientId?: Map<string, string>;
}) {
  return (
    <div className="mt-3 overflow-x-auto rounded-2xl border border-line">
      <table className="w-full text-left text-[13px]">
        <thead className="bg-surface text-[11px] uppercase text-muted">
          <tr>
            <th className="px-4 py-2">Name</th>
            <th className="px-4 py-2">Position</th>
            <th className="px-4 py-2">Nationality</th>
            <th className="px-4 py-2">Age</th>
            <th className="px-4 py-2">Club</th>
            <th className="px-4 py-2">Contract</th>
            {showValue && <th className="px-4 py-2">Value</th>}
            {showAvailability && <th className="px-4 py-2">Availability</th>}
            {portalLinkByClientId && <th className="px-4 py-2">Player link</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-line">
              <td className="px-4 py-2 font-semibold">
                {r.profile_url ? (
                  <a href={r.profile_url} target="_blank" rel="noopener noreferrer" className="hover:text-accent-dark">
                    {r.name}
                  </a>
                ) : (
                  r.name
                )}
              </td>
              <td className="px-4 py-2 text-muted">{r.position ?? "—"}</td>
              <td className="px-4 py-2 text-muted">{r.nationalities.join(", ") || "—"}</td>
              <td className="px-4 py-2 text-muted">{r.age ?? "—"}</td>
              <td className="px-4 py-2 text-muted">
                <span className="inline-flex items-center gap-2">
                  {r.clubs?.badge_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.clubs.badge_url} alt="" className="h-4 w-4 object-contain" />
                  )}
                  {r.clubs?.name ?? "—"}
                </span>
              </td>
              <td className="px-4 py-2">
                <ContractBadge contractUntil={r.contract_until} />
              </td>
              {showValue && <td className="px-4 py-2 font-semibold">{formatValue(r.market_value_eur)}</td>}
              {showAvailability && (
                <td className="px-4 py-2">
                  {editableAvailability ? (
                    <AvailabilityPicker clientId={r.id} initialValue={r.availability} />
                  ) : (
                    <AvailabilityPill value={r.availability} />
                  )}
                </td>
              )}
              {portalLinkByClientId && (
                <td className="px-4 py-2">
                  {portalLinkByClientId.has(r.id) ? (
                    <CopyPortalLinkButton token={portalLinkByClientId.get(r.id)!} />
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function YouthCard({
  player,
  snapshots,
  callups,
}: {
  player: ClientRow;
  snapshots: SnapshotRow[];
  callups: CallupRow[];
}) {
  const latest = snapshots[snapshots.length - 1];
  const earliest = snapshots[0];
  const delta =
    latest && earliest && latest.market_value_eur != null && earliest.market_value_eur != null
      ? latest.market_value_eur - earliest.market_value_eur
      : null;

  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{player.name}</p>
          <p className="text-[12.5px] text-muted">
            {player.position ?? "—"} · Age {player.age ?? "—"} · {player.clubs?.name ?? "No club"}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[15px] font-extrabold">{formatValue(player.market_value_eur)}</p>
          {delta != null && delta !== 0 && (
            <p className={`text-[11.5px] font-bold ${delta > 0 ? "text-accent-dark" : "text-red-600"}`}>
              {delta > 0 ? "▲" : "▼"} {formatValue(Math.abs(delta))} since tracking began
            </p>
          )}
        </div>
      </div>

      <div className="mt-3">
        {snapshots.length > 1 ? (
          <Sparkline points={snapshots.map((s) => s.market_value_eur ?? 0)} />
        ) : (
          <p className="text-[12px] text-muted">
            Tracking started {earliest ? new Date(earliest.snapshot_date).toLocaleDateString() : "today"} —
            the trend line fills in as more rosters are imported over time.
          </p>
        )}
      </div>

      <div className="mt-4">
        <p className="text-[11px] font-bold uppercase tracking-wide text-muted">National-team call-ups</p>
        {callups.length === 0 ? (
          <p className="mt-1 text-[12.5px] text-muted">None logged yet.</p>
        ) : (
          <ul className="mt-1.5 space-y-1">
            {callups.map((c, i) => (
              <li key={i} className="text-[12.5px]">
                <span className="font-semibold">{c.age_group}</span>
                {c.country ? ` · ${c.country}` : ""} ·{" "}
                <span className="text-muted">{new Date(c.callup_date).toLocaleDateString()}</span>
                {c.note ? <span className="text-muted"> — {c.note}</span> : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Sparkline({ points }: { points: number[] }) {
  const width = 240;
  const height = 48;
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = max - min || 1;
  const step = width / (points.length - 1);
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${i * step} ${height - ((p - min) / range) * height}`)
    .join(" ");

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <path d={path} fill="none" stroke="var(--color-accent-dark, #0A131A)" strokeWidth={2} />
      {points.map((p, i) => (
        <circle
          key={i}
          cx={i * step}
          cy={height - ((p - min) / range) * height}
          r={2.5}
          fill="var(--color-accent-dark, #0A131A)"
        />
      ))}
    </svg>
  );
}
