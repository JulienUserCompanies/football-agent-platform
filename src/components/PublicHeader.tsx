import Link from "next/link";

export function PublicHeader() {
  return (
    <div className="flex items-center justify-between border-b border-line bg-white px-14 py-5.5">
      <Link href="/" className="flex items-center gap-2.5">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="var(--color-accent-dark)" strokeWidth="1.6" />
          <path d="M7.5 15.5h9M12 14V7m0 0l-2.5 2.5M12 7l2.5 2.5" stroke="var(--color-accent-dark)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
        <span className="font-display text-[17px] font-extrabold">
          Transfer<span className="text-accent-dark">Floor</span>
        </span>
      </Link>
      <Link href="/agents" className="text-[14.5px] font-semibold text-muted hover:text-ink">
        Browse the directory
      </Link>
    </div>
  );
}
