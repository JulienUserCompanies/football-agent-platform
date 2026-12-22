import Link from "next/link";
import { PolicyPageShell, PolicySection } from "@/components/PolicyPageShell";

export default function AboutPage() {
  return (
    <PolicyPageShell
      eyebrow="About"
      title="A verified register, not another directory."
      subtitle="TransferFloor exists so clubs, agents and players can check who they're dealing with before a conversation goes any further."
    >
      <PolicySection title="Why we built this">
        <p>
          Football has no shortage of agent directories. What it lacks is a
          register that checks itself: licence status pulled from the
          national federations that actually issue it, refreshed on a
          schedule, and shown plainly next to every agent&rsquo;s name.
        </p>
        <p>
          TransferFloor started from a simple question — &ldquo;is this person
          actually licensed?&rdquo; — and built the rest of the product
          around answering it quickly and honestly.
        </p>
      </PolicySection>

      <PolicySection title="Who it's for">
        <p>
          <strong className="text-ink">Clubs &amp; institutions</strong> get
          a searchable, filterable register of licensed agents, with
          minors-authorisation and licence status visible before first
          contact.
        </p>
        <p>
          <strong className="text-ink">Agents</strong> get a free, accurate
          listing checked against federation data, plus a requests board for
          open positions that match their regions and specialisms.
        </p>
        <p>
          <strong className="text-ink">Players &amp; families</strong> get
          free, read-only access to any agent&rsquo;s licence status —
          enough to check someone out before a meeting, with no messaging or
          contact features attached.
        </p>
      </PolicySection>

      <PolicySection title="Where we are">
        <p>
          TransferFloor is early. &ldquo;TransferFloor&rdquo; is a working name,
          not a final brand, and some things on this site — billing,
          contact forms — are intentionally unfinished rather than faked.
          What is live is the data: the directory and licence information
          are checked against real federation registers today.
        </p>
        <p>
          See{" "}
          <Link href="/data-sources" className="font-semibold text-accent-dark hover:underline">
            Data sources
          </Link>{" "}
          for exactly which registers we use, and{" "}
          <Link href="/trust-safety" className="font-semibold text-accent-dark hover:underline">
            Trust &amp; Safety
          </Link>{" "}
          for how verification and access are handled.
        </p>
      </PolicySection>

      <PolicySection title="Get in touch">
        <p>
          Questions, corrections, or something to flag?{" "}
          <Link href="/contact" className="font-semibold text-accent-dark hover:underline">
            Contact us
          </Link>
          .
        </p>
      </PolicySection>
    </PolicyPageShell>
  );
}
