import Link from "next/link";
import { NewsletterSignup } from "./NewsletterSignup";

export function PublicFooter() {
  return (
    <div className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-10 px-14 pt-16 pb-10 sm:flex-row sm:justify-between">
        <div className="max-w-[260px]">
          <div className="mb-3.5 flex items-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect width="24" height="24" rx="6" fill="var(--color-accent-dark)" />
          <text x="7.4" y="16.3" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="10.5" fill="#fff" textAnchor="middle">T</text>
          <text x="16.4" y="16.3" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="10.5" fill="var(--color-accent)" textAnchor="middle">F</text>
            </svg>
            <span className="text-[15px] font-extrabold">Transfer<span className="text-accent">Floor</span></span>
          </div>
          <p className="mb-5 text-[13px] leading-[1.6] text-muted">
            The verified agent-to-agent marketplace — checked against
            national federation registers. Working name — not a final
            brand.
          </p>
          <div className="mb-1.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-muted">
            Stay in the loop
          </div>
          <NewsletterSignup />
        </div>
        <div className="flex flex-wrap gap-x-16 gap-y-10">
          <FooterCol
            title="Directory"
            links={[
              ["Browse agents", "/agents"],
              ["Open positions", "/requests"],
              ["Browse players", "/players"],
              ["World map", "/map"],
              ["Check your level", "/check"],
              ["Pricing", "/pricing"],
            ]}
          />
          <FooterCol
            title="Company"
            links={[
              ["About", "/about"],
              ["Blog", "/blog"],
              ["Contact", "/contact"],
              ["Trust & Safety", "/trust-safety"],
              ["Safeguarding policy", "/safeguarding"],
            ]}
          />
          <FooterCol
            title="Legal"
            links={[
              ["Terms", "/terms"],
              ["Privacy", "/privacy"],
              ["Data sources", "/data-sources"],
            ]}
          />
        </div>
      </div>
      <div className="border-t border-line px-14 py-5.5 text-center text-[12.5px] text-muted">
        © 2026 TransferFloor. Agent data sourced from national federation
        registers — FA, KNVB, FIGC and FAI — of licensed football agents.
      </div>
    </div>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <div className="mb-3.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-muted">{title}</div>
      <div className="flex flex-col gap-2.5 text-[13.5px] text-muted">
        {links.map(([label, href]) => (
          <Link key={label} href={href} className="hover:text-ink">
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
