"use client";

import Link from "next/link";
import { MapContainer, TileLayer, CircleMarker, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export type CountryMarker = {
  country: string;
  count: number;
  lat: number;
  lng: number;
};

export type AgencyClubMarker = {
  id: string;
  name: string;
  badge_url: string | null;
  latitude: number;
  longitude: number;
  agencies: string[];
  clientCount: number;
};

function countryRadius(count: number, max: number) {
  // sqrt scale so the biggest register (e.g. England) doesn't swallow the map
  const min = 8;
  const maxR = 34;
  if (max <= 0) return min;
  return min + (maxR - min) * Math.sqrt(count / max);
}

function badgeIcon(url: string | null) {
  if (!url) return new L.Icon.Default();
  return L.divIcon({
    className: "club-badge-marker",
    html: `<div style="width:26px;height:26px;border-radius:50%;background:#fff;border:2px solid var(--color-accent-dark,#107A47);box-shadow:0 1px 4px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;overflow:hidden;"><img src="${url}" style="width:17px;height:17px;object-fit:contain;" /></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -13],
  });
}

export default function WorldMap({
  countries,
  clubs,
}: {
  countries: CountryMarker[];
  clubs: AgencyClubMarker[];
}) {
  const maxCount = countries.reduce((m, c) => Math.max(m, c.count), 0);

  return (
    <div className="h-[560px] overflow-hidden rounded-2xl border border-line">
      <MapContainer center={[30, 10]} zoom={2} minZoom={2} scrollWheelZoom style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {countries.map((c) => (
          <CircleMarker
            key={c.country}
            center={[c.lat, c.lng]}
            radius={countryRadius(c.count, maxCount)}
            pathOptions={{
              color: "#107A47",
              weight: 1.5,
              fillColor: "#1FA862",
              fillOpacity: 0.45,
            }}
          >
            <Popup>
              <strong>{c.country}</strong>
              <br />
              {c.count.toLocaleString()} agent{c.count === 1 ? "" : "s"} registered
              <br />
              <Link href={`/agents?country=${encodeURIComponent(c.country)}`} className="font-semibold text-accent-dark">
                View agents in {c.country} →
              </Link>
            </Popup>
          </CircleMarker>
        ))}
        {clubs.map((club) => (
          <Marker key={club.id} position={[club.latitude, club.longitude]} icon={badgeIcon(club.badge_url)}>
            <Popup>
              <strong>{club.name}</strong>
              <br />
              {club.clientCount} represented player{club.clientCount === 1 ? "" : "s"}
              <br />
              Agenc{club.agencies.length === 1 ? "y" : "ies"}:{" "}
              {club.agencies.map((a, i) => (
                <span key={a}>
                  {i > 0 && ", "}
                  <Link href={`/agencies/${encodeURIComponent(a)}`} className="font-semibold text-accent-dark">
                    {a}
                  </Link>
                </span>
              ))}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
