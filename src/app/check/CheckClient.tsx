"use client";

import { useState } from "react";
import Link from "next/link";
import { parseTransfermarktPlayer } from "@/lib/parseTransfermarktPlayer";
import { estimateLevel, type LevelResult, type LeagueEntry } from "@/lib/leagueStrength";

export default function CheckClient() {
  const [html, setHtml] = useState("");
  const [league, setLeague] = useState("");
  const [age, setAge] = useState("");
  const [parsedName, setParsedName] = useState<string | null>(null);
  const [parseNote, setParseNote] = useState<string | null>(null);
  const [result, setResult] = useState<LevelResult | null>(null);

  function handleParse() {
    setResult(null);
    if (!html.trim()) {
      setParseNote("Paste the page source first — or just fill in the league and age below by hand.");
      return;
    }
    try {
      const info = parseTransfermarktPlayer(html);
      setParsedName(info.name);
      if (info.currentLeague) setLeague(info.currentLeague);
      if (info.age != null) setAge(String(info.age));
      if (!info.currentLeague && info.age == null) {
        setParseNote("Couldn't read a league or age off that page — fill them in below and we'll still work it out.");
      } else if (!info.currentLeague) {
        setParseNote("Got your age, but couldn't find a league on that page — add it below.");
      } else {
        setParseNote(null);
      }
    } catch {
      setParseNote("Couldn't parse that as a web page — make sure you pasted the full page source (view-source works), or just fill in the fields below by hand.");
    }
  }

  function handleCheck() {
    const ageNum = age.trim() ? parseInt(age, 10) : null;
    if (!league.trim()) {
      setParseNote("We need a league name to estimate anything — paste your page above or type one in.");
      return;
    }
    setParseNote(null);
    setResult(estimateLevel({ leagueName: league, age: Number.isNaN(ageNum) ? null : ageNum }));
  }

  return (
    <div className="mx-auto max-w-2xl px-10">
      <div className="rounded-2xl border border-line bg-white p-6">
        <label className="mb-2 block text-sm font-bold">Transfermarkt page source (optional, but faster)</label>
        <textarea
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          rows={6}
          placeholder="Open your Transfermarkt profile, view-source (or Save Page As → Webpage, HTML only), and paste it here…"
          className="w-full rounded-[10px] border border-line bg-bg p-3 font-mono text-xs outline-none focus:border-accent"
        />
        <button
          onClick={handleParse}
          className="mt-3 rounded-[10px] bg-ink px-5 py-2.5 text-[13.5px] font-bold text-white"
        >
          Read my page
        </button>
        {parsedName && <p className="mt-2 text-xs text-muted">Read as: <strong>{parsedName}</strong></p>}

        <div className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-bold">Current league</label>
            <input
              value={league}
              onChange={(e) => setLeague(e.target.value)}
              placeholder="e.g. Championship"
              className="w-full rounded-[10px] border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold">Age</label>
            <input
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="e.g. 24"
              inputMode="numeric"
              className="w-full rounded-[10px] border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
        </div>

        {parseNote && <p className="mt-3 text-sm font-semibold text-amber-700">{parseNote}</p>}

        <button
          onClick={handleCheck}
          className="mt-5 w-full rounded-[10px] bg-accent py-3 text-[14.5px] font-bold text-ink sm:w-auto sm:px-8"
        >
          Check my level
        </button>
      </div>

      {result && (
        <div className="mt-5 rounded-2xl border border-line bg-white p-6">
          <div className="mb-1 text-xs font-bold uppercase tracking-wide text-muted">Your level, roughly</div>
          <div className="mb-1 text-[44px] font-extrabold tracking-[-0.02em] text-accent-dark">{result.score}<span className="text-xl text-muted">/100</span></div>
          <p className="mb-5 text-sm text-muted">
            {result.matchedLeague
              ? <>Based on <strong>{result.matchedLeague.name}</strong> ({result.matchedLeague.country}){result.ageAdjustment !== 0 ? `, adjusted ${result.ageAdjustment > 0 ? "up" : "down"} for age` : ""}.</>
              : "We couldn't match that league exactly, so this uses a generic top-division estimate — the closer you can name your actual league, the better this gets."}
            {" "}{result.bandLabel}.
          </p>

          <div className="grid gap-4 sm:grid-cols-3">
            <LeagueGroup title="A step down" leagues={result.stepDown} />
            <LeagueGroup title="Around your level" leagues={result.atLevel} highlight />
            <LeagueGroup title="A step up" leagues={result.stepUp} />
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-sm text-[13px] text-muted">
              Think you&rsquo;re ready to be found? List yourself for free if
              you&rsquo;re a verified Transfermarkt player, or for $4.9/mo
              otherwise.
            </p>
            <Link href="/players/join" className="flex-shrink-0 rounded-full bg-accent px-6 py-3 text-center text-[14px] font-bold text-ink">
              List yourself
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function LeagueGroup({ title, leagues, highlight }: { title: string; leagues: LeagueEntry[]; highlight?: boolean }) {
  return (
    <div className={`rounded-xl p-4 ${highlight ? "bg-accent-tint" : "bg-surface"}`}>
      <div className={`mb-2 text-[11.5px] font-bold uppercase tracking-wide ${highlight ? "text-accent-dark" : "text-muted"}`}>{title}</div>
      {leagues.length === 0 ? (
        <div className="text-[13px] text-muted">No close match in our table.</div>
      ) : (
        <ul className="space-y-1 text-[13px]">
          {leagues.map((l) => (
            <li key={l.name} className="font-semibold">{l.name} <span className="font-normal text-muted">· {l.country}</span></li>
          ))}
        </ul>
      )}
    </div>
  );
}
