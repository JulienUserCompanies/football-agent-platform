import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PublicFooter } from "@/components/PublicFooter";

function LockBadge() {
  return (
    <span className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg bg-surface px-2.5 py-1 text-xs font-semibold text-[#6B7490]">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="5" y="10" width="14" height="9" rx="2" />
        <path d="M8 10V7a4 4 0 018 0v3" />
      </svg>
      Locked &middot; institutional accounts
    </span>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex flex-shrink-0 items-center rounded-full bg-accent-tint px-2.5 py-1 text-[11.5px] font-semibold text-accent-dark">
      {children}
    </span>
  );
}

const AVATAR_COLORS = ["#0A131A", "#2F8766", "#4F5B66"];

const TRANSFER_LABEL: Record<string, string> = {
  free: "Free transfer",
  loan: "Loan",
  permanent: "Permanent",
  free_or_loan: "Free transfer or loan",
};

function timeAgo(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const days = Math.floor(ms / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 7) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`;
}

export default async function HomePage() {
  const supabase = await createClient();

  const [{ count: agentCount }, { data: agencyRows }, { data: countryRows }, { data: previewAgents }, { data: openPositions }] =
    await Promise.all([
      supabase.from("agents").select("*", { count: "exact", head: true }),
      supabase.from("agents").select("agency"),
      supabase.from("agents").select("country"),
      supabase
        .from("agents")
        .select("name, agency, regions, specialisms")
        .order("name")
        .limit(3),
      supabase
        .from("open_requests")
        .select("id, posted_by_label, position, country, league, min_age, max_age, transfer_type, budget_note, created_at")
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(3),
    ]);

  const agencyCount = new Set(
    (agencyRows ?? []).map((r) => r.agency).filter(Boolean)
  ).size;

  const countryCount = new Set(
    (countryRows ?? []).map((r) => r.country).filter(Boolean)
  ).size;

  const initials = (name: string) =>
    name
      .split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

  return (
    <div className="bg-bg">
      {/* ===== Nav ===== */}
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-white/80 px-14 py-4 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect width="24" height="24" rx="6" fill="var(--color-accent-dark)" />
          <text x="7.4" y="16.3" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="10.5" fill="#fff" textAnchor="middle">T</text>
          <text x="16.4" y="16.3" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="10.5" fill="var(--color-accent)" textAnchor="middle">F</text>
          </svg>
          <span className="text-[16.5px] font-extrabold tracking-tight">
            Transfer<span className="text-accent">Floor</span>
          </span>
        </div>
        <nav className="hidden gap-7.5 md:flex">
          <Link href="/agents" className="text-sm font-medium text-[#424245] hover:text-ink">Browse agents</Link>
          <Link href="/requests" className="text-sm font-medium text-[#424245] hover:text-ink">Open positions</Link>
          <Link href="/pricing" className="text-sm font-medium text-[#424245] hover:text-ink">For institutions</Link>
          <Link href="/pricing" className="text-sm font-medium text-[#424245] hover:text-ink">Pricing</Link>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium text-[#424245] hover:text-ink">Sign in</Link>
          <Link href="/pricing" className="rounded-full bg-ink px-4.5 py-2.5 text-[13.5px] font-semibold text-white">
            Book a call
          </Link>
        </div>
      </div>

      {/* ===== Hero ===== */}
      <div
        className="relative overflow-hidden px-14 pt-27 text-center"
        style={{ background: "radial-gradient(120% 140% at 50% -10%, #1A2A52 0%, #0B0E18 55%, #000 100%)" }}
      >
        <div className="relative mx-auto max-w-[760px]">
          <div className="mb-5.5 text-[12.5px] font-bold tracking-[0.08em] uppercase text-[#7FB2FF]">
            Agent&nbsp;to&nbsp;agent &middot; Verified&nbsp;against&nbsp;federation&nbsp;registers
          </div>
          <h1 className="mb-5.5 text-[64px] font-extrabold leading-[1.04] tracking-[-0.03em] text-white">
            The verified transfer marketplace.
          </h1>
          <p className="mx-auto mb-9.5 max-w-[560px] text-[19px] leading-[1.55] text-[#AEB4C4]">
            See who&rsquo;s available. Offer who you represent. Deal with real
            agents, not usernames.
          </p>
          <div className="mb-7 flex justify-center gap-3.5">
            <Link href="/pricing" className="rounded-full bg-accent px-6.5 py-3.5 text-[15px] font-semibold text-ink">
              Book a call
            </Link>
            <Link href="/agents" className="rounded-full border border-white/28 bg-white/8 px-6.5 py-3.5 text-[15px] font-semibold text-white">
              Browse agents
            </Link>
          </div>
          <p className="tnum mb-16 text-[13px] font-medium text-[#7D869C]">
            {(agentCount ?? "—").toLocaleString?.() ?? agentCount} agents and {agencyCount || "—"} agencies across {countryCount || "4"} countries — each checked against a national federation register.
          </p>
        </div>

        {/* Floating live-feed cards */}
        <div className="relative mx-auto max-w-[1060px] pb-30">
          <div className="grid grid-cols-[1.05fr_1fr_.85fr] items-start gap-5.5">
            {/* Card 1: open position */}
            <div
              className="translate-y-6.5 rounded-[20px] border border-white/10 p-5.5 text-left shadow-[0_30px_60px_-20px_rgba(0,0,0,.55)]"
              style={{ background: "rgba(22,24,32,.72)", backdropFilter: "blur(18px)" }}
            >
              <div className="mb-3.5 flex items-center justify-between">
                <span className="text-[11.5px] font-semibold text-[#8DA2CE]">2 minutes ago</span>
                <span className="h-1.75 w-1.75 rounded-full bg-[#4ADE80]" />
              </div>
              <p className="mb-3.5 text-[14.5px] leading-[1.5] font-medium text-[#EDEFF4]">
                An agent is looking for a <b className="text-white">Left Back</b>
              </p>
              <div className="mb-4 flex flex-col gap-1.5">
                <div className="flex justify-between text-[12.5px]"><span className="text-[#8DA2CE]">Transfer type</span><span className="tnum font-semibold text-white">Loan or permanent</span></div>
                <div className="flex justify-between text-[12.5px]"><span className="text-[#8DA2CE]">Age range</span><span className="tnum font-semibold text-white">19&ndash;23</span></div>
                <div className="flex justify-between text-[12.5px]"><span className="text-[#8DA2CE]">League</span><span className="font-semibold text-white">League Two</span></div>
              </div>
              <Link href="/requests" className="block rounded-[10px] bg-accent py-2.5 text-center text-[13px] font-bold text-ink">
                Pitch a player
              </Link>
            </div>

            {/* Card 2: agent pitch */}
            <div
              className="rounded-[20px] border border-white/10 p-5.5 text-left shadow-[0_30px_60px_-20px_rgba(0,0,0,.55)]"
              style={{ background: "rgba(22,24,32,.72)", backdropFilter: "blur(18px)" }}
            >
              <div className="mb-3.5 flex items-center justify-between">
                <span className="text-[11.5px] font-semibold text-[#8DA2CE]">Just now</span>
                <span className="h-1.75 w-1.75 rounded-full bg-[#F2B705]" />
              </div>
              <p className="mb-3.5 text-[14.5px] leading-[1.5] font-medium text-[#EDEFF4]">
                An agency has pitched a client to your open request&hellip;
              </p>
              <div className="mb-4 flex justify-between text-[12.5px]"><span className="text-[#8DA2CE]">Age</span><span className="tnum font-semibold text-white">21 &middot; Left-footed</span></div>
              <div className="flex gap-2">
                <button className="flex-1 rounded-[10px] border border-white/20 bg-white/10 py-2.5 text-[12.5px] font-bold text-white">Save</button>
                <Link href="/requests" className="flex-1 rounded-[10px] bg-accent py-2.5 text-center text-[12.5px] font-bold text-ink">Declare interest</Link>
              </div>
            </div>

            {/* Card 3: attribution tag */}
            <div
              className="translate-y-13.5 rounded-[20px] border border-white/10 p-5 text-left shadow-[0_30px_60px_-20px_rgba(0,0,0,.55)]"
              style={{ background: "rgba(22,24,32,.72)", backdropFilter: "blur(18px)" }}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-accent-dark text-[12.5px] font-bold text-white">FC</div>
                <div>
                  <div className="text-sm font-bold text-white">Freya Clothier</div>
                  <div className="text-xs text-[#8DA2CE]">Forward</div>
                </div>
              </div>
              <div className="mt-3.5 border-t border-white/12 pt-3.5 text-[12.5px] text-[#AEB4C4]">
                Represented by Integral Sports Management
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== Personas ===== */}
      <div className="mx-auto max-w-[1180px] px-14 pt-22">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-[20px] border border-line bg-white p-8.5 shadow-[0_1px_2px_rgba(16,24,40,.04),0_1px_3px_rgba(16,24,40,.06)]">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-[13px] bg-accent-tint">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><rect x="4" y="3" width="16" height="18" rx="2.5" /><path d="M9 3v2a1 1 0 001 1h4a1 1 0 001-1V3" /><path d="M8 11h8M8 15h5" /></svg>
            </div>
            <div className="mb-2.5 text-[12.5px] font-bold tracking-[0.08em] uppercase text-accent-dark">Sporting director</div>
            <h3 className="mb-2 text-[17.5px] font-extrabold tracking-[-0.012em] text-ink">Call agents you&rsquo;ve already checked.</h3>
            <p className="text-[14.5px] leading-[1.55] text-muted">
              See every licensed agent before you pick up the phone, and let
              your own agents pitch straight into the positions you&rsquo;re
              trying to fill.
            </p>
          </div>
          <div className="rounded-[20px] border border-line bg-white p-8.5 shadow-[0_1px_2px_rgba(16,24,40,.04),0_1px_3px_rgba(16,24,40,.06)]">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-[13px] bg-accent-tint">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
            </div>
            <div className="mb-2.5 text-[12.5px] font-bold tracking-[0.08em] uppercase text-accent-dark">Head of recruitment</div>
            <h3 className="mb-2 text-[17.5px] font-extrabold tracking-[-0.012em] text-ink">See the whole board, not the loudest agent.</h3>
            <p className="text-[14.5px] leading-[1.55] text-muted">
              Uncover the players actually available on the board — not just
              the ones agents push hardest.
            </p>
          </div>
          <div className="rounded-[20px] border border-line bg-white p-8.5 shadow-[0_1px_2px_rgba(16,24,40,.04),0_1px_3px_rgba(16,24,40,.06)]">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-[13px] bg-accent-tint">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><rect x="5" y="10" width="14" height="10" rx="2.5" /><path d="M8 10V7a4 4 0 018 0v3" /></svg>
            </div>
            <div className="mb-2.5 text-[12.5px] font-bold tracking-[0.08em] uppercase text-accent-dark">Agent</div>
            <h3 className="mb-2 text-[17.5px] font-extrabold tracking-[-0.012em] text-ink">Pitch agent to agent, mandate protected.</h3>
            <p className="text-[14.5px] leading-[1.55] text-muted">
              Pitch your 18+ clients to the agents working the positions you
              want — protected by your mandate, agent to agent.
            </p>
          </div>
        </div>
      </div>

      {/* ===== Value pillars ===== */}
      <div className="mx-auto max-w-[1180px] px-14 pt-26">
        <div className="mx-auto mb-14 max-w-xl text-center">
          <h2 className="mb-3.5 text-[40px] font-extrabold tracking-[-0.025em]">Built on three things</h2>
          <p className="text-[17px] leading-[1.5] text-muted">
            No usernames, no scraped CVs — every agent on the board is
            checked against their national federation&rsquo;s own register.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
          <div>
            <div className="mb-5 flex h-13 w-13 items-center justify-center rounded-2xl bg-accent-tint">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
            </div>
            <h3 className="mb-2 text-[19px] font-bold tracking-[-0.01em]">Browse</h3>
            <p className="text-[14.5px] leading-[1.6] text-muted">
              See which players are available and which positions are open,
              in real time — filter by region, agency and specialism.
            </p>
          </div>
          <div>
            <div className="mb-5 flex h-13 w-13 items-center justify-center rounded-2xl bg-accent-tint">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><path d="M4 12h16M14 6l6 6-6 6" /></svg>
            </div>
            <h3 className="mb-2 text-[19px] font-bold tracking-[-0.01em]">Offer</h3>
            <p className="text-[14.5px] leading-[1.6] text-muted">
              Pitch your 18+ clients directly into the positions other agents
              have posted — no flooded inbox, no cold calls.
            </p>
          </div>
          <div>
            <div className="mb-5 flex h-13 w-13 items-center justify-center rounded-2xl bg-accent-tint">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><path d="M12 3l8 3v5c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V6l8-3z" /><path d="M9 12l2 2 4-4" /></svg>
            </div>
            <h3 className="mb-2 text-[19px] font-bold tracking-[-0.01em]">Trust</h3>
            <p className="text-[14.5px] leading-[1.6] text-muted">
              Every agent on the platform is exactly who they say they are —
              re-checked against FA, KNVB, FIGC and FAI.
            </p>
          </div>
        </div>
      </div>

      {/* ===== Audience tiles (Apple-style) ===== */}
      <div className="mx-auto max-w-[1180px] px-14 pt-26">
        <div className="mb-12 text-center">
          <div className="mb-2.5 text-[12.5px] font-bold tracking-[0.08em] uppercase text-accent-dark">Who it&rsquo;s for</div>
          <h2 className="mb-3 text-[34px] font-extrabold tracking-[-0.02em]">Built for every side of the deal</h2>
          <p className="mx-auto max-w-[520px] text-[16.5px] leading-[1.55] text-muted">
            One register, three ways in — clubs verify before they call, agents
            pitch without the noise, players stay represented.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex flex-col items-center rounded-3xl bg-surface p-13 text-center">
            <div className="mb-5.5 flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-white">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><path d="M12 3l8 3v5c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V6l8-3z" /><path d="M9 12l2 2 4-4" /></svg>
            </div>
            <div className="mb-3 text-[12.5px] font-bold tracking-[0.08em] uppercase text-accent-dark">For clubs &amp; institutions</div>
            <h3 className="mb-3 text-[27px] font-extrabold tracking-[-0.015em] text-ink">Verify before you call.</h3>
            <p className="mb-7 max-w-[360px] text-[15px] leading-[1.6] text-muted">
              Every agent is exactly who they say they are — re-checked against
              FA, KNVB, FIGC and FAI. No fakes, no wasted calls.
            </p>
            <div className="flex gap-2.5">
              <Link href="/pricing" className="rounded-full bg-accent px-6.5 py-3.25 text-[15px] font-semibold text-ink">Learn more</Link>
              <Link href="/agents" className="rounded-full border border-line bg-white px-6.5 py-3.25 text-[15px] font-semibold text-ink">Browse agents</Link>
            </div>
          </div>
          <div className="flex flex-col items-center rounded-3xl bg-ink p-13 text-center">
            <div className="mb-5.5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/14 bg-white/8">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8"><rect x="5" y="10" width="14" height="10" rx="2.5" /><path d="M8 10V7a4 4 0 018 0v3" /></svg>
            </div>
            <div className="mb-3 text-[12.5px] font-bold tracking-[0.08em] uppercase text-[#7FB2FF]">For agents</div>
            <h3 className="mb-3 text-[27px] font-extrabold tracking-[-0.015em] text-white">Your mandate, protected.</h3>
            <p className="mb-7 max-w-[360px] text-[15px] leading-[1.6] text-[#AEB4C4]">
              Put your players in front of the agents working the positions you
              want — not a flooded inbox. No other agent can pitch a client you
              represent.
            </p>
            <div className="flex gap-2.5">
              <Link href="/pricing" className="rounded-full bg-accent px-6.5 py-3.25 text-[15px] font-semibold text-ink">Learn more</Link>
              <Link href="/login" className="rounded-full border border-white/28 bg-white/8 px-6.5 py-3.25 text-[15px] font-semibold text-white">Get started</Link>
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-col items-center rounded-3xl bg-surface p-13 text-center">
          <div className="mb-5.5 flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-white">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><circle cx="12" cy="8" r="3.4" /><path d="M5 20c0-3.6 3.1-6.2 7-6.2s7 2.6 7 6.2" /></svg>
          </div>
          <div className="mb-3 text-[12.5px] font-bold tracking-[0.08em] uppercase text-accent-dark">For players</div>
          <h3 className="mb-3 text-[27px] font-extrabold tracking-[-0.015em] text-ink">Represented, not exposed.</h3>
          <p className="mb-7 max-w-[460px] text-[15px] leading-[1.6] text-muted">
            Your agent, your profile, flagged to the right opportunities — never
            listed for public browsing, and your agent decides when to put you
            forward.
          </p>
          <div className="flex gap-2.5">
            <Link href="/pricing" className="rounded-full bg-accent px-6.5 py-3.25 text-[15px] font-semibold text-ink">Learn more</Link>
            <Link href="/agents" className="rounded-full border border-line bg-white px-6.5 py-3.25 text-[15px] font-semibold text-ink">How it works</Link>
          </div>
        </div>
      </div>

      {/* ===== Directory preview ===== */}
      <div className="mx-auto max-w-[1180px] px-14 pt-26">
        <div className="mb-7 flex items-end justify-between">
          <div>
            <div className="mb-2.5 text-[12.5px] font-bold tracking-[0.08em] uppercase text-accent-dark">Live on the board</div>
            <h2 className="text-[32px] font-extrabold tracking-[-0.02em]">Inside the directory</h2>
          </div>
          <Link href="/agents" className="text-[15px] font-semibold text-accent">
            Browse the full directory →
          </Link>
        </div>
        <div className="overflow-hidden rounded-[20px] border border-line bg-white">
          {(previewAgents ?? []).map((agent, i) => (
            <div
              key={agent.name}
              className={`flex items-center gap-4 px-6.5 py-4.5 ${i < (previewAgents?.length ?? 0) - 1 ? "border-b border-line" : ""}`}
            >
              <div
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-[12.5px] font-bold text-white"
                style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}
              >
                {initials(agent.name)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[14.5px] font-bold">{agent.name}</div>
                <div className="truncate text-[13px] text-muted">
                  Represented by {agent.agency ?? "Independent"}
                </div>
              </div>
              <div className="hidden items-center gap-2 sm:flex">
                {(agent.regions ?? []).slice(0, 1).map((r: string) => <Chip key={r}>{r}</Chip>)}
                {(agent.specialisms ?? []).slice(0, 2).map((s: string) => <Chip key={s}>{s}</Chip>)}
              </div>
              <LockBadge />
            </div>
          ))}
        </div>
      </div>

      {/* ===== Open positions teaser ===== */}
      <div className="mx-auto max-w-[1180px] px-14 pt-26">
        <div className="mb-7 flex items-end justify-between">
          <div>
            <div className="mb-2.5 text-[12.5px] font-bold tracking-[0.08em] uppercase text-accent-dark">Posted by agents</div>
            <h2 className="text-[32px] font-extrabold tracking-[-0.02em]">Open positions</h2>
            <p className="mt-2 max-w-lg text-[14.5px] leading-[1.55] text-muted">
              Agents post what they&rsquo;re looking for — age range, transfer
              type, league — and pitch their 18+ clients straight into it.
              No club identity is ever asked for or shown.
            </p>
          </div>
          <Link href="/requests" className="text-[15px] font-semibold text-accent">
            See the full board →
          </Link>
        </div>

        {(openPositions ?? []).length === 0 ? (
          <div className="rounded-[20px] border border-dashed border-line bg-surface p-10 text-center">
            <h3 className="mb-2 text-[17px] font-bold">No open positions posted yet</h3>
            <p className="mx-auto mb-6 max-w-sm text-[14.5px] leading-[1.55] text-muted">
              This board fills up as agents post what they&rsquo;re looking
              for. Be the first — it takes a minute.
            </p>
            <Link href="/login" className="inline-block rounded-full bg-accent px-6 py-3 text-[14.5px] font-bold text-ink">
              Post a position
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {(openPositions ?? []).map((r) => (
              <div key={r.id} className="rounded-[20px] border border-line bg-white p-6">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[15px] font-extrabold text-ink">{r.position}</div>
                    <div className="mt-0.5 text-[12.5px] text-muted">
                      {[r.country, r.league].filter(Boolean).join(" · ") || "Location not specified"}
                    </div>
                  </div>
                  <span className="flex-shrink-0 rounded-full bg-accent-tint px-2.5 py-1 text-[11px] font-bold text-accent-dark">OPEN</span>
                </div>
                <div className="mb-4 flex flex-wrap gap-1.5">
                  {(r.min_age || r.max_age) && (
                    <span className="rounded-full bg-surface px-2.5 py-1 text-[12px] font-semibold text-muted">
                      Age {r.min_age ?? "?"}–{r.max_age ?? "?"}
                    </span>
                  )}
                  {r.transfer_type && (
                    <span className="rounded-full bg-surface px-2.5 py-1 text-[12px] font-semibold text-muted">
                      {TRANSFER_LABEL[r.transfer_type] ?? r.transfer_type}
                    </span>
                  )}
                  {r.budget_note && (
                    <span className="rounded-full bg-surface px-2.5 py-1 text-[12px] font-semibold text-muted">
                      {r.budget_note}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-line pt-3 text-[12.5px] text-muted">
                  <span>Posted by {r.posted_by_label || "an agent"}</span>
                  <span>{timeAgo(r.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ===== Trust / safeguarding ===== */}
      <div className="mx-auto max-w-[1180px] px-14 pt-22">
        <div className="flex items-start gap-7 rounded-[22px] bg-surface p-9">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl border border-line bg-white">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><path d="M12 3l8 3v5c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V6l8-3z" /><path d="M9 12l2 2 4-4" /></svg>
          </div>
          <div>
            <h3 className="mb-2 text-[18px] font-extrabold tracking-[-0.01em]">What TransferFloor doesn&rsquo;t do</h3>
            <p className="max-w-[880px] text-[14.5px] leading-[1.65] text-muted">
              TransferFloor never lists anyone under 18, and never facilitates
              contact with a minor. Agency-entered rosters stay gated to
              institutional accounts; the only players browsable by anyone
              are 18+ players who chose to list themselves. Open positions
              are agent-to-agent only, only 18+ clients can be proposed, and
              a club&rsquo;s identity is never asked for or stored.
            </p>
          </div>
        </div>
      </div>

      {/* ===== Final CTA ===== */}
      <div
        className="mx-14 mt-24 rounded-[28px] px-14 py-19 text-center"
        style={{ background: "radial-gradient(120% 160% at 50% 0%, #1A2A52 0%, #0B0E18 60%, #000 100%)" }}
      >
        <h2 className="mb-3.5 text-[40px] font-extrabold tracking-[-0.025em] text-white">
          Join the verified transfer marketplace.
        </h2>
        <p className="mb-8 text-base leading-[1.6] text-[#AEB4C4]">
          No account needed to browse. Book a call when you&rsquo;re ready to
          post or propose.
        </p>
        <div className="flex justify-center gap-3.5">
          <Link href="/pricing" className="rounded-full bg-accent px-6.5 py-3.5 text-[15px] font-semibold text-ink">Book a demo</Link>
          <Link href="/agents" className="rounded-full border border-white/28 bg-white/8 px-6.5 py-3.5 text-[15px] font-semibold text-white">Browse agents</Link>
        </div>
      </div>

      <div className="pt-12">
        <PublicFooter />
      </div>
    </div>
  );
}
