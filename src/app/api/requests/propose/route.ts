import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: { request_id?: string; client_id?: string; note?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.request_id || !body.client_id) {
    return NextResponse.json({ error: "request_id and client_id are required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { data, error } = await supabase.rpc("propose_player", {
    p_request_id: body.request_id,
    p_client_id: body.client_id,
    p_note: body.note ?? null,
  });

  if (error) {
    const notAuthorized = error.message?.toLowerCase().includes("not authorized");
    return NextResponse.json(
      { error: notAuthorized ? "Only agent accounts can propose a player" : error.message },
      { status: notAuthorized ? 403 : 400 }
    );
  }

  return NextResponse.json({ id: data });
}
