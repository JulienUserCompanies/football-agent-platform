import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/SiteHeader";
import PlayersTable from "./PlayersTable";

const NAV_LINKS = [
  { href: "/agents", label: "Browse agents" },
  { href: "/requests", label: "Open positions" },
  { href: "/check", label: "Check your level" },
  { href: "/pricing", label: "Pricing" },
];

export type PlayerRow = {
  id: string;
  name: string;
  position: string | null;
  age: number;
  nationality: string | null;
  current_club: string | null;
  transfermarkt_url: string | null;
};

export default async function PlayersPage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user ?? null;

  if (!user) {
    return (
      <div className="bg-bg">
        <SiteHeader navLinks={NAV_LINKS} />
        <div className="mx-auto max-w-5xl px-5 py-9 sm:px-8 lg:px-10">
          <h1 className="font-display text-2xl font-extrabold">Browse players</h1>
          <div className="mt-6 rounded-2xl border border-line bg-white p-5 text-sm">
            <Link href="/login" className="font-bold text-accent-dark">
              Sign in
            </Link>{" "}
            — free, any account type — to browse players looking to be
            discovered.
          </div>
        </div>
      </div>
    );
  }

  const { data: players } = await supabase
    .from("player_profiles")
    .select("id, name, position, age, nationality, current_club, transfermarkt_url")
    .order("created_at", { ascending: false });

  return (
    <div className="bg-bg">
      <SiteHeader navLinks={NAV_LINKS} />
      <div className="mx-auto max-w-5xl px-5 py-9 sm:px-8 lg:px-10">
      <div className="mb-1 text-[13px] font-semibold text-muted">
        Home / <span className="text-ink">Browse players</span>
      </div>
      <h1 className="font-display text-2xl font-extrabold">Browse players</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Players who&rsquo;ve opted in to be discoverable — either verified
        free via their Transfermarkt profile, or on a paid listing. Nobody
        appears here without choosing to.{" "}
        <Link href="/players/join" className="font-bold text-accent-dark">
          List yourself as a player →
        </Link>
      </p>

      <PlayersTable players={(players ?? []) as PlayerRow[]} />
      </div>
    </div>
  );
}
