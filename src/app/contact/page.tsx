import Link from "next/link";
import { PolicyPageShell, PolicyNote } from "@/components/PolicyPageShell";
import ContactSlider from "./ContactSlider";

export default function ContactPage() {
  return (
    <PolicyPageShell
      eyebrow="Contact"
      title="Get in touch"
      subtitle="Corrections, partnerships, safeguarding concerns or anything else — a couple of quick questions and we'll route it to the right place."
    >
      <PolicyNote>
        If this is an urgent safeguarding concern involving a minor,
        don&rsquo;t wait on a form — read our{" "}
        <Link href="/safeguarding" className="font-semibold text-accent-dark hover:underline">
          Safeguarding policy
        </Link>{" "}
        for immediate contact options. Messages sent here are reviewed by an
        admin, not monitored in real time.
      </PolicyNote>

      <ContactSlider />
    </PolicyPageShell>
  );
}
