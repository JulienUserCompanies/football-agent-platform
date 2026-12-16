import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AdminNav } from "@/components/AdminNav";
import ClaimsReview from "./ClaimsReview";

export type AdminClaimRow = {
  id: string;
  note: string | null;
  status: string;
  created_at: string;
  agent: { name: string; agency: string | null; slug: string } | null;
  profile: { org_name: string | null } | null;
};

export default async function AdminAgentClaimsPage() {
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

  const { data: claims } = await supabase
    .from("agent_claims")
    .select("id, note, status, created_at, agent:agent_id (name, agency, slug), profile:profile_id (org_name)")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-5xl px-10 py-9">
      <AdminNav active="/admin/agent-claims" />
      <div className="mb-1 text-[13px] font-semibold text-muted">
        Home / <span className="text-ink">Admin</span> / <span className="text-ink">Agent claims</span>
      </div>
      <h1 className="font-display text-2xl font-extrabold">Agent claims</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Requests from signed-in agents to claim an auto-created profile as
        their own. Approving marks the profile &ldquo;Claimed&rdquo; and
        links it to their account — there&rsquo;s no identity verification
        beyond your own judgement here, so check the note and agency match
        before approving.
      </p>

      <ClaimsReview claims={(claims ?? []) as unknown as AdminClaimRow[]} />
    </div>
  );
}
