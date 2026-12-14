import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Public, token-gated — no sign-in required. The share token itself is the identity
// check: it's generated per client and only reaches that client via their own agent.
export async function POST(request: Request) {
  let body: { token?: string; request_id?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.token || !body.request_id) {
    return NextResponse.json({ error: "token and request_id are required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("mark_interest", {
    p_token: body.token,
    p_request_id: body.request_id,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ id: data });
}
