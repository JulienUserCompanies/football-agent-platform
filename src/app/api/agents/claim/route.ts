import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: { agent_id?: string; note?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.agent_id) {
    return NextResponse.json({ error: "agent_id is required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { data, error } = await supabase.rpc("request_agent_claim", {
    p_agent_id: body.agent_id,
    p_note: body.note ?? null,
  });

  if (error) {
    const notAuthorized = error.message?.toLowerCase().includes("only agent accounts");
    return NextResponse.json({ error: error.message }, { status: notAuthorized ? 403 : 400 });
  }

  return NextResponse.json({ id: data });
}
