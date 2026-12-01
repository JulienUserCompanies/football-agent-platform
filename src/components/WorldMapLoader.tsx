"use client";

import dynamic from "next/dynamic";
import type { CountryMarker, AgencyClubMarker } from "./WorldMap";

const WorldMap = dynamic(() => import("./WorldMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[560px] items-center justify-center rounded-2xl border border-line bg-surface text-sm text-muted">
      Loading map…
    </div>
  ),
});

export default function WorldMapLoader({
  countries,
  clubs,
}: {
  countries: CountryMarker[];
  clubs: AgencyClubMarker[];
}) {
  return <WorldMap countries={countries} clubs={clubs} />;
}
