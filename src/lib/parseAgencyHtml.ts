// Parses a Transfermarkt agency/"beraterfirma" page (the page listing
// all players + coaches an agency represents) into rows we can send to
// the import_agency_clients RPC. Runs in the browser (DOMParser).

export type ParsedClientRow = {
  kind: "player" | "coach";
  name: string;
  position: string | null;
  nationalities: string[];
  age: number | null;
  club_name: string | null;
  club_badge_url: string | null;
  contract_until: string | null;
  market_value_eur: number | null;
  photo_url: string | null;
  profile_url: string | null;
};

function parseMarketValue(text: string): number | null {
  const t = text.trim().replace(/[–—-]/g, "-");
  if (!t || t === "-") return null;
  const m = t.match(/€\s*([\d.,]+)\s*(k|m|bn)?/i);
  if (!m) return null;
  const num = parseFloat(m[1].replace(/,/g, ""));
  if (Number.isNaN(num)) return null;
  const unit = (m[2] || "").toLowerCase();
  const mult = unit === "bn" ? 1_000_000_000 : unit === "m" ? 1_000_000 : unit === "k" ? 1_000 : 1;
  return Math.round(num * mult);
}

export function extractAgencyName(doc: Document): string {
  const og = doc.querySelector('meta[property="og:title"]')?.getAttribute("content");
  const raw = og || doc.title || "";
  // "Unique Sports Group - Players Agency - Player agents | Transfermarkt" -> "Unique Sports Group"
  return raw.split(" - Players Agency")[0].split(" | Transfermarkt")[0].trim();
}

function parseRow(tr: Element, kind: "player" | "coach"): ParsedClientRow | null {
  const nameLink = tr.querySelector(
    'td.hauptlink a[href*="/profil/spieler/"], td.hauptlink a[href*="/profil/trainer/"]'
  );
  if (!nameLink) return null;

  const name = nameLink.getAttribute("title") || nameLink.textContent?.trim() || "";
  if (!name) return null;

  const profileHref = nameLink.getAttribute("href");
  const profile_url = profileHref ? `https://www.transfermarkt.com${profileHref}` : null;

  const inlineTable = nameLink.closest("table.inline-table, table[class='inline-table']");
  const positionRow = inlineTable?.querySelectorAll("tr")[1];
  const position = positionRow?.textContent?.trim() || null;

  const photoImg = inlineTable?.querySelector("img.bilderrahmen");
  const photo_url = photoImg?.getAttribute("src") || null;

  const cells = tr.querySelectorAll(":scope > td");
  // cells[0] is the inline-table name cell; the rest are zentriert columns
  // in order: Nat., Age, Club, Contract, [Market value] (coaches skip the last).
  const natCell = cells[1];
  const nationalities = natCell
    ? [...natCell.querySelectorAll("img")].map((img) => img.getAttribute("title") || "").filter(Boolean)
    : [];

  const age = cells[2]?.textContent?.trim() ? parseInt(cells[2].textContent.trim(), 10) : null;

  const clubCell = cells[3];
  const clubImg = clubCell?.querySelector("img");
  const club_name = clubImg?.getAttribute("title") || clubImg?.getAttribute("alt") || null;
  const club_badge_url = clubImg?.getAttribute("src") || null;

  const contract_until = cells[4]?.textContent?.trim() || null;

  const marketValueText = kind === "player" ? cells[5]?.textContent?.trim() || "" : "";
  const market_value_eur = kind === "player" ? parseMarketValue(marketValueText) : null;

  return {
    kind,
    name,
    position,
    nationalities,
    age: age && !Number.isNaN(age) ? age : null,
    club_name,
    club_badge_url,
    contract_until: contract_until === "-" ? null : contract_until,
    market_value_eur,
    photo_url,
    profile_url,
  };
}

export function parseAgencyHtml(html: string): { agency: string; rows: ParsedClientRow[] } {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const agency = extractAgencyName(doc);

  const tables = [...doc.querySelectorAll("table.items")];
  const rows: ParsedClientRow[] = [];

  tables.forEach((table, tableIndex) => {
    const headerText = table.querySelector("thead")?.textContent || "";
    const kind: "player" | "coach" = /coach/i.test(headerText) || tableIndex === 1 ? "coach" : "player";
    const trs = table.querySelectorAll(":scope > tbody > tr, :scope > tr");
    trs.forEach((tr) => {
      // header rows have no profile link; parseRow returns null for those
      const row = parseRow(tr, kind);
      if (row) rows.push(row);
    });
  });

  return { agency, rows };
}
