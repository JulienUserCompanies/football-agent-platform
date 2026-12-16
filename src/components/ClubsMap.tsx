"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export type ClubMarker = {
  id: string;
  name: string;
  badge_url: string | null;
  latitude: number;
  longitude: number;
  clientCount: number;
};

function badgeIcon(url: string | null) {
  if (!url) {
    return new L.Icon.Default();
  }
  return L.divIcon({
    className: "club-badge-marker",
    html: `<div style="width:30px;height:30px;border-radius:50%;background:#fff;border:2px solid var(--color-accent-dark,#0A131A);box-shadow:0 1px 4px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;overflow:hidden;"><img src="${url}" style="width:20px;height:20px;object-fit:contain;" /></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15],
  });
}

export default function ClubsMap({ markers }: { markers: ClubMarker[] }) {
  if (markers.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center rounded-2xl border border-line bg-white text-sm text-muted">
        No club locations yet — they&rsquo;re geocoded after each import.
      </div>
    );
  }

  const center: [number, number] = [
    markers.reduce((s, m) => s + m.latitude, 0) / markers.length,
    markers.reduce((s, m) => s + m.longitude, 0) / markers.length,
  ];

  return (
    <div className="h-96 overflow-hidden rounded-2xl border border-line">
      <MapContainer center={center} zoom={3} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {markers.map((m) => (
          <Marker key={m.id} position={[m.latitude, m.longitude]} icon={badgeIcon(m.badge_url)}>
            <Popup>
              <strong>{m.name}</strong>
              <br />
              {m.clientCount} represented player{m.clientCount === 1 ? "" : "s"}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
