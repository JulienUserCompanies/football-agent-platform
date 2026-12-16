import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import WorldMapLoader from "@/components/WorldMapLoader";
import type { CountryMarker, AgencyClubMarker } from "@/components/WorldMap";
import { countryCentroid } from "@/lib/countryCentroids";

type ClubRollupRow = {
  club_id: string;
  name: string;
  badge_url: string | null;
  latitude: number | null;
  longitude: number | null;
  client_count: number;
  agencies: string[];
};

export default async function MapPage() {
  const supabase = await createClient();

  // public_club_rollup is a SECURITY DEFINER aggregate (club + agency list +
  // count, no player-level data) so the map's club pins stay public even
  // though agency_clients row-level reads are now gated to institutional
  // subscribers and each agency's own agent.
  const [{ data: countryCounts }, { data: clubRows }] = await Promise.all([
    supabase.rpc("get_country_agent_counts"),
    supabase.rpc("public_club_rollup"),
  ]);

  const countries: CountryMarker[] = [];
  const unmapped: { country: string; count: number }[] = [];
  for (const row of (countryCounts ?? []) as { country: string; agent_count: number }[]) {
    const centroid = countryCentroid(row.country);
    if (centroid) {
      countries.push({ country: row.country, count: row.agent_count, lat: centroid[0], lng: centroid[1] });
    } else {
      unmapped.push({ country: row.country, count: row.agent_count });
    }
  }

  const clubs: AgencyClubMarker[] = ((clubRows ?? []) as ClubRollupRow[])
    .filter((row) => row.latitude != null && row.longitude != null)
    .map((row) => ({
      id: row.club_id,
      name: row.name,
      badge_url: row.badge_url,
      latitude: row.latitude as number,
      longitude: row.longitude as number,
      agencies: row.agencies,
      clientCount: row.client_count,
    }));

  const totalAgents = countries.reduce((s, c) => s + c.count, 0) + unmapped.reduce((s, c) => s + c.count, 0);

  return (
    <div className="mx-auto max-w-5xl px-10 py-9">
      <div className="mb-1 text-[13px] font-semibold text-muted">
        Home / <span className="text-ink">World map</span>
      </div>
      <h1 className="font-display text-2xl font-extrabold">Where the register reaches</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        {totalAgents.toLocaleString()} agents across {countries.length + unmapped.length} countries, plus{" "}
        {clubs.length} represented clubs with a known location. Click a country to see its agents, or a club pin to
        see who represents players there.
      </p>

      <div className="mt-6">
        <WorldMapLoader countries={countries} clubs={clubs} />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[...countries]
          .sort((a, b) => b.count - a.count)
          .map((c) => (
            <Link
              key={c.country}
              href={`/agents?country=${encodeURIComponent(c.country)}`}
              className="rounded-2xl border border-line bg-white p-4 hover:border-accent"
            >
              <div className="text-[13.5px] font-bold">{c.country}</div>
              <div className="mt-1 text-xs text-muted">{c.count.toLocaleString()} agents</div>
            </Link>
          ))}
      </div>

      {unmapped.length > 0 && (
        <p className="mt-4 text-xs text-muted">
          Not yet plotted on the map (no centroid on file): {unmapped.map((c) => `${c.country} (${c.count})`).join(", ")}.
        </p>
      )}
    </div>
  );
}
