// Our own rough league-strength scale (0-100), used only to give a player a
// starting-point sense of how their current league compares to others. This
// is TransferFloor's own estimate — not pulled from any external rating system,
// and not a guarantee of what any club would do.
//
// Keys are matched case-insensitively against whatever league name we can
// read off a pasted Transfermarkt page (or that the player types in).

export type LeagueEntry = { name: string; country: string; strength: number };

export const LEAGUE_STRENGTH: LeagueEntry[] = [
  // Tier 1 — the established "big five" plus the top non-European leagues
  { name: "Premier League", country: "England", strength: 98 },
  { name: "LaLiga", country: "Spain", strength: 94 },
  { name: "Bundesliga", country: "Germany", strength: 92 },
  { name: "Serie A", country: "Italy", strength: 91 },
  { name: "Ligue 1", country: "France", strength: 86 },

  // Tier 2 — strong European leagues just below the top five
  { name: "Primeira Liga", country: "Portugal", strength: 78 },
  { name: "Eredivisie", country: "Netherlands", strength: 77 },
  { name: "Belgian Pro League", country: "Belgium", strength: 73 },
  { name: "Süper Lig", country: "Turkey", strength: 72 },
  { name: "Championship", country: "England", strength: 71 },
  { name: "Scottish Premiership", country: "Scotland", strength: 65 },
  { name: "Russian Premier League", country: "Russia", strength: 70 },
  { name: "Saudi Pro League", country: "Saudi Arabia", strength: 74 },

  // Tier 3 — second-tier top-5 leagues and solid mid-size leagues
  { name: "2. Bundesliga", country: "Germany", strength: 64 },
  { name: "Serie B", country: "Italy", strength: 60 },
  { name: "Ligue 2", country: "France", strength: 58 },
  { name: "LaLiga 2", country: "Spain", strength: 59 },
  { name: "MLS", country: "USA", strength: 63 },
  { name: "Liga MX", country: "Mexico", strength: 66 },
  { name: "Brasileirão Série A", country: "Brazil", strength: 80 },
  { name: "Argentine Primera División", country: "Argentina", strength: 75 },
  { name: "Austrian Bundesliga", country: "Austria", strength: 60 },
  { name: "Swiss Super League", country: "Switzerland", strength: 61 },
  { name: "Danish Superliga", country: "Denmark", strength: 57 },
  { name: "Eliteserien", country: "Norway", strength: 54 },
  { name: "Allsvenskan", country: "Sweden", strength: 55 },
  { name: "Ekstraklasa", country: "Poland", strength: 52 },
  { name: "J1 League", country: "Japan", strength: 62 },
  { name: "J2 League", country: "Japan", strength: 48 },
  { name: "K League 1", country: "South Korea", strength: 56 },

  // Tier 4 — lower professional / semi-pro tiers
  { name: "League One", country: "England", strength: 50 },
  { name: "League Two", country: "England", strength: 42 },
  { name: "National League", country: "England", strength: 33 },
  { name: "3. Liga", country: "Germany", strength: 46 },
  { name: "Serie C", country: "Italy", strength: 40 },
  { name: "Primera Federación", country: "Spain", strength: 44 },
  { name: "National League 1", country: "Scotland", strength: 40 },
  { name: "Irish Premier Division", country: "Ireland", strength: 35 },

  // Fallback buckets when we can't match a specific league
  { name: "Top division (unmatched)", country: "—", strength: 55 },
  { name: "Second division (unmatched)", country: "—", strength: 42 },
  { name: "Lower / semi-pro (unmatched)", country: "—", strength: 28 },
];

export function findLeague(name: string): LeagueEntry | null {
  const needle = name.trim().toLowerCase();
  if (!needle) return null;
  const exact = LEAGUE_STRENGTH.find((l) => l.name.toLowerCase() === needle);
  if (exact) return exact;
  return LEAGUE_STRENGTH.find((l) => needle.includes(l.name.toLowerCase()) || l.name.toLowerCase().includes(needle)) ?? null;
}

export type LevelResult = {
  score: number;
  matchedLeague: LeagueEntry | null;
  ageAdjustment: number;
  band: "step_down" | "at_level" | "step_up_potential";
  bandLabel: string;
  stepDown: LeagueEntry[];
  atLevel: LeagueEntry[];
  stepUp: LeagueEntry[];
};

export function estimateLevel(opts: { leagueName: string; age: number | null }): LevelResult {
  const matched = findLeague(opts.leagueName);
  const base = matched?.strength ?? 55; // "top division (unmatched)" default

  let ageAdjustment = 0;
  if (opts.age != null) {
    if (opts.age <= 21) ageAdjustment = 5;
    else if (opts.age <= 23) ageAdjustment = 3;
    else if (opts.age <= 29) ageAdjustment = 0;
    else if (opts.age <= 31) ageAdjustment = -3;
    else ageAdjustment = -3 - Math.min(12, (opts.age - 31) * 2);
  }

  const score = Math.max(5, Math.min(100, Math.round(base + ageAdjustment)));

  const byDistance = (target: number, min: number, max: number) =>
    LEAGUE_STRENGTH.filter((l) => l.strength >= min && l.strength <= max && l.strength !== base)
      .sort((a, b) => Math.abs(a.strength - target) - Math.abs(b.strength - target))
      .slice(0, 3);

  const stepDown = byDistance(score - 15, 0, score - 8);
  const atLevel = byDistance(score, score - 7, score + 7);
  const stepUp = byDistance(score + 15, score + 8, 100);

  let band: LevelResult["band"] = "at_level";
  let bandLabel = "Playing at roughly this level already";
  if (ageAdjustment <= -6) {
    band = "step_down";
    bandLabel = "Experience built up — a step down can mean more minutes, not less value";
  } else if (ageAdjustment >= 3) {
    band = "step_up_potential";
    bandLabel = "Still with room to grow into a higher level";
  }

  return { score, matchedLeague: matched, ageAdjustment, band, bandLabel, stepDown, atLevel, stepUp };
}
