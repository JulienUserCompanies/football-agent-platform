import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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

// Run this repeatedly from the admin UI to work through any clubs left
// ungeocoded after an import's own inline batch (kept small there to
// stay inside the serverless timeout).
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
    .limit(8);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let geocoded = 0;
  for (const club of ungeocoded ?? []) {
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
    await new Promise((r) => setTimeout(r, 1100));
  }

  const { count: remaining } = await supabase
    .from("clubs")
    .select("id", { count: "exact", head: true })
    .is("latitude", null);

  return NextResponse.json({ geocoded, remaining: remaining ?? 0 });
}
