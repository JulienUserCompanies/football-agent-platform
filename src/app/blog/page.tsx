import Link from "next/link";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { createClient } from "@/lib/supabase/server";

export default async function BlogIndexPage() {
  const supabase = await createClient();
  const { data: posts } = await supabase
    .from("blog_posts")
    .select("slug, title, excerpt, published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader />
      <div className="mx-auto max-w-[800px] px-14 py-20">
        <div className="mb-14 text-center">
          <div className="mb-2.5 text-[12.5px] font-bold tracking-[0.08em] uppercase text-accent-dark">
            Blog
          </div>
          <h1 className="mb-3.5 font-display text-[34px] font-extrabold tracking-[-0.02em]">
            Notes from TransferFloor
          </h1>
          <p className="text-[15.5px] leading-[1.55] text-muted">
            Product updates, market notes and the occasional deep-dive into
            how we verify agent data.
          </p>
        </div>

        {(!posts || posts.length === 0) && (
          <p className="text-center text-sm text-muted">Nothing published yet — check back soon.</p>
        )}

        <div className="flex flex-col gap-8">
          {posts?.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="block rounded-2xl border border-line bg-white p-7 hover:border-accent"
            >
              {post.published_at && (
                <div className="mb-1.5 text-[12.5px] font-semibold text-muted">
                  {new Date(post.published_at).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </div>
              )}
              <h2 className="font-display text-[20px] font-extrabold tracking-[-0.01em] text-ink">
                {post.title}
              </h2>
              {post.excerpt && (
                <p className="mt-2 text-[14px] leading-[1.6] text-muted">{post.excerpt}</p>
              )}
            </Link>
          ))}
        </div>
      </div>
      <PublicFooter />
    </div>
  );
}
