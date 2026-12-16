import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AdminNav } from "@/components/AdminNav";
import MessagesInbox from "./MessagesInbox";

export type AdminMessageRow = {
  id: string;
  category: string;
  name: string;
  email: string;
  message: string;
  status: string;
  created_at: string;
};

export default async function AdminMessagesPage() {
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

  const { data: messages } = await supabase
    .from("contact_messages")
    .select("id, category, name, email, message, status, created_at")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-5xl px-10 py-9">
      <AdminNav active="/admin/messages" />
      <div className="mb-1 text-[13px] font-semibold text-muted">
        Home / <span className="text-ink">Admin</span> / <span className="text-ink">Messages</span>
      </div>
      <h1 className="font-display text-2xl font-extrabold">Contact messages</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Submissions from the contact form, newest first.
      </p>

      <MessagesInbox messages={(messages ?? []) as AdminMessageRow[]} />
    </div>
  );
}
