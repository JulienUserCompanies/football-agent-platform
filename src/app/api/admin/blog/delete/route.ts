import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: { id?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { error } = await supabase.rpc("admin_delete_blog_post", { p_id: body.id });

  if (error) {
    const notAuthorized = error.message?.toLowerCase().includes("not authorized");
    return NextResponse.json(
      { error: notAuthorized ? "Admin access required" : error.message },
      { status: notAuthorized ? 403 : 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
