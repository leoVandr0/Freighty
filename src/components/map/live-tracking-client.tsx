"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { Truck, MapPin, Clock, Phone, ChevronRight, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getStatusColor } from "@/lib/utils";

const Map = dynamic(() => import("@/components/map/leaflet-map"), { ssr: false, loading: () => (
  <div className="w-full h-full bg-gray-100 flex items-center justify-center">
    <div className="text-muted-foreground text-sm">Loading map...</div>
  </div>
) });

export interface Delivery {
  id: string;
  status: string;
  driver_lat: number | null;
  driver_lng: number | null;
  eta_minutes: number | null;
  load: { title: string; pickup_city: string; dropoff_city: string; pickup_lat: number; pickup_lng: number; dropoff_lat: number; dropoff_lng: number } | null;
  driver: { profile: { full_name: string | null; phone: string | null } | null } | null;
}

export function LiveTrackingClient({ deliveries, userId }: { deliveries: Delivery[]; userId: string }) {
  const [selected, setSelected] = useState<Delivery | null>(deliveries[0] ?? null);
  const [positions, setPositions] = useState<Record<string, { lat: number; lng: number }>>(() => {
    const map: Record<string, { lat: number; lng: number }> = {};
    deliveries.forEach((d) => {
      if (d.driver_lat && d.driver_lng) map[d.id] = { lat: d.driver_lat, lng: d.driver_lng };
    });
    return map;
  });

  useEffect(() => {
    if (deliveries.length === 0) return;
    const supabase = createClient();
    const channel = supabase
      .channel("live-deliveries")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "deliveries", filter: `shipper_id=eq.${userId}` },
        (payload) => {
          const d = payload.new as { id: string; driver_lat: number | null; driver_lng: number | null };
          if (d.driver_lat && d.driver_lng) {
            setPositions((prev) => ({ ...prev, [d.id]: { lat: d.driver_lat!, lng: d.driver_lng! } }));
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [deliveries, userId]);

  const markers = deliveries
    .filter((d) => positions[d.id])
    .map((d) => ({
      id: d.id,
      lat: positions[d.id].lat,
      lng: positions[d.id].lng,
      label: d.driver?.profile?.full_name ?? "Driver",
      active: selected?.id === d.id,
    }));

  return (
    <div className="flex-1 flex overflow-hidden" style={{ height: "calc(100vh - 64px)" }}>
      {/* Sidebar */}
      <div className="w-80 bg-white border-r flex flex-col overflow-hidden shrink-0">
        <div className="p-4 border-b">
          <h3 className="font-semibold text-sm">Active Deliveries</h3>
          <p className="text-xs text-muted-foreground">{deliveries.length} in progress</p>
        </div>
        <div className="flex-1 overflow-y-auto divide-y">
          {deliveries.length === 0 ? (
            <div className="p-8 text-center">
              <Truck className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No active deliveries</p>
            </div>
          ) : (
            deliveries.map((d) => (
              <motion.button
                key={d.id}
                onClick={() => setSelected(d)}
                whileHover={{ x: 2 }}
                className={`w-full text-left p-4 transition-colors ${selected?.id === d.id ? "bg-brand-50" : "hover:bg-gray-50"}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm truncate">{d.load?.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {d.load?.pickup_city} → {d.load?.dropoff_city}
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Badge className={getStatusColor(d.status)}>{d.status.replace("_", " ")}</Badge>
                      {d.eta_minutes && (
                        <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                          <Clock className="w-3 h-3" /> ETA {d.eta_minutes}min
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
                </div>
              </motion.button>
            ))
          )}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <Map
          markers={markers}
          route={selected && positions[selected.id] && selected.load ? {
            points: [
              [selected.load.pickup_lat, selected.load.pickup_lng],
              [positions[selected.id].lat, positions[selected.id].lng],
              [selected.load.dropoff_lat, selected.load.dropoff_lng],
            ],
          } : undefined}
          center={selected && positions[selected.id] ? [positions[selected.id].lat, positions[selected.id].lng] : [9.082, 8.6753]}
          zoom={selected && positions[selected.id] ? 12 : 6}
        />

        {/* Floating detail panel */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 glass rounded-2xl shadow-xl p-4 w-80 z-[999]"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-semibold text-sm">{selected.load?.title}</div>
                  <div className="text-xs text-muted-foreground">{selected.driver?.profile?.full_name}</div>
                </div>
                <button onClick={() => setSelected(null)} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1 text-muted-foreground">
                  <MapPin className="w-3 h-3 text-brand-500" />
                  {selected.load?.pickup_city}
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <MapPin className="w-3 h-3 text-blue-500" />
                  {selected.load?.dropoff_city}
                </div>
                {selected.eta_minutes && (
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    ETA {selected.eta_minutes} min
                  </div>
                )}
                {selected.driver?.profile?.phone && (
                  <a href={`tel:${selected.driver.profile.phone}`} className="flex items-center gap-1 text-brand-600">
                    <Phone className="w-3 h-3" />
                    Call driver
                  </a>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
