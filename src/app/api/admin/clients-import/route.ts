import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Free OSM geocoder — no key needed, but asks for a real User-Agent and
// no more than ~1 request/second. We only ever geocode clubs that don't
// already have coordinates, and cache the result forever in `clubs`, so
// steady-state usage after the first imports is near zero.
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

export async function POST(request: Request) {
  let body: { agency?: string; rows?: unknown[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { agency, rows } = body;
  if (!agency || typeof agency !== "string") {
    return NextResponse.json({ error: "Missing agency name" }, { status: 400 });
  }
  if (!Array.isArray(rows) || rows.length === 0) {
    return NextResponse.json({ error: "No rows to import" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { data, error } = await supabase.rpc("import_agency_clients", {
    p_agency: agency,
    p_rows: rows,
  });

  if (error) {
    const notAuthorized = error.message?.toLowerCase().includes("not authorized");
    return NextResponse.json(
      { error: notAuthorized ? "This account doesn't have admin access" : error.message },
      { status: notAuthorized ? 403 : 500 }
    );
  }

  const result = Array.isArray(data) ? data[0] : data;

  // Geocode any clubs from this import that have never been geocoded,
  // capped so this stays well inside a serverless function's time limit.
  let geocoded = 0;
  const clubNames = [...new Set(rows.map((r) => (r as { club_name?: string }).club_name).filter(Boolean))] as string[];
  if (clubNames.length > 0) {
    const { data: ungeocoded } = await supabase
      .from("clubs")
      .select("id, name")
      .in("name", clubNames)
      .is("latitude", null)
      .limit(8);

    for (const club of ungeocoded ?? []) {
      const geo = await geocodeClub(club.name);
      if (geo) {
        await supabase.rpc("set_club_coords", {
          p_club_id: club.id,
          p_lat: geo.lat,
          p_lng: geo.lng,
          p_country: geo.country,
        });
        geocoded++;
      }
      // Nominatim's usage policy asks for max 1 req/sec.
      await new Promise((r) => setTimeout(r, 1100));
    }
  }

  return NextResponse.json({
    inserted: result?.inserted_count ?? 0,
    clubCount: result?.club_count ?? 0,
    geocoded,
  });
}
