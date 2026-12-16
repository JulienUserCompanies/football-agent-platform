import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: {
    name?: string;
    position?: string;
    age?: number;
    nationality?: string;
    current_club?: string;
    transfermarkt_url?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.name || !body.name.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  if (!body.age || body.age < 18) {
    return NextResponse.json({ error: "You must be 18 or older to list yourself" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { data, error } = await supabase.rpc("create_player_profile", {
    p_name: body.name,
    p_position: body.position ?? null,
    p_age: body.age,
    p_nationality: body.nationality ?? null,
    p_current_club: body.current_club ?? null,
    p_transfermarkt_url: body.transfermarkt_url ?? null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ id: data });
}
