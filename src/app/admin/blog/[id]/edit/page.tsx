import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminNav } from "@/components/AdminNav";
import BlogForm from "../../BlogForm";

export default async function EditBlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-10 py-16 text-center">
        <h1 className="font-display text-xl font-extrabold">Sign in required</h1>
        <p className="mt-2 text-sm text-muted">
          <Link href="/login" className="font-bold text-accent-dark">
            Sign in
          </Link>{" "}
          with the admin account to continue.
        </p>
      </div>
    );
  }

  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!profile?.is_admin) {
    return (
      <div className="mx-auto max-w-md px-10 py-16 text-center">
        <h1 className="font-display text-xl font-extrabold">Not authorized</h1>
        <p className="mt-2 text-sm text-muted">{user.email} doesn&rsquo;t have admin access to this tool.</p>
      </div>
    );
  }

  const { data: post } = await supabase
    .from("blog_posts")
    .select("id, slug, title, excerpt, body_markdown, status")
    .eq("id", id)
    .maybeSingle();

  if (!post) notFound();

  return (
    <div className="mx-auto max-w-3xl px-10 py-9">
      <AdminNav active="/admin/blog" />
      <div className="mb-1 text-[13px] font-semibold text-muted">
        Home / <span className="text-ink">Admin</span> /{" "}
        <Link href="/admin/blog" className="hover:text-ink">
          Blog
        </Link>{" "}
        / <span className="text-ink">Edit post</span>
      </div>
      <h1 className="font-display text-2xl font-extrabold">Edit post</h1>
      <BlogForm initial={post} />
    </div>
  );
}
