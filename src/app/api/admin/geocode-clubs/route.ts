import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Headroom for the sequential, rate-limited Nominatim calls below
// (default Hobby limit is 10s); Hobby allows configuring up to 60s.
export const maxDuration = 30;

async function geocodeClub(name: string): Promise<{ lat: number; lng: number; country: string | null } | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(name + " football club")}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "AgentIndex/1.0 (football agent directory; contact: admin@agentindex.example)" },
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

  const { data: ungeocoded, error } = await supabase
    .from("clubs")
    .select("id, name")
    .is("latitude", null)
    .limit(BATCH_SIZE);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let geocoded = 0;
  const clubs = ungeocoded ?? [];
  for (let i = 0; i < clubs.length; i++) {
    const club = clubs[i];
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
    .is("latitude", null);

  return NextResponse.json({ geocoded, remaining: remaining ?? 0 });
}
