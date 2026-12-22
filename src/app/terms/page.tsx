import Link from "next/link";
import { PolicyPageShell, PolicySection, PolicyNote } from "@/components/PolicyPageShell";

export default function TermsPage() {
  return (
    <PolicyPageShell
      eyebrow="Legal"
      title="Terms of Service"
      subtitle="Last updated: draft, not yet finalised."
    >
      <PolicyNote>
        This is a working draft, not a lawyer-reviewed final version. It
        describes how TransferFloor is intended to operate today but should not
        be relied on as binding legal terms until reviewed by counsel and
        replaced with a dated, final version.
      </PolicyNote>

      <PolicySection title="1. Acceptance of these terms">
        <p>
          By creating an account or using TransferFloor, you agree to these
          terms. If you don&rsquo;t agree, please don&rsquo;t use the
          service.
        </p>
      </PolicySection>

      <PolicySection title="2. What TransferFloor is">
        <p>
          TransferFloor is a directory of football agents checked against
          national federation registers, together with an institutional
          roster-access feature and a requests board for open positions. It
          is not itself a football agency, and it does not broker,
          negotiate or guarantee any deal between users.
        </p>
      </PolicySection>

      <PolicySection title="3. Accounts">
        <p>
          You need an account to see licence status, minors-authorisation,
          or any gated data. Account types include player/family
          (read-only), agent, institutional, and player (self-listing).
          You&rsquo;re responsible for keeping your account credentials
          secure and for what happens under your account.
        </p>
        <p>
          A player/family account must be held by the player themselves if
          they are 18 or older, or by a parent or guardian on behalf of a
          player under 18. A self-listing player account may only be opened
          and used by a player who is themselves 18 or older — we don&rsquo;t
          accept self-listings on behalf of a minor under any circumstances.
        </p>
      </PolicySection>

      <PolicySection title="4. Subscriptions & billing">
        <p>
          Institutional and agent accounts are free — there is no paid tier
          for clubs, academies or agents. A self-listing player account is
          free if their Transfermarkt profile is submitted and verified by
          us; otherwise, or if we can&rsquo;t verify it, a $4.9/month
          subscription is required to stay listed and discoverable. See our{" "}
          <Link href="/pricing" className="font-semibold text-accent-dark hover:underline">
            Pricing
          </Link>{" "}
          page for details. Billing is not yet wired into a real payment
          processor — this section will describe renewal, cancellation and
          refund terms in full once it is.
        </p>
      </PolicySection>

      <PolicySection title="5. Acceptable use">
        <p>
          You agree not to scrape or bulk-export data beyond what your
          account tier permits, not to misuse any gated roster data you can
          see, not to misrepresent your identity or organisation, and not to
          use TransferFloor in any way that could put a minor at risk.
        </p>
      </PolicySection>

      <PolicySection title="6. Data accuracy">
        <p>
          Licence data is sourced from national federation registers and
          refreshed periodically, not in real time — see{" "}
          <Link href="/data-sources" className="font-semibold text-accent-dark hover:underline">
            Data sources
          </Link>
          . We make reasonable efforts to keep listings accurate but
          don&rsquo;t guarantee that every detail is current, and a listing
          on TransferFloor is not an endorsement of any agent.
        </p>
      </PolicySection>

      <PolicySection title="7. Intellectual property">
        <p>
          The TransferFloor product, design and underlying software are owned
          by us or our licensors. Federation-sourced licence data remains
          subject to the rights of the originating federation.
        </p>
      </PolicySection>

      <PolicySection title="8. Termination">
        <p>
          We may suspend or close an account that breaches these terms,
          particularly around acceptable use or safeguarding. You can close
          your own account at any time via{" "}
          <Link href="/contact" className="font-semibold text-accent-dark hover:underline">
            Contact
          </Link>
          .
        </p>
      </PolicySection>

      <PolicySection title="9. Limitation of liability">
        <p>
          TransferFloor is provided as-is, without warranty that listings,
          licence statuses or roster data are complete or error-free. To the
          extent permitted by law, we aren&rsquo;t liable for decisions made
          in reliance on data shown on the platform.
        </p>
      </PolicySection>

      <PolicySection title="10. Governing law">
        <p>To be confirmed before this draft is finalised.</p>
      </PolicySection>

      <PolicySection title="11. Changes to these terms">
        <p>
          We may update these terms as the product changes. Material changes
          will be reflected here with an updated date.
        </p>
      </PolicySection>

      <PolicySection title="12. Contact">
        <p>
          Questions about these terms:{" "}
          <Link href="/contact" className="font-semibold text-accent-dark hover:underline">
            Contact us
          </Link>
          .
        </p>
      </PolicySection>
    </PolicyPageShell>
  );
}
