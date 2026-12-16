import Link from "next/link";

const TABS: [string, string][] = [
  ["Client rosters", "/admin/clients"],
  ["Agent import", "/admin/import"],
  ["Requests board", "/admin/requests"],
  ["Player listings", "/admin/players"],
  ["Agent claims", "/admin/agent-claims"],
  ["Messages", "/admin/messages"],
  ["Newsletter", "/admin/newsletter"],
  ["Blog", "/admin/blog"],
];

export function AdminNav({ active }: { active: string }) {
  return (
    <div className="mb-6 flex gap-1.5 border-b border-line pb-3">
      {TABS.map(([label, href]) => (
        <Link
          key={href}
          href={href}
          className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${
            href === active ? "bg-ink text-white" : "text-muted hover:bg-surface"
          }`}
        >
          {label}
        </Link>
      ))}
    </div>
  );
}
