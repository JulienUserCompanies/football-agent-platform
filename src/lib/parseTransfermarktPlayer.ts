// Best-effort parser for a pasted Transfermarkt PLAYER PROFILE page (not an
// agency roster page — see parseAgencyHtml.ts for that). Runs client-side
// (DOMParser), on HTML the player pastes themselves — we never fetch
// Transfermarkt ourselves.
//
// Transfermarkt's markup shifts over time and we can't verify it live from
// here, so every field is best-effort: if we can't find something, we leave
// it blank and the UI asks the player to fill it in rather than guessing.

export type ParsedPlayerInfo = {
  name: string | null;
  age: number | null;
  nationality: string | null;
  currentClub: string | null;
  currentLeague: string | null;
};

function labelValueMap(doc: Document): Map<string, string> {
  const map = new Map<string, string>();

  // Newer Transfermarkt markup: label/value pairs as sibling spans.
  doc.querySelectorAll(".info-table__content--regular").forEach((labelEl) => {
    const label = (labelEl.textContent || "").trim().replace(/:$/, "").toLowerCase();
    const valueEl = labelEl.nextElementSibling;
    const value = (valueEl?.textContent || "").trim();
    if (label && value) map.set(label, value);
  });

  // Older markup: plain table rows with a <th>/<td> or two <td> cells.
  if (map.size === 0) {
    doc.querySelectorAll("table tr").forEach((tr) => {
      const cells = tr.querySelectorAll("th, td");
      if (cells.length >= 2) {
        const label = (cells[0].textContent || "").trim().replace(/:$/, "").toLowerCase();
        const value = (cells[1].textContent || "").trim();
        if (label && value && label.length < 40) map.set(label, value);
      }
    });
  }

  return map;
}

function findByIncludes(map: Map<string, string>, needles: string[]): string | null {
  for (const [label, value] of map) {
    if (needles.some((n) => label.includes(n))) return value;
  }
  return null;
}

function extractAge(value: string | null): number | null {
  if (!value) return null;
  // Typical formats: "12 Mar 2001 (24)" or "24" or "Age: 24"
  const paren = value.match(/\((\d{1,2})\)/);
  if (paren) return parseInt(paren[1], 10);
  const bare = value.match(/\b(\d{1,2})\b/);
  if (bare) {
    const n = parseInt(bare[1], 10);
    if (n >= 14 && n <= 50) return n;
  }
  return null;
}

export function parseTransfermarktPlayer(html: string): ParsedPlayerInfo {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const map = labelValueMap(doc);

  const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute("content") || "";
  const h1 = doc.querySelector("h1")?.textContent?.trim() || "";
  const name = (h1 || ogTitle.split(" - ")[0] || "").trim() || null;

  const ageRaw = findByIncludes(map, ["date of birth/age", "date of birth", "age"]);
  const age = extractAge(ageRaw);

  const nationality = findByIncludes(map, ["citizenship", "nationality"]);

  // Current club: try a dedicated header link first, fall back to the
  // info-table row.
  const clubLink =
    doc.querySelector('[class*="data-header__club"] a, .data-header__club-info a')?.textContent?.trim() || null;
  const currentClub = clubLink || findByIncludes(map, ["current club"]);

  // League: Transfermarkt often shows this as a small link/badge near the
  // club in the header; fall back to an info-table row if present.
  const leagueLink =
    doc.querySelector('[class*="data-header__league"] a, .data-header__club a[title]')?.getAttribute("title")?.trim() ||
    doc.querySelector('[class*="data-header__league"] a')?.textContent?.trim() ||
    null;
  const currentLeague = leagueLink || findByIncludes(map, ["league"]);

  return { name, age, nationality, currentClub, currentLeague };
}
