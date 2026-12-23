"use client";

import { useState } from "react";
import Link from "next/link";

type NavLink = { href: string; label: string };

type SiteHeaderProps = {
  navLinks: NavLink[];
  showBookCall?: boolean;
  bookCallHref?: string;
};

export function SiteHeader({
  navLinks,
  showBookCall = true,
  bookCallHref = "/pricing",
}: SiteHeaderProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="sticky top-0 z-20 border-b border-line bg-white/80 backdrop-blur-md">
      <div className="flex items-center justify-between px-5 py-4 sm:px-8 lg:px-14">
        <Link
          href="/"
          className="flex items-center gap-2.5"
          onClick={() => setOpen(false)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect width="24" height="24" rx="6" fill="var(--color-accent-dark)" />
            <text x="7.4" y="16.3" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="10.5" fill="#fff" textAnchor="middle">T</text>
            <text x="16.4" y="16.3" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="10.5" fill="var(--color-accent)" textAnchor="middle">F</text>
          </svg>
          <span className="text-[16.5px] font-extrabold tracking-tight">
            Transfer<span className="text-accent">Floor</span>
          </span>
        </Link>

        <nav className="hidden gap-7.5 lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href + l.label}
              href={l.href}
              className="text-sm font-medium text-[#424245] hover:text-ink"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <Link href="/login" className="text-sm font-medium text-[#424245] hover:text-ink">
            Sign in
          </Link>
          {showBookCall && (
            <Link
              href={bookCallHref}
              className="rounded-full bg-ink px-4.5 py-2.5 text-[13.5px] font-semibold text-white"
            >
              Book a call
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-line text-ink lg:hidden"
        >
          {open ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-white px-5 py-3 sm:px-8 lg:hidden">
          <nav className="flex flex-col">
            {navLinks.map((l) => (
              <Link
                key={l.href + l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex items-center rounded-lg px-2 py-3.5 text-[15px] font-medium text-ink hover:bg-bg"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="flex items-center rounded-lg px-2 py-3.5 text-[15px] font-medium text-ink hover:bg-bg"
            >
              Sign in
            </Link>
            {showBookCall && (
              <Link
                href={bookCallHref}
                onClick={() => setOpen(false)}
                className="mt-2 flex items-center justify-center rounded-full bg-ink px-5 py-3.5 text-[15px] font-semibold text-white"
              >
                Book a call
              </Link>
            )}
          </nav>
        </div>
      )}
    </div>
  );
}
