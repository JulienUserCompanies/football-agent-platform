import Link from "next/link";
import { PublicFooter } from "@/components/PublicFooter";
import CheckClient from "./CheckClient";

export const metadata = {
  title: "Check your level — TransferFloor",
  description: "A rough, free estimate of how your current league compares to others — from your own Transfermarkt page, parsed in your browser.",
};

export default function CheckLevelPage() {
  return (
    <div className="bg-bg">
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-white/80 px-14 py-4 backdrop-blur-md">
        <Link href="/" className="flex items-center gap-2.5">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect width="24" height="24" rx="6" fill="var(--color-accent-dark)" />
          <text x="7.4" y="16.3" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="10.5" fill="#fff" textAnchor="middle">T</text>
          <text x="16.4" y="16.3" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="10.5" fill="var(--color-accent)" textAnchor="middle">F</text>
          </svg>
          <span className="text-[16.5px] font-extrabold tracking-tight">
            Transfer<span className="text-accent">Floor</span>
          </span>
        </Link>
        <nav className="hidden gap-7.5 md:flex">
          <Link href="/agents" className="text-sm font-medium text-[#424245] hover:text-ink">Browse agents</Link>
          <Link href="/requests" className="text-sm font-medium text-[#424245] hover:text-ink">Open positions</Link>
          <Link href="/players/join" className="text-sm font-medium text-[#424245] hover:text-ink">List yourself</Link>
        </nav>
        <Link href="/login" className="text-sm font-medium text-[#424245] hover:text-ink">Sign in</Link>
      </div>

      <div className="mx-auto max-w-2xl px-10 pt-16 pb-6 text-center">
        <div className="mb-3 text-[12.5px] font-bold tracking-[0.08em] uppercase text-accent-dark">Free · no account needed</div>
        <h1 className="mb-4 font-display text-[38px] font-extrabold tracking-[-0.02em]">Check your level</h1>
        <p className="mx-auto max-w-lg text-[15.5px] leading-[1.6] text-muted">
          Paste your Transfermarkt profile page below. We read your current
          club and league <em>in your browser</em> — nothing is uploaded to
          us until you choose to list yourself — and give you a rough sense
          of where that league sits, and which levels might be a realistic
          step up or down.
        </p>
      </div>

      <CheckClient />

      <div className="mx-auto max-w-2xl px-10 pb-16">
        <div className="rounded-2xl border border-line bg-surface p-6 text-[13px] leading-[1.6] text-muted">
          <strong className="text-ink">How this works.</strong> We score your
          current league on our own 0–100 scale, nudge it for age (younger
          players get credit for upside, players past 31 get a discount for
          it), and show you leagues that land near that score, a step below,
          and a step above. Every number here is TransferFloor&rsquo;s own rough
          estimate from the league you currently play in and your age alone
          — it isn&rsquo;t pulled from any external rating service, it
          doesn&rsquo;t know your form, minutes, or history, and it isn&rsquo;t
          a promise of what any club or agent will do. Treat it as a
          starting point for a conversation, not a verdict.
        </div>
      </div>

      <PublicFooter />
    </div>
  );
}
