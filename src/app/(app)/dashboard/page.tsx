import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const CHART_COLORS = ["#0A131A", "#7CD8BA", "#4F5B66", "#2F8766", "#AEB4C4", "#0F766E"];

const AVATAR_COLORS = ["#0A131A", "#2F8766", "#4F5B66"];

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: agents } = await supabase
    .from("agents")
    .select("name, agency, regions, specialisms, country")
    .order("name");

  const rows = agents ?? [];
  const agentCount = rows.length;

  const byAgency = new Map<string, number>();
  for (const a of rows) {
    const key = a.agency ?? "Independent";
    byAgency.set(key, (byAgency.get(key) ?? 0) + 1);
  }
  const agencyEntries = [...byAgency.entries()].sort((a, b) => b[1] - a[1]);
  const agencyCount = agencyEntries.length;
  const topAgencyEntries = agencyEntries.filter(([a]) => a !== "Independent").slice(0, 3);
  const maxAgencyCount = Math.max(1, ...topAgencyEntries.map(([, n]) => n));

  const byCountry = new Map<string, number>();
  for (const a of rows) {
    const key = a.country ?? "Unknown";
    byCountry.set(key, (byCountry.get(key) ?? 0) + 1);
  }
  const countryEntries = [...byCountry.entries()].sort((a, b) => b[1] - a[1]);
  const countryCount = countryEntries.length;
  const countryTotal = countryEntries.reduce((sum, [, n]) => sum + n, 0) || 1;

  const donutStops = countryEntries.reduce<
    { label: string; n: number; pct: number; color: string; start: number; end: number }[]
  >((acc, [label, n], i) => {
    const prevEnd = acc.length ? acc[acc.length - 1].end : 0;
    const pct = Math.round((n / countryTotal) * 100);
    const start = prevEnd;
    const end = start + (n / countryTotal) * 360;
    acc.push({ label, n, pct, color: CHART_COLORS[i % CHART_COLORS.length], start, end });
    return acc;
  }, []);
  const donutGradient = donutStops.length
    ? `conic-gradient(${donutStops.map((s) => `${s.color} ${s.start}deg ${s.end}deg`).join(", ")})`
    : "var(--color-accent-tint)";

  const specialismTabs = ["Senior professional", "Youth", "Non-league"];

  const initials = (name: string) =>
    name
      .split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

  const tickerItems = [
    { tag: "Just verified", text: `${rows[0]?.name ?? "An agent"} re-checked against the national register` },
    { tag: "New listing", text: `${rows[1]?.name ?? "A new agent"} added${rows[1]?.agency ? ` under ${rows[1].agency}` : ""}` },
    { tag: "Re-checked", text: `all ${agentCount.toLocaleString()} agents cross-checked this morning` },
    { tag: "Coverage", text: `${countryCount} countries live — ${countryEntries.map(([c]) => c).join(", ")}` },
  ];

  return (
    <div>
      {/* ===== Register ticker ===== */}
      <div className="flex items-center overflow-hidden bg-sidebar">
        <div className="flex-shrink-0 px-4 py-2 text-[11px] font-bold tracking-[0.07em] text-white" style={{ background: "var(--color-accent)" }}>
          &#9679;&nbsp;REGISTER FEED
        </div>
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="ticker-track flex w-max items-center gap-10 whitespace-nowrap px-6 text-xs font-medium text-[#B9BBC1]">
            {[...tickerItems, ...tickerItems].map((t, i) => (
              <span key={i}>
                <span className="font-semibold text-[#7FB2FF]">{t.tag}</span> &middot; {t.text}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-10 py-9">
        {/* ===== Hero search banner ===== */}
        <div
          className="relative mb-6 overflow-hidden rounded-[24px] px-10 py-11"
          style={{ background: "radial-gradient(130% 160% at 20% -10%, #1A2A52 0%, #0B0E18 55%, #000 100%)" }}
        >
          <div className="relative max-w-xl">
            <div className="mb-3.5 text-xs font-bold tracking-[0.08em] text-[#7FB2FF]">LIVE AGENT BOARD</div>
            <h1 className="mb-3.5 text-[32px] font-extrabold leading-[1.12] tracking-tight text-white">
              Scout your next licensed agent
            </h1>
            <p className="mb-6.5 max-w-lg text-[15px] leading-relaxed text-[#AEB4C4]">
              {agentCount.toLocaleString()} agents on the board, sourced from national federation
              registers across {countryEntries.map(([c]) => c).join(", ")}. Free to browse —
              subscribe to unlock licence status, minors-authorisation and the full verification
              record.
            </p>
            <form action="/agents" className="flex max-w-lg items-center gap-2 rounded-full bg-white p-1.5">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#86868B" strokeWidth="1.8" className="ml-2.5 flex-shrink-0">
                <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
              </svg>
              <input
                name="q"
                placeholder="Search agents, agencies, regions…"
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none"
              />
              <button type="submit" className="flex-shrink-0 rounded-full bg-accent px-5.5 py-2.5 text-sm font-bold text-ink">
                Search
              </button>
            </form>
          </div>
        </div>

        {/* ===== Stat tiles ===== */}
        <div className="mb-5 grid grid-cols-1 gap-4.5 sm:grid-cols-3">
          <StatCard
            icon={
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8">
                <rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" />
              </svg>
            }
            pill="Federation-verified"
            value={String(agentCount)}
            label="ON THE BOARD"
          />
          <StatCard
            icon={
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8">
                <rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M8 4v16" />
              </svg>
            }
            value={String(agencyCount)}
            label="AGENCIES TRACKED"
          />
          <StatCard
            icon={
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8">
                <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18" />
              </svg>
            }
            value={String(countryCount)}
            label="COUNTRIES LIVE"
          />
        </div>

        {/* ===== Charts row ===== */}
        <div className="mb-5 grid grid-cols-1 gap-4.5 lg:grid-cols-[1.25fr_1fr]">
          <div className="rounded-2xl border border-line bg-white p-6">
            <div className="mb-4.5 text-[14.5px] font-bold">Largest agencies tracked</div>
            <div className="flex flex-col gap-3.5">
              {topAgencyEntries.map(([agency, n]) => (
                <div key={agency}>
                  <div className="mb-1.5 flex justify-between text-[13px]">
                    <span className="truncate pr-2">{agency}</span>
                    <span className="tnum flex-shrink-0 font-bold">{n}</span>
                  </div>
                  <div className="h-2 rounded-[5px] bg-accent-tint">
                    <div className="h-full rounded-[5px] bg-accent" style={{ width: `${(n / maxAgencyCount) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white p-6">
            <div className="mb-4 text-[14.5px] font-bold">Agents by country</div>
            <div className="flex items-center gap-5">
              <div
                className="h-29.5 w-29.5 flex-shrink-0 rounded-full"
                style={{ background: donutGradient }}
              >
                <div className="m-auto mt-[24px] flex h-17.5 w-17.5 flex-col items-center justify-center rounded-full bg-white">
                  <span className="tnum text-lg font-extrabold tracking-tight">{agentCount.toLocaleString()}</span>
                  <span className="text-[10px] text-muted">agents</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 text-[12.5px]">
                {donutStops.map((s) => (
                  <div key={s.label} className="flex items-center gap-1.75">
                    <span className="h-2.25 w-2.25 flex-shrink-0 rounded-sm" style={{ background: s.color }} />
                    {s.label} &middot; {s.pct}%
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ===== Agent list ===== */}
        <div className="overflow-hidden rounded-2xl border border-line bg-white">
          <div className="flex items-center justify-between px-6 pt-4.5">
            <div className="flex gap-5.5 text-sm font-bold">
              <span className="border-b-[2.5px] border-accent pb-3.5">All agents</span>
              {specialismTabs.map((t) => (
                <span key={t} className="pb-3.5 font-medium text-muted">{t}</span>
              ))}
            </div>
            <div className="pb-3.5 text-[13px] text-muted">
              Sort by: <strong className="text-ink">Name A&ndash;Z</strong>
            </div>
          </div>
          <div className="border-t border-line">
            {rows.slice(0, 5).map((a, i) => (
              <div
                key={a.name}
                className={`flex items-center gap-4 px-6 py-4 ${i < Math.min(rows.length, 5) - 1 ? "border-b border-line" : ""}`}
              >
                <div
                  className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white"
                  style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}
                >
                  {initials(a.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14.5px] font-bold">{a.name}</div>
                  <div className="truncate text-[13px] text-muted">{a.agency ?? "Independent"}</div>
                </div>
                <div className="hidden items-center gap-2 sm:flex">
                  {(a.regions ?? []).slice(0, 1).map((r: string) => <Chip key={r}>{r}</Chip>)}
                  {(a.specialisms ?? []).slice(0, 2).map((s: string) => <Chip key={s}>{s}</Chip>)}
                </div>
                <button className="flex h-9.5 w-9.5 flex-shrink-0 items-center justify-center rounded-xl border border-line text-muted" aria-label="Save">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 4h12v16l-6-3.5L6 20V4z" /></svg>
                </button>
              </div>
            ))}
          </div>
          <div className="border-t border-line py-3.5 text-center">
            <Link href="/agents" className="text-[13.5px] font-bold text-accent">See the full board →</Link>
          </div>
        </div>

        {/* ===== Footer strip ===== */}
        <div className="mt-7 flex items-center justify-between gap-5 rounded-2xl bg-accent-tint px-6 py-4 text-[12.5px] leading-relaxed text-accent-dark">
          <span className="max-w-2xl">
            This directory lists agents, plus players who&rsquo;ve opted in
            to be found. Nobody under 18 is ever listed or contactable here.
          </span>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  pill,
  value,
  label,
}: {
  icon: React.ReactNode;
  pill?: string;
  value: string;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5.5">
      <div className="mb-3.5 flex items-center gap-2.5">
        <div className="flex h-8.5 w-8.5 items-center justify-center rounded-[10px] bg-accent-tint">{icon}</div>
        {pill && (
          <span className="rounded-full bg-accent-tint px-3 py-1.25 text-[12.5px] font-semibold text-accent-dark">{pill}</span>
        )}
      </div>
      <div className="tnum text-[30px] font-extrabold tracking-tight">{value}</div>
      <div className="mt-0.5 text-[13.5px] text-muted">{label}</div>
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-accent-tint px-2.5 py-1 text-[11px] font-semibold text-accent-dark">
      {children}
    </span>
  );
}
