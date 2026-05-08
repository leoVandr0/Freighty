"use client";

import { useEffect, useRef } from "react";
import L, { type Map as LeafletMapType } from "leaflet";
import "leaflet/dist/leaflet.css";

delete (L.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

function createTruckIcon(active = false) {
  const color = active ? "#f97316" : "#6b7280";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="18" fill="${color}" fill-opacity="0.15" stroke="${color}" stroke-width="2"/>
    <circle cx="20" cy="20" r="8" fill="${color}"/>
    <text x="20" y="24" text-anchor="middle" font-size="10" fill="white">🚛</text>
  </svg>`;
  return L.divIcon({ html: svg, className: "", iconSize: [40, 40], iconAnchor: [20, 20], popupAnchor: [0, -20] });
}

function createPickupIcon() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
    <path d="M16 0 C7.16 0 0 7.16 0 16 C0 28 16 40 16 40 C16 40 32 28 32 16 C32 7.16 24.84 0 16 0Z" fill="#22c55e"/>
    <text x="16" y="22" text-anchor="middle" font-size="14" fill="white">A</text>
  </svg>`;
  return L.divIcon({ html: svg, className: "", iconSize: [32, 40], iconAnchor: [16, 40], popupAnchor: [0, -40] });
}

function createDropoffIcon() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
    <path d="M16 0 C7.16 0 0 7.16 0 16 C0 28 16 40 16 40 C16 40 32 28 32 16 C32 7.16 24.84 0 16 0Z" fill="#3b82f6"/>
    <text x="16" y="22" text-anchor="middle" font-size="14" fill="white">B</text>
  </svg>`;
  return L.divIcon({ html: svg, className: "", iconSize: [32, 40], iconAnchor: [16, 40], popupAnchor: [0, -40] });
}

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  label: string;
  active?: boolean;
}

interface RouteData {
  points: [number, number][];
}

interface LeafletMapProps {
  markers?: MapMarker[];
  route?: RouteData;
  center?: [number, number];
  zoom?: number;
  className?: string;
}

export default function LeafletMap({
  markers = [],
  route,
  center = [-19.015, 29.154],
  zoom = 6,
  className = "w-full h-full",
}: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMapType | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  // Initialize map once on mount, destroy on unmount
  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fly to new center/zoom when props change
  useEffect(() => {
    mapRef.current?.flyTo(center, zoom, { duration: 1.2 });
  }, [center, zoom]);

  // Redraw markers and route when they change
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    layer.clearLayers();

    if (route && route.points.length >= 2) {
      L.polyline(route.points, {
        color: "#f97316", weight: 4, opacity: 0.7, dashArray: "8, 4",
      }).addTo(layer);

      L.marker(route.points[0], { icon: createPickupIcon() })
        .bindPopup("Pickup location")
        .addTo(layer);
      L.marker(route.points[route.points.length - 1], { icon: createDropoffIcon() })
        .bindPopup("Dropoff location")
        .addTo(layer);
    }

    for (const m of markers) {
      L.marker([m.lat, m.lng], { icon: createTruckIcon(m.active) })
        .bindPopup(`<div class="text-sm font-medium">${m.label}</div>`)
        .addTo(layer);
    }
  }, [markers, route]);

  return (
    <div ref={containerRef} className={className} style={{ height: "100%", width: "100%" }} />
  );
}
