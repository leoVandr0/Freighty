"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { MapPin, Phone, CheckCircle2, Navigation, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { getStatusColor } from "@/lib/utils";

const Map = dynamic(() => import("@/components/map/leaflet-map"), { ssr: false });

const STATUS_STEPS = ["driver_assigned", "pickup_en_route", "at_pickup", "in_transit", "at_dropoff", "delivered"];
const STATUS_LABELS: Record<string, string> = {
  driver_assigned: "Assigned",
  pickup_en_route: "En route to pickup",
  at_pickup: "At pickup",
  in_transit: "In transit",
  at_dropoff: "At dropoff",
  delivered: "Delivered",
};
const NEXT_STATUS: Record<string, string> = {
  driver_assigned: "pickup_en_route",
  pickup_en_route: "at_pickup",
  at_pickup: "in_transit",
  in_transit: "at_dropoff",
  at_dropoff: "delivered",
};
const NEXT_LABEL: Record<string, string> = {
  driver_assigned: "Start driving to pickup",
  pickup_en_route: "Arrived at pickup",
  at_pickup: "Cargo loaded — start trip",
  in_transit: "Arrived at dropoff",
  at_dropoff: "Mark as delivered",
};

export interface Delivery {
  id: string;
  status: string;
  pickup_code: string | null;
  dropoff_code: string | null;
  driver_lat: number | null;
  driver_lng: number | null;
  load: {
    title: string;
    pickup_address: string;
    pickup_city: string;
    pickup_lat: number;
    pickup_lng: number;
    dropoff_address: string;
    dropoff_city: string;
    dropoff_lat: number;
    dropoff_lng: number;
  } | null;
  shipper: { full_name: string | null; phone: string | null } | null;
}

