"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const PAGE_SIZE = 20;

type Agent = {
  slug: string;
  name: string;
  agency: string | null;
  regions: string[] | null;
  specialisms: string[] | null;
  country: string | null;
};

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function AgentsTable({
  agents,
  initialCountry = "",
}: {
  agents: Agent[];
  initialCountry?: string;
}) {
  const [q, setQ] = useState("");
  const [country, setCountry] = useState(initialCountry);
  const [region, setRegion] = useState("");
  const [specialism, setSpecialism] = useState("");
  const [page, setPage] = useState(1);

  const countries = useMemo(
    () => [...new Set(agents.map((a) => a.country).filter(Boolean) as string[])].sort(),
    [agents]
  );
  const regions = useMemo(
    () => [...new Set(agents.flatMap((a) => a.regions ?? []))].sort(),
    [agents]
  );
  const specialisms = useMemo(
    () => [...new Set(agents.flatMap((a) => a.specialisms ?? []))].sort(),
    [agents]
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return agents.filter((a) => {
      if (country && a.country !== country) return false;
      if (region && !(a.regions ?? []).includes(region)) return false;
      if (specialism && !(a.specialisms ?? []).includes(specialism)) return false;
      if (!needle) return true;
      return [a.name, a.agency ?? "", a.country ?? "", ...(a.regions ?? []), ...(a.specialisms ?? [])]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [agents, q, country, region, specialism]);

  // reset to page 1 whenever the result set changes under the user
  useEffect(() => {
    setPage(1);
  }, [q, country, region, specialism]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const rangeStart = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, filtered.length);

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, agency, region, specialism…"
            className="w-full rounded-[10px] border border-line bg-white py-2.5 pl-10 pr-3 text-[13.5px] outline-none focus:border-accent"
          />
        </div>
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="rounded-[10px] border border-line bg-white py-2.5 px-3 text-[13.5px] outline-none focus:border-accent"
        >
          <option value="">All countries</option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {regions.length > 0 && (
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="rounded-[10px] border border-line bg-white py-2.5 px-3 text-[13.5px] outline-none focus:border-accent"
          >
            <option value="">All regions</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        )}
        <span className="ml-auto text-[12.5px] text-muted">
          {filtered.length === 0
            ? "0 of 0 agents"
            : `${rangeStart}–${rangeEnd} of ${filtered.length} agents`}
        </span>
      </div>

      {specialisms.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSpecialism("")}
            className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold ${
              specialism === "" ? "bg-accent text-ink" : "border border-line bg-white text-muted hover:border-accent"
            }`}
          >
            All specialisms
          </button>
          {specialisms.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpecialism((current) => (current === s ? "" : s))}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold ${
                specialism === s ? "bg-accent text-ink" : "border border-line bg-white text-muted hover:border-accent"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white">
        <div className="hidden grid-cols-[2fr_1.2fr_0.9fr_1.4fr_auto] gap-4 border-b border-line px-6 py-3 text-[12px] font-bold uppercase tracking-wide text-muted sm:grid">
          <div>Name</div>
          <div>Agency</div>
          <div>Country</div>
          <div>Specialism</div>
          <div />
        </div>
        {pageItems.map((agent, i) => (
          <Link
            key={agent.slug}
            href={`/agents/${agent.slug}`}
            className={`flex flex-col gap-2 px-6 py-4 hover:bg-surface sm:grid sm:grid-cols-[2fr_1.2fr_0.9fr_1.4fr_auto] sm:items-center sm:gap-4 ${
              i < pageItems.length - 1 ? "border-b border-line" : ""
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-ink">
                {initials(agent.name)}
              </div>
              <span className="text-[14.5px] font-bold">{agent.name}</span>
            </div>
            <div className="text-[13.5px] text-muted">{agent.agency ?? "Independent"}</div>
            <div className="text-[13.5px] text-muted">{agent.country ?? "—"}</div>
            <div className="flex flex-wrap gap-1.5">
              {(agent.specialisms ?? []).map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-accent-tint px-2.5 py-1 text-[11px] font-semibold text-accent-dark"
                >
                  {s}
                </span>
              ))}
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-md bg-surface px-2.5 py-1 text-xs font-semibold text-muted">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="5" y="10" width="14" height="9" rx="2" />
                <path d="M8 10V7a4 4 0 018 0v3" />
              </svg>
              Subscribers only
            </span>
          </Link>
        ))}
        {filtered.length === 0 && (
          <div className="px-6 py-10 text-center text-sm text-muted">
            {q ? <>No agents match &ldquo;{q}&rdquo;.</> : "No agents match these filters."}
          </div>
        )}
        {pageCount > 1 && (
          <div className="flex items-center justify-between border-t border-line px-6 py-3.5">
            <span className="text-[12.5px] text-muted">
              Page <strong className="text-ink">{currentPage}</strong> of{" "}
              <strong className="text-ink">{pageCount}</strong>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="rounded-full border border-line px-3.5 py-1.5 text-[13px] font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              {pageNumbers(currentPage, pageCount).map((n, i) =>
                n === "…" ? (
                  <span key={`ellipsis-${i}`} className="px-1 text-[13px] text-muted">
                    …
                  </span>
                ) : (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    className={`h-8 w-8 rounded-full text-[13px] font-semibold ${
                      n === currentPage ? "bg-accent text-ink" : "text-muted hover:bg-surface"
                    }`}
                  >
                    {n}
                  </button>
                )
              )}
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                disabled={currentPage === pageCount}
                className="rounded-full border border-line px-3.5 py-1.5 text-[13px] font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function pageNumbers(current: number, total: number): (number | "…")[] {
  const delta = 1;
  const pages: (number | "…")[] = [];
  const start = Math.max(1, current - delta);
  const end = Math.min(total, current + delta);

  if (start > 1) {
    pages.push(1);
    if (start > 2) pages.push("…");
  }
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total) {
    if (end < total - 1) pages.push("…");
    pages.push(total);
  }
  return pages;
}
