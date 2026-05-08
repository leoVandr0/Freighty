import { createClient } from "@/lib/supabase/server";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { ActiveTripClient, type Delivery } from "@/components/driver/active-trip-client";

export const metadata = { title: "Active Trip" };

export default async function ActiveTripPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: driver } = await supabase
    .from("drivers")
    .select("id")
    .eq("profile_id", user!.id)
    .single();

  const { data: delivery } = driver ? await supabase
    .from("deliveries")
    .select(`id, status, pickup_code, dropoff_code, driver_lat, driver_lng,
      load:loads(title, pickup_address, pickup_city, pickup_lat, pickup_lng,
        dropoff_address, dropoff_city, dropoff_lat, dropoff_lng),
      shipper:profiles!deliveries_shipper_id_fkey(full_name, phone)`)
    .eq("driver_id", driver.id)
    .in("status", ["driver_assigned", "pickup_en_route", "at_pickup", "in_transit", "at_dropoff"])
    .order("created_at", { ascending: false })
    .limit(1)
    .single() : { data: null };

  return (
    <>
      <DashboardHeader title="Active Trip" />
      <ActiveTripClient delivery={delivery as unknown as Delivery | null} driverId={driver?.id ?? null} />
    </>
  );
}
