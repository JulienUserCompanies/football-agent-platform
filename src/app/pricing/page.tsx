import Link from "next/link";

const tiers = [
  {
    id: "family_readonly",
    name: "Players and Family",
    audience: "For players and parents/guardians",
    blurb:
      "Read-only verified data on any agent, for anyone of any age. No messaging or contact features with agents.",
    account: "Held by a parent or guardian when the player is under 18.",
    features: [
      "Licence status for any listed agent",
      "FA, KNVB, FIGC and FAI registration number",
      "Minors-authorisation flag",
    ],
    recommended: false,
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg>
    ),
  },
  {
    id: "institutional_basic",
    name: "Institutional",
    audience: "For clubs, academies and agencies",
    blurb:
      "Full search and filtering across every listed agent, for organisations that need to find the right agent fast.",
    account: "Organisation account.",
    features: [
      "Unlimited directory search and filtering",
      "Filter by region, specialism and licence status",
      "Minors-authorisation filter",
    ],
    recommended: true,
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h2M8 12h2M8 16h2M14 8h2M14 12h2M14 16h2" /></svg>
    ),
  },
  {
    id: "institutional_pro",
    name: "Institutional + export",
    audience: "For clubs, academies and agencies",
    blurb: "Everything in Institutional, built for teams that need the data outside the platform too.",
    account: "Organisation account.",
    features: ["Everything in Institutional", "CSV export", "API access"],
    recommended: false,
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="1.8"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 10v6M9 13l3 3 3-3" /></svg>
    ),
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-bg">
      <div className="flex items-center justify-between border-b border-line bg-white px-14 py-5.5">
        <Link href="/" className="flex items-center gap-2.5">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="var(--color-accent-dark)" strokeWidth="1.6" />
            <path d="M12 7l3.5 2.5-1.3 4.1h-4.4L8.5 9.5 12 7z" fill="var(--color-accent-dark)" />
          </svg>
          <span className="font-display text-[17px] font-extrabold">
            Agent<span className="text-accent-dark">Index</span>
          </span>
        </Link>
        <Link href="/agents" className="text-[14.5px] font-semibold text-muted hover:text-ink">
          Browse the directory
        </Link>
      </div>

      <div className="mx-auto max-w-[1180px] px-14 py-20">
        <div className="mx-auto mb-14 max-w-xl text-center">
          <div className="mb-2.5 text-[12.5px] font-bold tracking-[0.08em] uppercase text-accent-dark">Pricing</div>
          <h1 className="mb-3.5 font-display text-[34px] font-extrabold tracking-[-0.02em]">
            One register, priced for who&rsquo;s using it.
          </h1>
          <p className="text-[15.5px] leading-[1.55] text-muted">
            Pricing is not yet set — this page lists what each tier includes.
            Billing isn&apos;t wired up yet, so creating an account below
            takes no payment.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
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
              <p className="mt-4 text-[14.5px] leading-[1.55] text-ink">{tier.blurb}</p>
              <ul className="mt-5 flex flex-col gap-2.5">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-[13.5px] leading-[1.4] text-ink">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-dark)" strokeWidth="2.2" className="mt-0.5 flex-shrink-0"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
                    {feature}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[12px] text-muted">{tier.account}</p>
              <Link
                href="/login"
                className={`mt-7 inline-block rounded-full px-5 py-3 text-center text-[14px] font-bold ${
                  tier.recommended
                    ? "bg-accent text-ink"
                    : "border border-line bg-white text-ink"
                }`}
              >
                Create account
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
