import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AdminNav } from "@/components/AdminNav";
import ClientsImportClient from "./ClientsImportClient";
import CallupLogger from "./CallupLogger";

export default async function AdminClientsPage() {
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

  const { data: youthClients } = await supabase
    .from("agency_clients")
    .select("id, name, agency, age")
    .eq("kind", "player")
    .lte("age", 21)
    .order("name");

  return (
    <>
      <div className="mx-auto max-w-4xl px-10 pt-9">
        <AdminNav active="/admin/clients" />
      </div>
      <ClientsImportClient adminEmail={user.email ?? ""} />
      <CallupLogger clients={youthClients ?? []} />
    </>
  );
}
