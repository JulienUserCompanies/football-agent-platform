import Link from "next/link";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

const tiers = [
  {
    id: "institutional",
    name: "Institutional",
    audience: "For clubs, academies and agencies",
    price: "Free",
    blurb:
      "Full search and filtering across every listed agent, plus represented-player rosters — no payment required.",
    account: "Organisation account.",
    features: [
      "Unlimited directory search and filtering",
      "Filter by region, specialism and licence status",
      "Full represented-player roster access",
      "World map of represented clubs",
    ],
    recommended: true,
    cta: "Create free account",
    ctaHref: "/login",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h2M8 12h2M8 16h2M14 8h2M14 12h2M14 16h2" /></svg>
    ),
  },
  {
    id: "agent",
    name: "Agent",
    audience: "For football agents",
    price: "Free",
    blurb:
      "A free, accurate listing checked against federation data, plus the requests board — post positions and propose your own clients.",
    account: "Agency account.",
    features: [
      "Federation-checked licence listing",
      "Post and respond to open positions",
      "Propose your own 18+ clients",
      "Claim your auto-created profile",
    ],
    recommended: false,
    cta: "Create free account",
    ctaHref: "/login",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg>
    ),
  },
  {
    id: "player",
    name: "Player",
    audience: "For players, 18 or over",
    price: "Free, or $4.9/mo",
    blurb:
      "Get discovered by agents and clubs searching AgentIndex for new players. Free if your Transfermarkt profile checks out; $4.9/month if not.",
    account: "Player account — must be held by the player, 18 or older.",
    features: [
      "Listed on Browse players",
      "Free with a verified Transfermarkt profile",
      "24–48h review on submission",
      "$4.9/month if no Transfermarkt match",
    ],
    recommended: false,
    cta: "List yourself",
    ctaHref: "/players/join",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><circle cx="12" cy="8" r="4" /><path d="M5 20c0-4.4 3.1-7 7-7s7 2.6 7 7" /><path d="M9 8l2 2 4-4" /></svg>
    ),
  },
  {
    id: "family_readonly",
    name: "Players and Family",
    audience: "For a parent/guardian checking an agent",
    price: "Free",
    blurb:
      "Read-only verified licence data on any agent, for anyone of any age. No messaging or contact features with agents.",
    account: "Held by a parent or guardian when the player is under 18.",
    features: [
      "Licence status for any listed agent",
      "FA, KNVB, FIGC and FAI registration number",
      "Minors-authorisation flag",
    ],
    recommended: false,
    cta: "Create free account",
    ctaHref: "/login",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><rect x="5" y="10" width="14" height="9" rx="2" /><path d="M8 10V7a4 4 0 018 0v3" /></svg>
    ),
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-bg">
      <PublicHeader />

      <div className="mx-auto max-w-[1180px] px-14 py-20">
        <div className="mx-auto mb-14 max-w-xl text-center">
          <div className="mb-2.5 text-[12.5px] font-bold tracking-[0.08em] uppercase text-accent-dark">Pricing</div>
          <h1 className="mb-3.5 font-display text-[34px] font-extrabold tracking-[-0.02em]">
            Free for clubs and agents. Players opt in.
          </h1>
          <p className="text-[15.5px] leading-[1.55] text-muted">
            Institutional and agent access is free, full stop. The only
            tier that can involve a fee is a player choosing to list
            themselves — and even that&rsquo;s free with a verified
            Transfermarkt profile. Billing isn&apos;t wired up to a real
            payment processor yet, so nothing below takes an actual
            payment today.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {tiers.map((tier) => (
            <div
              key={tier.id}
              className={`flex flex-col rounded-[22px] bg-white p-8 shadow-[0_1px_2px_rgba(16,24,40,.04),0_1px_3px_rgba(16,24,40,.06)] ${
                tier.recommended ? "border-2 border-accent" : "border border-line"
              }`}
            >
              {tier.recommended && (
                <span className="mb-4 inline-flex w-fit items-center rounded-full bg-accent-tint px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-accent-dark">
                  Most popular
                </span>
              )}
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-[14px] bg-accent-tint">
                {tier.icon}
              </div>
              <h2 className="font-display text-[19px] font-extrabold tracking-[-0.01em]">{tier.name}</h2>
              <p className="mt-1 text-[12.5px] text-muted">{tier.audience}</p>
              <p className="mt-2.5 text-[15px] font-bold text-accent-dark">{tier.price}</p>
              <p className="mt-3 text-[13.5px] leading-[1.5] text-ink">{tier.blurb}</p>
              <ul className="mt-5 flex flex-col gap-2.5">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-[13px] leading-[1.4] text-ink">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="2.2" className="mt-0.5 flex-shrink-0"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
                    {feature}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[12px] text-muted">{tier.account}</p>
              <Link
                href={tier.ctaHref}
                className={`mt-7 inline-block rounded-full px-5 py-3 text-center text-[14px] font-bold ${
                  tier.recommended
                    ? "bg-accent text-ink"
                    : "border border-line bg-white text-ink"
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
