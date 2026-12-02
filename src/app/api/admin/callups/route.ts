import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: {
    client_id?: string;
    age_group?: string;
    country?: string;
    callup_date?: string;
    note?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { client_id, age_group, country, callup_date, note } = body;
  if (!client_id || !age_group || !callup_date) {
    return NextResponse.json(
      { error: "client_id, age_group and callup_date are required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { data, error } = await supabase.rpc("log_player_callup", {
    p_client_id: client_id,
    p_age_group: age_group,
    p_country: country ?? null,
    p_callup_date: callup_date,
    p_note: note ?? null,
  });

  if (error) {
    const notAuthorized = error.message?.toLowerCase().includes("not authorized");
    return NextResponse.json(
      { error: notAuthorized ? "This account doesn't have admin access" : error.message },
      { status: notAuthorized ? 403 : 500 }
    );
  }

  return NextResponse.json({ id: data });
}
