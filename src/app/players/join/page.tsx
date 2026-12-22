import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import PlayerJoinForm from "./PlayerJoinForm";
import SubscribeButton from "./SubscribeButton";

export default async function PlayerJoinPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const { checkout } = await searchParams;
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user ?? null;

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-10 py-16 text-center">
        <h1 className="font-display text-xl font-extrabold">Sign in required</h1>
        <p className="mt-2 text-sm text-muted">
          Create a free account to list yourself as a player.{" "}
          <Link href="/login" className="font-bold text-accent-dark">
            Sign in or sign up
          </Link>
          .
        </p>
      </div>
    );
  }

  const { data: existing } = await supabase
    .from("player_profiles")
    .select("id, name, status, admin_note, transfermarkt_url")
    .eq("profile_id", user.id)
    .maybeSingle();

  return (
    <div className="mx-auto max-w-xl px-10 py-14">
      <div className="mb-1 text-[13px] font-semibold text-muted">
        Home / <span className="text-ink">List yourself as a player</span>
      </div>
      <h1 className="font-display text-2xl font-extrabold">List yourself as a player</h1>
      <p className="mt-2 text-sm text-muted">
        Be discoverable to agents and clubs searching TransferFloor for new
        players. Only players 18 or over can list themselves.{" "}
        <Link href="/check" className="font-semibold text-accent-dark underline">
          Not sure where you stand? Check your level first
        </Link>
        .
      </p>

      {checkout === "success" && (
        <div className="mt-6 rounded-[10px] bg-accent-tint px-3.5 py-3 text-[13.5px] text-accent-dark">
          Payment received — your listing is activating now. This page
          updates automatically once Stripe confirms the subscription
          (usually within a few seconds).
        </div>
      )}
      {checkout === "cancelled" && (
        <div className="mt-6 rounded-[10px] bg-amber-50 px-3.5 py-3 text-[13.5px] text-amber-800">
          Checkout was cancelled — no payment was taken. You can try again
          below whenever you&rsquo;re ready.
        </div>
      )}

      {!existing ? (
        <PlayerJoinForm />
      ) : (
        <StatusCard profile={existing} />
      )}
    </div>
  );
}

function StatusCard({
  profile,
}: {
  profile: { id: string; name: string; status: string; admin_note: string | null; transfermarkt_url: string | null };
}) {
  return (
    <div className="mt-6 rounded-2xl border border-line bg-white p-6">
      <div className="mb-1 text-[15px] font-extrabold text-ink">{profile.name}</div>

      {profile.status === "pending_review" && (
        <div className="mt-2 rounded-[10px] bg-amber-50 px-3.5 py-3 text-[13.5px] text-amber-800">
          Your Transfermarkt link is being checked against your profile. This
          usually takes 24–48 hours — you&rsquo;ll see your listing go live
          here automatically once it&rsquo;s approved.
        </div>
      )}

      {profile.status === "verified_free" && (
        <div className="mt-2 rounded-[10px] bg-accent-tint px-3.5 py-3 text-[13.5px] text-accent-dark">
          You&rsquo;re verified and live — free, for as long as your
          Transfermarkt profile checks out. Agents and clubs can find you on{" "}
          <Link href="/players" className="font-bold underline">
            Browse players
          </Link>
          .
        </div>
      )}

      {profile.status === "pending_payment" && (
        <div className="mt-3">
          <p className="text-[13.5px] text-muted">
            {profile.transfermarkt_url
              ? "We couldn't verify that Transfermarkt link, so a free listing isn't available right now."
              : "No Transfermarkt profile to verify, so a free listing isn't available."}{" "}
            Subscribe for $4.9/month to be listed and discoverable to agents
            and clubs.
          </p>
          {profile.admin_note && (
            <p className="mt-2 text-[13px] text-muted">Note from review: {profile.admin_note}</p>
          )}
          <SubscribeButton id={profile.id} />
        </div>
      )}

      {profile.status === "paid_active" && (
        <div className="mt-2 rounded-[10px] bg-accent-tint px-3.5 py-3 text-[13.5px] text-accent-dark">
          Your listing is active. Agents and clubs can find you on{" "}
          <Link href="/players" className="font-bold underline">
            Browse players
          </Link>
          .
        </div>
      )}

      {profile.status === "rejected" && (
        <div className="mt-2 rounded-[10px] bg-red-50 px-3.5 py-3 text-[13.5px] text-red-700">
          Your listing was rejected.{" "}
          {profile.admin_note && `Note: ${profile.admin_note}`}{" "}
          Contact{" "}
          <Link href="/contact" className="font-bold underline">
            support
          </Link>{" "}
          if you think this is a mistake.
        </div>
      )}
    </div>
  );
}
