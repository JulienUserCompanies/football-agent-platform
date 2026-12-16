import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AdminNav } from "@/components/AdminNav";

export default async function AdminNewsletterPage() {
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

  const { data: subscribers } = await supabase
    .from("newsletter_subscribers")
    .select("id, email, status, created_at")
    .order("created_at", { ascending: false });

  const rows = subscribers ?? [];
  const subscribedCount = rows.filter((r) => r.status === "subscribed").length;
  const csv =
    "email,status,subscribed_at\n" +
    rows.map((r) => `${r.email},${r.status},${r.created_at}`).join("\n");
  const csvHref = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;

  return (
    <div className="mx-auto max-w-5xl px-10 py-9">
      <AdminNav active="/admin/newsletter" />
      <div className="mb-1 text-[13px] font-semibold text-muted">
        Home / <span className="text-ink">Admin</span> / <span className="text-ink">Newsletter</span>
      </div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Newsletter subscribers</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            {subscribedCount} subscribed, {rows.length - subscribedCount} unsubscribed.
            Sending isn&rsquo;t wired up yet — export the list to send from
            your own email tool for now.
          </p>
        </div>
        {rows.length > 0 && (
          <a
            href={csvHref}
            download="newsletter-subscribers.csv"
            className="shrink-0 rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold hover:border-accent"
          >
            Export CSV
          </a>
        )}
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
        <table className="w-full text-left text-[13.5px]">
          <thead className="bg-surface text-[12px] font-bold uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Subscribed</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-line">
                <td className="px-4 py-3 font-semibold text-ink">{row.email}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
                      row.status === "subscribed"
                        ? "bg-accent-tint text-accent-dark"
                        : "bg-surface text-muted"
                    }`}
                  >
                    {row.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted">
                  {new Date(row.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-muted">
                  No subscribers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
