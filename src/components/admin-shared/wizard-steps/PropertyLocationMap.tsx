"use client";

import { useEffect, useState } from "react";
import L from "leaflet";
import { MapPin } from "lucide-react";
import { MapContainer, Marker, TileLayer, ZoomControl, useMap, useMapEvents } from "react-leaflet";
import { isWithinSriLankaCoordinates } from "@/lib/admin-flow/propertyLocation";

const SRI_LANKA_CENTER: [number, number] = [7.8731, 80.7718];
const SRI_LANKA_BOUNDS: [[number, number], [number, number]] = [
  [5.8, 79.4],
  [10.05, 82.1],
];
const propertyPin = L.divIcon({
  className: "property-location-pin",
  html: '<span class="property-location-pin__outer"><span class="property-location-pin__inner"></span></span>',
  iconSize: [32, 42],
  iconAnchor: [16, 40],
});

function MapClickHandler({
  onSelect,
  onInvalidSelect,
  editing,
}: {
  onSelect: (latitude: number, longitude: number) => void;
  onInvalidSelect: () => void;
  editing: boolean;
}) {
  useMapEvents({
    click(event) {
      if (!editing) return;
      const latitude = Number(event.latlng.lat.toFixed(7));
      const longitude = Number(event.latlng.lng.toFixed(7));
      if (!isWithinSriLankaCoordinates(latitude, longitude)) {
        onInvalidSelect();
        return;
      }
      onSelect(latitude, longitude);
    },
  });
  return null;
}

function RecenterMap({ latitude, longitude }: { latitude?: number | null; longitude?: number | null }) {
  const map = useMap();

  useEffect(() => {
    if (typeof latitude !== "number" || typeof longitude !== "number") return;
    map.setView([latitude, longitude], Math.max(map.getZoom(), 15), { animate: true });
  }, [latitude, longitude, map]);

  return null;
}

function MapInteractionToggle({ enabled }: { enabled: boolean }) {
  const map = useMap();

  useEffect(() => {
    const handlers = [map.dragging, map.touchZoom, map.scrollWheelZoom, map.doubleClickZoom, map.boxZoom, map.keyboard];
    handlers.forEach((handler) => enabled ? handler.enable() : handler.disable());
  }, [enabled, map]);

  return enabled ? <ZoomControl position="topright" /> : null;
}

export function PropertyLocationMap({
  latitude,
  longitude,
  onSelect,
  onInvalidSelect,
  onReadOnlyClick,
  readOnly = false,
}: {
  latitude?: number | null;
  longitude?: number | null;
  onSelect?: (latitude: number, longitude: number) => void;
  onInvalidSelect?: () => void;
  onReadOnlyClick?: () => void;
  readOnly?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const hasPin =
    typeof latitude === "number" &&
    typeof longitude === "number" &&
    isWithinSriLankaCoordinates(latitude, longitude);
  const selectedPosition: [number, number] | null = hasPin
    ? [latitude as number, longitude as number]
    : null;
  const center = selectedPosition ?? SRI_LANKA_CENTER;

  return (
    <div role="region" aria-label="Sri Lanka property location map" className="property-location-map overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
      <div className="group relative">
        <MapContainer
          center={center}
          zoom={hasPin ? 15 : 7}
          minZoom={7}
          maxZoom={18}
          maxBounds={SRI_LANKA_BOUNDS}
          maxBoundsViscosity={1}
          dragging={false}
          touchZoom={false}
          scrollWheelZoom={false}
          doubleClickZoom={false}
          boxZoom={false}
          keyboard={false}
          zoomControl={false}
          className="h-[300px] w-full sm:h-[360px]"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapInteractionToggle enabled={editing && !readOnly} />
          {editing && !readOnly && onSelect && onInvalidSelect && (
            <MapClickHandler onSelect={onSelect} onInvalidSelect={onInvalidSelect} editing={editing} />
          )}
          <RecenterMap latitude={latitude} longitude={longitude} />
          {selectedPosition && <Marker position={selectedPosition} icon={propertyPin} />}
        </MapContainer>
        {!readOnly && !editing ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="absolute inset-0 z-[1000] flex cursor-pointer flex-col items-center justify-center gap-2 bg-[#001332]/15 p-4 text-center transition hover:bg-[#001332]/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#ff6900]"
            aria-label={hasPin ? "Click to edit the property location on the map" : "Click to place the property location on the map"}
          >
            <span className="grid size-12 place-items-center rounded-full bg-[#ff6900] text-white shadow-lg"><MapPin size={22} aria-hidden="true" /></span>
            <span className="rounded-full border border-white/80 bg-white px-4 py-2 text-xs font-extrabold text-[#001332] shadow-md">
              {hasPin ? "Click the map to edit your pin" : "Click the map to place your pin"}
            </span>
          </button>
        ) : readOnly && onReadOnlyClick ? (
          <button
            type="button"
            onClick={onReadOnlyClick}
            className="absolute inset-0 z-[1000] flex cursor-pointer flex-col items-center justify-center gap-2 bg-[#001332]/10 p-4 text-center transition hover:bg-[#001332]/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#ff6900]"
            aria-label="Click to edit the property location"
          >
            <span className="grid size-12 place-items-center rounded-full bg-[#ff6900] text-white shadow-lg"><MapPin size={22} aria-hidden="true" /></span>
            <span className="rounded-full border border-white/80 bg-white px-4 py-2 text-xs font-extrabold text-[#001332] shadow-md">
              Click map to edit location
            </span>
          </button>
        ) : !readOnly ? (
          <div className="pointer-events-none absolute left-3 top-3 z-[1000] inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/95 px-3 py-2 text-[10px] font-extrabold tracking-wide text-[#001332] shadow-md">
            <MapPin size={13} aria-hidden="true" /> CLICK MAP TO PLACE OR MOVE PIN
          </div>
        ) : null}
        {editing && !readOnly && (
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="absolute right-3 top-3 z-[1001] cursor-pointer rounded-full bg-[#001332] px-4 py-2 text-xs font-extrabold text-white shadow-md hover:bg-[#10264a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6900] focus-visible:ring-offset-2"
          >
            Done
          </button>
        )}
      </div>
      <p className="border-t border-slate-200 bg-white px-3 py-2 text-[10px] leading-4 text-slate-500">
        {readOnly
          ? "Private location preview."
          : editing
            ? "Click Sri Lanka to place or move your pin, then select Done."
            : "Click the map to edit your location. "}
        Map data &copy; OpenStreetMap contributors.
      </p>
    </div>
  );
}
