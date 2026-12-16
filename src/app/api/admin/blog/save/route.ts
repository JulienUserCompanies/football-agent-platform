import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: {
    id?: string | null;
    slug?: string;
    title?: string;
    excerpt?: string;
    body_markdown?: string;
    status?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.slug || !body.title || !body.body_markdown || !body.status) {
    return NextResponse.json({ error: "slug, title, body and status are required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { data, error } = await supabase.rpc("admin_upsert_blog_post", {
    p_id: body.id ?? null,
    p_slug: body.slug,
    p_title: body.title,
    p_excerpt: body.excerpt || null,
    p_body_markdown: body.body_markdown,
    p_status: body.status,
  });

  if (error) {
    const notAuthorized = error.message?.toLowerCase().includes("not authorized");
    const duplicateSlug = error.message?.toLowerCase().includes("duplicate key");
    return NextResponse.json(
      {
        error: notAuthorized
          ? "Admin access required"
          : duplicateSlug
          ? "That slug is already in use — pick another."
          : error.message,
      },
      { status: notAuthorized ? 403 : 400 }
    );
  }

  return NextResponse.json({ id: data });
}
