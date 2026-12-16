import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AdminNav } from "@/components/AdminNav";
import BlogList from "./BlogList";

export type AdminBlogRow = {
  id: string;
  slug: string;
  title: string;
  status: string;
  published_at: string | null;
  updated_at: string;
};

export default async function AdminBlogPage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-10 py-16 text-center">
        <h1 className="font-display text-xl font-extrabold">Sign in required</h1>
        <p className="mt-2 text-sm text-muted">
          This page is for admins only.{" "}
          <Link href="/login" className="font-bold text-accent-dark">
            Sign in
          </Link>{" "}
          with the admin account to continue.
        </p>
      </div>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin) {
    return (
      <div className="mx-auto max-w-md px-10 py-16 text-center">
        <h1 className="font-display text-xl font-extrabold">Not authorized</h1>
        <p className="mt-2 text-sm text-muted">
          {user.email} doesn&rsquo;t have admin access to this tool.
        </p>
      </div>
    );
  }

  const { data: posts } = await supabase
    .from("blog_posts")
    .select("id, slug, title, status, published_at, updated_at")
    .order("updated_at", { ascending: false });

  return (
    <div className="mx-auto max-w-5xl px-10 py-9">
      <AdminNav active="/admin/blog" />
      <div className="mb-1 text-[13px] font-semibold text-muted">
        Home / <span className="text-ink">Admin</span> / <span className="text-ink">Blog</span>
      </div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold">Blog posts</h1>
        <Link
          href="/admin/blog/new"
          className="rounded-full bg-accent px-4 py-2 text-[13px] font-bold text-ink"
        >
          New post
        </Link>
      </div>

      <BlogList posts={(posts ?? []) as AdminBlogRow[]} />
    </div>
  );
}
