import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: {
    position?: string;
    country?: string;
    league?: string;
    min_age?: number | null;
    max_age?: number | null;
    transfer_type?: string;
    budget_note?: string;
    notes?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.position || !body.position.trim()) {
    return NextResponse.json({ error: "Position is required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { data, error } = await supabase.rpc("post_open_request", {
    p_position: body.position,
    p_country: body.country ?? null,
    p_league: body.league ?? null,
    p_min_age: body.min_age ?? null,
    p_max_age: body.max_age ?? null,
    p_transfer_type: body.transfer_type ?? null,
    p_budget_note: body.budget_note ?? null,
    p_notes: body.notes ?? null,
  });

  if (error) {
    const notAuthorized = error.message?.toLowerCase().includes("not authorized");
    return NextResponse.json(
      { error: notAuthorized ? "Only agent accounts can post an open position" : error.message },
      { status: notAuthorized ? 403 : 500 }
    );
  }

  return NextResponse.json({ id: data });
}
