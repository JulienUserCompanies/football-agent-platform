import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Headroom for the sequential, rate-limited Nominatim calls below
// (default Hobby limit is 10s); Hobby allows configuring up to 60s.
export const maxDuration = 30;

// Transfermarkt rosters list youth/reserve squads as their own "club"
// (e.g. "Everton FC U18"), but Nominatim has no record of an U18 squad as
// a place — only the senior club. Strip the suffix for the lookup so we
// still get a usable pin; the original name is kept for display.
const YOUTH_SUFFIX_RE = /\s+(U1[0-9]|U2[0-3]|Youth|Academy|Reserves?|II|B)$/i;
function searchNameFor(clubName: string): string {
  return clubName.replace(YOUTH_SUFFIX_RE, "").trim();
}

// Not a real club — Transfermarkt's placeholder for an unattached player.
// Geocoding it returns a false-positive match; skip it outright.
const UNGEOCODABLE_NAMES = new Set(["Without Club", "Free Agent", "Retired"]);

async function geocodeClub(name: string): Promise<{ lat: number; lng: number; country: string | null } | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(searchNameFor(name) + " football club")}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "TransferFloor/1.0 (football agent directory; contact: admin@transferfloor.com)" },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
  if (!data.length) return null;
  const hit = data[0];
  const parts = hit.display_name.split(",").map((p) => p.trim());
  const country = parts[parts.length - 1] || null;
  return { lat: parseFloat(hit.lat), lng: parseFloat(hit.lon), country };
}

// Run this repeatedly from the admin UI to work through ungeocoded
// clubs. Geocoding never happens inline during import (see
// /api/admin/clients-import) — a serverless function is killed at 10s
// on Vercel's Hobby plan, and import + several sequential Nominatim
// lookups (capped to ~1 req/sec by its usage policy) blew past that,
// returning an HTML timeout page the client couldn't parse as JSON.
// Batch size here is kept small (4) with headroom to spare.
const BATCH_SIZE = 4;

export async function POST() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  // geocode_attempted_at (not latitude) is the "done" marker, so a club
  // Nominatim genuinely can't find is tried once and then left alone,
  // instead of burning a batch slot on it every single call.
  const { data: ungeocoded, error } = await supabase
    .from("clubs")
    .select("id, name")
    .is("geocode_attempted_at", null)
    .limit(BATCH_SIZE);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let geocoded = 0;
  let skipped = 0;
  const clubs = ungeocoded ?? [];
  for (let i = 0; i < clubs.length; i++) {
    const club = clubs[i];

    if (UNGEOCODABLE_NAMES.has(club.name)) {
      const { error: rpcError } = await supabase.rpc("mark_club_geocode_failed", { p_club_id: club.id });
      if (rpcError) {
        return NextResponse.json({ error: rpcError.message }, { status: 403 });
      }
      skipped++;
      continue;
    }

    const geo = await geocodeClub(club.name);
    if (geo) {
      const { error: rpcError } = await supabase.rpc("set_club_coords", {
        p_club_id: club.id,
        p_lat: geo.lat,
        p_lng: geo.lng,
        p_country: geo.country,
      });
      if (rpcError) {
        return NextResponse.json({ error: rpcError.message }, { status: 403 });
      }
      geocoded++;
    } else {
      const { error: rpcError } = await supabase.rpc("mark_club_geocode_failed", { p_club_id: club.id });
      if (rpcError) {
        return NextResponse.json({ error: rpcError.message }, { status: 403 });
      }
      skipped++;
    }
    // Nominatim's usage policy asks for max 1 req/sec — skip the wait
    // after the last item since nothing follows it.
    if (i < clubs.length - 1) {
      await new Promise((r) => setTimeout(r, 1050));
    }
  }

  const { count: remaining } = await supabase
    .from("clubs")
    .select("id", { count: "exact", head: true })
    .is("geocode_attempted_at", null);

  return NextResponse.json({ geocoded, skipped, remaining: remaining ?? 0 });
}
