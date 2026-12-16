"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { AdminBlogRow } from "./page";

async function safeJson(res: Response): Promise<{ data: Record<string, unknown> }> {
  const text = await res.text();
  try {
    return { data: JSON.parse(text) };
  } catch {
    return { data: { error: text.slice(0, 200) || `Request failed (${res.status})` } };
  }
}

export default function BlogList({ posts }: { posts: AdminBlogRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Delete "${title}"? This can't be undone.`)) return;
    setBusyId(id);
    setError(null);
    const res = await fetch("/api/admin/blog/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const { data } = await safeJson(res);
    setBusyId(null);
    if (!res.ok) {
      setError(typeof data.error === "string" ? data.error : "Something went wrong.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="mt-6">
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      {posts.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-5 text-sm text-muted">
          No posts yet — create your first one.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-white">
          <table className="w-full text-left text-[13.5px]">
            <thead className="bg-surface text-[11.5px] font-bold uppercase tracking-[0.04em] text-muted">
              <tr>
                <th className="px-5 py-3">Title</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Updated</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className="border-t border-line">
                  <td className="px-5 py-3 font-semibold text-ink">
                    <Link href={`/admin/blog/${post.id}/edit`} className="hover:text-accent-dark">
                      {post.title}
                    </Link>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
                        post.status === "published"
                          ? "bg-accent-tint text-accent-dark"
                          : "bg-surface text-muted"
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-muted">{new Date(post.updated_at).toLocaleDateString()}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleDelete(post.id, post.title)}
                      disabled={busyId === post.id}
                      className="text-[12.5px] font-bold text-red-600 hover:underline disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
