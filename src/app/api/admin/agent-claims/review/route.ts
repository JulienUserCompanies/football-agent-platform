import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: { id?: string; approve?: boolean; note?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.id || typeof body.approve !== "boolean") {
    return NextResponse.json({ error: "id and approve are required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { error } = await supabase.rpc("admin_review_agent_claim", {
    p_claim_id: body.id,
    p_approve: body.approve,
    p_admin_note: body.note ?? null,
  });

  if (error) {
    const notAuthorized = error.message?.toLowerCase().includes("not authorized");
    return NextResponse.json({ error: error.message }, { status: notAuthorized ? 403 : 400 });
  }

  return NextResponse.json({ ok: true });
}
