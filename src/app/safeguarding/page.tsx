import Link from "next/link";
import { PolicyPageShell, PolicySection, PolicyNote } from "@/components/PolicyPageShell";

export default function SafeguardingPage() {
  return (
    <PolicyPageShell
      eyebrow="Safeguarding"
      title="Safeguarding policy"
      subtitle="Football agency work regularly involves minors. Here's what TransferFloor does — and deliberately doesn't do — around that."
    >
      <PolicyNote>
        This page is about what TransferFloor itself shows and controls. It is
        not a substitute for a club&rsquo;s or agency&rsquo;s own
        safeguarding policy, and it does not replace reporting a concern to
        the relevant national federation or child-protection body — see
        &ldquo;Reporting a concern&rdquo; below.
      </PolicyNote>

      <PolicySection title="Our position">
        <p>
          TransferFloor does not list individual minors, does not publish
          rosters of represented minors, and provides no feature for
          contacting a minor directly through the platform. We show a
          minors-authorisation flag at the agent level only — whether an
          agent&rsquo;s licence permits them to act for clients under 18 —
          sourced from federation data.
        </p>
        <p>
          A player/family account can look up any agent&rsquo;s licence and
          minors-authorisation status for free, specifically so a parent or
          guardian can check an agent out before any conversation happens
          off-platform.
        </p>
      </PolicySection>

      <PolicySection title="What the minors-authorisation flag means — and doesn't">
        <p>
          A &ldquo;minors authorised&rdquo; flag reflects what the licensing
          federation has on record. It is not a background check, not a DBS
          or equivalent vetting result, and not a guarantee of conduct. It
          tells you the agent is permitted to act for under-18 clients under
          their licence — nothing more.
        </p>
      </PolicySection>

      <PolicySection title="Gated roster data">
        <p>
          Agency-entered represented-player rosters are gated to free
          institutional accounts or the agency&rsquo;s own account, not
          shown to the general public. This is deliberate: it keeps a
          searchable, browsable list of young players from existing anywhere
          on the open internet by way of this site.
        </p>
      </PolicySection>

      <PolicySection title="Player self-listing is 18+ only">
        <p>
          Separately, a player can choose to list their own profile so
          agents and clubs can find them. This is opt-in, by the player
          themselves, and restricted to adults: the system enforces 18+ at
          signup, and nobody under 18 can create or appear in a self-listed
          player profile, regardless of what any agency roster says
          elsewhere.
        </p>
      </PolicySection>

      <PolicySection title="Reporting a concern">
        <p>
          If something on TransferFloor raises a safeguarding concern, email{" "}
          <a href="mailto:safeguarding@transferfloor.com" className="font-semibold text-accent-dark hover:underline">
            safeguarding@transferfloor.com
          </a>{" "}
          — see{" "}
          <Link href="/contact" className="font-semibold text-accent-dark hover:underline">
            Contact
          </Link>{" "}
          for other ways to reach us.
        </p>
        <p>
          For an urgent or active safeguarding concern involving a child in
          football, contact the relevant national federation directly, or —
          in England — the NSPCC&rsquo;s Child Protection in Sport Unit
          (CPSU). Do not wait on a reply from us for anything urgent.
        </p>
      </PolicySection>
    </PolicyPageShell>
  );
}
