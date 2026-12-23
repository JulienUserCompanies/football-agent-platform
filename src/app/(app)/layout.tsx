import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/SignOutButton";
import TopNav from "@/components/app-shell/TopNav";

export default async function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data?.user ?? null;

  const initials = user?.email ? user.email.slice(0, 2).toUpperCase() : "—";

  return (
    <div className="min-h-screen bg-bg">
      <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-white/80 px-5 py-4 backdrop-blur-md sm:px-8 lg:px-14 relative">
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

        <TopNav />

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                href="/account"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-[13px] font-bold text-ink"
              >
                {initials}
              </Link>
              <SignOutButton />
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-accent px-4 py-2 text-[13.5px] font-bold text-ink"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>

      <main>{children}</main>
    </div>
  );
}
