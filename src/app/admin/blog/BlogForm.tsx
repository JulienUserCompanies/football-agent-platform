"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";

function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function safeJson(res: Response): Promise<{ data: Record<string, unknown> }> {
  const text = await res.text();
  try {
    return { data: JSON.parse(text) };
  } catch {
    return { data: { error: text.slice(0, 200) || `Request failed (${res.status})` } };
  }
}

export default function BlogForm({
  initial,
}: {
  initial?: {
    id: string;
    slug: string;
    title: string;
    excerpt: string | null;
    body_markdown: string;
    status: string;
  };
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [body, setBody] = useState(initial?.body_markdown ?? "");
  const [saving, setSaving] = useState<"draft" | "published" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(status: "draft" | "published") {
    setSaving(status);
    setError(null);
    const res = await fetch("/api/admin/blog/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: initial?.id ?? null,
        slug,
        title,
        excerpt,
        body_markdown: body,
        status,
      }),
    });
    const { data } = await safeJson(res);
    setSaving(null);
    if (!res.ok) {
      setError(typeof data.error === "string" ? data.error : "Something went wrong.");
      return;
    }
    router.push("/admin/blog");
    router.refresh();
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    save(initial?.status === "published" ? "published" : "draft");
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-5">
      {error && <p className="text-sm text-red-600">{error}</p>}

      <Field label="Title">
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
          required
          className="w-full rounded-xl border border-line px-4 py-2.5 text-[14px] outline-none focus:border-accent"
        />
      </Field>

      <Field label="Slug" hint="transferfloor.com/blog/<slug>">
        <input
          value={slug}
          onChange={(e) => {
            setSlug(slugify(e.target.value));
            setSlugTouched(true);
          }}
          required
          className="w-full rounded-xl border border-line px-4 py-2.5 font-mono text-[13.5px] outline-none focus:border-accent"
        />
      </Field>

      <Field label="Excerpt" hint="Shown on the blog index — optional">
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          rows={2}
          className="w-full resize-none rounded-xl border border-line px-4 py-2.5 text-[14px] outline-none focus:border-accent"
        />
      </Field>

      <Field label="Body" hint="Markdown">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
          rows={16}
          className="w-full resize-y rounded-xl border border-line px-4 py-3 font-mono text-[13px] leading-[1.6] outline-none focus:border-accent"
        />
      </Field>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => save("draft")}
          disabled={saving !== null}
          className="rounded-full border border-line bg-white px-5 py-2.5 text-[13.5px] font-bold text-ink disabled:opacity-50"
        >
          {saving === "draft" ? "Saving…" : "Save draft"}
        </button>
        <button
          type="button"
          onClick={() => save("published")}
          disabled={saving !== null}
          className="rounded-full bg-accent px-5 py-2.5 text-[13.5px] font-bold text-ink disabled:opacity-50"
        >
          {saving === "published" ? "Publishing…" : "Publish"}
        </button>
      </div>
    </form>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1.5 flex items-baseline gap-2">
        <span className="text-[12.5px] font-bold text-ink">{label}</span>
        {hint && <span className="text-[11.5px] text-muted">{hint}</span>}
      </div>
      {children}
    </label>
  );
}
