"use client";

import { useState } from "react";
import { parseAgencyHtml, type ParsedClientRow } from "@/lib/parseAgencyHtml";

// fetch().json() throws an opaque "Unexpected token" error if the server
// returned anything other than JSON (an HTML timeout/error page, for
// example). Read as text first so a non-JSON response becomes a readable
// message instead of a parse-error stack.
async function safeJson(res: Response): Promise<{ data: Record<string, unknown>; isJson: boolean }> {
  const text = await res.text();
  try {
    return { data: JSON.parse(text), isJson: true };
  } catch {
    return { data: { error: text.slice(0, 200) || `Request failed (${res.status})` }, isJson: false };
  }
}

export default function ClientsImportClient({ adminEmail }: { adminEmail: string }) {
  const [html, setHtml] = useState("");
  const [agency, setAgency] = useState("");
  const [rows, setRows] = useState<ParsedClientRow[]>([]);
  const [status, setStatus] = useState<"idle" | "parsed" | "importing" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  function handleParse() {
    try {
      const { agency: detected, rows: parsed } = parseAgencyHtml(html);
      if (parsed.length === 0) {
        setStatus("error");
        setMessage("Couldn't find any player/coach rows in that HTML — make sure you pasted the full page source.");
        return;
      }
      setAgency(detected);
      setRows(parsed);
      setStatus("parsed");
      setMessage("");
    } catch (e) {
      setStatus("error");
      setMessage(e instanceof Error ? e.message : "Couldn't parse that HTML.");
    }
  }

  async function handleImport() {
    setStatus("importing");
    setMessage("");
    try {
      const res = await fetch("/api/admin/clients-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agency, rows }),
      });
      const { data: json } = await safeJson(res);
      if (!res.ok) {
        setStatus("error");
        setMessage(typeof json.error === "string" ? json.error : "Import failed.");
        return;
      }
      setStatus("done");
      const pending = Number(json.pendingGeocode ?? 0);
      setMessage(
        `Imported ${json.inserted} rows across ${json.clubCount} clubs for "${agency}".` +
          (json.agentCreated
            ? ` No existing agent in the directory matched this agency, so a new directory entry was created for it (marked as not federation-verified).`
            : "") +
          (pending > 0
            ? ` ${pending} club location(s) still need geocoding — use "Geocode more clubs" below.`
            : " All clubs already have map locations.")
      );
    } catch (e) {
      setStatus("error");
      setMessage(e instanceof Error ? e.message : "Network error.");
    }
  }

  const [geoMessage, setGeoMessage] = useState("");
  const [geoLoading, setGeoLoading] = useState(false);

  async function handleGeocodeMore() {
    setGeoLoading(true);
    setGeoMessage("");
    try {
      const res = await fetch("/api/admin/geocode-clubs", { method: "POST" });
      const { data: json } = await safeJson(res);
      if (!res.ok) {
        setGeoMessage(typeof json.error === "string" ? json.error : "Failed.");
      } else {
        setGeoMessage(`Geocoded ${json.geocoded} more club(s). ${json.remaining} still unresolved.`);
      }
    } catch (e) {
      setGeoMessage(e instanceof Error ? e.message : "Network error.");
    } finally {
      setGeoLoading(false);
    }
  }

  const playerCount = rows.filter((r) => r.kind === "player").length;
  const coachCount = rows.filter((r) => r.kind === "coach").length;
  const clubs = [...new Set(rows.map((r) => r.club_name).filter(Boolean))];

  return (
    <div className="mx-auto max-w-4xl px-10 py-10">
      <h1 className="font-display text-2xl font-extrabold">Import agency client roster</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Signed in as <strong>{adminEmail}</strong>. Paste the full page source
        of a Transfermarkt agency page (e.g. transfermarkt.co.uk/.../beraterfirma/berater/NNNN)
        — view-source or "Save Page As → Webpage, HTML only" both work.
        Re-importing the same agency replaces its roster with what you paste
        (so paste every page if the roster spans more than one).
      </p>

      <div className="mt-6 rounded-2xl border border-line bg-surface p-6">
        <label className="mb-2 block text-sm font-bold">Page HTML</label>
        <textarea
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          rows={10}
          placeholder="Paste the full HTML source here…"
          className="w-full rounded-[10px] border border-line bg-bg p-3 font-mono text-xs outline-none focus:border-accent"
        />
        <div className="mt-4">
          <button
            onClick={handleParse}
            disabled={!html.trim()}
            className="rounded-[10px] bg-ink px-5 py-2.5 text-[13.5px] font-bold text-white disabled:opacity-40"
          >
            Parse
          </button>
        </div>
      </div>

      {status !== "idle" && rows.length > 0 && (
        <div className="mt-5 rounded-2xl border border-line bg-surface p-6">
          <h2 className="text-[15px] font-bold">
            {agency || "(agency name not detected)"}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {playerCount} player{playerCount === 1 ? "" : "s"}, {coachCount} coach
            {coachCount === 1 ? "" : "es"}, across {clubs.length} club{clubs.length === 1 ? "" : "s"}
          </p>

          <div className="mt-4 max-h-80 overflow-y-auto rounded-xl border border-line">
            <table className="w-full text-left text-[12.5px]">
              <thead className="bg-[#F0F3F1] text-[11px] uppercase text-muted">
                <tr>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Position</th>
                  <th className="px-3 py-2">Club</th>
                  <th className="px-3 py-2">Contract</th>
                  <th className="px-3 py-2">Value</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 50).map((r, i) => (
                  <tr key={i} className="border-t border-line">
                    <td className="px-3 py-1.5">{r.name}</td>
                    <td className="px-3 py-1.5 text-muted">{r.position ?? "—"}</td>
                    <td className="px-3 py-1.5 text-muted">{r.club_name ?? "—"}</td>
                    <td className="px-3 py-1.5 text-muted">{r.contract_until ?? "—"}</td>
                    <td className="px-3 py-1.5 text-muted">
                      {r.market_value_eur ? `€${(r.market_value_eur / 1_000_000).toFixed(1)}M` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5">
            <input
              value={agency}
              onChange={(e) => setAgency(e.target.value)}
              className="mb-3 w-full max-w-sm rounded-[10px] border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
              placeholder="Agency name"
            />
            <br />
            <button
              onClick={handleImport}
              disabled={status === "importing" || !agency.trim()}
              className="rounded-[10px] bg-accent px-6 py-3 text-[14.5px] font-bold text-[#06241a] disabled:opacity-40"
            >
              {status === "importing" ? "Importing…" : "Import this roster"}
            </button>
          </div>
        </div>
      )}

      {message && (
        <p className={`mt-4 text-sm font-semibold ${status === "error" ? "text-red-600" : "text-accent-dark"}`}>
          {message}
        </p>
      )}

      <div className="mt-8 rounded-2xl border border-line bg-surface p-6">
        <h2 className="text-[15px] font-bold">Club geocoding</h2>
        <p className="mt-1 text-sm text-muted">
          New clubs need a one-time location lookup before they appear on
          the map. Click this a few times after importing until it says
          0 unresolved.
        </p>
        <button
          onClick={handleGeocodeMore}
          disabled={geoLoading}
          className="mt-3 rounded-[10px] bg-ink px-5 py-2.5 text-[13.5px] font-bold text-white disabled:opacity-40"
        >
          {geoLoading ? "Geocoding…" : "Geocode 4 more clubs"}
        </button>
        {geoMessage && <p className="mt-3 text-sm text-muted">{geoMessage}</p>}
      </div>
    </div>
  );
}
