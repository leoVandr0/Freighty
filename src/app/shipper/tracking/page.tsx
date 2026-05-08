import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { LiveTrackingClient, type Delivery } from "@/components/map/live-tracking-client";

export const metadata = { title: "Live Tracking" };

export default async function TrackingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: deliveries } = await supabase
    .from("deliveries")
    .select(`id, status, driver_lat, driver_lng, eta_minutes,
      load:loads(title, pickup_city, dropoff_city, pickup_lat, pickup_lng, dropoff_lat, dropoff_lng),
      driver:drivers(profile:profiles(full_name, phone))`)
    .eq("shipper_id", user!.id)
    .in("status", ["pickup_en_route", "at_pickup", "in_transit", "at_dropoff"])
    .order("created_at", { ascending: false });

  return (
    <>
      <DashboardHeader title="Live Tracking" />
      <LiveTrackingClient deliveries={(deliveries as unknown as Delivery[]) ?? []} userId={user!.id} />
    </>
  );
}
