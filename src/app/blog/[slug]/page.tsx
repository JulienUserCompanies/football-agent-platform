import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { createClient } from "@/lib/supabase/server";

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: post } = await supabase
    .from("blog_posts")
    .select("title, excerpt, body_markdown, published_at, status")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!post) notFound();

  // Content is admin-authored only (no public submission path), so rendering
  // the Markdown output directly is safe here.
  const html = marked.parse(post.body_markdown, { async: false }) as string;

  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader />
      <div className="mx-auto max-w-[720px] px-14 py-20">
        <div className="mb-1 text-[13px] font-semibold text-muted">
          <Link href="/blog" className="hover:text-ink">
            Blog
          </Link>{" "}
          / <span className="text-ink">{post.title}</span>
        </div>
        {post.published_at && (
          <div className="mt-6 text-[12.5px] font-semibold text-muted">
            {new Date(post.published_at).toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
        )}
        <h1 className="mt-2 mb-8 font-display text-[32px] font-extrabold tracking-[-0.02em]">
          {post.title}
        </h1>
        <div
          className="prose-blog text-[15px] leading-[1.75] text-ink [&_a]:text-accent-dark [&_a]:underline [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-[21px] [&_h2]:font-extrabold [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-[17px] [&_h3]:font-bold [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-4 [&_blockquote]:text-muted"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
      <PublicFooter />
    </div>
  );
}
