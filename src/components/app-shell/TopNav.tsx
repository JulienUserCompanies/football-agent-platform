"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = {
  href: string;
  label: string;
};

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/agents", label: "Browse agents" },
  { href: "/map", label: "World map" },
  { href: "/requests", label: "Open requests" },
  { href: "/players", label: "Browse players" },
  { href: "/pricing", label: "Pricing" },
];

export default function TopNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden gap-6 lg:flex">
      {navItems.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`border-b-2 pb-1 text-sm font-medium ${
              active
                ? "border-accent font-semibold text-ink"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
