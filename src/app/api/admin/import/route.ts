import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Admin bulk-import endpoint. Auth is the signed-in user's session
// (via the server Supabase client's cookies) — the `import_agents`
// Postgres function checks that user's `profiles.is_admin` flag itself
// (SECURITY DEFINER, via auth.uid()), so there is nothing to check
// here beyond "is someone signed in".
export async function POST(request: Request) {
  let body: { rows?: unknown[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { rows } = body;

  if (!Array.isArray(rows) || rows.length === 0) {
    return NextResponse.json({ error: "No rows to import" }, { status: 400 });
  }
  if (rows.length > 2000) {
    return NextResponse.json(
      { error: "Max 2000 rows per import — split the file and upload in parts" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { data, error } = await supabase.rpc("import_agents", {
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
  return NextResponse.json({
    inserted: result?.inserted_count ?? 0,
    skipped: result?.skipped_count ?? 0,
  });
}
