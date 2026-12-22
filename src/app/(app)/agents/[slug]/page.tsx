import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ClaimButton from "./ClaimButton";

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default async function AgentDetailPage({
  params,
}: PageProps<"/agents/[slug]">) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: agent } = await supabase
    .from("agents")
    .select(
      "id, slug, name, agency, regions, specialisms, website, country, auto_created, claimed, claimed_by_profile_id"
    )
    .eq("slug", slug)
    .single();

  if (!agent) notFound();

  // RLS on agent_verification requires only a signed-in account (free for
  // everyone) — no row back here means "not signed in", not "agent has no
  // verification data".
  const { data: verification } = await supabase
    .from("agent_verification")
    .select(
      "license_body, license_status, reg_number, license_source, checked_on, minors_authorised, minors_authorised_until, bio, featured"
    )
    .eq("agent_id", agent.id)
    .maybeSingle();

  // agency_clients is gated to institutional accounts (free) and the owning
  // agent (see the agency_clients_select_gated RLS policy), so a raw count
  // here would read 0 for everyone else. agency_roster_summary is a
  // SECURITY DEFINER aggregate that bypasses RLS and keeps this teaser
  // number public.
  let clientRosterCount = 0;
  if (agent.agency) {
    const { data: summaryRows } = await supabase.rpc("agency_roster_summary", {
      p_agency: agent.agency,
    });
    const summary = summaryRows?.[0] as
      | { player_count: number; coach_count: number }
      | undefined;
    clientRosterCount = (summary?.player_count ?? 0) + (summary?.coach_count ?? 0);
  }

  // Public, non-sensitive badge — license category + checked status only.
  // Reg number / minors-authorisation stay behind the sign-in gate below.
  const { data: badgeRows } = await supabase.rpc("agent_verification_badge", {
    p_agent_id: agent.id,
  });
  const badge = badgeRows?.[0] as
    | { license_body: string | null; license_status: string | null; is_checked: boolean }
    | undefined;

  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user ?? null;
  let canOfferClaim = false;
  let hasPendingClaim = false;
  if (user && !agent.claimed) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("account_type")
      .eq("id", user.id)
      .single();
    canOfferClaim = profile?.account_type === "agent";

    if (canOfferClaim) {
      const { data: myClaim } = await supabase
        .from("agent_claims")
        .select("id")
        .eq("agent_id", agent.id)
        .eq("profile_id", user.id)
        .eq("status", "pending")
        .maybeSingle();
      hasPendingClaim = !!myClaim;
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-10 py-9">
      <div className="mb-5 text-[13px] font-semibold text-muted">
        <Link href="/agents">Home / Directory</Link> / <span className="text-ink">{agent.name}</span>
      </div>

      <div className="flex items-start justify-between gap-6 rounded-2xl border border-line bg-white p-7">
        <div className="flex gap-5">
          <div className="flex h-19 w-19 flex-shrink-0 items-center justify-center rounded-full bg-accent text-2xl font-bold text-ink">
            {initials(agent.name)}
          </div>
          <div>
            <h1 className="mb-2 font-display text-[26px] font-extrabold tracking-[-0.015em]">{agent.name}</h1>
            <div className="mb-2.5 text-sm text-muted">
              {agent.agency ?? "Independent"}
              {agent.country ? ` · ${agent.country}` : ""}
            </div>
            <div className="mb-2.5 flex flex-wrap gap-2">
              {agent.auto_created && (
                <span className="inline-block rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                  Agency entry — not federation-verified
                </span>
              )}
              {!agent.auto_created && badge?.is_checked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent-tint px-2.5 py-1 text-xs font-semibold text-accent-dark">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                  {badge.license_body ?? "Licensed agent"}
                </span>
              )}
              {!agent.auto_created && !badge?.is_checked && (
                <span className="inline-block rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-muted">
                  Verification pending
                </span>
              )}
              {agent.claimed && (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent-tint px-2.5 py-1 text-xs font-semibold text-accent-dark">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                  Claimed
                </span>
              )}
              {!agent.claimed && canOfferClaim && (
                <ClaimButton agentId={agent.id} alreadyPending={hasPendingClaim} />
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {(agent.regions ?? []).map((r: string) => (
                <span key={r} className="rounded-full bg-accent-tint px-2.5 py-1 text-xs font-semibold text-accent-dark">
                  {r}
                </span>
              ))}
              {(agent.specialisms ?? []).map((s: string) => (
                <span key={s} className="rounded-full bg-accent-tint px-2.5 py-1 text-xs font-semibold text-accent-dark">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-shrink-0 gap-2.5">
          <button
            className="flex h-9.5 w-9.5 items-center justify-center rounded-[11px] border border-line bg-white text-muted"
            aria-label="Save"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M6 4h12v16l-6-3.5L6 20V4z" />
            </svg>
          </button>
          <button
            className="flex h-9.5 w-9.5 items-center justify-center rounded-[11px] border border-line bg-white text-muted"
            aria-label="Share"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" />
              <path d="M8.2 10.7l7.6-4.4M8.2 13.3l7.6 4.4" />
            </svg>
          </button>
        </div>
      </div>

      {/* at a glance */}
      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Tile label="Agency" value={agent.agency ?? "Independent"} />
        {agent.country ? (
          <Link href={`/agents?country=${encodeURIComponent(agent.country)}`} className="rounded-2xl border border-line bg-white p-4 hover:border-accent">
            <div className="mb-1 text-xs text-muted">Country</div>
            <div className="text-[13.5px] font-bold text-accent-dark">{agent.country} →</div>
          </Link>
        ) : (
          <Tile label="Country" value="—" />
        )}
        <Tile label="Specialism" value={(agent.specialisms ?? [])[0] ?? "—"} />
        <div className="relative overflow-hidden rounded-2xl border border-line bg-white p-4">
          <div className="mb-1 text-xs text-muted">Licence status</div>
          {agent.auto_created ? (
            <div className="text-[13.5px] font-bold text-muted">N/A — agency entry</div>
          ) : verification ? (
            <div className="text-[13.5px] font-bold">
              {verification.license_status} &middot; {verification.reg_number ?? "—"}
            </div>
          ) : (
            <>
              <div className="select-none text-[13.5px] font-bold blur-[4px]">Active &middot; FA2381</div>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#6E6E73"
                strokeWidth="2.2"
                className="absolute right-4 top-4"
              >
                <rect x="5" y="10" width="14" height="9" rx="2" />
                <path d="M8 10V7a4 4 0 018 0v3" />
              </svg>
            </>
          )}
        </div>
      </div>

      {agent.auto_created ? (
        <div className="mt-5 rounded-2xl border border-line bg-white p-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">
            About this entry
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted">
            This entry was created automatically from {agent.agency}&rsquo;s
            publicly listed client roster. It is not a registered individual
            agent and has not been checked against any national football
            association&rsquo;s intermediary register, so there is no
            licence status to show here.
          </p>
        </div>
      ) : verification ? (
        <div className="mt-5 rounded-2xl border border-line bg-white p-6">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-muted">
            Verification
          </h2>
          <dl className="space-y-3 text-sm">
            <Row label="License body" value={verification.license_body} />
            <Row label="License status" value={verification.license_status} />
            <Row label="Registration number" value={verification.reg_number ?? "—"} />
            <Row
              label="Authorised to represent minors"
              value={
                verification.minors_authorised
                  ? `Yes (until ${verification.minors_authorised_until})`
                  : "No"
              }
            />
            <Row label="Source" value={`${verification.license_source} (checked ${verification.checked_on})`} />
            {verification.bio && <Row label="Notes" value={verification.bio} />}
          </dl>
          <p className="mt-4 text-xs text-muted">
            Informational only. This does not facilitate contact with anyone
            under 18, regardless of an agent&apos;s minors-authorisation
            status — minors are never listed or contactable on TransferFloor.
          </p>
        </div>
      ) : (
        <div
          className="mt-5 rounded-2xl border border-line bg-surface p-10 text-center"
          style={{ background: "linear-gradient(180deg, #FFFFFF, #F5F5F7)" }}
        >
          <div className="mx-auto mb-4.5 flex h-13 w-13 items-center justify-center rounded-2xl bg-accent-tint">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8">
              <rect x="5" y="10" width="14" height="9" rx="2" />
              <path d="M8 10V7a4 4 0 018 0v3" />
            </svg>
          </div>
          <h2 className="mb-2 font-display text-lg font-extrabold">
            License status, registration number and minors-authorisation are
            available to subscribers
          </h2>
          <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-muted">
            Subscribing unlocks this agent&rsquo;s full verification record,
            re-checked against their national federation&rsquo;s public
            register.
          </p>
          <div className="flex justify-center gap-3">
            <Link href="/pricing" className="rounded-full bg-accent px-5.5 py-3 text-[14.5px] font-bold text-ink">
              See institutional pricing
            </Link>
            <Link href="/pricing" className="rounded-[10px] bg-accent-tint px-5.5 py-3 text-[14.5px] font-bold text-accent-dark">
              See family pricing
            </Link>
          </div>
        </div>
      )}

      {/* clubs dealt with — real data when the agency's roster has been imported, honest empty state otherwise */}
      <div className="mt-5 rounded-2xl border border-line bg-white p-6.5">
        <h3 className="mb-1 text-[15.5px] font-extrabold">Clubs this agent deals with</h3>
        {clientRosterCount > 0 ? (
          <>
            <p className="text-sm leading-relaxed text-muted">
              {agent.agency} represents {clientRosterCount} player{clientRosterCount === 1 ? "" : "s"}
              {" "}and coaching staff across multiple clubs.
            </p>
            <Link
              href={`/agencies/${encodeURIComponent(agent.agency!)}`}
              className="mt-3 inline-block rounded-full bg-accent px-5 py-2.5 text-[13.5px] font-bold text-ink"
            >
              View client roster & map
            </Link>
          </>
        ) : (
          <p className="text-sm leading-relaxed text-muted">
            Club placement data isn&rsquo;t tracked yet for this agency.
          </p>
        )}
      </div>

      {agent.agency && (
        <div className="mt-5 rounded-2xl border border-line bg-white p-6.5">
          <h3 className="mb-2.5 text-[15.5px] font-extrabold">About {agent.agency}</h3>
          <p className="max-w-2xl text-sm leading-relaxed text-muted">
            {agent.website ? (
              <>
                Find out more at{" "}
                <a href={agent.website} className="font-semibold text-accent-dark" target="_blank" rel="noreferrer">
                  {agent.website}
                </a>
                .
              </>
            ) : (
              "No further agency details are listed yet."
            )}
          </p>
        </div>
      )}

      <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl bg-accent-tint px-6 py-4 text-[12.5px] leading-relaxed text-accent-dark sm:flex-row sm:items-center">
        <span className="max-w-2xl">
          This directory lists agents, plus players who&rsquo;ve opted in to
          be found. Nobody under 18 is ever listed or contactable here.
        </span>
      </div>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <div className="mb-1 text-xs text-muted">{label}</div>
      <div className="text-[13.5px] font-bold">{value}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  );
}
