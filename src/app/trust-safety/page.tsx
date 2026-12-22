import Link from "next/link";
import { PolicyPageShell, PolicySection } from "@/components/PolicyPageShell";

export default function TrustSafetyPage() {
  return (
    <PolicyPageShell
      eyebrow="Trust & Safety"
      title="How we keep the register honest"
      subtitle="Verification, access and reporting — what each part of TransferFloor actually checks, and what it doesn't."
    >
      <PolicySection title="Licence verification">
        <p>
          Every agent listed on TransferFloor is checked against a national
          federation register — currently the FA, KNVB, FIGC and FAI. The
          licence status, licensing body and registration number shown on
          an agent&rsquo;s profile come directly from that source, not from
          the agent themselves.
        </p>
        <p>
          A listing appearing on TransferFloor does not mean we endorse or
          vouch for that agent — it means we&rsquo;ve matched their details
          against a federation register. See{" "}
          <Link href="/data-sources" className="font-semibold text-accent-dark hover:underline">
            Data sources
          </Link>{" "}
          for exactly how and how often that check runs.
        </p>
      </PolicySection>

      <PolicySection title="What's free vs. gated">
        <p>
          Browsing the directory — name, agency, country, region and
          specialism — is free to anyone. Licence status and
          minors-authorisation are visible to any signed-in account,
          including a free player/family account.
        </p>
        <p>
          A represented-player roster (who an agency actually works with) is
          different: that detail is gated to a free institutional account,
          or visible to the agency itself. We don&rsquo;t list those
          agency-entered rosters for public browsing — aggregate counts
          (how many players, which clubs) stay visible, but the individual
          roster does not.
        </p>
        <p>
          Separately, a player can choose to list their own profile on{" "}
          <Link href="/players" className="font-semibold text-accent-dark hover:underline">
            Browse players
          </Link>
          , visible to any signed-in account. That&rsquo;s opt-in, by the
          player themselves, 18+ only, and unrelated to any agency roster —
          see{" "}
          <Link href="/pricing" className="font-semibold text-accent-dark hover:underline">
            Pricing
          </Link>{" "}
          for how a player gets listed.
        </p>
      </PolicySection>

      <PolicySection title="Minors">
        <p>
          TransferFloor surfaces a minors-authorisation flag sourced from
          federation data, and nothing more — we don&rsquo;t publish rosters
          of individual minors, and we don&rsquo;t provide any way to
          contact a minor through the platform. Full detail is in our{" "}
          <Link href="/safeguarding" className="font-semibold text-accent-dark hover:underline">
            Safeguarding policy
          </Link>
          .
        </p>
      </PolicySection>

      <PolicySection title="Reporting a problem">
        <p>
          If a licence status looks wrong, a listing looks fraudulent, or
          something else needs our attention, use{" "}
          <Link href="/contact" className="font-semibold text-accent-dark hover:underline">
            Contact
          </Link>{" "}
          — safeguarding concerns have their own address and are treated as
          urgent.
        </p>
      </PolicySection>
    </PolicyPageShell>
  );
}
