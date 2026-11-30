import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ClubsMapLoader from "@/components/ClubsMapLoader";
import type { ClubMarker } from "@/components/ClubsMap";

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
  clubs: { id: string; name: string; badge_url: string | null; latitude: number | null; longitude: number | null } | null;
};

function formatValue(v: number | null) {
  if (!v) return "—";
  if (v >= 1_000_000) return `€${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `€${(v / 1_000).toFixed(0)}k`;
  return `€${v}`;
}

export default async function AgencyPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const agency = decodeURIComponent(name);

  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("agency_clients")
    .select(
      "id, kind, name, position, nationalities, age, contract_until, market_value_eur, photo_url, profile_url, clubs:club_id (id, name, badge_url, latitude, longitude)"
    )
    .eq("agency", agency)
    .order("market_value_eur", { ascending: false, nullsFirst: false });

  const clients = (rows ?? []) as unknown as ClientRow[];
  if (clients.length === 0) notFound();

  const players = clients.filter((c) => c.kind === "player");
  const coaches = clients.filter((c) => c.kind === "coach");

  const totalValue = players.reduce((s, c) => s + (c.market_value_eur ?? 0), 0);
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
  const clubCount = new Set(clients.map((c) => c.clubs?.id).filter(Boolean)).size;

  return (
    <div className="mx-auto max-w-5xl px-10 py-12">
      <Link href="/agents" className="text-sm font-semibold text-accent-dark">
        ← Back to agents
      </Link>
      <h1 className="mt-3 font-display text-3xl font-extrabold">{agency}</h1>
      <p className="mt-1 text-sm text-muted">Represented players & coaching staff</p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatTile label="Players" value={String(players.length)} />
        <StatTile label="Coaches" value={String(coaches.length)} />
        <StatTile label="Clubs" value={String(clubCount)} />
        <StatTile label="Combined value" value={formatValue(totalValue)} />
      </div>

      <h2 className="mt-10 text-[15px] font-bold">Club map</h2>
      <div className="mt-3">
        <ClubsMapLoader markers={markers} />
      </div>

      <h2 className="mt-10 text-[15px] font-bold">Players</h2>
      <RosterTable rows={players} showValue />

      {coaches.length > 0 && (
        <>
          <h2 className="mt-10 text-[15px] font-bold">Coaching staff</h2>
          <RosterTable rows={coaches} showValue={false} />
        </>
      )}
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-[11px] uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-xl font-extrabold">{value}</p>
    </div>
  );
}

function RosterTable({ rows, showValue }: { rows: ClientRow[]; showValue: boolean }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-2xl border border-line">
      <table className="w-full text-left text-[13px]">
        <thead className="bg-[#F0F3F1] text-[11px] uppercase text-muted">
          <tr>
            <th className="px-4 py-2">Name</th>
            <th className="px-4 py-2">Position</th>
            <th className="px-4 py-2">Nationality</th>
            <th className="px-4 py-2">Age</th>
            <th className="px-4 py-2">Club</th>
            <th className="px-4 py-2">Contract</th>
            {showValue && <th className="px-4 py-2">Value</th>}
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
              <td className="px-4 py-2 text-muted">{r.contract_until ?? "—"}</td>
              {showValue && <td className="px-4 py-2 font-semibold">{formatValue(r.market_value_eur)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
