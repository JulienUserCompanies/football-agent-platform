"use client";

import dynamic from "next/dynamic";
import type { ClubMarker } from "./ClubsMap";

const ClubsMap = dynamic(() => import("./ClubsMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-96 items-center justify-center rounded-2xl border border-line bg-surface text-sm text-muted">
      Loading map…
    </div>
  ),
});

export default function ClubsMapLoader({ markers }: { markers: ClubMarker[] }) {
  return <ClubsMap markers={markers} />;
}
