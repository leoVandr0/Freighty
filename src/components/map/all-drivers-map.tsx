"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import { Users } from "lucide-react";

const Map = dynamic(() => import("@/components/map/leaflet-map"), { ssr: false });

interface DriverPosition {
  id: string;
  current_lat: number | null;
  current_lng: number | null;
  is_online: boolean;
  profile: { full_name: string | null } | null;
}

export function AllDriversMap({ initialDrivers }: { initialDrivers: DriverPosition[] }) {
  const [drivers, setDrivers] = useState<DriverPosition[]>(initialDrivers);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("all-drivers-map")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "drivers" },
        (payload) => {
          const d = payload.new as DriverPosition;
          setDrivers((prev) => {
            const idx = prev.findIndex((x) => x.id === d.id);
            if (idx === -1) {
              return d.is_online && d.current_lat ? [...prev, d] : prev;
            }
            if (!d.is_online || !d.current_lat) {
              return prev.filter((x) => x.id !== d.id);
            }
            const next = [...prev];
            next[idx] = { ...next[idx], ...d };
            return next;
          });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const markers = drivers
    .filter((d) => d.is_online && d.current_lat && d.current_lng)
    .map((d) => ({
      id: d.id,
      lat: d.current_lat!,
      lng: d.current_lng!,
      label: d.profile?.full_name ?? "Driver",
      active: true,
    }));

  const onlineCount = markers.length;

  return (
    <div className="flex-1 relative" style={{ height: "calc(100vh - 64px)" }}>
      <div className="absolute top-4 right-4 z-[1000] bg-white rounded-xl shadow-md px-3 py-2 flex items-center gap-2 text-sm font-medium">
        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <Users className="w-4 h-4 text-muted-foreground" />
        {onlineCount} driver{onlineCount !== 1 ? "s" : ""} online
      </div>

      {onlineCount === 0 && (
        <div className="absolute inset-0 flex items-center justify-center z-[999] pointer-events-none">
          <div className="bg-white/90 rounded-xl px-6 py-4 text-center shadow">
            <Users className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="font-medium">No drivers online</p>
            <p className="text-xs text-muted-foreground">Online drivers appear here in real-time</p>
          </div>
        </div>
      )}

      <Map markers={markers} center={[-19.015, 29.154]} zoom={6} />
    </div>
  );
}
