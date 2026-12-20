// Classifies a roster row's contract_until (as imported from Transfermarkt
// agency pages — typically just a year, e.g. "2028", or null for "-"/free
// agents) into a simple status a sporting director can scan at a glance.
// This is date-math on data we already import, not a new data source.

export type ContractTone = "expired" | "soon" | "secure" | "unknown";

export type ContractStatus = {
  tone: ContractTone;
  label: string;
};

export function getContractStatus(contractUntil: string | null, now: Date = new Date()): ContractStatus {
  if (!contractUntil) {
    return { tone: "unknown", label: "No contract on file" };
  }

  const yearMatch = contractUntil.match(/\d{4}/);
  if (!yearMatch) {
    return { tone: "unknown", label: contractUntil };
  }

  const year = parseInt(yearMatch[0], 10);
  const diff = year - now.getFullYear();

  if (diff < 0) return { tone: "expired", label: `Contract expired (${year})` };
  if (diff === 0) return { tone: "expired", label: `Expires this year (${year})` };
  if (diff === 1) return { tone: "soon", label: `Expiring soon (${year})` };
  return { tone: "secure", label: `Secure until ${year}` };
}

export const CONTRACT_TONE_CLASSES: Record<ContractTone, string> = {
  expired: "bg-red-100 text-red-700",
  soon: "bg-amber-100 text-amber-800",
  secure: "bg-accent-tint text-accent-dark",
  unknown: "bg-surface text-muted",
};
