import Link from "next/link";
import { PolicyPageShell, PolicySection, PolicyNote } from "@/components/PolicyPageShell";

export default function PrivacyPage() {
  return (
    <PolicyPageShell
      eyebrow="Legal"
      title="Privacy Policy"
      subtitle="Last updated: draft, not yet finalised."
    >
      <PolicyNote>
        This is a working draft, not a lawyer-reviewed final version. It
        describes the data TransferFloor is intended to handle today but should
        not be relied on as a final privacy notice until reviewed by counsel
        (including under UK GDPR / EU GDPR, given our federation sources)
        and replaced with a dated, final version.
      </PolicyNote>

      <PolicySection title="1. What we collect">
        <p>
          <strong className="text-ink">Account data</strong>: email,
          account type (player/family, agent, institutional, or
          self-listing player), and organisation name where relevant.
        </p>
        <p>
          <strong className="text-ink">Agent &amp; licence data</strong>:
          sourced from national federation registers (the FA, KNVB, FIGC
          and FAI) — see{" "}
          <Link href="/data-sources" className="font-semibold text-accent-dark hover:underline">
            Data sources
          </Link>
          .
        </p>
        <p>
          <strong className="text-ink">Roster data</strong>: for free
          institutional and agent accounts, represented-player and -coach
          records entered by agencies.
        </p>
        <p>
          <strong className="text-ink">Self-listed player data</strong>:
          submitted directly by a player who is 18 or older and has chosen
          to list themselves — name, position, age, nationality, current
          club, and optionally a Transfermarkt profile link.
        </p>
        <p>
          <strong className="text-ink">Usage data</strong>: basic product
          usage needed to run the service (sign-ins, requests posted,
          subscription status).
        </p>
      </PolicySection>

      <PolicySection title="2. How we use it">
        <p>
          To run the directory and roster features, to show you the right
          data for your account tier, to operate billing once it&rsquo;s
          live, and to respond to support or safeguarding contacts. We
          don&rsquo;t sell personal data, and we don&rsquo;t use it for
          advertising.
        </p>
      </PolicySection>

      <PolicySection title="3. Who can see what">
        <p>
          Base directory listings (agent name, agency, country, region,
          specialism) are visible to any signed-in account. Licence status
          and minors-authorisation are free for any signed-in account.
          Represented-player and -coach roster detail is visible only to
          free institutional accounts and to the agency that owns the
          record. Self-listed player profiles are visible to any signed-in
          account once the player has opted in and been verified or
          subscribed — see{" "}
          <Link href="/trust-safety" className="font-semibold text-accent-dark hover:underline">
            Trust &amp; Safety
          </Link>
          .
        </p>
      </PolicySection>

      <PolicySection title="4. Children's data">
        <p>
          We do not publish individual minor profiles or rosters. The only
          minor-related data shown publicly is an agent-level
          minors-authorisation flag sourced from federation records. Full
          detail is in our{" "}
          <Link href="/safeguarding" className="font-semibold text-accent-dark hover:underline">
            Safeguarding policy
          </Link>
          .
        </p>
      </PolicySection>

      <PolicySection title="5. Retention">
        <p>
          We keep account and roster data for as long as the account is
          active, plus a reasonable period after closure for legal and
          operational purposes. A final version of this policy will give
          specific retention periods per data type.
        </p>
      </PolicySection>

      <PolicySection title="6. Your rights">
        <p>
          Subject to applicable law, you can ask us to access, correct or
          delete your personal data, or to export it. Contact{" "}
          <Link href="/contact" className="font-semibold text-accent-dark hover:underline">
            us
          </Link>{" "}
          to make a request.
        </p>
      </PolicySection>

      <PolicySection title="7. Cookies">
        <p>
          We use the minimum needed to keep you signed in and the product
          working — no third-party advertising or tracking cookies today.
        </p>
      </PolicySection>

      <PolicySection title="8. Changes to this policy">
        <p>
          We may update this policy as the product changes. Material
          changes will be reflected here with an updated date.
        </p>
      </PolicySection>

      <PolicySection title="9. Contact">
        <p>
          Questions about this policy, or a data request:{" "}
          <Link href="/contact" className="font-semibold text-accent-dark hover:underline">
            Contact us
          </Link>
          .
        </p>
      </PolicySection>
    </PolicyPageShell>
  );
}
