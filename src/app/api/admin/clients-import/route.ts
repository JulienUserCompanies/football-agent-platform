import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Headroom for larger pastes (default Hobby limit is 10s); Hobby allows
// configuring up to 60s.
export const maxDuration = 30;

// Geocoding is deliberately NOT done inline here — it used to be, but on
// Vercel's Hobby plan a serverless function is killed at 10s, and import +
// several sequential Nominatim lookups (which must stay under ~1 req/sec)
// blew past that, returning an HTML timeout page that broke the client's
// `res.json()` parse. Geocoding now happens only via the separate
// /api/admin/geocode-clubs endpoint, in small batches the admin triggers.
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

  const clubNames = [...new Set(rows.map((r) => (r as { club_name?: string }).club_name).filter(Boolean))] as string[];
  const { count: pendingGeocode } = clubNames.length
    ? await supabase
        .from("clubs")
        .select("id", { count: "exact", head: true })
        .in("name", clubNames)
        .is("latitude", null)
    : { count: 0 };

  return NextResponse.json({
    inserted: result?.inserted_count ?? 0,
    clubCount: result?.club_count ?? 0,
    pendingGeocode: pendingGeocode ?? 0,
    agentCreated: result?.agent_created ?? false,
  });
}