export function ActiveTripClient({ delivery, driverId }: { delivery: Delivery | null; driverId: string | null }) {
  const [currentDelivery, setCurrentDelivery] = useState(delivery);
  const [driverPos, setDriverPos] = useState<{ lat: number; lng: number } | null>(
    delivery?.driver_lat ? { lat: delivery.driver_lat, lng: delivery.driver_lng! } : null
  );
  const [updating, setUpdating] = useState(false);
  const [gpsActive, setGpsActive] = useState(false);

  // GPS broadcast
  useEffect(() => {
    if (!driverId || !currentDelivery || currentDelivery.status === "delivered") return;
    if (!navigator.geolocation) return;

    setGpsActive(true);
    const supabase = createClient();

    const watchId = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setDriverPos({ lat, lng });

        await supabase
          .from("deliveries")
          .update({ driver_lat: lat, driver_lng: lng, last_location_at: new Date().toISOString() })
          .eq("id", currentDelivery.id);

        await supabase
          .from("drivers")
          .update({ current_lat: lat, current_lng: lng, last_location_at: new Date().toISOString() })
          .eq("id", driverId);

        if (currentDelivery.status !== "delivered") {
          await supabase.from("tracking_locations").insert({
            delivery_id: currentDelivery.id,
            driver_id: driverId,
            lat,
            lng,
            speed_kmh: pos.coords.speed ? pos.coords.speed * 3.6 : null,
            heading: pos.coords.heading,
            accuracy_m: pos.coords.accuracy,
          });
        }
      },
      () => setGpsActive(false),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    return () => { navigator.geolocation.clearWatch(watchId); setGpsActive(false); };
  }, [driverId, currentDelivery?.id, currentDelivery?.status]);

  const advanceStatus = async () => {
    if (!currentDelivery || !driverId) return;
    const next = NEXT_STATUS[currentDelivery.status];
    if (!next) return;
    setUpdating(true);
    const supabase = createClient();
    const update: Record<string, unknown> = { status: next };
    if (next === "in_transit") update.picked_up_at = new Date().toISOString();
    if (next === "delivered") update.delivered_at = new Date().toISOString();

    const { error } = await supabase.from("deliveries").update(update).eq("id", currentDelivery.id);
    if (!error) {
      setCurrentDelivery((d) => d ? { ...d, status: next } : d);
      toast({ title: STATUS_LABELS[next], description: "Status updated." });
    }
    setUpdating(false);
  };

  if (!currentDelivery) {
    return (
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="text-center">
          <Navigation className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="font-semibold mb-1">No active trip</h3>
          <p className="text-muted-foreground text-sm">Go to the marketplace to find and accept loads.</p>
        </div>
      </main>
    );
  }

  const currentStepIdx = STATUS_STEPS.indexOf(currentDelivery.status);

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden" style={{ height: "calc(100vh - 64px)" }}>
      {/* Left panel */}
      <div className="lg:w-96 bg-white border-r flex flex-col overflow-y-auto">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold">{currentDelivery.load?.title}</h3>
            <Badge className={getStatusColor(currentDelivery.status)}>
              {STATUS_LABELS[currentDelivery.status]}
            </Badge>
          </div>
          {gpsActive && (
            <div className="flex items-center gap-1.5 text-xs text-green-600">
              <motion.span
                animate={{ scale: [1, 1.4, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-2 h-2 bg-green-500 rounded-full"
              />
              GPS broadcasting live
            </div>
          )}
        </div>

        {/* Progress steps */}
        <div className="p-4 border-b">
          <div className="space-y-2">
            {STATUS_STEPS.filter((s) => s !== "delivered").map((s, i) => (
              <div key={s} className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  i <= currentStepIdx ? "bg-brand-500 text-white" : "bg-gray-100 text-gray-400"
                }`}>
                  {i < currentStepIdx ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-sm ${i <= currentStepIdx ? "font-medium" : "text-muted-foreground"}`}>
                  {STATUS_LABELS[s]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Route */}
        <div className="p-4 border-b space-y-3">
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
            <div>
              <div className="font-medium">Pickup</div>
              <div className="text-muted-foreground text-xs">{currentDelivery.load?.pickup_address}</div>
              <div className="text-muted-foreground text-xs">{currentDelivery.load?.pickup_city}</div>
            </div>
          </div>
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
            <div>
              <div className="font-medium">Dropoff</div>
              <div className="text-muted-foreground text-xs">{currentDelivery.load?.dropoff_address}</div>
              <div className="text-muted-foreground text-xs">{currentDelivery.load?.dropoff_city}</div>
            </div>
          </div>
        </div>

        {/* Contact & action */}
        <div className="p-4 space-y-3">
          {currentDelivery.shipper?.phone && (
            <a href={`tel:${currentDelivery.shipper.phone}`}>
              <Button variant="outline" size="sm" className="w-full">
                <Phone className="w-4 h-4" /> Call Shipper
              </Button>
            </a>
          )}

          {currentDelivery.status !== "delivered" && NEXT_STATUS[currentDelivery.status] && (
            <Button variant="brand" className="w-full" onClick={advanceStatus} disabled={updating}>
              {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : NEXT_LABEL[currentDelivery.status]}
            </Button>
          )}

          {currentDelivery.status === "delivered" && (
            <div className="text-center py-4">
              <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-2" />
              <p className="font-semibold text-green-700">Trip completed!</p>
              <p className="text-xs text-muted-foreground">Payment will be released after shipper confirms.</p>
            </div>
          )}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 min-h-64 lg:min-h-0">
        <Map
          markers={driverPos ? [{ id: "driver", lat: driverPos.lat, lng: driverPos.lng, label: "You", active: true }] : []}
          route={currentDelivery.load ? {
            points: [
              [currentDelivery.load.pickup_lat, currentDelivery.load.pickup_lng],
              ...(driverPos ? [[driverPos.lat, driverPos.lng] as [number, number]] : []),
              [currentDelivery.load.dropoff_lat, currentDelivery.load.dropoff_lng],
            ],
          } : undefined}
          center={driverPos ? [driverPos.lat, driverPos.lng] : [9.082, 8.6753]}
          zoom={driverPos ? 14 : 6}
        />
      </div>
    </div>
  );
}
