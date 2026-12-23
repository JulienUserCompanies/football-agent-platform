import Link from "next/link";

export function PublicHeader() {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line bg-white px-5 py-5.5 sm:px-8 lg:px-14">
      <Link href="/" className="flex items-center gap-2.5">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="var(--color-accent-dark)" />
          <text x="7.4" y="16.3" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="10.5" fill="#fff" textAnchor="middle">T</text>
          <text x="16.4" y="16.3" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="10.5" fill="var(--color-accent)" textAnchor="middle">F</text>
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
