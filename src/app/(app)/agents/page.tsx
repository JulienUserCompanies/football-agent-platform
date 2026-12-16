import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AgentsTable from "@/components/AgentsTable";

export default async function AgentsPage({
  searchParams,
}: {
  searchParams: Promise<{ country?: string }>;
}) {
  const { country } = await searchParams;
  const supabase = await createClient();
  const { data: agents } = await supabase
    .from("agents")
    .select("slug, name, agency, regions, specialisms, country")
    .order("name");

  const rows = agents ?? [];

  return (
    <div className="mx-auto max-w-5xl px-10 py-9">
      <div className="mb-1 text-[13px] font-semibold text-muted">
        Home / <span className="text-ink">Directory</span>
      </div>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-[14px] bg-accent-tint">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M8 4v16" /></svg>
          </div>
          <div>
            <h1 className="font-display text-[27px] font-extrabold tracking-[-0.015em]">Browse agents</h1>
            <p className="mt-2 text-sm text-muted">
              Free to browse, {rows.length} agents listed. Licence status and
              minors-authorisation need a subscription to view.
            </p>
          </div>
        </div>
        <Link
          href="/map"
          className="flex-shrink-0 rounded-full border border-line bg-white px-4.5 py-2.5 text-[13.5px] font-bold text-accent-dark hover:border-accent"
        >
          View world map →
        </Link>
      </div>

      <AgentsTable agents={rows} initialCountry={country ?? ""} />
    </div>
  );
}
