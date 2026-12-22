import Link from "next/link";
import { PolicyPageShell, PolicySection } from "@/components/PolicyPageShell";

export default function DataSourcesPage() {
  return (
    <PolicyPageShell
      eyebrow="Data sources"
      title="Where the data comes from"
      subtitle="What's sourced from federation registers, what's free to browse, and how to flag something that looks wrong."
    >
      <PolicySection title="Federation registers">
        <p>
          Agent licence data on TransferFloor is matched against national
          federation registers of licensed football agents. The federations
          currently covered are:
        </p>
        <ul className="ml-5 flex list-disc flex-col gap-1.5">
          <li>The FA (England)</li>
          <li>KNVB (Netherlands)</li>
          <li>FIGC (Italy)</li>
          <li>FAI (Republic of Ireland)</li>
        </ul>
        <p>
          For each matched agent, we show licence status, licensing body and
          registration number as published by that federation.
        </p>
      </PolicySection>

      <PolicySection title="What's free to browse">
        <p>
          The base directory — agent name, agency, country, region and
          specialism — is free for anyone to browse without an account.
          Licence status and minors-authorisation require a free account to
          view.
        </p>
      </PolicySection>

      <PolicySection title="What's gated">
        <p>
          Represented-player and -coach rosters, including names and market
          detail, are gated to free institutional accounts or the
          agency&rsquo;s own account — no payment required. Aggregate figures — how many clients,
          which clubs — stay visible publicly without exposing the
          individual roster. See{" "}
          <Link href="/trust-safety" className="font-semibold text-accent-dark hover:underline">
            Trust &amp; Safety
          </Link>{" "}
          for why.
        </p>
      </PolicySection>

      <PolicySection title="Player listings">
        <p>
          Player profiles on{" "}
          <Link href="/players" className="font-semibold text-accent-dark hover:underline">
            Browse players
          </Link>{" "}
          are self-submitted by the player, 18 or older, who chose to list
          themselves — never scraped or entered by anyone else. A
          Transfermarkt-linked submission is checked by hand against the
          player&rsquo;s stated details before it goes live for free;
          without a verified Transfermarkt profile, a listing requires a
          paid subscription instead.
        </p>
      </PolicySection>

      <PolicySection title="How current the data is">
        <p>
          Federation registers are checked periodically rather than in
          real time — an agent&rsquo;s status here can lag behind a very
          recent change at the federation itself. If a licence status or
          listing looks wrong or out of date, please flag it rather than
          relying on it for a time-sensitive decision.
        </p>
      </PolicySection>

      <PolicySection title="Reporting an inaccuracy">
        <p>
          Email{" "}
          <a href="mailto:data@transferfloor.com" className="font-semibold text-accent-dark hover:underline">
            data@transferfloor.com
          </a>{" "}
          with the agent or record in question and what looks incorrect —
          see{" "}
          <Link href="/contact" className="font-semibold text-accent-dark hover:underline">
            Contact
          </Link>{" "}
          for other ways to reach us.
        </p>
      </PolicySection>
    </PolicyPageShell>
  );
}
