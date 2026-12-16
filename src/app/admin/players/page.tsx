import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AdminNav } from "@/components/AdminNav";
import PlayersReview from "./PlayersReview";

export type AdminPlayerRow = {
  id: string;
  name: string;
  position: string | null;
  age: number;
  nationality: string | null;
  current_club: string | null;
  transfermarkt_url: string | null;
  status: string;
  admin_note: string | null;
  created_at: string;
};

export default async function AdminPlayersPage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-10 py-16 text-center">
        <h1 className="font-display text-xl font-extrabold">Sign in required</h1>
        <p className="mt-2 text-sm text-muted">
          This page is for admins only.{" "}
          <Link href="/login" className="font-bold text-accent-dark">
            Sign in
          </Link>{" "}
          with the admin account to continue.
        </p>
      </div>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin) {
    return (
      <div className="mx-auto max-w-md px-10 py-16 text-center">
        <h1 className="font-display text-xl font-extrabold">Not authorized</h1>
        <p className="mt-2 text-sm text-muted">
          {user.email} doesn&rsquo;t have admin access to this tool.
        </p>
      </div>
    );
  }

  const { data: players } = await supabase
    .from("player_profiles")
    .select(
      "id, name, position, age, nationality, current_club, transfermarkt_url, status, admin_note, created_at"
    )
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-5xl px-10 py-9">
      <AdminNav active="/admin/players" />
      <div className="mb-1 text-[13px] font-semibold text-muted">
        Home / <span className="text-ink">Admin</span> / <span className="text-ink">Player listings</span>
      </div>
      <h1 className="font-display text-2xl font-extrabold">Player listings</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Transfermarkt-link submissions waiting on your check go first.
        Approve matches a profile against the player&rsquo;s details — free,
        ongoing. Reject sends them to the $4.9/month subscribe path instead.
      </p>

      <PlayersReview players={(players ?? []) as AdminPlayerRow[]} />
    </div>
  );
}
