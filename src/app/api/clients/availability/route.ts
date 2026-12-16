import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const VALID = ["available_now", "loan_only", "free_in", "wants_move"];

export async function POST(request: Request) {
  let body: { client_id?: string; availability?: string | null };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.client_id) {
    return NextResponse.json({ error: "client_id is required" }, { status: 400 });
  }
  if (body.availability != null && !VALID.includes(body.availability)) {
    return NextResponse.json({ error: "Invalid availability value" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { error } = await supabase.rpc("set_client_availability", {
    p_client_id: body.client_id,
    p_availability: body.availability ?? null,
  });

  if (error) {
    const notAuthorized = error.message?.toLowerCase().includes("not authorized");
    const notOwner = error.message?.toLowerCase().includes("own agency roster");
    return NextResponse.json(
      {
        error: notAuthorized
          ? "Only agent accounts can set availability"
          : notOwner
            ? "You can only update players on your own roster"
            : error.message,
      },
      { status: notAuthorized || notOwner ? 403 : 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
