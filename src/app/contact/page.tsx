import Link from "next/link";
import { PolicyPageShell, PolicySection, PolicyNote } from "@/components/PolicyPageShell";

export default function ContactPage() {
  return (
    <PolicyPageShell
      eyebrow="Contact"
      title="Get in touch"
      subtitle="Corrections, partnerships, safeguarding concerns or anything else — pick the right line below."
    >
      <PolicyNote>
        AgentIndex is a working name and this is an early build, so these are
        placeholder inboxes rather than a live support desk. They&rsquo;ll be
        replaced with monitored addresses before launch — for now, treat
        this page as where those addresses will live.
      </PolicyNote>

      <PolicySection title="General enquiries">
        <p>
          Questions about the product, partnerships, or anything that
          doesn&rsquo;t fit the categories below.
        </p>
        <a
          href="mailto:hello@agentindex.app"
          className="w-fit rounded-full border border-line bg-white px-5 py-2.5 text-[13.5px] font-semibold text-ink hover:border-accent"
        >
          hello@agentindex.app
        </a>
      </PolicySection>

      <PolicySection title="Data corrections">
        <p>
          Spotted an agent listing, licence status or club detail that looks
          wrong or out of date? Tell us which record and what&rsquo;s
          incorrect — see{" "}
          <Link href="/data-sources" className="font-semibold text-accent-dark hover:underline">
            Data sources
          </Link>{" "}
          for how our data is refreshed.
        </p>
        <a
          href="mailto:data@agentindex.app"
          className="w-fit rounded-full border border-line bg-white px-5 py-2.5 text-[13.5px] font-semibold text-ink hover:border-accent"
        >
          data@agentindex.app
        </a>
      </PolicySection>

      <PolicySection title="Safeguarding concerns">
        <p>
          If something you&rsquo;ve seen on AgentIndex raises a safeguarding
          concern involving a minor, please read our{" "}
          <Link href="/safeguarding" className="font-semibold text-accent-dark hover:underline">
            Safeguarding policy
          </Link>{" "}
          first — it covers both how to reach us and who else to contact
          directly.
        </p>
        <a
          href="mailto:safeguarding@agentindex.app"
          className="w-fit rounded-full border border-line bg-white px-5 py-2.5 text-[13.5px] font-semibold text-ink hover:border-accent"
        >
          safeguarding@agentindex.app
        </a>
      </PolicySection>

      <PolicySection title="Press">
        <a
          href="mailto:press@agentindex.app"
          className="w-fit rounded-full border border-line bg-white px-5 py-2.5 text-[13.5px] font-semibold text-ink hover:border-accent"
        >
          press@agentindex.app
        </a>
      </PolicySection>
    </PolicyPageShell>
  );
}
